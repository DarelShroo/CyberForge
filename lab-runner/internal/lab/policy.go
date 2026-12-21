package lab

import (
	"os"
	"path/filepath"
	"regexp"
	"slices"
)

// Policy es lo que recibe una máquina según su laboratorio. Está en el código y
// no en content/: quien edita contenido no puede conceder privilegios.
//
// No hay opción de salida a Internet porque ninguno de los laboratorios la
// necesita: añadirla exige cambiar el código y las pruebas, no un ajuste.
type Policy struct {
	// Capabilities dentro del contenedor, que a su vez está dentro de la microVM.
	Capabilities []string
	MemoryBytes  int64
	// CPU en milésimas de núcleo.
	CPUMillis int64
	Processes int64
}

// sshd, la administración de cuentas y de permisos que se practica, y poco más.
var baseCapabilities = []string{
	"CAP_CHOWN", "CAP_DAC_OVERRIDE", "CAP_FOWNER", "CAP_FSETID", "CAP_KILL",
	"CAP_SETUID", "CAP_SETGID", "CAP_NET_BIND_SERVICE", "CAP_SYS_CHROOT", "CAP_AUDIT_WRITE",
}

// Capacidades de red, solo para los ejercicios que las usan. Actúan sobre el
// núcleo de la propia microVM, no sobre el del anfitrión.
var extraCapabilities = map[string][]string{
	// Escriben reglas de nftables.
	"analisis-registros-ddos": {"CAP_NET_ADMIN"},
	"auditoria-decalogo":      {"CAP_NET_ADMIN"},
	"cortafuegos-dmz":         {"CAP_NET_ADMIN"},
	"recuperacion-ransomware": {"CAP_NET_ADMIN"},
	"superficie-hids-copias":  {"CAP_NET_ADMIN"},
	// Red simulada en una interfaz propia, y nmap.
	"auditoria-red-interna": {"CAP_NET_ADMIN", "CAP_NET_RAW"},
	// Red solo-anfitrión simulada en un puente (eth1), regla de nftables
	// para ocultar el agente y nmap -sn desde la «Kali».
	"isolated-lab-kali-dc1": {"CAP_NET_ADMIN", "CAP_NET_RAW"},
	// Captura con tcpdump en la interfaz local.
	"app-movil-gastos": {"CAP_NET_RAW"},
}

func PolicyFor(lab string) Policy {
	return Policy{
		Capabilities: slices.Concat(baseCapabilities, extraCapabilities[lab]),
		MemoryBytes:  256 << 20,
		CPUMillis:    500,
		Processes:    256,
	}
}

var labName = regexp.MustCompile(`^[a-z0-9][a-z0-9-]{0,63}$`)

// Exists indica si el laboratorio existe en el contenido instalado.
func Exists(contentDir, lab string) bool {
	if !labName.MatchString(lab) {
		return false
	}
	info, err := os.Lstat(filepath.Join(contentDir, lab, "runtime", "setup.sh"))
	return err == nil && info.Mode().IsRegular()
}
