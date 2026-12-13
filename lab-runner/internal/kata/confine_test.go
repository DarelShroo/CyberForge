package kata

import (
	"os"
	"strings"
	"testing"
)

func TestSoloSeAceptaUnaMicroVMSinPrivilegios(t *testing.T) {
	good := process{exe: vmmPath, uid: 1001, capabilities: "0000000000000000", seccomp: "2", cgroup: "/cyberforge/lab-x", apparmor: "cyberforge-qemu (enforce)"}
	if err := good.check("/cyberforge/lab-x", "cyberforge-qemu"); err != nil {
		t.Fatal(err)
	}
	for name, change := range map[string]func(*process){
		"un contenedor convencional": func(p *process) { p.exe = "/usr/bin/tini" },
		"otro QEMU":                  func(p *process) { p.exe = "/usr/bin/qemu-system-x86_64" },
		"root":                       func(p *process) { p.uid = 0 },
		"usuario desconocido":        func(p *process) { p.uid = -1 },
		"con capacidades":            func(p *process) { p.capabilities = "0000000000200000" },
		"sin seccomp":                func(p *process) { p.seccomp = "0" },
		"fuera de su cgroup":         func(p *process) { p.cgroup = "/" },
		"AppArmor en modo queja":     func(p *process) { p.apparmor = "cyberforge-qemu (complain)" },
		"sin AppArmor":               func(p *process) { p.apparmor = "unconfined" },
	} {
		bad := good
		change(&bad)
		if bad.check("/cyberforge/lab-x", "cyberforge-qemu") == nil {
			t.Errorf("se acepta %s", name)
		}
	}
}

func TestLeeElProcesoReal(t *testing.T) {
	p, err := readProcess(os.Getpid())
	if err != nil || p.uid != os.Getuid() || p.exe == "" || p.seccomp == "" {
		t.Fatalf("%+v %v", p, err)
	}
}

func TestLaSalidaGuardadaTieneTope(t *testing.T) {
	var b ring
	for range 5 {
		_, _ = b.Write([]byte(strings.Repeat("a", 32<<10)))
	}
	_, _ = b.Write([]byte("fin"))
	if got := b.bytes(); len(got) != ringSize || !strings.HasSuffix(string(got), "fin") {
		t.Fatal(len(got))
	}
}

func TestElContenidoNoAdmiteEnlaces(t *testing.T) {
	from, to := t.TempDir(), t.TempDir()
	_ = os.WriteFile(from+"/a.sh", []byte("x"), 0o755)
	if _, err := copyTree(from, to, &strings.Builder{}, "x"); err != nil {
		t.Fatal(err)
	}
	_ = os.Symlink("/etc/shadow", from+"/b")
	if _, err := copyTree(from, to, &strings.Builder{}, "x"); err == nil {
		t.Fatal("se ha copiado un enlace")
	}
}
