// Package kata ejecuta cada laboratorio en su propia microVM con containerd y
// Kata Containers. Es el único código que habla con containerd.
package kata

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"log/slog"
	"maps"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"sync"
	"time"

	"github.com/containerd/containerd/api/types/runtimeoptions/v1"
	containerd "github.com/containerd/containerd/v2/client"
	"github.com/containerd/containerd/v2/contrib/seccomp"
	"github.com/containerd/containerd/v2/core/containers"
	"github.com/containerd/containerd/v2/core/content"
	"github.com/containerd/containerd/v2/pkg/cio"
	"github.com/containerd/containerd/v2/pkg/oci"
	"github.com/containerd/errdefs"
	ocispec "github.com/opencontainers/image-spec/specs-go/v1"
	specs "github.com/opencontainers/runtime-spec/specs-go"

	"cyberforge/lab-runner/internal/lab"
)

const (
	namespace   = "cyberforge"
	snapshotter = "erofs"
	// Shim y VMM exigidos. No son configurables: no hay otra forma de ejecutar.
	shimPath = "/opt/kata/runtime-rs/bin/containerd-shim-kata-v2"
	vmmPath  = "/opt/kata/bin/qemu-system-x86_64-no-shared-fs"

	labelOwner   = "cyberforge.owner"
	labelLab     = "cyberforge.lab"
	labelCreated = "cyberforge.created"
	labelRequest = "cyberforge.request"
	labelSlot    = "cyberforge.slot"
	labelStopped = "cyberforge.stopped"
	labelCPU     = "cyberforge.cpu-millis"
)

type Config struct {
	Address    string // socket de la instancia propia de containerd
	KataConfig string
	Image      string
	ContentDir string // content/labs
	StateDir   string // persistente: imágenes de contenido
	RunDir     string // en /run
	Pool       string // «10.213»: cada máquina recibe 10.213.N.2
	CNIBin     string
	// Profile de AppArmor exigido a QEMU; vacío = no se exige.
	AppArmor string
}

type Runtime struct {
	config  Config
	client  *containerd.Client
	content *contentStore
	network *network

	mu       sync.Mutex
	slots    map[int]bool    // reservadas mientras se crea el contenedor
	creating map[string]bool // aún sin contenedor: sus recursos no son huérfanos
	logs     map[string]*ring
}

var _ lab.Runtime = (*Runtime)(nil)

func New(config Config) (*Runtime, error) {
	for _, path := range []string{shimPath, vmmPath, config.KataConfig} {
		if _, err := os.Stat(path); err != nil {
			return nil, fmt.Errorf("falta Kata Containers: %w (scripts/kata/install-runtime.sh)", err)
		}
	}
	client, err := containerd.New(config.Address, containerd.WithDefaultNamespace(namespace), containerd.WithTimeout(10*time.Second))
	if err != nil {
		return nil, fmt.Errorf("conectar con containerd: %w", err)
	}
	return &Runtime{
		config: config, client: client,
		content: &contentStore{source: config.ContentDir, dir: filepath.Join(config.StateDir, "content")},
		network: &network{pool: config.Pool, cniBin: config.CNIBin, cacheDir: filepath.Join(config.RunDir, "cni")},
		slots:   map[int]bool{}, creating: map[string]bool{}, logs: map[string]*ring{},
	}, nil
}

func (r *Runtime) CreateLab(ctx context.Context, spec lab.Spec) error {
	image, err := r.client.GetImage(ctx, r.config.Image)
	if err != nil {
		return fmt.Errorf("imagen %s: %w (scripts/kata/load-image.sh)", r.config.Image, err)
	}
	device, err := r.content.device(ctx, spec.Lab)
	if err != nil {
		return fmt.Errorf("contenido de %s: %w", spec.Lab, err)
	}
	slot, err := r.reserve(ctx, spec.ID)
	if err != nil {
		return err
	}
	defer r.release(spec.ID, slot)

	policy := spec.Policy
	_, err = r.client.NewContainer(ctx, spec.ID,
		containerd.WithImage(image),
		containerd.WithSnapshotter(snapshotter),
		containerd.WithNewSnapshot(spec.ID, image),
		containerd.WithRuntime(shimPath, &runtimeoptions.Options{ConfigPath: r.config.KataConfig}),
		containerd.WithContainerLabels(map[string]string{
			labelOwner: spec.Owner, labelLab: spec.Lab, labelRequest: spec.RequestID,
			labelCreated: spec.Created.Format(time.RFC3339), labelSlot: strconv.Itoa(slot),
			labelCPU: strconv.FormatInt(policy.CPUMillis, 10),
		}),
		containerd.WithNewSpec(
			withImageCommand(image),
			oci.WithHostname("srv-intranet-01"),
			oci.WithEnv([]string{"CYBERFORGE_PLATFORM_IP=" + r.network.gateway(slot)}),
			oci.WithCapabilities(policy.Capabilities),
			oci.WithNoNewPrivileges,
			// /run normal, en el disco de la máquina, como en cualquier servidor.
			oci.WithoutRunMount,
			oci.WithLinuxNamespace(specs.LinuxNamespace{Type: specs.NetworkNamespace, Path: r.network.labPath(spec.ID)}),
			oci.WithMemoryLimit(uint64(policy.MemoryBytes)),
			oci.WithPidsLimit(policy.Processes),
			oci.WithCgroup(cgroupPath(spec.ID)),
			// Los guiones de ESTE laboratorio, en un disco de solo lectura. Es
			// un dispositivo: en la máquina no hay ningún directorio del anfitrión.
			oci.WithMounts([]specs.Mount{{
				Type: "bind", Source: device, Destination: "/labs",
				Options: []string{"bind", "ro", "nosuid", "nodev"},
			}}),
			// Al final: el perfil depende de las capacidades concedidas.
			seccomp.WithDefaultProfile(),
		),
	)
	return err
}

// withImageCommand toma de la imagen su orden, entorno y directorio. No se usa
// oci.WithImageConfig porque monta el disco en el anfitrión para leer /etc.
func withImageCommand(image containerd.Image) oci.SpecOpts {
	return func(ctx context.Context, _ oci.Client, _ *containers.Container, s *oci.Spec) error {
		descriptor, err := image.Config(ctx)
		if err != nil {
			return err
		}
		raw, err := content.ReadBlob(ctx, image.ContentStore(), descriptor)
		if err != nil {
			return err
		}
		var config ocispec.Image
		if err := json.Unmarshal(raw, &config); err != nil {
			return err
		}
		s.Process.Args = append(append([]string{}, config.Config.Entrypoint...), config.Config.Cmd...)
		if len(s.Process.Args) == 0 {
			return errors.New("la imagen no tiene orden de arranque")
		}
		s.Process.Env = config.Config.Env
		if s.Process.Cwd = config.Config.WorkingDir; s.Process.Cwd == "" {
			s.Process.Cwd = "/"
		}
		return nil
	}
}

func (r *Runtime) StartLab(ctx context.Context, id string) error {
	container, err := r.client.LoadContainer(ctx, id)
	if err != nil {
		return notFound(err)
	}
	if err := r.removeTask(ctx, container); err != nil {
		return err
	}
	// Red nueva en cada arranque: Kata deja la suya hecha en el espacio de red.
	labels, err := container.Labels(ctx)
	if err != nil {
		return notFound(err)
	}
	slot, err := strconv.Atoi(labels[labelSlot])
	if err != nil {
		return fmt.Errorf("red: etiqueta %s: %w", labelSlot, err)
	}
	if err := r.network.remove(ctx, id); err != nil {
		return fmt.Errorf("red: %w", err)
	}
	if err := r.network.create(ctx, id, slot); err != nil {
		return fmt.Errorf("red: %w", err)
	}
	task, err := container.NewTask(ctx, cio.NewCreator(cio.WithStreams(nil, r.logOf(id), r.logOf(id)), cio.WithFIFODir(r.fifoDir())))
	if err != nil {
		return fmt.Errorf("arrancar la microVM: %w", err)
	}
	if err := r.confine(ctx, container, int(task.Pid())); err != nil {
		return errors.Join(fmt.Errorf("aislamiento no conforme: %w", err), r.removeTask(ctx, container))
	}
	// Hasta aquí solo ha corrido el núcleo invitado: el laboratorio arranca
	// cuando sus límites y su aislamiento ya están comprobados.
	if err := task.Start(ctx); err != nil {
		return errors.Join(err, r.removeTask(ctx, container))
	}
	_, err = container.SetLabels(ctx, map[string]string{labelStopped: ""})
	return err
}

func (r *Runtime) StopLab(ctx context.Context, id string) error {
	container, err := r.client.LoadContainer(ctx, id)
	if err != nil {
		return notFound(err)
	}
	if _, err := container.SetLabels(ctx, map[string]string{labelStopped: "true"}); err != nil {
		return err
	}
	return r.removeTask(ctx, container)
}

func (r *Runtime) removeTask(ctx context.Context, container containerd.Container) error {
	task, err := container.Task(ctx, nil)
	if errdefs.IsNotFound(err) {
		return killCgroup(container.ID())
	}
	if err != nil {
		return err
	}
	_, err = task.Delete(ctx, containerd.WithProcessKill)
	if err != nil && !errdefs.IsNotFound(err) {
		// containerd no ha podido: se mata todo el cgroup, QEMU incluido.
		return errors.Join(err, killCgroup(container.ID()))
	}
	return killCgroup(container.ID())
}

func (r *Runtime) DestroyLab(ctx context.Context, id string) error {
	container, err := r.client.LoadContainer(ctx, id)
	if err != nil && !errdefs.IsNotFound(err) {
		return err
	}
	if err == nil {
		if err := r.removeTask(ctx, container); err != nil {
			return err
		}
		if err := container.Delete(ctx, containerd.WithSnapshotCleanup); err != nil && !errdefs.IsNotFound(err) {
			return err
		}
	}
	if err := r.client.SnapshotService(snapshotter).Remove(ctx, id); err != nil && !errdefs.IsNotFound(err) {
		return err
	}
	r.mu.Lock()
	delete(r.logs, id)
	r.mu.Unlock()
	return errors.Join(killCgroup(id), r.network.remove(ctx, id))
}

func (r *Runtime) ListLabs(ctx context.Context) ([]lab.Instance, error) {
	list, err := r.client.Containers(ctx, fmt.Sprintf("labels.%q", labelOwner))
	if err != nil {
		return nil, err
	}
	out := make([]lab.Instance, 0, len(list))
	for _, container := range list {
		labels, err := container.Labels(ctx)
		if errdefs.IsNotFound(err) {
			continue // destruida entretanto
		}
		if err != nil {
			return nil, err
		}
		state, err := r.state(ctx, container, labels)
		if err != nil {
			return nil, err
		}
		// Una fecha ilegible cuenta como muy antigua: se limpia, no se conserva.
		created, _ := time.Parse(time.RFC3339, labels[labelCreated])
		out = append(out, lab.Instance{
			ID: container.ID(), Owner: labels[labelOwner], Lab: labels[labelLab],
			RequestID: labels[labelRequest], State: state, Created: created,
		})
	}
	return out, nil
}

func (r *Runtime) state(ctx context.Context, container containerd.Container, labels map[string]string) (lab.State, error) {
	down := lab.Exited
	if labels[labelStopped] != "" {
		down = lab.Stopped
	}
	task, err := container.Task(ctx, nil)
	if errdefs.IsNotFound(err) {
		return down, nil
	}
	if err != nil {
		return "", err
	}
	status, err := task.Status(ctx)
	if errdefs.IsNotFound(err) {
		return down, nil
	}
	if err != nil {
		return "", err
	}
	if status.Status == containerd.Running {
		return lab.Running, nil
	}
	return down, nil
}

func (r *Runtime) GetLabStatus(ctx context.Context, id string) (lab.State, error) {
	container, err := r.client.LoadContainer(ctx, id)
	if err != nil {
		return "", notFound(err)
	}
	labels, err := container.Labels(ctx)
	if err != nil {
		return "", notFound(err)
	}
	return r.state(ctx, container, labels)
}

// Reattach recupera, tras reiniciar el gestor, la salida de las máquinas vivas:
// sin nadie que la lea, la máquina acabaría bloqueada al escribir.
func (r *Runtime) Reattach(ctx context.Context) error {
	all, err := r.ListLabs(ctx)
	if err != nil {
		return err
	}
	for _, l := range all {
		if l.State != lab.Running {
			continue
		}
		container, err := r.client.LoadContainer(ctx, l.ID)
		if err != nil {
			return err
		}
		if _, err := container.Task(ctx, cio.NewAttach(cio.WithStreams(nil, r.logOf(l.ID), r.logOf(l.ID)))); err != nil {
			return fmt.Errorf("recuperar %s: %w", l.ID, err)
		}
		slog.Info("laboratorio recuperado", "id", l.ID, "owner", l.Owner, "lab", l.Lab)
	}
	return nil
}

func (r *Runtime) InspectLab(ctx context.Context, id string) (lab.Details, error) {
	container, err := r.client.LoadContainer(ctx, id)
	if err != nil {
		return lab.Details{}, notFound(err)
	}
	info, err := container.Info(ctx)
	if err != nil {
		return lab.Details{}, notFound(err)
	}
	state, err := r.state(ctx, container, info.Labels)
	if err != nil {
		return lab.Details{}, err
	}
	created, _ := time.Parse(time.RFC3339, info.Labels[labelCreated])
	slot, _ := strconv.Atoi(info.Labels[labelSlot])
	details := lab.Details{
		Instance: lab.Instance{ID: id, Owner: info.Labels[labelOwner], Lab: info.Labels[labelLab], State: state, Created: created},
		Runtime:  info.Runtime.Name, Address: r.network.address(slot), GatewayNS: gatewayName(id),
	}
	if state != lab.Running {
		return details, nil
	}
	task, err := container.Task(ctx, nil)
	if err != nil {
		return details, notFound(err)
	}
	vmm, err := readProcess(int(task.Pid()))
	if err != nil {
		return details, err
	}
	details.VMM, details.VMMPid, details.VMMUid = vmm.exe, int(task.Pid()), vmm.uid
	details.AppArmor, details.SeccompMode = vmm.apparmor, vmm.seccomp
	details.MemoryMax, details.CPUMax, details.PidsMax = readLimits(id)
	return details, nil
}

func (r *Runtime) GetLabLogs(_ context.Context, id string) ([]byte, error) {
	return r.logOf(id).bytes(), nil
}

// Sweep elimina lo que no pertenece a ningún contenedor conocido.
func (r *Runtime) Sweep(ctx context.Context) error {
	// Primero los recursos, después lo que se está creando y al final la lista:
	// en otro orden, una máquina que termina de crearse parecería huérfana.
	networks, groups := r.network.existing(), existingCgroups()
	r.mu.Lock()
	known := maps.Clone(r.creating)
	r.mu.Unlock()
	all, err := r.ListLabs(ctx)
	if err != nil {
		return err
	}
	for _, l := range all {
		known[l.ID] = true
	}
	var failures []error
	for _, id := range networks {
		if !known[id] {
			slog.Warn("red huérfana eliminada", "id", id)
			failures = append(failures, r.network.remove(ctx, id))
		}
	}
	for _, id := range groups {
		if !known[id] {
			slog.Warn("procesos huérfanos eliminados", "id", id)
			failures = append(failures, killCgroup(id))
		}
	}
	return errors.Join(failures...)
}

func (r *Runtime) reserve(ctx context.Context, id string) (int, error) {
	r.mu.Lock()
	defer r.mu.Unlock()
	used := map[int]bool{}
	list, err := r.client.Containers(ctx, fmt.Sprintf("labels.%q", labelOwner))
	if err != nil {
		return 0, err
	}
	for _, container := range list {
		if labels, err := container.Labels(ctx); err == nil {
			slot, _ := strconv.Atoi(labels[labelSlot])
			used[slot] = true
		}
	}
	for slot := 1; slot < 255; slot++ {
		if !used[slot] && !r.slots[slot] {
			r.slots[slot], r.creating[id] = true, true
			return slot, nil
		}
	}
	return 0, errors.New("no quedan direcciones libres")
}

func (r *Runtime) release(id string, slot int) {
	r.mu.Lock()
	defer r.mu.Unlock()
	delete(r.slots, slot)
	delete(r.creating, id)
}

func (r *Runtime) fifoDir() string { return filepath.Join(r.config.RunDir, "fifo") }

func (r *Runtime) logOf(id string) *ring {
	r.mu.Lock()
	defer r.mu.Unlock()
	if r.logs[id] == nil {
		r.logs[id] = &ring{}
	}
	return r.logs[id]
}

func notFound(err error) error {
	if errdefs.IsNotFound(err) {
		return lab.ErrNotFound
	}
	return err
}

// Capacity comprueba que queda memoria para otra máquina con margen.
func Capacity(needed int64) func() error {
	return func() error {
		raw, err := os.ReadFile("/proc/meminfo")
		if err != nil {
			return err
		}
		for line := range strings.Lines(string(raw)) {
			if fields := strings.Fields(line); len(fields) > 1 && fields[0] == "MemAvailable:" {
				kb, _ := strconv.ParseInt(fields[1], 10, 64)
				if kb<<10 < needed {
					return fmt.Errorf("quedan %d MB de memoria y hacen falta %d", kb>>10, needed>>20)
				}
				return nil
			}
		}
		return errors.New("no se puede medir la memoria")
	}
}

// ring guarda el final de la salida de una máquina. El alumno puede escribir en
// ella sin parar: ni llena el disco ni consume más que este ritmo de lectura.
type ring struct {
	mu   sync.Mutex
	data []byte
}

const (
	ringSize      = 64 << 10
	ringBytesSecs = 256 << 10
)

func (b *ring) Write(p []byte) (int, error) {
	b.mu.Lock()
	b.data = append(b.data, p...)
	if extra := len(b.data) - ringSize; extra > 0 {
		b.data = append([]byte(nil), b.data[extra:]...)
	}
	b.mu.Unlock()
	time.Sleep(time.Duration(len(p)) * time.Second / ringBytesSecs)
	return len(p), nil
}

func (b *ring) bytes() []byte {
	b.mu.Lock()
	defer b.mu.Unlock()
	return append([]byte(nil), b.data...)
}
