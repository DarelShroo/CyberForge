#!/usr/bin/env bash
# Entorno de desarrollo: PostgreSQL y Redis en Docker (proyecto cyberforge-dev,
# solo en este equipo); API, worker y Vite en el propio equipo, con recarga.
#
#   scripts/dev.sh                 # http://127.0.0.1:5173
#   scripts/dev.sh prepare         # solo prepara la base de datos y termina
#   docker compose -f docker-compose.dev.yml down      # parar (-v borra los datos)
#
# Las contraseñas se generan la primera vez en .cache/dev.env (no se versiona).
# Los correos se escriben en el registro del worker. Los laboratorios necesitan
# el motor de Kata: scripts/kata/test-vm.sh levanta una VM desechable con él.
set -euo pipefail
cd "$(dirname "$0")/.."

env_file="$PWD/.cache/dev.env"
if [[ ! -f "$env_file" ]]; then
  mkdir -p .cache
  (umask 077
   for name in DEV_OWNER_PASSWORD DEV_APP_PASSWORD DEV_REDIS_PASSWORD APP_SECRET METRICS_TOKEN LAB_MANAGER_TOKEN; do
     printf '%s=%s\n' "$name" "$(openssl rand -hex 32)"
   done > "$env_file")
fi
set -a; source "$env_file"; set +a
export COMPOSE_ENV_FILES="$env_file"
pg="127.0.0.1:${DEV_PG_PORT:-55433}/cyberforge"
export OWNER_DATABASE_URL="postgresql://cyberforge_owner:${DEV_OWNER_PASSWORD}@${pg}"
export DATABASE_URL="postgresql://cyberforge_app:${DEV_APP_PASSWORD}@${pg}"
export REDIS_URL="redis://:${DEV_REDIS_PASSWORD}@127.0.0.1:${DEV_REDIS_PORT:-56380}"
export NODE_ENV=development PUBLIC_URL="http://127.0.0.1:5173" PORT="${PORT:-3000}" MAIL_TRANSPORT=log
export CYBERFORGE_API="http://127.0.0.1:$PORT"

[[ -d node_modules ]] || npm ci
[[ -d backend/node_modules ]] || npm ci --prefix backend
docker compose -f docker-compose.dev.yml up -d --wait
(cd backend && npm run build && npx prisma migrate deploy && node dist/cli.js db:grant && node dist/cli.js content:sync)
[[ "${1:-}" != "prepare" ]] || exit 0

trap 'kill 0' EXIT
(cd backend && METRICS_PORT=9464 npx tsc -p tsconfig.build.json --watch --preserveWatchOutput) &
(cd backend && METRICS_PORT=9464 node --watch dist/main.js) &
(cd backend && METRICS_PORT=9465 node --watch dist/worker.js) &
npm run dev:web
