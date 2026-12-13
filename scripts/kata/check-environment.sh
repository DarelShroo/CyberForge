#!/usr/bin/env bash
# ¿Puede este equipo ejecutar los laboratorios con Kata? Solo mira: no instala,
# no carga módulos y no cambia nada. Termina con 1 si algo lo impide.
#
#   scripts/kata/check-environment.sh
set -uo pipefail
cd "$(dirname "$0")"
source versions.sh

bad=0 warn=0
ok()   { printf '  ok     %s\n' "$*"; }
note() { printf '  aviso  %s\n' "$*"; warn=$((warn + 1)); }
fail() { printf '  FALLA  %s\n' "$*"; bad=$((bad + 1)); }
need() { if command -v "$1" >/dev/null 2>&1 || [[ -x "/usr/sbin/$1" ]]; then ok "$1"; else fail "falta $1 (paquete $2)"; fi; }
module() {
  if [[ -d "/sys/module/$1" ]] || /sbin/modinfo "$1" >/dev/null 2>&1; then ok "módulo $1"; else fail "el núcleo no tiene el módulo $1"; fi
}

echo "Sistema"
. /etc/os-release
if [[ "$ID" == debian && "${VERSION_ID:-0}" -ge 13 ]]; then ok "$PRETTY_NAME"; else note "$PRETTY_NAME: solo se ha probado Debian 13"; fi
if [[ "$(uname -m)" == x86_64 ]]; then ok "x86_64"; else fail "arquitectura $(uname -m): solo x86_64"; fi
if [[ "$(printf '6.1\n%s\n' "$(uname -r)" | sort -V | head -1)" == 6.1 ]]; then ok "núcleo $(uname -r)"; else fail "núcleo $(uname -r): hace falta 6.1 o posterior"; fi
if [[ "$(stat -fc %T /sys/fs/cgroup)" == cgroup2fs ]]; then ok "cgroup v2"; else fail "hace falta cgroup v2"; fi
for c in cpu memory pids io; do grep -qw "$c" /sys/fs/cgroup/cgroup.controllers || fail "cgroup sin el controlador $c"; done

echo "Virtualización"
if grep -qwE 'vmx|svm' /proc/cpuinfo; then ok "la CPU ofrece $(grep -owE -m1 'vmx|svm' /proc/cpuinfo | head -1)"
else fail "la CPU no ofrece vmx ni svm. Si esto es una VM: en Proxmox, CPU de tipo «host» y virtualización anidada en el nodo"; fi
if [[ -c /dev/kvm ]]; then
  # Que exista no basta: se pide al núcleo que cree una VM.
  probe="$(python3 - 2>&1 <<'PY'
import fcntl, os
kvm = os.open("/dev/kvm", os.O_RDWR)
version = fcntl.ioctl(kvm, 0xAE00, 0)          # KVM_GET_API_VERSION
vm = fcntl.ioctl(kvm, 0xAE01, 0)               # KVM_CREATE_VM
vcpu = fcntl.ioctl(vm, 0xAE41, 0)              # KVM_CREATE_VCPU
print("bien" if version == 12 and vm > 0 and vcpu > 0 else f"API {version}")
PY
)"
  if [[ "$probe" == bien ]]; then ok "/dev/kvm crea una VM con una CPU"
  elif [[ "$probe" == *PermissionError* ]]; then note "/dev/kvm existe, pero tu usuario no puede usarlo: repite con sudo para comprobarlo de verdad"
  else fail "/dev/kvm existe pero no funciona: ${probe##*$'\n'}"; fi
  if [[ "$(stat -c %g /dev/kvm)" != 0 && "$(stat -c %a /dev/kvm)" == 66? ]]; then ok "permisos de /dev/kvm ($(stat -c '%a %U:%G' /dev/kvm)): QEMU podrá correr sin root"
  else fail "permisos de /dev/kvm ($(stat -c '%a %U:%G' /dev/kvm)): debe ser 660 root:kvm"; fi
else fail "no existe /dev/kvm"; fi
if [[ "$(systemd-detect-virt 2>/dev/null)" != none ]]; then note "esto ya es una VM ($(systemd-detect-virt)): Kata irá anidado, algo más lento"; fi
module vhost_vsock; module vhost_net; module loop; module ifb; module sch_tbf; module tun

echo "Aislamiento"
for n in net mnt pid ipc uts; do [[ -e "/proc/self/ns/$n" ]] || fail "el núcleo no tiene espacios de nombres $n"; done
[[ "$bad" -gt 0 ]] || ok "espacios de nombres"
if grep -q '^Seccomp_filters:' /proc/self/status; then ok "seccomp"; else fail "el núcleo no tiene filtros seccomp"; fi
if [[ "$(cat /sys/module/apparmor/parameters/enabled 2>/dev/null)" == Y ]]; then ok "AppArmor activo"; else fail "AppArmor no está activo"; fi

echo "Programas"
need ip iproute2; need nft nftables; need losetup util-linux; need mkfs.ext4 e2fsprogs; need apparmor_parser apparmor; need zstd zstd; need python3 python3
if command -v mkfs.erofs >/dev/null 2>&1; then
  v="$(mkfs.erofs --version 2>&1 | grep -oE '[0-9]+\.[0-9]+(\.[0-9]+)?' | head -1)"
  if [[ "$(printf '1.8.2\n%s\n' "$v" | sort -V | head -1)" == 1.8.2 ]]; then ok "erofs-utils $v"; else fail "erofs-utils $v: hace falta 1.8.2 o posterior"; fi
else fail "falta mkfs.erofs (paquete erofs-utils)"; fi

echo "Recursos"
total=$(awk '/^MemTotal/{print int($2/1024)}' /proc/meminfo) free=$(awk '/^MemAvailable/{print int($2/1024)}' /proc/meminfo)
max="$(sed -n 's/^LAB_MAX_ACTIVE=//p' /etc/cyberforge/runner.env 2>/dev/null)"; max="${max:-8}"
# 384 MB de cada microVM más lo que ocupan QEMU y el shim.
if (( free > max * 450 + 512 )); then ok "$free MB de memoria disponibles de $total: caben $max laboratorios"
else note "$free MB de memoria disponibles de $total: caben unos $(( free > 512 ? (free - 512) / 450 : 0 )) laboratorios, no $max"; fi
if (( $(awk '/^SwapTotal/{t=$2} /^SwapFree/{f=$2} END{print (t > 0 && f < t / 10) ? 1 : 0}' /proc/meminfo) )); then note "la swap está casi llena: al equipo ya le falta memoria"; fi
target=/var/lib; [[ -d /var/lib/cyberforge ]] && target=/var/lib/cyberforge
disk=$(df -BM --output=avail "$target" 2>/dev/null | tail -1 | tr -dc 0-9)
if (( disk > max * 1024 + 4096 )); then ok "$disk MB de disco"; else note "$disk MB de disco: con $max laboratorios a tope harían falta $((max * 1024 + 4096))"; fi

echo "Convivencia"
for p in /opt/kata /opt/cyberforge /etc/cyberforge; do
  [[ ! -e "$p" || -e "$p/.cyberforge" ]] || fail "$p ya existe y no lo instaló CyberForge: no se tocará"
done
if [[ -S /run/containerd/containerd.sock ]]; then ok "hay otro containerd en el sistema (Docker): no se usa ni se modifica"; fi

echo
if (( bad )); then echo "Este equipo NO puede ejecutar los laboratorios: $bad problema(s), $warn aviso(s)."; exit 1; fi
echo "Requisitos cumplidos, con $warn aviso(s). Falta comprobar que arranca una microVM: scripts/kata/verify-runtime.sh"
