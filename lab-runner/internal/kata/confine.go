package kata

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"syscall"
	"time"

	containerd "github.com/containerd/containerd/v2/client"
)

const (
	cgroupRoot = "/sys/fs/cgroup"
	cgroupName = "cyberforge"
	// Memoria de QEMU y del shim, además de la de la propia microVM.
	vmmOverhead = 256 << 20
	// VMOverhead: lo que Kata añade a la memoria del laboratorio para el núcleo
	// invitado (overhead_memory en kata.toml).
	VMOverhead = 128 << 20
	diskBytes  = 50 << 20 // por segundo, en cada sentido
	diskOps    = 2000
)

func cgroupPath(id string) string { return "/" + cgroupName + "/" + id }
func cgroupDir(id string) string  { return filepath.Join(cgroupRoot, cgroupName, id) }

type process struct {
	exe, apparmor, seccomp string
	uid                    int
	capabilities           string
	cgroup                 string
}

func readProcess(pid int) (process, error) {
	var p process
	dir := fmt.Sprintf("/proc/%d/", pid)
	exe, err := os.Readlink(dir + "exe")
	if err != nil {
		return p, err
	}
	status, err := os.ReadFile(dir + "status")
	if err != nil {
		return p, err
	}
	group, err := os.ReadFile(dir + "cgroup")
	if err != nil {
		return p, err
	}
	p.exe, p.uid = exe, -1
	p.cgroup = strings.TrimSpace(strings.TrimPrefix(string(group), "0::"))
	for line := range strings.Lines(string(status)) {
		fields := strings.Fields(line)
		if len(fields) < 2 {
			continue
		}
		switch fields[0] {
		case "Uid:": // real, efectivo, guardado y de ficheros: ninguno puede ser root
			p.uid, _ = strconv.Atoi(fields[1])
			for _, value := range fields[2:] {
				if value != fields[1] {
					p.uid = 0
				}
			}
		case "CapEff:":
			p.capabilities = fields[1]
		case "Seccomp:":
			p.seccomp = fields[1]
		}
	}
	if label, err := os.ReadFile(dir + "attr/current"); err == nil {
		p.apparmor = strings.TrimSpace(strings.TrimRight(string(label), "\x00"))
	}
	return p, nil
}

// confine comprueba que la tarea es DE VERDAD una microVM sin privilegios y
// aplica en el anfitrión los límites que Kata deja sin poner.
func (r *Runtime) confine(ctx context.Context, container containerd.Container, pid int) error {
	info, err := container.Info(ctx)
	if err != nil {
		return err
	}
	if info.Runtime.Name != shimPath {
		return fmt.Errorf("el runtime es %q", info.Runtime.Name)
	}
	vmm, err := readProcess(pid)
	if err != nil {
		return err
	}
	if err := vmm.check(cgroupPath(container.ID()), r.config.AppArmor); err != nil {
		return err
	}
	spec, err := container.Spec(ctx)
	if err != nil {
		return err
	}
	millis, err := strconv.ParseInt(info.Labels[labelCPU], 10, 64)
	if err != nil || millis <= 0 || spec.Linux.Resources.Memory == nil {
		return errors.New("faltan los límites del laboratorio")
	}
	memory := *spec.Linux.Resources.Memory.Limit + VMOverhead + vmmOverhead
	return applyLimits(container.ID(), pid, memory, millis)
}

func (p process) check(cgroup, profile string) error {
	switch {
	case p.exe != vmmPath:
		return fmt.Errorf("el proceso es %q y no la microVM esperada", p.exe)
	case p.uid <= 0:
		return errors.New("el VMM corre como root")
	case strings.Trim(p.capabilities, "0") != "":
		return fmt.Errorf("el VMM tiene capacidades (%s)", p.capabilities)
	case p.seccomp != "2":
		return errors.New("el VMM no tiene filtro seccomp")
	case p.cgroup != cgroup:
		return fmt.Errorf("el VMM está en el cgroup %q", p.cgroup)
	case profile != "" && p.apparmor != profile+" (enforce)":
		return fmt.Errorf("el perfil de AppArmor es %q", p.apparmor)
	}
	return nil
}

func applyLimits(id string, pid int, memory, cpuMillis int64) error {
	dir := cgroupDir(id)
	// Los controladores deben estar activos en el grupo padre.
	if err := os.WriteFile(filepath.Join(cgroupRoot, cgroupName, "cgroup.subtree_control"), []byte("+cpu +memory +pids +io"), 0); err != nil {
		return fmt.Errorf("controladores de cgroup: %w", err)
	}
	limits := []struct{ file, value string }{
		{"memory.max", strconv.FormatInt(memory, 10)},
		{"memory.swap.max", "0"},
		{"cpu.max", fmt.Sprintf("%d 100000", cpuMillis*100)},
		{"pids.max", "256"},
	}
	for _, l := range limits {
		path := filepath.Join(dir, l.file)
		if err := os.WriteFile(path, []byte(l.value), 0); err != nil {
			return err
		}
		if got, err := os.ReadFile(path); err != nil || strings.TrimSpace(string(got)) != l.value {
			return fmt.Errorf("%s no se ha aplicado", l.file)
		}
	}
	// Ante falta de memoria, que caiga antes un laboratorio que otro servicio.
	if err := os.WriteFile(fmt.Sprintf("/proc/%d/oom_score_adj", pid), []byte("500"), 0); err != nil {
		return err
	}
	if disk, err := diskOf("/var/lib/cyberforge"); err != nil {
		slog.Warn("sin límite de velocidad de disco", "id", id, "error", err)
	} else if err := os.WriteFile(filepath.Join(dir, "io.max"),
		fmt.Appendf(nil, "%s rbps=%d wbps=%d riops=%d wiops=%d", disk, diskBytes, diskBytes, diskOps, diskOps), 0); err != nil {
		slog.Warn("sin límite de velocidad de disco", "id", id, "error", err)
	}
	return nil
}

// diskOf devuelve «mayor:menor» del disco (no de la partición) de una ruta.
func diskOf(path string) (string, error) {
	var stat syscall.Stat_t
	if err := syscall.Stat(path, &stat); err != nil {
		return "", err
	}
	major := (stat.Dev>>8)&0xfff | (stat.Dev>>32)&^0xfff
	minor := stat.Dev&0xff | (stat.Dev>>12)&^0xff
	dir, err := filepath.EvalSymlinks(fmt.Sprintf("/sys/dev/block/%d:%d", major, minor))
	if err != nil {
		return "", err
	}
	if _, err := os.Stat(filepath.Join(dir, "partition")); err == nil {
		dir = filepath.Dir(dir)
	}
	device, err := os.ReadFile(filepath.Join(dir, "dev"))
	return strings.TrimSpace(string(device)), err
}

func readLimits(id string) (memory, cpu, pids string) {
	read := func(file string) string {
		raw, _ := os.ReadFile(filepath.Join(cgroupDir(id), file))
		return strings.TrimSpace(string(raw))
	}
	return read("memory.max"), read("cpu.max"), read("pids.max")
}

// killCgroup termina todo lo que quede de una máquina, aunque containerd haya
// perdido la pista, y elimina su grupo.
func killCgroup(id string) error {
	dir := cgroupDir(id)
	err := os.WriteFile(filepath.Join(dir, "cgroup.kill"), []byte("1"), 0)
	if errors.Is(err, os.ErrNotExist) {
		return nil
	}
	if err != nil {
		return err
	}
	for range 50 {
		if err = syscall.Rmdir(dir); err == nil || errors.Is(err, os.ErrNotExist) {
			return nil
		}
		time.Sleep(100 * time.Millisecond)
	}
	return fmt.Errorf("el cgroup de %s no se vacía: %w", id, err)
}

func existingCgroups() []string { return labEntries(filepath.Join(cgroupRoot, cgroupName), "") }

// labEntries lista los identificadores de las entradas «<prefijo>lab-…».
func labEntries(dir, prefix string) (ids []string) {
	entries, _ := os.ReadDir(dir)
	for _, entry := range entries {
		if id, found := strings.CutPrefix(entry.Name(), prefix); found && strings.HasPrefix(id, "lab-") {
			ids = append(ids, id)
		}
	}
	return ids
}
