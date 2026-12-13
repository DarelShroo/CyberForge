#!/usr/bin/env bash
# Restaura una copia de scripts/backup.sh. REEMPLAZA los datos actuales.
#
#   scripts/restore.sh .backup/postgres/cyberforge-….dump
#
# Primero lee la copia entera: si está dañada, no toca nada. Después guarda otra
# copia de lo que hay ahora y restaura en una sola transacción: si algo falla, la
# base de datos queda como estaba.
set -euo pipefail
cd "$(dirname "$0")/.."
file="${1:?Indica la copia que quieres restaurar}"
[[ -f "$file" ]] || { echo "No existe $file" >&2; exit 1; }
[[ ! -f "$file.sha256" ]] || (cd "$(dirname "$file")" && sha256sum --quiet -c "$(basename "$file").sha256")

if [[ "${CONFIRM:-}" != "restaurar" ]]; then
  read -r -p "Se reemplazarán todos los datos actuales. Escribe «restaurar» para seguir: " answer
  [[ "$answer" == "restaurar" ]] || { echo "Cancelado."; exit 1; }
fi

umask 077
mkdir -p .backup/antes-de-restaurar
sql="$(mktemp .backup/restaurar-XXXXXX)"
trap 'rm -f "${sql:?}"' EXIT

docker compose up -d --wait postgres
echo "› Leyendo la copia"
{
  echo 'SET client_min_messages = warning; DROP SCHEMA public CASCADE; CREATE SCHEMA public;'
  docker compose exec -T postgres pg_restore --no-owner --no-acl -f - < "$file" | sed -E '/^CREATE SCHEMA public;$/d'
} > "$sql" || { echo "La copia está dañada o no se puede leer. No se ha cambiado nada." >&2; exit 1; }

echo "› Copia de lo que hay ahora"
scripts/backup.sh .backup/antes-de-restaurar
echo "› Parando la API y el worker"
docker compose stop api worker
echo "› Restaurando"
docker compose exec -T postgres psql -U cyberforge_owner -d cyberforge -v ON_ERROR_STOP=1 -q --single-transaction < "$sql" > /dev/null ||
  { echo "Ha fallado: los datos siguen como estaban. Para volver a arrancar: docker compose up -d" >&2; exit 1; }
echo "› Migraciones pendientes, permisos y arranque"
docker compose up -d --wait
echo "Restaurado: $file"
