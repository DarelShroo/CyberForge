#!/usr/bin/env bash
# Pasa la imagen de los laboratorios de Docker (donde se construye) al containerd
# de los laboratorios (donde se ejecuta). Las máquinas abiertas siguen con la suya.
#
#   sudo scripts/kata/load-image.sh [imagen]        # por defecto cyberforge-lab:latest
#   docker save imagen | ssh vm sudo …/load-image.sh -    # desde otro equipo
set -euo pipefail
source "$(dirname "$0")/versions.sh"
[[ $EUID -eq 0 ]] || { echo "load-image: hay que ejecutarlo con sudo" >&2; exit 1; }
import() { "${CTR[@]}" images import --snapshotter erofs --platform linux/amd64 --base-name docker.io/library/cyberforge-lab -; }
if [[ "${1:-}" == - ]]; then import; else docker save "${1:-cyberforge-lab:latest}" | import; fi
"${CTR[@]}" images ls -q | grep cyberforge-lab
