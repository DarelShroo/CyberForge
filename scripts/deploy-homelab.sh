#!/usr/bin/env bash
# Despliega CyberForge en la VM pública del homelab (VM 101, public-vm).
#
#   scripts/deploy-homelab.sh              # construye aquí, envía y actualiza
#   DRY_RUN=1 scripts/deploy-homelab.sh    # construye y enseña qué cambiaría
#
# - Las imágenes se construyen en ESTE equipo, de una en una, y se envían solo
#   las que cambian. No construyas en la VM: el 12-12-2026 eso llenó el almacén
#   de discos de Proxmox y la dejó parada.
# - Copia el proyecto con rsync a ~/CyberForge en la VM y borra allí lo que ya no
#   exista aquí, salvo .env, .backup/ y data/. El .env solo recibe los
#   secretos que falten. Debe tener:
#     CYBERFORGE_BIND=192.168.1.6
#     CYBERFORGE_PORT=10020
#     CYBERFORGE_PUBLIC_URL=https://cyberforge.darelhomelab.duckdns.org
#     CYBERFORGE_TRUST_PROXY=<IP del proxy, LXC 100>
# - Antes de actualizar, hace una copia de PostgreSQL en la VM y deja las
#   imágenes en uso con la etiqueta «previa».
# - Si en la VM sigue la versión con Express y SQLite, se detiene ANTES de tocar
#   nada: ese paso es manual (docs/architecture/MIGRATION_PLAN.md).
# - Los laboratorios los ejecuta Kata, FUERA de Docker. Si el motor falta o ha
#   cambiado, se instala primero desde una carpeta aparte y se verifica con una
#   microVM real. Si algo falla ahí, la web sigue con la versión que tenía.
#   Necesita sudo sin contraseña en la VM y /dev/kvm.
# - Los contenedores tienen restart: unless-stopped y Docker está habilitado
#   en systemd: el servicio vuelve solo tras reiniciar la VM.
#
# Publicación: https://cyberforge.darelhomelab.duckdns.org (Nginx en el proxy
# público LXC 100 → 192.168.1.6:10020).
set -euo pipefail
cd "$(dirname "$0")/.."

HOST="${CYBERFORGE_DEPLOY_HOST:-homelab-debian}"   # alias SSH de 192.168.1.6
DIR="${CYBERFORGE_DEPLOY_DIR:-CyberForge}"         # relativo al home del usuario remoto
URL="${CYBERFORGE_PUBLIC_URL:-https://cyberforge.darelhomelab.duckdns.org}"
TAG="${CYBERFORGE_TAG:-latest}"                    # etiqueta que usa la VM
DRY_RUN="${DRY_RUN:-}"
MIN_FREE_GB=6
IMAGES=(cyberforge-api cyberforge-tools)            # las que ejecuta Docker en la VM
LAB=cyberforge-lab                                 # la ejecuta Kata
STAGE=.cache/motor                                 # en la VM, dentro de $DIR
new="envio-$(date -u +%Y%m%dT%H%M%SZ)"

# Huella de una imagen: capas y arranque. El identificador no sirve para comparar
# entre equipos, porque depende de cómo guarde las imágenes cada Docker.
fingerprint='{{json .RootFS.Layers}} {{json .Config.Env}} {{json .Config.Entrypoint}} {{json .Config.Cmd}} {{json .Config.User}}'

build_env="$(mktemp)"
cleanup() {
  rm -f -- "$build_env"
  docker image rm "${IMAGES[@]/%/:$new}" "$LAB:$new" >/dev/null 2>&1 || true
}
trap cleanup EXIT

echo "› Comprobando la VM"
ssh "$HOST" "bash -s -- '$DIR' '$MIN_FREE_GB'" <<'REMOTE'
set -euo pipefail
cd "$1"
if docker ps -a --format '{{.Names}}' | grep -qx cyberforge-web-1; then
  echo "Sigue la versión anterior (cyberforge-web-1). Haz primero el paso manual:" >&2
  echo "docs/architecture/MIGRATION_PLAN.md, «Paso de una instancia existente»." >&2
  exit 1
fi
if [[ ! -c /dev/kvm ]]; then
  echo "La VM no tiene /dev/kvm: los laboratorios no pueden ejecutarse aislados." >&2
  echo "Actívalo en Proxmox: docs/migration/DOCKER_TO_KATA_MIGRATION.md." >&2
  exit 1
fi
for name in PUBLIC_URL TRUST_PROXY; do
  grep -q "^CYBERFORGE_$name=." .env || { echo "Falta CYBERFORGE_$name en el .env de la VM" >&2; exit 1; }
done
free="$(df -BG --output=avail . | tail -1 | tr -dc 0-9)"
if (( free < $2 )); then
  echo "Quedan $free GB libres en la VM; hacen falta $2." >&2
  exit 1
fi
REMOTE

echo "› Construyendo las imágenes en este equipo"
# Compose exige estas variables también para construir. No llegan a las imágenes,
# y con un fichero propio no se usan las del .env local.
for name in APP_SECRET DB_OWNER_PASSWORD DB_APP_PASSWORD REDIS_PASSWORD METRICS_TOKEN LAB_MANAGER_TOKEN; do
  echo "CYBERFORGE_$name=solo-para-construir"
done > "$build_env"
CYBERFORGE_TAG="$new" COMPOSE_PARALLEL_LIMIT=1 \
  docker compose --env-file "$build_env" -p cyberforge-envio --profile '*' build --quiet
docker build --quiet -o lab-runner/dist lab-runner >/dev/null

changed=()
for image in "${IMAGES[@]}"; do
  here="$(docker image inspect -f "$fingerprint" "$image:$new")"
  there="$(ssh "$HOST" "docker image inspect -f '$fingerprint' '$image:$TAG' 2>/dev/null || true" </dev/null)"
  if [[ "$here" != "$there" ]]; then changed+=("$image"); fi
done
echo "  cambian: ${changed[*]:-ninguna}"

# Huella de todo lo que forma el motor. La VM guarda la del último despliegue y le
# añade la de sus propios ajustes: cambiar un límite en el .env también cuenta.
engine="$({
  cat lab-runner/dist/lab-runner lab-runner/deploy/* scripts/kata/{install-runtime,load-image,versions}.sh
  docker image inspect -f "$fingerprint" "$LAB:$new"
} | sha256sum | cut -d' ' -f1)"
engine_state="$(ssh "$HOST" "bash -s -- '$DIR' '$engine'" <<'REMOTE'
cd "$1" || exit 1
now="$2 $(grep -E '^CYBERFORGE_(LAB_|RUNNER_GID=|TAG=)' .env | sha256sum | cut -d' ' -f1)"
if systemctl is-active --quiet cyberforge-lab-runner && [[ "$(cat /opt/cyberforge/desplegado 2>/dev/null)" == "$now" ]]
then echo igual; else echo cambia; fi
REMOTE
)"
echo "  motor de laboratorios: $engine_state"

sync_files() {
  rsync -az --delete --chmod=Du=rwx,Dgo=rx,Fu+rw,Fgo+r "$@" --include /lab-runner/dist/ \
    --exclude .git --exclude node_modules/ --exclude /.backup/ --exclude /data/ --exclude /.cache/ \
    --exclude test-results/ --exclude playwright-report/ --exclude dist/ --exclude coverage/ \
    --exclude /backend/src/generated/ --exclude .env --exclude '.env.*' \
    --exclude '*.tmp' --exclude __pycache__/ --exclude /.idea/ --exclude /.vscode/ --exclude /.claude/ \
    ./ "$HOST:$DIR/"
}

if [[ -n "$DRY_RUN" ]]; then
  echo "› Simulacro: ficheros que cambiarían en la VM"
  sync_files --dry-run --itemize-changes | grep -E '^(<f|\*deleting)' || echo "  ninguno"
  echo "No se ha cambiado nada en la VM."
  exit 0
fi

if [[ "$engine_state" != igual ]]; then
  echo "› Motor de laboratorios: instalación y verificación (la web sigue como estaba)"
  ssh "$HOST" "sudo -n true && mkdir -p '$DIR/$STAGE'" </dev/null || {
    echo "Hace falta sudo sin contraseña en la VM para instalar el motor." >&2; exit 1; }
  rsync -azR --delete --chmod=Du=rwx,Dgo=rx,Fu+rw,Fgo+r --exclude __pycache__/ \
    scripts/kata lab-runner/dist lab-runner/deploy content/labs "$HOST:$DIR/$STAGE/"
  # La descarga de Kata (1 GB) va a /var/tmp: en Debian 13, /tmp está en memoria.
  ssh "$HOST" "cd '$DIR/$STAGE' && sudo -n env TMPDIR=/var/tmp scripts/kata/install-runtime.sh --env-file ../../.env --start" </dev/null
  docker save "$LAB:$new" | gzip -1 |
    ssh "$HOST" "set -o pipefail; cd '$DIR/$STAGE' && gunzip | sudo -n scripts/kata/load-image.sh - >/dev/null"
  ssh "$HOST" "bash -s -- '$DIR/$STAGE' '$LAB' '$new' '$TAG'" <<'REMOTE'
set -euo pipefail
cd "$1"
source scripts/kata/versions.sh
sudo -n "${CTR[@]}" images tag --force "docker.io/library/$2:$3" "docker.io/library/$2:$4" >/dev/null
sudo -n "${CTR[@]}" images rm "docker.io/library/$2:$3" >/dev/null
if ! sudo -n scripts/kata/verify-runtime.sh </dev/null; then
  echo "El motor no ha pasado la verificación. La plataforma no se ha tocado." >&2
  exit 1
fi
REMOTE
fi

if (( ${#changed[@]} )); then
  echo "› Enviando imágenes"
  docker save "${changed[@]/%/:$new}" | gzip -1 | ssh "$HOST" 'gunzip | docker load'
fi

echo "› Copia de seguridad"
ssh "$HOST" "bash -s -- '$DIR' '$TAG'" <<'REMOTE'
set -euo pipefail
cd "$1"
export CYBERFORGE_TAG="$2"
if [[ -f docker-compose.yml && -n "$(docker compose ps -q postgres </dev/null)" ]]; then
  KEEP=14 scripts/backup.sh </dev/null
fi
REMOTE

echo "› Sincronizando con $HOST:$DIR"
sync_files

echo "› Arranque"
ssh "$HOST" "bash -s -- '$DIR' '$TAG' '$new' ${changed[*]}" <<'REMOTE'
set -euo pipefail
cd "$1"; tag="$2"; new="$3"; shift 3
export CYBERFORGE_TAG="$tag"
scripts/init-env.sh </dev/null
old=()
# Las dos «previa» son siempre del mismo despliegue, aunque cambie solo una.
if (( $# )); then
  for image in cyberforge-{api,tools}; do
    docker image inspect "$image:$tag" >/dev/null 2>&1 || continue
    old+=("$(docker image inspect -f '{{.Id}}' "$image:previa" 2>/dev/null || true)")
    docker tag "$image:$tag" "$image:previa"
  done
fi
for image in "$@"; do
  docker tag "$image:$new" "$image:$tag"
  docker image rm "$image:$new" >/dev/null
done
# --remove-orphans: quita el antiguo lab-manager, que tenía el socket de Docker.
if ! docker compose up -d --no-build --remove-orphans --wait --wait-timeout 300 </dev/null; then
  docker compose ps -a
  echo "No ha arrancado. Motivo: docker compose logs migrate api worker" >&2
  echo "Vuelta atrás: docs/deployment/PRODUCTION_DEPLOYMENT.md, «Actualizar»." >&2
  exit 1
fi
# La «previa» del despliegue anterior ya no hace falta, si se quedó sin etiquetas.
for id in "${old[@]}"; do
  if [[ -n "$id" && "$(docker image inspect -f '{{len .RepoTags}}' "$id" 2>/dev/null)" == 0 ]]; then
    docker image rm "$id" >/dev/null 2>&1 || true
  fi
done
docker compose ps
REMOTE

if [[ "$engine_state" != igual ]]; then
  echo "› Motor de laboratorios: carpeta definitiva"
  # Hasta ahora leía los guiones de la carpeta provisional.
  ssh "$HOST" "bash -s -- '$DIR' '$STAGE' '$engine'" <<'REMOTE'
set -euo pipefail
cd "$1"
sudo -n scripts/kata/install-runtime.sh --env-file .env --start </dev/null | tail -1
echo "$3 $(grep -E '^CYBERFORGE_(LAB_|RUNNER_GID=|TAG=)' .env | sha256sum | cut -d' ' -f1)" |
  sudo -n tee /opt/cyberforge/desplegado >/dev/null
rm -rf -- "${2:?}"
REMOTE
fi

echo "› Comprobando que la API llega al motor"
ssh "$HOST" "bash -s -- '$DIR' '$TAG'" <<'REMOTE'
set -euo pipefail
cd "$1"
export CYBERFORGE_TAG="$2"
docker compose exec -T api node -e '
  const ask = (left) => {
    const retry = (why) => (left ? setTimeout(ask, 1000, left - 1) : (console.error("  no llega:", why), process.exit(1)));
    require("http").get({ socketPath: "/run/cyberforge/runner.sock", path: "/v1/labs", timeout: 5000,
      headers: { authorization: "Bearer " + process.env.LAB_MANAGER_TOKEN } },
      (r) => (r.resume(), r.statusCode === 200 ? (console.log("  bien"), process.exit(0)) : retry(r.statusCode)),
    ).on("error", (e) => retry(e.message));
  };
  ask(20);' </dev/null
REMOTE

echo "› Comprobando $URL"
curl -fsS -m 20 --retry 5 --retry-delay 2 --retry-all-errors "$URL/health" && echo
