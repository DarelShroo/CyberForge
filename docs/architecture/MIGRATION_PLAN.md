# Plan de migración y estado

| Fase | Contenido | Estado |
|:--|:--|:--|
| 1 | Auditoría y copias de seguridad de código y datos | Hecho |
| 2 | Backend NestJS con las mismas reglas y las mismas respuestas | Hecho |
| 3 | Esquema PostgreSQL y migraciones | Hecho |
| 4 | Importador de SQLite y JSON, con simulacro y verificación | Hecho; probado con una copia de los datos reales |
| 5 | Redis, colas y worker | Hecho |
| 6 | Docker: imágenes, redes, límites y secretos | Hecho |
| 7 | Interfaz adaptada a `/api/v1` y pantallas de cuenta | Hecho |
| 8 | Pruebas unitarias, de integración, e2e e interfaz | Hecho |
| 9 | Paso de la instancia en uso (local y VM) | **Pendiente: lo ejecuta quien la administra** |

## Paso de una instancia existente

Corte de unos minutos. El volumen anterior no se modifica en ningún momento.

```bash
# 1. Copia del volumen anterior, con la aplicación parada
docker compose down
mkdir -p .backup
docker run --rm -v cyberforge_cyberforge-data:/data:ro -v "$PWD/.backup:/out" \
  debian:bookworm-slim tar -C /data -cf /out/volumen-$(date +%Y%m%d).tar .

# 2. Código nuevo, secretos y arranque
scripts/init-env.sh
docker compose up -d --build --wait

# 3. Datos: simulacro, importación y verificación
docker compose run --rm tools node dist/cli.js legacy:import --source /legacy --dry-run
docker compose run --rm tools node dist/cli.js legacy:import --source /legacy
docker compose run --rm tools node dist/cli.js legacy:verify --source /legacy

# 4. Primer administrador (o admin:grant, si la cuenta ya existe)
docker compose run --rm tools node dist/cli.js admin:create nombre
```

Haz el paso 3 antes de avisar al alumnado: si alguien crea una cuenta con un
usuario que también está en los datos anteriores, la importación lo indica y no
la sobrescribe.

El paso 1 es necesario (`docker compose down` **antes** de actualizar): el
servicio se llamaba `web` y ahora `api`, y el contenedor antiguo seguiría
ocupando el puerto. Si ya has actualizado, usa `docker compose down --remove-orphans`.

**Nunca uses `down -v`**: borra los volúmenes.

## Vuelta atrás

La imagen `cyberforge-web:latest` y el volumen `cyberforge-data` siguen intactos:

```bash
docker compose down
mkdir ../cyberforge-anterior && tar -xzf .backup/pre-nestjs-20261212.tar.gz -C ../cyberforge-anterior
cd ../cyberforge-anterior && docker compose -p cyberforge up -d
```

Lo que se haya hecho en la versión nueva no vuelve a la anterior.

## Qué cambia para quien la usa

- Hay que volver a entrar: las sesiones abiertas no se migran. Las contraseñas sí.
- Las contraseñas **nuevas** necesitan 10 caracteres; las existentes siguen valiendo.
