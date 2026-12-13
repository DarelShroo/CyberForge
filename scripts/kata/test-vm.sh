#!/usr/bin/env bash
# VM Debian 13 DESECHABLE para probar Kata sin tocar este equipo.
#
#   scripts/kata/test-vm.sh up             # la crea y espera a que acepte SSH
#   scripts/kata/test-vm.sh sync           # copia el proyecto (sin .env) a ~/CyberForge
#   scripts/kata/test-vm.sh prepare        # instala en ella el motor y construye las imágenes
#   scripts/kata/test-vm.sh test [ficheros] # pruebas de extremo a extremo (hace lo anterior)
#   scripts/kata/test-vm.sh ssh [orden]    # entra, o ejecuta una orden
#   scripts/kata/test-vm.sh down           # la para
#   scripts/kata/test-vm.sh destroy        # la para y borra su disco
#
# Corre como un proceso normal de tu usuario: no necesita root, solo leer y
# escribir /dev/kvm. Solo publica SSH, en 127.0.0.1. Necesita virtualización
# anidada, qemu-system-x86_64, qemu-img, mkfs.vfat y mcopy; sin instalarlos,
# vale una copia extraída: QEMU_PREFIX=/ruta (con usr/bin y usr/share).
set -euo pipefail
cd "$(dirname "$0")/../.."

STATE="${CYBERFORGE_TESTVM_DIR:-$PWD/.cache/kata-vm}"
PORT="${CYBERFORGE_TESTVM_PORT:-22122}"
MEMORY="${CYBERFORGE_TESTVM_MB:-8192}"
CPUS="${CYBERFORGE_TESTVM_CPUS:-8}"
DISK="${CYBERFORGE_TESTVM_DISK:-40G}"
IMAGE=debian-13-genericcloud-amd64.qcow2
IMAGE_URL="https://cloud.debian.org/images/cloud/trixie/latest"
PREFIX="${QEMU_PREFIX:-}"
die() { echo "test-vm: $*" >&2; exit 1; }

tool() {
  if [[ -n "$PREFIX" ]]; then
    LD_LIBRARY_PATH="$PREFIX/usr/lib/x86_64-linux-gnu" "$PREFIX/usr/bin/$1" "${@:2}"
  else "$@"; fi
}
remote() {
  ssh -i "$STATE/key" -o IdentitiesOnly=yes -p "$PORT" -o StrictHostKeyChecking=no -o UserKnownHostsFile="$STATE/known_hosts" \
    -o LogLevel=ERROR -o ConnectTimeout=5 -o ServerAliveInterval=15 tester@127.0.0.1 "$@"
}
running() { [[ -f "$STATE/pid" ]] && kill -0 "$(cat "$STATE/pid")" 2>/dev/null; }

up() {
  running && { echo "Ya está en marcha."; return; }
  [[ -r /dev/kvm && -w /dev/kvm ]] || die "tu usuario no puede usar /dev/kvm"
  grep -qE '^(1|Y)' /sys/module/kvm_{amd,intel}/parameters/nested 2>/dev/null || die "sin virtualización anidada"
  mkdir -p "$STATE"
  if [[ ! -f "$STATE/$IMAGE" ]]; then
    curl -fsSL -o "$STATE/$IMAGE.tmp" "$IMAGE_URL/$IMAGE"
    sum="$(curl -fsSL "$IMAGE_URL/SHA512SUMS" | awk -v f="$IMAGE" '$2 == f { print $1 }')"
    [[ -n "$sum" ]] || die "no encuentro la huella de la imagen"
    echo "$sum  $STATE/$IMAGE.tmp" | sha512sum -c --quiet || die "la imagen descargada no coincide con su huella"
    mv "$STATE/$IMAGE.tmp" "$STATE/$IMAGE"
  fi
  if [[ ! -f "$STATE/disk.qcow2" ]]; then
    rm -f "$STATE/known_hosts"
    [[ -f "$STATE/key" ]] || ssh-keygen -q -t ed25519 -N '' -C cyberforge-testvm -f "$STATE/key"
    tool qemu-img create -q -f qcow2 -b "$STATE/$IMAGE" -F qcow2 "$STATE/disk.qcow2" "$DISK"
    printf 'instance-id: cyberforge-kata\nlocal-hostname: kata-test\n' > "$STATE/meta-data"
    cat > "$STATE/user-data" <<YAML
#cloud-config
users:
  - name: tester
    shell: /bin/bash
    sudo: ALL=(ALL) NOPASSWD:ALL
    ssh_authorized_keys: ["$(cat "$STATE/key.pub")"]
YAML
    rm -f "$STATE/seed.img"
    truncate -s 1M "$STATE/seed.img"
    /usr/sbin/mkfs.vfat -n CIDATA "$STATE/seed.img" >/dev/null
    mcopy -i "$STATE/seed.img" "$STATE/user-data" "$STATE/meta-data" ::
  fi
  local share=()
  [[ -n "$PREFIX" ]] && share=(-L "$PREFIX/usr/share/qemu" -L "$PREFIX/usr/share/seabios" -L "$PREFIX/usr/lib/ipxe/qemu")
  tool qemu-system-x86_64 "${share[@]}" -name cyberforge-kata -machine q35,accel=kvm -cpu host \
    -smp "$CPUS" -m "$MEMORY" -display none -serial "file:$STATE/console.log" \
    -drive "file=$STATE/disk.qcow2,if=virtio,discard=unmap,cache=unsafe" \
    -drive "file=$STATE/seed.img,if=virtio,format=raw,readonly=on" \
    -netdev "user,id=n0,hostfwd=tcp:127.0.0.1:$PORT-:22" -device virtio-net-pci,netdev=n0,romfile= \
    -device virtio-rng-pci -daemonize -pidfile "$STATE/pid"
  # Sin llamar antes de tiempo: sshd penaliza los intentos fallidos repetidos.
  for _ in $(seq 1 90); do grep -aq 'login: ' "$STATE/console.log" && break; sleep 1; done
  for _ in $(seq 1 12); do
    if remote 'cloud-init status --wait >/dev/null 2>&1; true' 2>/dev/null; then echo "Lista: $0 ssh"; return; fi
    sleep 5
  done
  die "no responde por SSH; mira $STATE/console.log"
}
down() {
  running || return 0
  remote sudo poweroff 2>/dev/null || true
  for _ in $(seq 1 30); do running || return 0; sleep 1; done
  kill "$(cat "$STATE/pid")"
}

sync_project() {
    rsync -az --delete -e "ssh -i $STATE/key -o IdentitiesOnly=yes -p $PORT -o StrictHostKeyChecking=no -o UserKnownHostsFile=$STATE/known_hosts -o LogLevel=ERROR" \
      --include /lab-runner/dist/ --exclude .git --exclude node_modules/ --exclude /.cache/ --exclude /.backup/ --exclude /data/ \
      --exclude dist/ --exclude test-results/ --exclude playwright-report/ --exclude coverage/ --exclude .env --exclude '.env.*' \
      ./ tester@127.0.0.1:CyberForge/
}
prepare() {
  docker build -q -o lab-runner/dist lab-runner >/dev/null
  remote bash -s <<'REMOTE'
set -euo pipefail
command -v rsync mkfs.erofs node docker >/dev/null && docker compose version >/dev/null 2>&1 && exit
sudo apt-get update -qq
sudo DEBIAN_FRONTEND=noninteractive apt-get install -y -qq --no-install-recommends \
  erofs-utils nftables zstd curl rsync apparmor iproute2 nodejs docker.io docker-cli docker-compose docker-buildx </dev/null >/dev/null
sudo usermod -aG docker "$USER"
REMOTE
  sync_project
  remote bash -s <<'REMOTE'
set -euo pipefail
cd ~/CyberForge
mkdir -p .cache ~/descargas
scripts/init-env.sh .cache/e2e.env
grep -q '^CYBERFORGE_TAG=' .cache/e2e.env || echo CYBERFORGE_TAG=e2e >> .cache/e2e.env
source scripts/kata/versions.sh
args=()
[[ -f ~/descargas/kata-static-$KATA_VERSION-amd64.tar.zst ]] && args=(--downloads ~/descargas)
sudo scripts/kata/install-runtime.sh --env-file .cache/e2e.env "${args[@]}" --start </dev/null
REMOTE
  # En otra sesión: la pertenencia al grupo docker se aplica al volver a entrar.
  remote 'cd ~/CyberForge && docker build -q -t cyberforge-lab:e2e lab-env && sudo scripts/kata/load-image.sh cyberforge-lab:e2e && sudo scripts/kata/verify-runtime.sh'
}

case "${1:-}" in
  up) up ;;
  ssh) shift; remote "$@" ;;
  sync) sync_project ;;
  prepare) prepare ;;
  test) shift; prepare; remote "cd ~/CyberForge && CYBERFORGE_LABS='${CYBERFORGE_LABS:-}' KEEP='${KEEP:-}' scripts/test-e2e.sh $*" ;;
  down) down ;;
  destroy) down; rm -f "$STATE"/{disk.qcow2,seed.img,pid,known_hosts,console.log,user-data,meta-data} ;;
  *) sed -n '2,/^set /{/^#/s/^# \{0,1\}//p}' "$0"; exit 2 ;;
esac
