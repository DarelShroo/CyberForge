package kata

import (
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"net"
	"os"
	"os/exec"
	"path/filepath"
	"slices"
	"strconv"
	"strings"
	"time"

	"github.com/containerd/errdefs"
	"github.com/containernetworking/cni/libcni"
	"github.com/containernetworking/plugins/pkg/ns"

	"cyberforge/lab-runner/internal/lab"
)

const (
	netnsDir  = "/run/netns"
	agentPort = "7070"
	bandwidth = 20_000_000 // bits por segundo, en cada sentido
)

// network da a cada máquina DOS espacios de red que no tocan el del anfitrión:
//
//	[cf-lab-…: microVM, eth0 10.213.N.2] ══ veth ══ [cfgw-lab-…: 10.213.N.1]
//
// El segundo solo contiene ese extremo del cable y un cortafuegos. No hay ruta,
// interfaz ni puente hacia el anfitrión, hacia Internet ni hacia otra máquina:
// el aislamiento no depende de que una regla esté bien escrita. El gestor entra
// en él únicamente para conectar con el agente.
type network struct {
	pool, cniBin, cacheDir string
}

func labName(id string) string     { return "cf-" + id }
func gatewayName(id string) string { return "cfgw-" + id }

func (n *network) labPath(id string) string { return filepath.Join(netnsDir, labName(id)) }
func (n *network) gateway(slot int) string  { return fmt.Sprintf("%s.%d.1", n.pool, slot) }
func (n *network) address(slot int) string  { return fmt.Sprintf("%s.%d.2", n.pool, slot) }

// Segunda barrera: aunque algo escuchara en el extremo del gestor, la máquina
// no podría abrir conexiones hacia él. La familia inet cubre IPv4 e IPv6.
const ruleset = `
table inet cyberforge {
  chain input {
    type filter hook input priority 0; policy drop;
    ct state established,related accept
    counter drop
  }
  chain forward {
    type filter hook forward priority 0; policy drop;
    counter drop
  }
  chain output {
    type filter hook output priority 0; policy drop;
    ct state established,related accept
    ip daddr %s tcp dport ` + agentPort + ` accept
    counter drop
  }
}
`

func run(ctx context.Context, stdin, name string, args ...string) error {
	cmd := exec.CommandContext(ctx, name, args...)
	cmd.Stdin = strings.NewReader(stdin)
	if out, err := cmd.CombinedOutput(); err != nil {
		return fmt.Errorf("%s %s: %w: %s", name, strings.Join(args, " "), err, strings.TrimSpace(string(out)))
	}
	return nil
}

func (n *network) config(id string, slot int) ([]byte, error) {
	return json.Marshal(map[string]any{
		"cniVersion": "1.0.0",
		"name":       labName(id),
		"plugins": []map[string]any{{
			"type": "bridge", "bridge": "lab0", "isGateway": true, "ipMasq": false, "hairpinMode": false,
			"ipam": map[string]any{"type": "static", "addresses": []map[string]string{{
				"address": n.address(slot) + "/24", "gateway": n.gateway(slot),
			}}},
		}, {
			"type": "bandwidth", "ingressRate": bandwidth, "ingressBurst": bandwidth,
			"egressRate": bandwidth, "egressBurst": bandwidth,
		}},
	})
}

func (n *network) create(ctx context.Context, id string, slot int) (err error) {
	defer func() {
		if err != nil {
			err = errors.Join(err, n.remove(context.WithoutCancel(ctx), id))
		}
	}()
	for _, name := range []string{labName(id), gatewayName(id)} {
		if err := run(ctx, "", "ip", "netns", "add", name); err != nil {
			return err
		}
		if err := inNamespace(name, func() error {
			for _, scope := range []string{"all", "default"} {
				if err := os.WriteFile("/proc/sys/net/ipv6/conf/"+scope+"/disable_ipv6", []byte("1"), 0); err != nil && !errors.Is(err, os.ErrNotExist) {
					return err
				}
			}
			return nil
		}); err != nil {
			return err
		}
	}
	raw, err := n.config(id, slot)
	if err != nil {
		return err
	}
	list, err := libcni.NetworkConfFromBytes(raw)
	if err != nil {
		return err
	}
	cni := libcni.NewCNIConfigWithCacheDir([]string{n.cniBin}, n.cacheDir, nil)
	return inNamespace(gatewayName(id), func() error {
		// Primero el cortafuegos: nunca hay un instante conectado y sin reglas.
		if err := run(ctx, fmt.Sprintf(ruleset, n.address(slot)), "nft", "-f", "-"); err != nil {
			return err
		}
		// Los complementos consideran «anfitrión» el espacio desde el que se ejecutan.
		_, err := cni.AddNetworkList(ctx, list, &libcni.RuntimeConf{
			ContainerID: id, NetNS: n.labPath(id), IfName: "eth0",
		})
		if err != nil {
			return err
		}
		// isGateway activa el reenvío en este espacio; aquí no hace falta.
		return os.WriteFile("/proc/sys/net/ipv4/ip_forward", []byte("0"), 0)
	})
}

// remove borra los dos espacios: con ellos desaparecen interfaces y reglas.
func (n *network) remove(ctx context.Context, id string) error {
	var failures []error
	for _, name := range []string{labName(id), gatewayName(id)} {
		if _, err := os.Lstat(filepath.Join(netnsDir, name)); errors.Is(err, os.ErrNotExist) {
			continue
		}
		failures = append(failures, run(ctx, "", "ip", "netns", "del", name))
	}
	cached, _ := filepath.Glob(filepath.Join(n.cacheDir, "results", labName(id)+"-*"))
	for _, file := range cached {
		failures = append(failures, os.Remove(file))
	}
	return errors.Join(failures...)
}

func (n *network) existing() []string {
	ids := append(labEntries(netnsDir, "cf-"), labEntries(netnsDir, "cfgw-")...)
	slices.Sort(ids)
	return slices.Compact(ids)
}

func inNamespace(name string, fn func() error) error {
	return ns.WithNetNSPath(filepath.Join(netnsDir, name), func(ns.NetNS) error { return fn() })
}

// DialAgent abre la conexión desde el extremo del gestor. La dirección sale de
// la etiqueta de la máquina, nunca de quien la pide.
func (r *Runtime) DialAgent(ctx context.Context, id string) (net.Conn, error) {
	container, err := r.client.LoadContainer(ctx, id)
	if err != nil {
		return nil, notFound(err)
	}
	labels, err := container.Labels(ctx)
	if err != nil {
		return nil, notFound(err)
	}
	slot, err := strconv.Atoi(labels[labelSlot])
	if err != nil {
		return nil, errdefs.ErrInternal.WithMessage("máquina sin dirección")
	}
	var conn net.Conn
	err = inNamespace(gatewayName(id), func() error {
		dialer := net.Dialer{Timeout: 3 * time.Second}
		conn, err = dialer.DialContext(ctx, "tcp4", net.JoinHostPort(r.network.address(slot), agentPort))
		return err
	})
	if errors.Is(err, os.ErrNotExist) {
		return nil, lab.ErrNotFound
	}
	return conn, err
}
