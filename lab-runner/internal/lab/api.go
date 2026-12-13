package lab

import (
	"bytes"
	"context"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/json"
	"errors"
	"io"
	"log/slog"
	"net"
	"net/http"
	"regexp"
	"time"
)

const (
	// maxRequest admite una orden o un pegado en la terminal.
	maxRequest = 64 << 10
	// maxResponse: el alumno es root en la máquina que responde.
	maxResponse = 2 << 20
	ownerHeader = "X-Lab-Owner"
)

var (
	ownerKey  = regexp.MustCompile(`^[0-9a-f]{24}$`)
	labID     = regexp.MustCompile(`^lab-[0-9a-f]{16}$`)
	requestID = regexp.MustCompile(`^[0-9a-f-]{36}$`)

	// Lo único que se puede pedir al agente de una máquina.
	agentRoutes = []struct {
		method string
		path   *regexp.Regexp
	}{
		{"GET", regexp.MustCompile(`^/health$`)},
		{"POST", regexp.MustCompile(`^/(exec|confirm|term)$`)},
		{"POST", regexp.MustCompile(`^/labs/[a-z0-9][a-z0-9-]{0,63}/(reset|checks/[a-z0-9][a-z0-9-]{0,63})$`)},
		{"GET", regexp.MustCompile(`^/term/[0-9a-f]{32}/output$`)},
		{"POST", regexp.MustCompile(`^/term/[0-9a-f]{32}/(input|resize|close)$`)},
	}
	sinceQuery = regexp.MustCompile(`^(since=\d{1,15})?$`)
)

type API struct {
	manager *Manager
	token   [32]byte
}

func NewAPI(manager *Manager, token string) http.Handler {
	a := &API{manager: manager, token: sha256.Sum256([]byte("Bearer " + token))}
	mux := http.NewServeMux()
	mux.HandleFunc("GET /v1/labs", a.list)
	mux.HandleFunc("POST /v1/labs", a.create)
	mux.HandleFunc("GET /v1/labs/{id}", owned(func(w http.ResponseWriter, r *http.Request, owner, id string) error {
		details, err := manager.Inspect(r.Context(), owner, id)
		if err == nil {
			reply(w, http.StatusOK, details)
		}
		return err
	}))
	mux.HandleFunc("GET /v1/labs/{id}/logs", owned(func(w http.ResponseWriter, r *http.Request, owner, id string) error {
		logs, err := manager.Logs(r.Context(), owner, id)
		if err == nil {
			reply(w, http.StatusOK, map[string]string{"logs": string(logs)})
		}
		return err
	}))
	for action, fn := range map[string]func(context.Context, string, string) error{
		"POST /v1/labs/{id}/touch":   manager.Touch,
		"POST /v1/labs/{id}/start":   manager.Start,
		"POST /v1/labs/{id}/stop":    manager.Stop,
		"POST /v1/labs/{id}/restart": manager.Restart,
		"DELETE /v1/labs/{id}":       manager.Destroy,
	} {
		mux.HandleFunc(action, owned(func(w http.ResponseWriter, r *http.Request, owner, id string) error {
			err := fn(r.Context(), owner, id)
			if err == nil {
				reply(w, http.StatusOK, map[string]bool{"ok": true})
			}
			return err
		}))
	}
	mux.HandleFunc("/v1/labs/{id}/agent/{path...}", owned(a.agent))

	root := http.NewServeMux()
	// Sin token: solo dice que el proceso responde.
	root.HandleFunc("GET /health", func(w http.ResponseWriter, _ *http.Request) {
		reply(w, http.StatusOK, map[string]bool{"ok": true})
	})
	root.Handle("/v1/", a.authenticated(mux))
	return root
}

func (a *API) authenticated(next http.Handler) http.Handler {
	return http.HandlerFunc(func(w http.ResponseWriter, r *http.Request) {
		got := sha256.Sum256([]byte(r.Header.Get("Authorization")))
		if subtle.ConstantTimeCompare(got[:], a.token[:]) != 1 {
			slog.Warn("petición sin autorización", "method", r.Method, "path", r.URL.Path)
			fail(w, http.StatusUnauthorized, "No autorizado")
			return
		}
		r.Body = http.MaxBytesReader(w, r.Body, maxRequest)
		next.ServeHTTP(w, r)
	})
}

// owned exige el alumno en cada petición sobre una máquina concreta.
func owned(fn func(w http.ResponseWriter, r *http.Request, owner, id string) error) http.HandlerFunc {
	return func(w http.ResponseWriter, r *http.Request) {
		owner, id := r.Header.Get(ownerHeader), r.PathValue("id")
		if !ownerKey.MatchString(owner) || !labID.MatchString(id) {
			fail(w, http.StatusNotFound, "Laboratorio no encontrado")
			return
		}
		if err := fn(w, r, owner, id); err != nil {
			failWith(w, err)
		}
	}
}

func (a *API) list(w http.ResponseWriter, r *http.Request) {
	labs, err := a.manager.List(r.Context())
	if err != nil {
		failWith(w, err)
		return
	}
	if labs == nil {
		labs = []Instance{}
	}
	reply(w, http.StatusOK, labs)
}

func (a *API) create(w http.ResponseWriter, r *http.Request) {
	var body struct {
		Owner     string `json:"owner"`
		Lab       string `json:"lab"`
		RequestID string `json:"requestId"`
	}
	decoder := json.NewDecoder(r.Body)
	// Un campo de más es un error: nadie puede colar imagen, montajes o privilegios.
	decoder.DisallowUnknownFields()
	if err := decoder.Decode(&body); err != nil || !ownerKey.MatchString(body.Owner) ||
		(body.RequestID != "" && !requestID.MatchString(body.RequestID)) {
		fail(w, http.StatusBadRequest, "Petición no válida")
		return
	}
	// Si quien llama se va, la creación termina igualmente: nada a medias.
	ctx, cancel := context.WithTimeout(context.WithoutCancel(r.Context()), 85*time.Second)
	defer cancel()
	instance, err := a.manager.Create(ctx, body.Owner, body.Lab, body.RequestID)
	if err != nil {
		failWith(w, err)
		return
	}
	reply(w, http.StatusCreated, instance)
}

// agent reenvía una petición de la lista al agente de la máquina. La API nunca
// tiene conexión de red con los laboratorios.
func (a *API) agent(w http.ResponseWriter, r *http.Request, owner, id string) error {
	path := "/" + r.PathValue("path")
	allowed := false
	for _, route := range agentRoutes {
		allowed = allowed || (route.method == r.Method && route.path.MatchString(path))
	}
	if !allowed || !sinceQuery.MatchString(r.URL.RawQuery) {
		return ErrNotFound
	}
	body, err := io.ReadAll(r.Body)
	if err != nil {
		fail(w, http.StatusRequestEntityTooLarge, "Petición demasiado grande")
		return nil
	}
	conn, err := a.manager.DialAgent(r.Context(), owner, id)
	if err != nil {
		if errors.Is(err, ErrNotFound) {
			return err
		}
		fail(w, http.StatusBadGateway, "El agente no responde")
		return nil
	}
	defer conn.Close()

	ctx, cancel := context.WithTimeout(r.Context(), 75*time.Second)
	defer cancel()
	out, err := http.NewRequestWithContext(ctx, r.Method, "http://lab"+path, bytes.NewReader(body))
	if err != nil {
		return err
	}
	out.URL.RawQuery = r.URL.RawQuery
	out.Header.Set("Content-Type", "application/json")
	transport := &http.Transport{
		DisableKeepAlives:      true,
		DisableCompression:     true,
		MaxResponseHeaderBytes: 16 << 10,
		DialContext:            func(context.Context, string, string) (net.Conn, error) { return conn, nil },
	}
	// RoundTrip y no Client: una máquina manipulada no puede redirigir al gestor.
	res, err := transport.RoundTrip(out)
	if err != nil {
		fail(w, http.StatusBadGateway, "El agente no responde")
		return nil
	}
	defer res.Body.Close()
	answer, err := io.ReadAll(io.LimitReader(res.Body, maxResponse+1))
	if err != nil || len(answer) > maxResponse || res.StatusCode < 200 || (res.StatusCode >= 300 && res.StatusCode < 400) {
		fail(w, http.StatusBadGateway, "Respuesta del agente no válida")
		return nil
	}
	// Ninguna cabecera de la máquina llega a la API.
	w.Header().Set("Content-Type", "application/json")
	w.Header().Set("X-Content-Type-Options", "nosniff")
	w.WriteHeader(res.StatusCode)
	_, _ = w.Write(answer)
	return nil
}

func reply(w http.ResponseWriter, status int, body any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(body)
}

func fail(w http.ResponseWriter, status int, message string) {
	reply(w, status, map[string]string{"error": message})
}

func failWith(w http.ResponseWriter, err error) {
	switch {
	case errors.Is(err, ErrNotFound):
		fail(w, http.StatusNotFound, "Laboratorio no encontrado")
	case errors.Is(err, ErrFull):
		slog.Warn("sin plazas", "error", err)
		fail(w, http.StatusServiceUnavailable, "No hay sitio para más laboratorios ahora mismo. Inténtalo en unos minutos.")
	default:
		// El detalle se queda en el registro.
		slog.Error("operación fallida", "error", err)
		fail(w, http.StatusInternalServerError, "No se pudo completar la operación del laboratorio")
	}
}
