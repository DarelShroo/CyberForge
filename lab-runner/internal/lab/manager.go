package lab

import (
	"context"
	"crypto/rand"
	"encoding/hex"
	"errors"
	"fmt"
	"log/slog"
	"net"
	"sync"
	"time"
)

type Limits struct {
	MaxActive int
	Idle      time.Duration
	MaxAge    time.Duration
	// CheckCapacity impide crear máquinas que el anfitrión no puede sostener.
	CheckCapacity func() error
}

// Manager aplica propiedad, cuotas y ciclo de vida. Cada alumno tiene como
// mucho UNA máquina.
type Manager struct {
	runtime Runtime
	limits  Limits
	exists  func(lab string) bool
	now     func() time.Time

	mu       sync.Mutex
	owners   map[string]*ownerLock
	pending  map[string]bool // máquinas creándose: cuentan para el máximo
	lastUsed map[string]time.Time
}

type ownerLock struct {
	sync.Mutex
	waiting int
}

func NewManager(runtime Runtime, limits Limits, exists func(string) bool) *Manager {
	if limits.CheckCapacity == nil {
		limits.CheckCapacity = func() error { return nil }
	}
	return &Manager{
		runtime: runtime, limits: limits, exists: exists, now: time.Now,
		owners: map[string]*ownerLock{}, pending: map[string]bool{}, lastUsed: map[string]time.Time{},
	}
}

// lockOwner serializa las operaciones de un mismo alumno sin frenar a los demás.
func (m *Manager) lockOwner(owner string) (unlock func()) {
	m.mu.Lock()
	lock := m.owners[owner]
	if lock == nil {
		lock = &ownerLock{}
		m.owners[owner] = lock
	}
	lock.waiting++
	m.mu.Unlock()
	lock.Lock()
	return func() {
		lock.Unlock()
		m.mu.Lock()
		defer m.mu.Unlock()
		if lock.waiting--; lock.waiting == 0 {
			delete(m.owners, owner)
		}
	}
}

func newID() string {
	var b [8]byte
	rand.Read(b[:])
	return "lab-" + hex.EncodeToString(b[:])
}

// Create da al alumno una máquina NUEVA y destruye la anterior. Repetir la
// misma petición (requestID) devuelve la que ya se creó.
func (m *Manager) Create(ctx context.Context, owner, labID, requestID string) (Instance, error) {
	if !m.exists(labID) {
		return Instance{}, ErrNotFound
	}
	defer m.lockOwner(owner)()

	all, err := m.runtime.ListLabs(ctx)
	if err != nil {
		return Instance{}, err
	}
	for _, previous := range all {
		if previous.Owner != owner {
			continue
		}
		if requestID != "" && previous.RequestID == requestID && previous.State == Running {
			return previous, nil
		}
		if err := m.destroy(ctx, previous, "máquina nueva"); err != nil {
			return Instance{}, err
		}
	}

	spec := Spec{
		ID: newID(), Owner: owner, Lab: labID, RequestID: requestID,
		Created: m.now().UTC().Truncate(time.Second), Policy: PolicyFor(labID),
	}
	if err := m.reserve(ctx, spec.ID); err != nil {
		return Instance{}, err
	}
	defer m.release(spec.ID)

	started := m.now()
	err = m.runtime.CreateLab(ctx, spec)
	if err == nil {
		err = m.runtime.StartLab(ctx, spec.ID)
	}
	if err != nil {
		// Sin alternativa: si no arranca aislada, no arranca.
		cleanup, cancel := context.WithTimeout(context.WithoutCancel(ctx), 60*time.Second)
		defer cancel()
		return Instance{}, errors.Join(fmt.Errorf("crear %s: %w", spec.ID, err), m.runtime.DestroyLab(cleanup, spec.ID))
	}
	m.use(spec.ID)
	slog.Info("laboratorio creado", "id", spec.ID, "owner", owner, "lab", labID, "ms", m.now().Sub(started).Milliseconds())
	return Instance{ID: spec.ID, Owner: owner, Lab: labID, State: Running, Created: spec.Created}, nil
}

// reserve ocupa una plaza de forma atómica: dos alumnos a la vez no pueden
// quedarse la última.
func (m *Manager) reserve(ctx context.Context, id string) error {
	m.mu.Lock()
	defer m.mu.Unlock()
	all, err := m.runtime.ListLabs(ctx)
	if err != nil {
		return err
	}
	active := len(m.pending)
	for _, l := range all {
		if l.State == Running && !m.pending[l.ID] {
			active++
		}
	}
	if active >= m.limits.MaxActive {
		return fmt.Errorf("%w: hay %d en uso y el máximo es %d. Inténtalo en unos minutos", ErrFull, active, m.limits.MaxActive)
	}
	if err := m.limits.CheckCapacity(); err != nil {
		return fmt.Errorf("%w: %v", ErrFull, err)
	}
	m.pending[id] = true
	return nil
}

func (m *Manager) release(id string) {
	m.mu.Lock()
	defer m.mu.Unlock()
	delete(m.pending, id)
}

func (m *Manager) use(id string) {
	m.mu.Lock()
	defer m.mu.Unlock()
	m.lastUsed[id] = m.now()
}

func (m *Manager) List(ctx context.Context) ([]Instance, error) { return m.runtime.ListLabs(ctx) }

// Get devuelve la máquina solo si es de ese alumno. Una ajena no se distingue
// de una que no existe.
func (m *Manager) Get(ctx context.Context, owner, id string) (Instance, error) {
	all, err := m.runtime.ListLabs(ctx)
	if err != nil {
		return Instance{}, err
	}
	for _, l := range all {
		if l.ID == id && l.Owner == owner {
			return l, nil
		}
	}
	return Instance{}, ErrNotFound
}

// owned ejecuta fn con la máquina bloqueada y comprobada su propiedad.
func (m *Manager) owned(ctx context.Context, owner, id string, fn func(Instance) error) error {
	defer m.lockOwner(owner)()
	l, err := m.Get(ctx, owner, id)
	if err != nil {
		return err
	}
	return fn(l)
}

func (m *Manager) Touch(ctx context.Context, owner, id string) error {
	l, err := m.Get(ctx, owner, id)
	if err != nil {
		return err
	}
	if l.State != Running {
		return ErrNotFound
	}
	m.use(id)
	return nil
}

func (m *Manager) Stop(ctx context.Context, owner, id string) error {
	return m.owned(ctx, owner, id, func(l Instance) error {
		if l.State != Running {
			return nil
		}
		m.use(id)
		slog.Info("laboratorio parado", "id", id, "owner", owner, "lab", l.Lab)
		return m.runtime.StopLab(ctx, id)
	})
}

func (m *Manager) Start(ctx context.Context, owner, id string) error {
	return m.owned(ctx, owner, id, func(l Instance) error { return m.start(ctx, l) })
}

func (m *Manager) start(ctx context.Context, l Instance) error {
	if l.State == Running {
		return nil
	}
	if err := m.reserve(ctx, l.ID); err != nil {
		return err
	}
	defer m.release(l.ID)
	m.use(l.ID)
	slog.Info("laboratorio arrancado", "id", l.ID, "owner", l.Owner, "lab", l.Lab)
	return m.runtime.StartLab(ctx, l.ID)
}

func (m *Manager) Restart(ctx context.Context, owner, id string) error {
	return m.owned(ctx, owner, id, func(l Instance) error {
		if err := m.runtime.StopLab(ctx, id); err != nil {
			return err
		}
		l.State = Stopped
		return m.start(ctx, l)
	})
}

// Destroy es idempotente: destruir algo que ya no existe no es un error.
func (m *Manager) Destroy(ctx context.Context, owner, id string) error {
	err := m.owned(ctx, owner, id, func(l Instance) error { return m.destroy(ctx, l, "a petición") })
	if errors.Is(err, ErrNotFound) {
		return nil
	}
	return err
}

func (m *Manager) destroy(ctx context.Context, l Instance, reason string) error {
	if err := m.runtime.DestroyLab(ctx, l.ID); err != nil {
		return fmt.Errorf("destruir %s: %w", l.ID, err)
	}
	m.mu.Lock()
	delete(m.lastUsed, l.ID)
	m.mu.Unlock()
	slog.Info("laboratorio destruido", "id", l.ID, "owner", l.Owner, "lab", l.Lab, "reason", reason)
	return nil
}

func (m *Manager) Logs(ctx context.Context, owner, id string) ([]byte, error) {
	if _, err := m.Get(ctx, owner, id); err != nil {
		return nil, err
	}
	return m.runtime.GetLabLogs(ctx, id)
}

func (m *Manager) Inspect(ctx context.Context, owner, id string) (Details, error) {
	if _, err := m.Get(ctx, owner, id); err != nil {
		return Details{}, err
	}
	return m.runtime.InspectLab(ctx, id)
}

func (m *Manager) DialAgent(ctx context.Context, owner, id string) (net.Conn, error) {
	l, err := m.Get(ctx, owner, id)
	if err != nil {
		return nil, err
	}
	if l.State != Running {
		return nil, ErrNotFound
	}
	return m.runtime.DialAgent(ctx, id)
}

// Reap destruye lo inactivo, lo que supera su tiempo máximo y lo que terminó
// solo, y después lo que no pertenezca a ninguna máquina. Tras reiniciar el
// gestor, las máquinas vivas se conservan y su inactividad empieza a contar.
func (m *Manager) Reap(ctx context.Context) error {
	all, err := m.runtime.ListLabs(ctx)
	if err != nil {
		return err
	}
	var failures []error
	for _, l := range all {
		if reason := m.expired(l); reason != "" {
			failures = append(failures, m.reapOne(ctx, l, reason))
		}
	}
	return errors.Join(append(failures, m.runtime.Sweep(ctx))...)
}

func (m *Manager) expired(l Instance) string {
	m.mu.Lock()
	defer m.mu.Unlock()
	if m.pending[l.ID] {
		return ""
	}
	if _, seen := m.lastUsed[l.ID]; !seen {
		m.lastUsed[l.ID] = m.now()
	}
	switch {
	case l.State == Exited:
		return "terminó sola"
	case m.now().Sub(l.Created) > m.limits.MaxAge:
		return "tiempo máximo"
	case m.now().Sub(m.lastUsed[l.ID]) > m.limits.Idle:
		return "inactividad"
	}
	return ""
}

func (m *Manager) reapOne(ctx context.Context, l Instance, reason string) error {
	defer m.lockOwner(l.Owner)()
	// Puede haber cambiado mientras se esperaba el turno.
	current, err := m.Get(ctx, l.Owner, l.ID)
	if errors.Is(err, ErrNotFound) {
		return nil
	}
	if err != nil {
		return err
	}
	if m.expired(current) == "" {
		return nil
	}
	return m.destroy(ctx, current, reason)
}

// DestroyOlderThan lo usa el barrendero cuando el gestor no responde.
func (m *Manager) DestroyOlderThan(ctx context.Context, age time.Duration) error {
	all, err := m.runtime.ListLabs(ctx)
	if err != nil {
		return err
	}
	var failures []error
	for _, l := range all {
		if m.now().Sub(l.Created) >= age {
			failures = append(failures, m.destroy(ctx, l, "barrido sin gestor"))
		}
	}
	return errors.Join(append(failures, m.runtime.Sweep(ctx))...)
}
