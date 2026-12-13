#!/usr/bin/env bash
# Arranca DE VERDAD una microVM con la configuración instalada, comprueba desde
# fuera y desde dentro que está aislada, y la destruye. Usa el propio gestor, así
# que prueba exactamente el camino que usan los alumnos. No afecta a otras.
#
#   sudo scripts/kata/verify-runtime.sh
set -euo pipefail
source "$(dirname "$0")/versions.sh"
[[ $EUID -eq 0 ]] || { echo "verify-runtime: hay que ejecutarlo con sudo" >&2; exit 1; }
exec python3 -I - "$KATA_QEMU" "$KATA_SHIM" <<'PY'
import http.client, json, os, socket, subprocess, sys, time
QEMU, SHIM = sys.argv[1:]
SOCKET, OWNER, LAB = "/run/cyberforge/api/runner.sock", "f" * 24, "linux-service-hardening"
env = dict(l.rstrip("\n").split("=", 1) for l in open("/etc/cyberforge/runner.env") if "=" in l and l[0] != "#")

class Unix(http.client.HTTPConnection):
    def connect(self):
        self.sock = socket.socket(socket.AF_UNIX)
        self.sock.settimeout(90)
        self.sock.connect(SOCKET)

def call(method, path, body=None):
    c = Unix("runner")
    c.request(method, path, json.dumps(body) if body is not None else None,
              {"Authorization": "Bearer " + env["LAB_MANAGER_TOKEN"], "X-Lab-Owner": OWNER})
    r = c.getresponse()
    return r.status, json.loads(r.read() or b"{}")

failed = 0
def check(text, good, seen=""):
    global failed
    failed += not good
    print(f"  {'ok    ' if good else 'FALLA '} {text}{'' if good else f': {seen}'}", flush=True)

try:
    started = time.monotonic()
    status, lab = call("POST", "/v1/labs", {"owner": OWNER, "lab": LAB})
except OSError as error:
    sys.exit(f"El gestor no responde ({error}): journalctl -u cyberforge-lab-runner")
if status != 201:
    sys.exit(f"No ha arrancado la microVM ({status} {lab}): journalctl -u cyberforge-lab-runner -u cyberforge-containerd")
path = "/v1/labs/" + lab["id"]
try:
    def sh(command):
        s, r = call("POST", path + "/agent/exec", {"command": command})
        return (r.get("stdout", "") + r.get("stderr", "")).strip() if s == 200 else f"error {s} {r}"
    while call("GET", path + "/agent/health")[0] != 200:
        if time.monotonic() - started > 60: sys.exit("El agente de la máquina no responde")
        time.sleep(0.3)
    print(f"microVM arrancada y con su agente en {time.monotonic() - started:.1f} s")
    _, d = call("GET", path)
    status_file = open(f"/proc/{d['vmmPid']}/status").read()
    field = lambda name: next(l.split()[1] for l in status_file.splitlines() if l.startswith(name + ":"))
    check("la ejecuta el shim de Kata", d["runtime"] == SHIM, d["runtime"])
    check("el proceso es QEMU sin ficheros compartidos", os.readlink(f"/proc/{d['vmmPid']}/exe") == QEMU)
    check("QEMU no es root", d["vmmUid"] > 0, d["vmmUid"])
    check("QEMU no tiene capacidades", int(field("CapEff"), 16) == 0, field("CapEff"))
    check("QEMU tiene filtro seccomp", field("Seccomp") == "2")
    check("QEMU está confinado por AppArmor", d["apparmor"] == "cyberforge-qemu (enforce)", d["apparmor"])
    check("límites en el anfitrión", all(v and not v.startswith("max") for v in (d["memoryMax"], d["cpuMax"], d["pidsMax"])), d)
    check("sin virtiofsd", subprocess.run(["pgrep", "-x", "virtiofsd"], capture_output=True).returncode != 0)
    check("núcleo propio, distinto del anfitrión", sh("uname -r") not in ("", os.uname().release), sh("uname -r"))
    check("sin salida de red", sh("python3 -c \"import socket;s=socket.socket();s.settimeout(3);print(s.connect_ex(('1.1.1.1',443)))\"") not in ("0", ""))
    check("guiones de solo lectura", "Read-only file system" in sh("touch /labs/x"))
finally:
    status, _ = call("DELETE", path)
check("se destruye", status == 200 and not os.path.exists(f"/proc/{d['vmmPid']}") and not os.path.exists(f"/run/netns/cf-{lab['id']}"))
print("Verificado." if not failed else f"{failed} comprobación(es) fallida(s): NO abras los laboratorios.")
sys.exit(1 if failed else 0)
PY
