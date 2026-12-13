# Pila AISLADA de pruebas, compartida por test-e2e.sh y test-ui.sh (se carga con
# «source»). Proyecto Docker, puerto, imágenes, volúmenes, redes de laboratorio
# y secretos propios: nunca usa el .env ni la instancia normal («cyberforge»).

export CYBERFORGE_E2E_PROJECT="${CYBERFORGE_E2E_PROJECT:-cyberforge-e2e}"
export CYBERFORGE_PORT="${CYBERFORGE_E2E_PORT:-18080}"
if [[ "$CYBERFORGE_E2E_PROJECT" == "cyberforge" || "$CYBERFORGE_PORT" == "8080" ]]; then
  echo "Negativa: las pruebas no pueden usar la instancia normal." >&2
  exit 2
fi
export CYBERFORGE_BIND=127.0.0.1
export CYBERFORGE_PUBLIC_URL="http://127.0.0.1:${CYBERFORGE_PORT}"
export CYBERFORGE_E2E_URL="$CYBERFORGE_PUBLIC_URL"
# Imágenes con otra etiqueta: construir para probar no cambia las de producción.
export CYBERFORGE_TAG=e2e
# Las pruebas crean muchos perfiles desde la misma IP.
export CYBERFORGE_AUTH_RATE_LIMIT=100000 CYBERFORGE_API_RATE_LIMIT=100000
export CYBERFORGE_IP_RATE_LIMIT=100000 CYBERFORGE_LAB_START_RATE_LIMIT=100000
export CYBERFORGE_REGISTRATION=open CYBERFORGE_MAIL_TRANSPORT=disabled CYBERFORGE_TRUST_PROXY= CYBERFORGE_CORS_ORIGINS=

# Secretos de usar y tirar. COMPOSE_ENV_FILES hace que Compose lea este fichero
# y NO el .env, también en las órdenes que lanzan las propias pruebas.
mkdir -p .cache
export COMPOSE_ENV_FILES="$PWD/.cache/e2e.env"
scripts/init-env.sh "$COMPOSE_ENV_FILES" > /dev/null

# Los laboratorios los ejecuta el gestor de ESTE equipo, y las pruebas los crean y
# destruyen: solo se admite un equipo desechable, instalado con el token de arriba.
check_runner() {
  local token socket=/run/cyberforge/api/runner.sock
  token="$(sed -n 's/^CYBERFORGE_LAB_MANAGER_TOKEN=//p' "$COMPOSE_ENV_FILES")"
  if [[ "$(sudo -n curl -s -o /dev/null -w '%{http_code}' --unix-socket "$socket" -H "Authorization: Bearer $token" http://runner/v1/labs)" != 200 ]]; then
    echo "Estas pruebas necesitan un equipo desechable con el gestor de laboratorios de pruebas." >&2
    echo "Desde tu equipo: scripts/kata/test-vm.sh up && scripts/kata/test-vm.sh test" >&2
    exit 2
  fi
}

compose() { docker compose -p "$CYBERFORGE_E2E_PROJECT" "$@"; }
cleanup() { [[ -n "${KEEP:-}" ]] || compose down -v --remove-orphans >/dev/null 2>&1 || true; }

start_stack() {
  check_runner
  trap cleanup EXIT
  echo "› Pila de pruebas: $CYBERFORGE_E2E_PROJECT en $CYBERFORGE_E2E_URL"
  compose down -v --remove-orphans >/dev/null 2>&1 || true
  compose up -d --build --wait --wait-timeout 180
}
