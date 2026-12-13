package lab

import (
	"context"
	"errors"
	"net"
	"sync"
	"sync/atomic"
	"testing"
	"time"
)

// fakeRuntime guarda las máquinas en memoria y cuenta lo que se le pide.
type fakeRuntime struct {
	mu        sync.Mutex
	labs      map[string]Instance
	startErr  error
	delay     time.Duration
	destroyed atomic.Int32
	sweeps    atomic.Int32
	agent     func() net.Conn
}

func newFake() *fakeRuntime { return &fakeRuntime{labs: map[string]Instance{}} }

func (f *fakeRuntime) set(id string, change func(*Instance)) error {
	f.mu.Lock()
	defer f.mu.Unlock()
	l, ok := f.labs[id]
	if !ok {
		return ErrNotFound
	}
	change(&l)
	f.labs[id] = l
	return nil
}
func (f *fakeRuntime) CreateLab(_ context.Context, s Spec) error {
	time.Sleep(f.delay)
	f.mu.Lock()
	defer f.mu.Unlock()
	f.labs[s.ID] = Instance{ID: s.ID, Owner: s.Owner, Lab: s.Lab, State: Exited, Created: s.Created, RequestID: s.RequestID}
	return nil
}
func (f *fakeRuntime) StartLab(_ context.Context, id string) error {
	if f.startErr != nil {
		return f.startErr
	}
	return f.set(id, func(l *Instance) { l.State = Running })
}
func (f *fakeRuntime) StopLab(_ context.Context, id string) error {
	return f.set(id, func(l *Instance) { l.State = Stopped })
}
func (f *fakeRuntime) DestroyLab(_ context.Context, id string) error {
	f.mu.Lock()
	defer f.mu.Unlock()
	if _, ok := f.labs[id]; ok {
		f.destroyed.Add(1)
	}
	delete(f.labs, id)
	return nil
}
func (f *fakeRuntime) ListLabs(context.Context) ([]Instance, error) {
	f.mu.Lock()
	defer f.mu.Unlock()
	var out []Instance
	for _, l := range f.labs {
		out = append(out, l)
	}
	return out, nil
}
func (f *fakeRuntime) GetLabStatus(_ context.Context, id string) (s State, err error) {
	err = f.set(id, func(l *Instance) { s = l.State })
	return
}
func (f *fakeRuntime) GetLabLogs(context.Context, string) ([]byte, error) {
	return []byte("salida"), nil
}
func (f *fakeRuntime) InspectLab(_ context.Context, id string) (d Details, err error) {
	err = f.set(id, func(l *Instance) { d.Instance = *l })
	return
}
func (f *fakeRuntime) DialAgent(context.Context, string) (net.Conn, error) {
	if f.agent == nil {
		return nil, errors.New("sin agente")
	}
	return f.agent(), nil
}
func (f *fakeRuntime) Sweep(context.Context) error { f.sweeps.Add(1); return nil }

const (
	ana = "aaaaaaaaaaaaaaaaaaaaaaaa"
	bea = "bbbbbbbbbbbbbbbbbbbbbbbb"
)

func setup(max int) (*fakeRuntime, *Manager) {
	f := newFake()
	return f, NewManager(f, Limits{MaxActive: max, Idle: 30 * time.Minute, MaxAge: 4 * time.Hour},
		func(lab string) bool { return lab == "uno" || lab == "dos" })
}

func create(t *testing.T, m *Manager, owner string) Instance {
	t.Helper()
	l, err := m.Create(t.Context(), owner, "uno", "")
	if err != nil {
		t.Fatal(err)
	}
	return l
}

func TestCadaAlumnoTieneComoMuchoUnaMaquina(t *testing.T) {
	f, m := setup(8)
	first := create(t, m, ana)
	other := create(t, m, bea)
	second := create(t, m, ana)
	if first.ID == second.ID {
		t.Fatal("debe ser una máquina nueva")
	}
	if _, err := m.Get(t.Context(), ana, first.ID); !errors.Is(err, ErrNotFound) {
		t.Fatal("la anterior debe desaparecer")
	}
	if _, err := m.Get(t.Context(), bea, other.ID); err != nil {
		t.Fatal("la de otro alumno no se toca")
	}
	if len(f.labs) != 2 {
		t.Fatalf("hay %d máquinas", len(f.labs))
	}
}

func TestCrearALaVezNoDejaMaquinasDeMas(t *testing.T) {
	f, m := setup(8)
	f.delay = 5 * time.Millisecond
	var wg sync.WaitGroup
	for range 10 {
		wg.Go(func() { _, _ = m.Create(context.Background(), ana, "uno", "") })
	}
	wg.Wait()
	if len(f.labs) != 1 || len(m.owners) != 0 || len(m.pending) != 0 {
		t.Fatalf("máquinas %d, bloqueos %d, pendientes %d", len(f.labs), len(m.owners), len(m.pending))
	}
}

func TestElMaximoSeRespetaConPeticionesSimultaneas(t *testing.T) {
	f, m := setup(3)
	f.delay = 5 * time.Millisecond
	var wg sync.WaitGroup
	var full atomic.Int32
	for i := range 20 {
		wg.Go(func() {
			owner := ana[:22] + string(rune('a'+i%6)) + string(rune('0'+i%10))
			if _, err := m.Create(context.Background(), owner, "uno", ""); errors.Is(err, ErrFull) {
				full.Add(1)
			}
		})
	}
	wg.Wait()
	if len(f.labs) != 3 || full.Load() == 0 {
		t.Fatalf("hay %d máquinas y %d rechazos", len(f.labs), full.Load())
	}
}

func TestRepetirLaMismaPeticionDevuelveLaMismaMaquina(t *testing.T) {
	f, m := setup(8)
	const request = "0f8fad5b-d9cb-469f-a165-70867728950e"
	a, _ := m.Create(t.Context(), ana, "uno", request)
	b, err := m.Create(t.Context(), ana, "uno", request)
	if err != nil || a.ID != b.ID || f.destroyed.Load() != 0 {
		t.Fatalf("%v %v %v", a.ID, b.ID, err)
	}
}

func TestSiNoArrancaAisladaNoQuedaNada(t *testing.T) {
	f, m := setup(1)
	f.startErr = errors.New("sin /dev/kvm")
	if _, err := m.Create(t.Context(), ana, "uno", ""); !errors.Is(err, f.startErr) {
		t.Fatal(err)
	}
	if len(f.labs) != 0 {
		t.Fatal("queda una máquina a medias")
	}
	f.startErr = nil
	create(t, m, ana) // y la plaza queda libre
}

func TestLoAjenoNoExiste(t *testing.T) {
	f, m := setup(8)
	l := create(t, m, ana)
	ctx := t.Context()
	for name, err := range map[string]error{
		"parar": m.Stop(ctx, bea, l.ID), "arrancar": m.Start(ctx, bea, l.ID),
		"reiniciar": m.Restart(ctx, bea, l.ID), "actividad": m.Touch(ctx, bea, l.ID),
	} {
		if !errors.Is(err, ErrNotFound) {
			t.Errorf("%s: %v", name, err)
		}
	}
	if _, err := m.Logs(ctx, bea, l.ID); !errors.Is(err, ErrNotFound) {
		t.Error("registros")
	}
	if _, err := m.Inspect(ctx, bea, l.ID); !errors.Is(err, ErrNotFound) {
		t.Error("detalle")
	}
	if _, err := m.DialAgent(ctx, bea, l.ID); !errors.Is(err, ErrNotFound) {
		t.Error("agente")
	}
	if err := m.Destroy(ctx, bea, l.ID); err != nil || f.destroyed.Load() != 0 {
		t.Error("destruir lo ajeno no hace nada")
	}
	if f.labs[l.ID].State != Running {
		t.Error("la máquina ha cambiado")
	}
}

func TestPararArrancarYDestruirSonIdempotentes(t *testing.T) {
	f, m := setup(1)
	l := create(t, m, ana)
	ctx := t.Context()
	for _, step := range []struct {
		name string
		fn   func(context.Context, string, string) error
		want State
	}{{"parar", m.Stop, Stopped}, {"parar", m.Stop, Stopped}, {"arrancar", m.Start, Running}, {"arrancar", m.Start, Running}, {"reiniciar", m.Restart, Running}} {
		if err := step.fn(ctx, ana, l.ID); err != nil || f.labs[l.ID].State != step.want {
			t.Fatalf("%s: %v %v", step.name, err, f.labs[l.ID].State)
		}
	}
	for range 2 {
		if err := m.Destroy(ctx, ana, l.ID); err != nil {
			t.Fatal(err)
		}
	}
}

func TestArrancarUnaParadaTambienCuentaParaElMaximo(t *testing.T) {
	_, m := setup(1)
	l := create(t, m, ana)
	_ = m.Stop(t.Context(), ana, l.ID)
	create(t, m, bea)
	if err := m.Start(t.Context(), ana, l.ID); !errors.Is(err, ErrFull) {
		t.Fatal(err)
	}
}

func TestLimpieza(t *testing.T) {
	f, m := setup(8)
	now := time.Now()
	m.now = func() time.Time { return now }
	idle, dead, used := create(t, m, ana), create(t, m, bea), create(t, m, ana[:23]+"c")
	_ = f.set(dead.ID, func(l *Instance) { l.State = Exited })
	now = now.Add(29 * time.Minute)
	_ = m.Touch(t.Context(), used.Owner, used.ID)
	now = now.Add(2 * time.Minute)
	if err := m.Reap(t.Context()); err != nil {
		t.Fatal(err)
	}
	if _, ok := f.labs[idle.ID]; ok {
		t.Error("sigue la inactiva")
	}
	if _, ok := f.labs[dead.ID]; ok {
		t.Error("sigue la que terminó sola")
	}
	if _, ok := f.labs[used.ID]; !ok {
		t.Error("se ha destruido una en uso")
	}
	if f.sweeps.Load() != 1 {
		t.Error("no se han buscado huérfanos")
	}
	// El tiempo máximo se aplica aunque haya actividad.
	for range 9 {
		now = now.Add(25 * time.Minute)
		_ = m.Touch(t.Context(), used.Owner, used.ID)
	}
	_ = m.Reap(t.Context())
	if len(f.labs) != 0 {
		t.Error("supera el tiempo máximo")
	}
}

func TestUnGestorNuevoConservaLasMaquinasVivas(t *testing.T) {
	f, m := setup(8)
	l := create(t, m, ana)
	again := NewManager(f, m.limits, m.exists)
	if err := again.Reap(t.Context()); err != nil || len(f.labs) != 1 {
		t.Fatal("se ha perdido", err)
	}
	if err := again.Touch(t.Context(), ana, l.ID); err != nil {
		t.Fatal(err)
	}
}

func TestSinMemoriaNoSeCrea(t *testing.T) {
	_, m := setup(8)
	m.limits.CheckCapacity = func() error { return errors.New("sin memoria") }
	if _, err := m.Create(t.Context(), ana, "uno", ""); !errors.Is(err, ErrFull) {
		t.Fatal(err)
	}
}
