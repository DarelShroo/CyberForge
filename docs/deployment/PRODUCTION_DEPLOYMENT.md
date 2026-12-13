# Despliegue en una VM

Para una VM con Docker y un proxy inverso que ya existe (Nginx, Caddy, Nginx
Proxy Manager…) y que termina TLS. CyberForge no instala ni modifica el proxy.

## Requisitos

- Docker Engine 29 o posterior y Compose v2.
- Debian 13 con `/dev/kvm` y el motor de laboratorios:
  [instalación](../migration/DOCKER_TO_KATA_MIGRATION.md#desplegar).
- Memoria: los servicios tienen límites que suman 3 GB y cada laboratorio abierto usa
  unos 400 MB (8 a la vez por defecto). 12 GB con holgura.
- Unos 10 GB de disco para imágenes y motor, más los datos y 1 GB por laboratorio abierto.
- Que la VM no aloje nada más importante: ejecuta laboratorios de otras personas.

## Primera instalación

```bash
cp deploy/env.example .env        # y edita «Acceso»
scripts/init-env.sh               # genera los secretos que falten
docker build -o lab-runner/dist lab-runner && docker compose build lab
sudo scripts/kata/install-runtime.sh --env-file .env --start
sudo scripts/kata/load-image.sh && sudo scripts/kata/verify-runtime.sh
docker compose up -d --build --wait
docker compose run --rm tools node dist/cli.js admin:create nombre
```

Lo mínimo en `.env`, con el proxy en 192.168.1.3 y la VM en 192.168.1.6:

```bash
CYBERFORGE_PUBLIC_URL=https://cyberforge.example.org
CYBERFORGE_BIND=192.168.1.6
CYBERFORGE_PORT=10020
CYBERFORGE_TRUST_PROXY=192.168.1.3
```

- `PUBLIC_URL` tiene que ser exactamente la dirección del navegador: si no
  coincide, se rechazan todos los cambios con «La petición no ha superado la
  comprobación de seguridad».
- `TRUST_PROXY` tiene que ser la IP desde la que llega el proxy. Si falta, todo
  el mundo comparte los límites de una sola IP. Compruébalo: en
  `docker compose logs api`, el campo `ip` debe ser el del visitante.
- `.env` contiene los secretos. Guárdalo también en un gestor de contraseñas.

Si vienes de la versión con Express y SQLite, sigue antes el
[plan de migración](../architecture/MIGRATION_PLAN.md#paso-de-una-instancia-existente).

## Proxy inverso

Debe **sobrescribir** `X-Forwarded-For` con la IP del cliente y `X-Forwarded-Proto`,
y esperar al menos 60 s las respuestas: la terminal usa sondeo largo y preparar
un laboratorio puede tardar. Ejemplo para Nginx:

```nginx
location / {
    proxy_pass http://192.168.1.6:10020;
    proxy_http_version 1.1;
    proxy_set_header Host              $host;
    proxy_set_header X-Forwarded-For   $remote_addr;
    proxy_set_header X-Forwarded-Proto $scheme;
    proxy_read_timeout 120s;
    client_max_body_size 64k;
}
```

En el cortafuegos, limita el puerto de CyberForge a la IP del proxy. Ten en
cuenta que Docker publica puertos por delante de `ufw`: usa la cadena
`DOCKER-USER` o el cortafuegos del hipervisor.

## Actualizar

```bash
scripts/backup.sh
git pull
docker compose up -d --build --wait   # migra la base de datos antes de arrancar
```

Si la VM va justa de disco o de memoria, **no construyas en ella**. En el homelab,
`scripts/deploy-homelab.sh` se lanza desde el equipo de desarrollo: construye
allí, envía solo las imágenes que cambian, copia la base y actualiza.

```bash
DRY_RUN=1 scripts/deploy-homelab.sh   # enseña qué cambiaría, sin tocar la VM
scripts/deploy-homelab.sh
```

Borra de la carpeta de la VM lo que ya no exista en el proyecto, salvo `.env`,
`.backup/` y `data/`. El espacio del almacén de Proxmox no lo puede comprobar:
míralo antes (`sudo lvs pve/data`); si se llena, Proxmox pausa la VM.

Para volver a las imágenes del despliegue anterior, en la VM:

```bash
for i in api tools; do docker tag cyberforge-$i:previa cyberforge-$i:latest; done
docker compose up -d --no-build --wait
sudo scripts/kata/load-image.sh
```

Si la migración falla, la API y el worker no arrancan con la versión nueva y el
error está en `docker compose logs migrate`. Para volver atrás: código anterior y,
si hubo migraciones, restaurar la copia.

Los cambios que solo afectan a `content/` se publican solos en medio minuto. Si
un fichero tiene un error, se sigue sirviendo la revisión anterior y el motivo
queda en `docker compose logs worker`.

## Copias de seguridad

```bash
scripts/backup.sh                     # .backup/postgres/cyberforge-<fecha>.dump
KEEP=14 scripts/backup.sh             # además, conserva solo las 14 últimas
scripts/restore.sh .backup/postgres/cyberforge-<fecha>.dump
```

La copia se hace en caliente y se comprueba que se puede leer. `restore.sh` pide
confirmación, guarda antes lo que hay y restaura en una sola transacción.

Para hacerla cada noche, con `crontab -e`:

```
15 4 * * * cd /ruta/a/CyberForge && KEEP=14 scripts/backup.sh >> .backup/backup.log 2>&1
```

Lleva las copias **fuera de la VM** y ensaya una restauración de vez en cuando.
Redis no necesita copia: solo tiene límites y trabajos en curso.

## Supervisión

- **Registros**: JSON por la salida estándar de cada contenedor, con rotación (5
  ficheros de 10 MB). Promtail o Alloy los recogen como los de cualquier otro
  contenedor. Campos útiles: `level`, `context`, `reqId`, `userId`, `res.statusCode`.
- **Estado**: `docker compose ps`. `/health/live` dice si el proceso responde y
  `/health/ready`, si llega a PostgreSQL. Sin Redis la API sigue lista, degradada.
- **Laboratorios**: [KATA_OPERATIONS](../operations/KATA_OPERATIONS.md). No aparecen en `docker ps`.
- **Métricas**: puerto 9464 de `api` y `worker`, sin publicar y con token. Para un
  Prometheus de otro equipo, pon en `.env` una dirección privada en
  `CYBERFORGE_METRICS_BIND` y arranca con los dos ficheros:

  ```bash
  docker compose -f docker-compose.yml -f docker-compose.metrics.yml up -d
  ```

  ```yaml
  scrape_configs:
    - job_name: cyberforge
      authorization: { credentials_file: /etc/prometheus/cyberforge-token }
      static_configs:
        - targets: ["192.168.1.6:9464", "192.168.1.6:9465"]
  ```

Alertas que merecen la pena: `cyberforge_dependency_up == 0`, crecimiento de
`cyberforge_internal_errors_total`, y `cyberforge_queue_jobs` con trabajos fallidos.

## Administración

```bash
docker compose run --rm tools node dist/cli.js            # todas las órdenes
docker compose run --rm tools node dist/cli.js user:reset-link nombre
docker compose run --rm tools node dist/cli.js content:validate
docker compose run --rm tools node dist/cli.js audit:prune
```

## Problemas habituales

| Síntoma | Causa |
|:--|:--|
| `ejecuta scripts/init-env.sh` al usar Compose | Faltan secretos en `.env` |
| `PUBLIC_URL debe usar https://` | Con `http://` solo se admiten `127.0.0.1` y `localhost` |
| El puerto está ocupado tras actualizar | Sigue el contenedor `web` anterior: `docker compose down --remove-orphans` |
| `password authentication failed` | Se ha cambiado o perdido `.env` con el volumen ya creado |
| Todo el mundo recibe «Demasiadas peticiones» | `TRUST_PROXY` no es la IP del proxy |
| Los laboratorios no arrancan | [KATA_TROUBLESHOOTING](../operations/KATA_TROUBLESHOOTING.md) |
