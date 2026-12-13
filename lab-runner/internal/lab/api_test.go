package lab

import (
	"bufio"
	"io"
	"net"
	"net/http"
	"net/http/httptest"
	"os"
	"path/filepath"
	"slices"
	"strings"
	"testing"
)

const token = "0123456789abcdef0123456789abcdef"

func request(t *testing.T, h http.Handler, method, path, owner, body string, auth ...string) *httptest.ResponseRecorder {
	t.Helper()
	r := httptest.NewRequest(method, path, strings.NewReader(body))
	header := "Bearer " + token
	if len(auth) > 0 {
		header = auth[0]
	}
	r.Header.Set("Authorization", header)
	r.Header.Set(ownerHeader, owner)
	w := httptest.NewRecorder()
	h.ServeHTTP(w, r)
	return w
}

func TestSinTokenNoHayNada(t *testing.T) {
	_, m := setup(8)
	h := NewAPI(m, token)
	for _, auth := range []string{"", "Bearer ", "Bearer " + token[:31], "Basic " + token} {
		if w := request(t, h, "GET", "/v1/labs", ana, "", auth); w.Code != 401 {
			t.Errorf("%q: %d", auth, w.Code)
		}
	}
	if w := request(t, h, "GET", "/health", "", "", ""); w.Code != 200 || strings.TrimSpace(w.Body.String()) != `{"ok":true}` {
		t.Error("salud")
	}
}

func TestCrearSoloAdmiteAlumnoYLaboratorio(t *testing.T) {
	f, m := setup(8)
	h := NewAPI(m, token)
	for body, want := range map[string]int{
		`{"owner":"` + ana + `","lab":"uno"}`:                      201,
		`{"owner":"` + ana + `","lab":"no-existe"}`:                404,
		`{"owner":"` + ana + `","lab":"../../etc"}`:                404,
		`{"owner":"` + ana + `","lab":"uno","image":"otra"}`:       400,
		`{"owner":"` + ana + `","lab":"uno","privileged":true}`:    400,
		`{"owner":"` + ana + `","lab":"uno","mounts":["/:/host"]}`: 400,
		`{"owner":"` + ana + `","lab":"uno","requestId":"x; rm"}`:  400,
		`{"owner":"../../x","lab":"uno"}`:                          400,
		`{"owner":"","lab":"uno"}`:                                 400,
		`no es json`:                                               400,
		`{"owner":"` + strings.Repeat("a", maxRequest) + `"}`:      400,
	} {
		if w := request(t, h, "POST", "/v1/labs", "", body); w.Code != want {
			t.Errorf("%.80s: %d, se esperaba %d", body, w.Code, want)
		}
	}
	if len(f.labs) != 1 {
		t.Errorf("hay %d máquinas", len(f.labs))
	}
}

func TestLaAPIExigeSerElDueno(t *testing.T) {
	f, m := setup(8)
	h := NewAPI(m, token)
	l := create(t, m, ana)
	path := "/v1/labs/" + l.ID
	for _, owner := range []string{bea, "", "*", ana + "x"} {
		for _, r := range [][2]string{{"GET", ""}, {"GET", "/logs"}, {"POST", "/stop"}, {"POST", "/start"}, {"POST", "/restart"}, {"POST", "/touch"}, {"GET", "/agent/health"}, {"POST", "/agent/exec"}} {
			if w := request(t, h, r[0], path+r[1], owner, "{}"); w.Code != 404 {
				t.Errorf("%q %v: %d", owner, r, w.Code)
			}
		}
		request(t, h, "DELETE", path, owner, "")
	}
	if f.labs[l.ID].State != Running {
		t.Fatal("la máquina ha cambiado")
	}
	if w := request(t, h, "GET", path, ana, ""); w.Code != 200 {
		t.Fatal(w.Code)
	}
}

// serveAgent responde una vez con lo que escribiría una máquina manipulada.
func serveAgent(answer string, seen chan<- string) func() net.Conn {
	return func() net.Conn {
		client, server := net.Pipe()
		go func() {
			defer server.Close()
			r, err := http.ReadRequest(bufio.NewReader(server))
			if err != nil {
				return
			}
			body, _ := io.ReadAll(r.Body)
			if seen != nil {
				seen <- r.Method + " " + r.URL.String() + " " + r.Header.Get("Authorization") + " " + string(body)
			}
			_, _ = io.WriteString(server, answer)
		}()
		return client
	}
}

func TestElAgenteSoloRecibeRutasConocidasYSinSecretos(t *testing.T) {
	f, m := setup(8)
	h := NewAPI(m, token)
	path := "/v1/labs/" + create(t, m, ana).ID + "/agent"
	seen := make(chan string, 1)
	f.agent = serveAgent("HTTP/1.1 200 OK\r\nContent-Length: 2\r\nSet-Cookie: x=1\r\nX-Malo: 1\r\n\r\n{}", seen)
	w := request(t, h, "POST", path+"/exec", ana, `{"command":"id"}`)
	if got := <-seen; w.Code != 200 || got != `POST /exec  {"command":"id"}` {
		t.Errorf("%d %q", w.Code, got)
	}
	if w.Header().Get("Set-Cookie")+w.Header().Get("X-Malo") != "" {
		t.Error("pasan cabeceras de la máquina")
	}
	f.agent = func() net.Conn { t.Error("se ha llegado al agente"); return nil }
	for _, r := range [][2]string{
		{"GET", "/exec"}, {"POST", "/health"}, {"POST", "/otra"}, {"GET", "/term/" + strings.Repeat("a", 32) + "/output?since=0&x=1"},
		{"GET", "/term/..%2f..%2fhealth/output"}, {"POST", "/labs/uno/checks/..%2f..%2fx"}, {"DELETE", "/health"},
	} {
		if w := request(t, h, r[0], path+r[1], ana, "{}"); w.Code < 400 {
			t.Errorf("%v: %d", r, w.Code)
		}
	}
}

func TestRespuestasDeUnaMaquinaManipulada(t *testing.T) {
	f, m := setup(8)
	h := NewAPI(m, token)
	path := "/v1/labs/" + create(t, m, ana).ID + "/agent/health"
	for name, answer := range map[string]string{
		"redirección":    "HTTP/1.1 302 Found\r\nLocation: http://127.0.0.1/\r\nContent-Length: 0\r\n\r\n",
		"enorme":         "HTTP/1.1 200 OK\r\n\r\n" + strings.Repeat("x", maxResponse+10),
		"no es HTTP":     "hola\r\n\r\n",
		"se corta":       "HTTP/1.1 200 OK\r\nContent-Length: 100\r\n\r\nx",
		"cabecera larga": "HTTP/1.1 200 OK\r\nX: " + strings.Repeat("x", 64<<10) + "\r\n\r\n{}",
	} {
		f.agent = serveAgent(answer, nil)
		if w := request(t, h, "GET", path, ana, ""); w.Code != 502 {
			t.Errorf("%s: %d", name, w.Code)
		}
	}
}

func TestPolitica(t *testing.T) {
	base := PolicyFor("linux-service-hardening").Capabilities
	for _, forbidden := range []string{"CAP_SYS_ADMIN", "CAP_NET_ADMIN", "CAP_NET_RAW", "CAP_SYS_MODULE", "CAP_SYS_PTRACE", "CAP_MKNOD"} {
		if slices.Contains(base, forbidden) {
			t.Error(forbidden)
		}
	}
	if len(base) != 10 || len(PolicyFor("auditoria-red-interna").Capabilities) != 12 {
		t.Error("capacidades inesperadas")
	}
	// Conceder a uno no puede cambiar la lista común.
	if slices.Contains(PolicyFor("otro").Capabilities, "CAP_NET_ADMIN") || len(extraCapabilities) != 7 {
		t.Error("la política común ha cambiado")
	}
}

func TestExiste(t *testing.T) {
	dir := t.TempDir()
	for _, name := range []string{"bueno", "_common"} {
		_ = os.MkdirAll(filepath.Join(dir, name, "runtime"), 0o755)
		_ = os.WriteFile(filepath.Join(dir, name, "runtime", "setup.sh"), nil, 0o644)
	}
	_ = os.MkdirAll(filepath.Join(dir, "enlace", "runtime"), 0o755)
	_ = os.Symlink("/etc/passwd", filepath.Join(dir, "enlace", "runtime", "setup.sh"))
	for name, want := range map[string]bool{"bueno": true, "_common": false, "enlace": false, "": false, "..": false, "bueno/../bueno": false, "Bueno": false, "no": false} {
		if Exists(dir, name) != want {
			t.Errorf("%q: se esperaba %v", name, want)
		}
	}
}
