#!/usr/bin/env bash
# Quita lo que puso install-runtime.sh y nada más: cierra los laboratorios, para
# los servicios «cyberforge-*» y borra sus ficheros. No toca Docker, la base de
# datos ni el proyecto. Sirve para volver atrás o para reinstalar desde cero.
#
#   sudo scripts/kata/uninstall-runtime.sh --yes
set -euo pipefail
die() { echo "uninstall-runtime: $*" >&2; exit 1; }
[[ $EUID -eq 0 ]] || die "hay que ejecutarlo con sudo"
[[ "${1:-}" == --yes ]] || die "cierra todos los laboratorios abiertos y borra el motor: repite con --yes"
[[ -f /opt/cyberforge/.cyberforge ]] || die "no está instalado"

echo "› Laboratorios"
systemctl disable --now cyberforge-lab-sweep.timer cyberforge-lab-runner.service 2>/dev/null || true
systemctl start cyberforge-containerd.service
(set -a; source /etc/cyberforge/runner.env; /opt/cyberforge/bin/lab-runner destroy-all)
! pgrep -f '^/opt/kata/bin/qemu-system' >/dev/null || die "siguen abiertas microVM: no se borra nada más"
systemctl disable --now cyberforge-containerd.service

echo "› Ficheros"
for device in $(losetup -nO NAME,BACK-FILE | awk '$2 ~ "^/var/lib/cyberforge/" { print $1 }'); do losetup -d "$device"; done
rm -f /etc/systemd/system/cyberforge-{containerd,lab-runner,lab-sweep}.service /etc/systemd/system/cyberforge-lab-sweep.timer
systemctl daemon-reload
if [[ -f /etc/apparmor.d/cyberforge-qemu ]]; then
  apparmor_parser --remove /etc/apparmor.d/cyberforge-qemu || true
  rm -f /etc/apparmor.d/cyberforge-qemu
fi
if [[ -f /opt/kata/.cyberforge ]]; then rm -rf /opt/kata; fi
rm -rf /opt/cyberforge /etc/cyberforge /var/lib/cyberforge /run/cyberforge/containerd /run/cyberforge/cni /run/cyberforge/fifo
# El directorio del socket se conserva: puede estar montado en la API.
rm -f /run/cyberforge/api/runner.sock
if getent group cyberforge-runner >/dev/null; then groupdel cyberforge-runner; fi
echo "Quitado."
