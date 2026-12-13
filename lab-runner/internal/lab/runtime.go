// Package lab decide quién puede hacer qué con cada máquina de laboratorio. No
// sabe con qué se ejecutan: eso lo hace un Runtime (ver internal/kata).
package lab

import (
	"context"
	"errors"
	"net"
	"time"
)

type State string

const (
	Running State = "running"
	// Stopped: parada a propósito; conserva su disco y se puede volver a arrancar.
	Stopped State = "stopped"
	// Exited: terminó por su cuenta (p. ej. el alumno mató el agente).
	Exited State = "exited"
)

var (
	ErrNotFound = errors.New("laboratorio no encontrado")
	// ErrFull lleva un mensaje para la persona.
	ErrFull = errors.New("no caben más laboratorios")
)

// Spec es todo lo que se puede pedir al crear una máquina. Imagen, montajes,
// capacidades y límites no están aquí a propósito: los fija el servidor.
type Spec struct {
	ID        string
	Owner     string
	Lab       string
	RequestID string
	Created   time.Time
	Policy    Policy
}

type Instance struct {
	ID        string    `json:"id"`
	Owner     string    `json:"owner"`
	Lab       string    `json:"lab"`
	State     State     `json:"state"`
	Created   time.Time `json:"created"`
	RequestID string    `json:"-"`
}

// Details es el aislamiento EFECTIVO, leído del sistema y no de la configuración.
type Details struct {
	Instance
	Runtime     string `json:"runtime"`
	VMM         string `json:"vmm"`
	VMMPid      int    `json:"vmmPid"`
	VMMUid      int    `json:"vmmUid"`
	MemoryMax   string `json:"memoryMax"`
	CPUMax      string `json:"cpuMax"`
	PidsMax     string `json:"pidsMax"`
	Address     string `json:"address"`
	GatewayNS   string `json:"gatewayNamespace"`
	AppArmor    string `json:"apparmor"`
	SeccompMode string `json:"seccomp"`
}

// Runtime ejecuta las máquinas. Todas las operaciones de destrucción son
// idempotentes: repetirlas, o hacerlas sobre algo que no existe, no es un error.
type Runtime interface {
	// CreateLab prepara la máquina (disco, red, configuración) sin arrancarla.
	CreateLab(ctx context.Context, spec Spec) error
	// StartLab la arranca y comprueba su aislamiento; si no es el exigido, la
	// destruye y devuelve un error. No existe un modo alternativo de ejecución.
	StartLab(ctx context.Context, id string) error
	StopLab(ctx context.Context, id string) error
	DestroyLab(ctx context.Context, id string) error
	GetLabStatus(ctx context.Context, id string) (State, error)
	GetLabLogs(ctx context.Context, id string) ([]byte, error)
	ListLabs(ctx context.Context) ([]Instance, error)
	InspectLab(ctx context.Context, id string) (Details, error)
	// DialAgent conecta con el agente de la máquina, y con nada más.
	DialAgent(ctx context.Context, id string) (net.Conn, error)
	// Sweep elimina redes, procesos y discos que no pertenecen a ninguna máquina.
	Sweep(ctx context.Context) error
}
