#!/usr/bin/env bash
# Instala el motor de laboratorios: Kata, una instancia PROPIA de containerd,
# CNI y el gestor. Cambia el sistema: ejecútalo tú, en el equipo de destino.
#
#   docker build -o lab-runner/dist lab-runner            # compila el gestor
#   sudo scripts/kata/install-runtime.sh --env-file .env  # instala
#   sudo scripts/kata/install-runtime.sh --env-file .env --start
#
#   --env-file F   de él se lee SOLO CYBERFORGE_LAB_MANAGER_TOKEN y los límites
#   --downloads D  directorio con los tres paquetes ya descargados (sin red)
#   --start        además habilita y (re)inicia los servicios de CyberForge
#
# Solo escribe en /opt/kata, /opt/cyberforge, /etc/cyberforge, /var/lib/cyberforge,
# cinco unidades «cyberforge-*» de systemd, un perfil de AppArmor y el grupo
# cyberforge-runner. No toca Docker, su containerd, el cortafuegos del equipo ni
# ningún otro servicio. Se puede repetir.
set -euo pipefail
cd "$(dirname "$0")/../.."
source scripts/kata/versions.sh
die() { echo "install-runtime: $*" >&2; exit 1; }

env_file="" downloads="" start=""
while (( $# )); do
  case "$1" in
    --env-file) env_file="${2:?}"; shift 2 ;;
    --downloads) downloads="$(realpath "${2:?}")"; shift 2 ;;
    --start) start=1; shift ;;
    *) die "opción desconocida: $1" ;;
  esac
done
[[ $EUID -eq 0 ]] || die "hay que ejecutarlo con sudo"
[[ -x lab-runner/dist/lab-runner ]] || die "falta el gestor compilado: docker build -o lab-runner/dist lab-runner"
[[ -f "$env_file" ]] || die "indica el fichero de la instancia con --env-file"
value() { sed -n "s/^CYBERFORGE_$1=//p" "$env_file" | tail -1 | tr -d '"'; }
token="$(value LAB_MANAGER_TOKEN)"
(( ${#token} >= 32 )) || die "$env_file no tiene CYBERFORGE_LAB_MANAGER_TOKEN: scripts/init-env.sh"

echo "› Comprobando el equipo"
scripts/kata/check-environment.sh || die "no se ha instalado nada"
gid="$(value RUNNER_GID)"; gid="${gid:-7071}"
owner="$(getent group "$gid" | cut -d: -f1 || true)"
[[ -z "$owner" || "$owner" == cyberforge-runner ]] || die "el GID $gid es de «$owner»: elige otro con CYBERFORGE_RUNNER_GID"
getent group cyberforge-runner >/dev/null || groupadd --system --gid "$gid" cyberforge-runner
[[ "$(getent group cyberforge-runner | cut -d: -f3)" == "$gid" ]] || die "el grupo cyberforge-runner tiene otro GID"

work="$(mktemp -d)"
trap 'rm -rf -- "$work"' EXIT
fetch() { # nombre huella url → ruta verificada
  local file="$work/$1"
  if [[ -n "$downloads" ]]; then file="$downloads/$1"; else curl -fSL --retry 3 -o "$file" "$3" >&2; fi
  echo "$2  $file" | sha256sum -c --quiet >&2 || die "$1 no coincide con su huella"
  echo "$file"
}
mark() { install -d -m 755 "$1"; echo "Instalado por CyberForge (scripts/kata/install-runtime.sh)" > "$1/.cyberforge"; }

install -d -m 755 /opt/cyberforge /opt/cyberforge/bin /opt/cyberforge/cni/bin
mark /opt/cyberforge; mark /etc/cyberforge

if [[ "$(cat /opt/cyberforge/versions 2>/dev/null)" != "$KATA_VERSION $CONTAINERD_VERSION $CNI_VERSION" ]]; then
  if pgrep -f "^$KATA_QEMU" >/dev/null; then die "hay laboratorios abiertos: cierra primero con «sudo systemctl stop cyberforge-lab-runner && sudo /opt/cyberforge/bin/lab-runner destroy-all»"; fi
  echo "› Kata Containers $KATA_VERSION (1 GB de descarga; se instalan unos 220 MB)"
  kata="$(fetch "kata-static-$KATA_VERSION-amd64.tar.zst" "$KATA_SHA256" "https://github.com/kata-containers/kata-containers/releases/download/$KATA_VERSION/kata-static-$KATA_VERSION-amd64.tar.zst")"
  # Solo lo que se usa: sin virtiofsd, sin otros VMM y sin otros núcleos.
  rm -rf /opt/kata.nuevo; install -d -m 755 /opt/kata.nuevo
  tar --zstd --strip-components=3 -C /opt/kata.nuevo --no-same-owner -xf "$kata" --wildcards \
    ./opt/kata/VERSION "./opt/kata${KATA_SHIM#/opt/kata}" "./opt/kata${KATA_QEMU#/opt/kata}" \
    ./opt/kata/share/kata-qemu-no-shared-fs \
    ./opt/kata/share/kata-containers/kata-containers.img './opt/kata/share/kata-containers/kata-ubuntu-*[a-z].image' \
    ./opt/kata/share/kata-containers/vmlinux.container './opt/kata/share/kata-containers/vmlinux-*[0-9]' \
    ./opt/kata/share/defaults/kata-containers/runtime-rs/configuration-qemu-runtime-rs.toml
  find /opt/kata.nuevo -name '*mariner*' -delete; find /opt/kata.nuevo -name '*nvidia*' -delete
  mark /opt/kata.nuevo
  rm -rf /opt/kata; mv /opt/kata.nuevo /opt/kata

  echo "› containerd $CONTAINERD_VERSION y CNI $CNI_VERSION"
  file="$(fetch "containerd-static-$CONTAINERD_VERSION-linux-amd64.tar.gz" "$CONTAINERD_SHA256" "https://github.com/containerd/containerd/releases/download/v$CONTAINERD_VERSION/containerd-static-$CONTAINERD_VERSION-linux-amd64.tar.gz")"
  install -d -m 755 /opt/cyberforge/containerd
  # Sin el shim de runc: aquí no hay con qué ejecutar un contenedor convencional.
  tar -C /opt/cyberforge/containerd --strip-components=1 --no-same-owner --unlink-first -xzf "$file" bin/containerd bin/ctr
  file="$(fetch "cni-plugins-linux-amd64-v$CNI_VERSION.tgz" "$CNI_SHA256" "https://github.com/containernetworking/plugins/releases/download/v$CNI_VERSION/cni-plugins-linux-amd64-v$CNI_VERSION.tgz")"
  tar -C /opt/cyberforge/cni/bin --no-same-owner --unlink-first -xzf "$file" ./bridge ./static ./bandwidth
  echo "$KATA_VERSION $CONTAINERD_VERSION $CNI_VERSION" > /opt/cyberforge/versions
fi

echo "› Configuración"
# A partir de la configuración de la propia versión de Kata. Si una opción deja
# de existir, se detiene: una protección que se ignora es peor que un error.
python3 - /opt/kata/share/defaults/kata-containers/runtime-rs/configuration-qemu-runtime-rs.toml /etc/cyberforge/kata.toml "$KATA_QEMU" <<'PY'
import os, re, sys
source, target, qemu = sys.argv[1:]
text = open(source).read()
settings = {
    "path": f'"{qemu}"',
    "valid_hypervisor_paths": f'["{qemu}"]',
    # Ningún directorio compartido con el anfitrión: sin virtiofsd.
    "shared_fs": '"none"',
    "virtio_fs_daemon": '""',
    "valid_virtio_fs_daemon_paths": "[]",
    "emptydir_mode": '"block-plain"',
    # QEMU, con un usuario distinto para cada máquina y filtro de llamadas.
    "rootless": "true",
    "seccomp_sandbox": '"on,obsolete=deny,elevateprivileges=deny,spawn=deny,resourcecontrol=deny"',
    "block_device_aio": '"threads"',
    # Sin la caché de disco del anfitrión: contaría como memoria del laboratorio
    # y escribir mucho haría que el núcleo matara su QEMU.
    "block_device_cache_set": "true",
    "block_device_cache_direct": "true",
    # Nada de esto se puede cambiar al crear una máquina.
    "enable_annotations": "[]",
    # También seccomp dentro de la microVM (Kata lo trae desactivado).
    "disable_guest_seccomp": "false",
    "debug_console_enabled": "false",
    # Memoria para el núcleo invitado, además de la del laboratorio.
    "overhead_memory": "128",
    "default_maxvcpus": "1",
}
for key, value in settings.items():
    text, count = re.subn(rf"(?m)^{key} = .*$", lambda _: f"{key} = {value}", text)
    if count != 1:
        sys.exit(f"install-runtime: la configuración de Kata tiene {count} «{key}»; se esperaba una")
open(target + ".tmp", "w").write("# Generado por scripts/kata/install-runtime.sh: no lo edites.\n" + text)
os.replace(target + ".tmp", target)
PY
install -m 644 lab-runner/deploy/containerd.toml /etc/cyberforge/containerd.toml
install -m 644 lab-runner/deploy/apparmor-cyberforge-qemu /etc/apparmor.d/cyberforge-qemu
apparmor_parser --replace --write-cache /etc/apparmor.d/cyberforge-qemu

umask 077
tag="$(value TAG)"; tag="${tag:-latest}"
{
  echo "# Generado por scripts/kata/install-runtime.sh a partir del fichero de la instancia."
  echo "LAB_MANAGER_TOKEN=$token"
  echo "LABS_DIR=$PWD/content/labs"
  echo "LAB_IMAGE=docker.io/library/cyberforge-lab:$tag"
  echo "LAB_SOCKET_GID=$gid"
  for name in LAB_MAX_ACTIVE LAB_IDLE_MINUTES LAB_MAX_HOURS LAB_POOL; do
    v="$(value "$name")"; [[ -z "$v" ]] || echo "$name=$v"
  done
} > /etc/cyberforge/runner.env.tmp
mv /etc/cyberforge/runner.env.tmp /etc/cyberforge/runner.env
umask 022

install -m 755 lab-runner/dist/lab-runner /opt/cyberforge/bin/lab-runner.nuevo
mv /opt/cyberforge/bin/lab-runner.nuevo /opt/cyberforge/bin/lab-runner
for unit in lab-runner/deploy/cyberforge-*.{service,timer}; do install -m 644 "$unit" /etc/systemd/system/; done
systemctl daemon-reload

if [[ -n "$start" ]]; then
  echo "› Servicios de CyberForge"
  systemctl enable --now cyberforge-containerd.service cyberforge-lab-sweep.timer
  systemctl enable cyberforge-lab-runner.service
  systemctl restart cyberforge-lab-runner.service
  echo "Instalado y en marcha. Siguiente paso: scripts/kata/load-image.sh y sudo scripts/kata/verify-runtime.sh"
else
  echo "Instalado, sin arrancar nada. Para arrancarlo, repite con --start."
fi
