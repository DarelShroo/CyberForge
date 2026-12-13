// lab-runner: gestor de las máquinas de laboratorio de CyberForge.
//
//	lab-runner               servicio: escucha en un socket Unix
//	lab-runner sweep         si el servicio no responde, destruye lo caducado
//	lab-runner destroy-all   destruye todas las máquinas (con el servicio parado)
//
// Corre en el anfitrión como servicio de systemd. Es el único proceso con
// acceso a la instancia de containerd de los laboratorios.
package main

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"net"
	"net/http"
	"os"
	"os/signal"
	"path/filepath"
	"strconv"
	"syscall"
	"time"

	"cyberforge/lab-runner/internal/kata"
	"cyberforge/lab-runner/internal/lab"
)

func env(name, fallback string) string {
	if value := os.Getenv(name); value != "" {
		return value
	}
	return fallback
}

func number(name string, fallback float64) (float64, error) {
	value, err := strconv.ParseFloat(env(name, fmt.Sprint(fallback)), 64)
	if err != nil || value <= 0 {
		return 0, fmt.Errorf("%s debe ser un número mayor que cero", name)
	}
	return value, nil
}

func main() {
	slog.SetDefault(slog.New(slog.NewJSONHandler(os.Stdout, nil)))
	if err := start(); err != nil {
		slog.Error("el gestor no puede continuar", "error", err)
		os.Exit(1)
	}
}

func start() error {
	ctx, stop := signal.NotifyContext(context.Background(), syscall.SIGINT, syscall.SIGTERM)
	defer stop()

	maxActive, err1 := number("LAB_MAX_ACTIVE", 8)
	idle, err2 := number("LAB_IDLE_MINUTES", 30)
	hours, err3 := number("LAB_MAX_HOURS", 4)
	gid, err4 := number("LAB_SOCKET_GID", 7071)
	if err := errors.Join(err1, err2, err3, err4); err != nil {
		return err
	}
	contentDir := env("LABS_DIR", "/opt/cyberforge/labs")
	socket := env("LAB_SOCKET", "/run/cyberforge/api/runner.sock")
	config := kata.Config{
		Address:    env("LAB_CONTAINERD", "/run/cyberforge/containerd/containerd.sock"),
		KataConfig: env("LAB_KATA_CONFIG", "/etc/cyberforge/kata.toml"),
		Image:      env("LAB_IMAGE", "docker.io/library/cyberforge-lab:latest"),
		ContentDir: contentDir,
		StateDir:   "/var/lib/cyberforge",
		RunDir:     "/run/cyberforge",
		Pool:       env("LAB_POOL", "10.213"),
		CNIBin:     "/opt/cyberforge/cni/bin",
		AppArmor:   env("LAB_APPARMOR", "cyberforge-qemu"),
	}
	command := ""
	if len(os.Args) > 1 {
		command = os.Args[1]
	}
	alive := answers(socket)
	switch {
	case command == "sweep" && alive:
		return nil
	case command != "" && command != "sweep" && command != "destroy-all":
		return fmt.Errorf("orden desconocida: %s", command)
	case alive:
		return fmt.Errorf("ya hay un gestor en %s", socket)
	}

	runtime, err := kata.New(config)
	if err != nil {
		return err
	}
	policy := lab.PolicyFor("")
	maxAge := time.Duration(hours * float64(time.Hour))
	manager := lab.NewManager(runtime, lab.Limits{
		MaxActive: int(maxActive), Idle: time.Duration(idle * float64(time.Minute)), MaxAge: maxAge,
		// Margen para que la plataforma no se quede sin memoria.
		CheckCapacity: kata.Capacity(policy.MemoryBytes + kata.VMOverhead + 512<<20),
	}, func(id string) bool { return lab.Exists(contentDir, id) })

	switch command {
	case "sweep":
		return manager.DestroyOlderThan(ctx, maxAge)
	case "destroy-all":
		return manager.DestroyOlderThan(ctx, 0)
	}

	token := os.Getenv("LAB_MANAGER_TOKEN")
	if len(token) < 32 {
		return errors.New("LAB_MANAGER_TOKEN debe tener al menos 32 caracteres aleatorios")
	}
	if err := runtime.Reattach(ctx); err != nil {
		slog.Error("no se han recuperado todas las máquinas", "error", err)
	}
	if err := manager.Reap(ctx); err != nil {
		slog.Error("limpieza inicial", "error", err)
	}
	go func() {
		for range time.Tick(30 * time.Second) {
			if err := manager.Reap(ctx); err != nil && ctx.Err() == nil {
				slog.Error("limpieza", "error", err)
			}
		}
	}()

	listener, err := listen(socket, int(gid))
	if err != nil {
		return err
	}
	server := &http.Server{Handler: lab.NewAPI(manager, token), ReadHeaderTimeout: 5 * time.Second, MaxHeaderBytes: 8 << 10}
	go func() {
		<-ctx.Done()
		// Las máquinas siguen: el gestor las recupera al volver.
		closing, cancel := context.WithTimeout(context.Background(), 20*time.Second)
		defer cancel()
		_ = server.Shutdown(closing)
	}()
	slog.Info("gestor listo", "socket", socket, "maxActive", int(maxActive), "idleMinutes", idle, "maxHours", hours)
	if err := server.Serve(listener); !errors.Is(err, http.ErrServerClosed) {
		return err
	}
	return nil
}

func answers(socket string) bool {
	conn, err := net.DialTimeout("unix", socket, 2*time.Second)
	if err == nil {
		conn.Close()
	}
	return err == nil
}

// listen crea el socket con acceso solo para root y el grupo de la API.
func listen(socket string, gid int) (net.Listener, error) {
	dir := filepath.Dir(socket)
	if err := os.MkdirAll(dir, 0o750); err != nil {
		return nil, err
	}
	if err := errors.Join(os.Chown(dir, 0, gid), os.Chmod(dir, 0o750)); err != nil {
		return nil, err
	}
	if err := os.Remove(socket); err != nil && !errors.Is(err, os.ErrNotExist) {
		return nil, err
	}
	// Se crea ya sin permisos para otros.
	old := syscall.Umask(0o177)
	listener, err := net.Listen("unix", socket)
	syscall.Umask(old)
	if err != nil {
		return nil, err
	}
	return listener, errors.Join(os.Chown(socket, 0, gid), os.Chmod(socket, 0o660))
}
