#!/usr/bin/env bash
# Copia de seguridad de PostgreSQL, en caliente y coherente.
#
#   scripts/backup.sh [directorio]     # por defecto, .backup/postgres
#   KEEP=14 scripts/backup.sh          # conserva solo las 14 últimas (0 = todas)
#
# Contiene hashes de contraseña y datos personales: se guarda solo para quien
# la ejecuta. Cópiala además fuera de este equipo.
set -euo pipefail
cd "$(dirname "$0")/.."
dir="${1:-.backup/postgres}"
keep="${KEEP:-0}"

umask 077
mkdir -p "$dir"
out="$dir/cyberforge-$(date -u +%Y%m%dT%H%M%SZ).dump"
trap 'rm -f "${out:?}.part"' EXIT
docker compose exec -T postgres pg_dump -U cyberforge_owner -d cyberforge --format=custom --no-owner --no-acl > "$out.part"
# Una copia que no se puede leer no es una copia.
docker compose exec -T postgres pg_restore --list < "$out.part" > /dev/null
mv "$out.part" "$out"
(cd "$dir" && sha256sum "$(basename "$out")" > "$(basename "$out").sha256")
echo "Copia creada: $out ($(du -h "$out" | cut -f1))"

if ((keep > 0)); then
  find "$dir" -maxdepth 1 -name 'cyberforge-*.dump' -printf '%f\n' | sort -r | tail -n "+$((keep + 1))" |
    while read -r old; do
      rm -f "${dir:?}/${old:?}" "${dir:?}/${old:?}.sha256"
      echo "Retirada por antigüedad: $old"
    done
fi
