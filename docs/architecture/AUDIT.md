# Auditoría del sistema anterior

Estado del repositorio el 2026-12-12, antes de la reconstrucción. Una copia
exacta de ese código está en `.backup/pre-nestjs-20261212.tar.gz`, y la del
volumen de datos en `.backup/volumen-cyberforge-data-20261212.tar` (ambas
locales, no versionadas).

## Qué había

| Pieza | Detalle |
|:--|:--|
| Servidor | `server/`: 3.861 líneas de JavaScript (CommonJS) con Express 5, un único proceso |
| Datos | SQLite (`/data/cyberforge.db`, `better-sqlite3`, WAL) y, en instalaciones antiguas, los JSON originales en el mismo volumen |
| Contenido | `content/`: JSON y Markdown leídos del disco en cada petición |
| Interfaz | `web/`: Vue 3, TypeScript y Vite, servida por Express |
| Laboratorios | `server/labmgr.js` (gestor con el socket de Docker) y `lab-env/` (imagen con un agente HTTP) |
| Pruebas | `node --test` (unitarias y e2e con Docker) y Playwright |
| Despliegue | Compose con dos servicios (`web` y `lab-manager`) |

Aunque el encargo habla de «datos en JSON», la aplicación **ya usaba SQLite**
desde una versión anterior y conservaba los JSON como origen. La migración lee
los dos (ver [JSON_TO_POSTGRESQL](../migration/JSON_TO_POSTGRESQL.md)).

## Qué estaba bien y se conserva

- Aislamiento de laboratorios: un contenedor y una red interna por alumno, sin
  Internet, con capacidades mínimas y límites; el servidor web nunca tuvo el
  socket de Docker. El diseño se mantiene, reescrito en TypeScript.
- Corrección en el servidor: las respuestas no llegan al navegador.
- Sesiones de servidor con solo el SHA-256 del token en la base de datos.
- Rechazo de cualquier petición que venga de una red de laboratorio.
- CSP estricta, sin recursos externos ni código en línea.
- Contenido separado del código y editable sin reconstruir.

## Problemas encontrados

| # | Gravedad | Problema | Qué se ha hecho |
|:--|:--|:--|:--|
| 1 | Alta | Sin protección CSRF propia: solo `SameSite=Lax` | Token por sesión, comprobación de `Origin`/`Sec-Fetch-Site` y solo se acepta JSON |
| 2 | Alta | La cookie era `Secure` según `X-Forwarded-Proto`, una cabecera que puede poner cualquiera, y `TRUST_PROXY=1` confía en el último salto sea quien sea | `PUBLIC_URL` decide; con HTTPS la cookie es `__Host-…`. `TRUST_PROXY` solo admite IP o redes |
| 3 | Alta | El gestor de laboratorios no autenticaba a quien le llamaba: bastaba llegar a la red `ctl` | Token compartido obligatorio |
| 4 | Alta | Sin roles ni funciones de administración: para cualquier incidencia había que entrar en la base de datos | Roles `STUDENT`/`TEACHER`/`ADMIN`, API y CLI de administración |
| 5 | Media | Límites de peticiones en memoria: se perdían al reiniciar. Sin freno por cuenta, solo por IP | Contadores en Redis, por IP, por usuario y por cuenta |
| 6 | Media | Sin forma de recuperar la contraseña, ver las sesiones abiertas o cerrarlas | Flujos completos por correo o CLI |
| 7 | Media | Sin registro de auditoría ni registros estructurados | `audit_events` (solo inserción) y JSON con identificador de petición |
| 8 | Media | Sin métricas, y `/health` respondía bien aunque la base de datos fallase | Métricas con token y *liveness*/*readiness* separados |
| 9 | Media | `web` con sistema de ficheros escribible, sin `cap_drop` ni límites de recursos | Endurecimiento común en Compose |
| 10 | Media | `GET /api/auth/status` publicaba cuántos perfiles había | Solo `hasProfiles` |
| 11 | Media | JavaScript sin tipos y validación escrita a mano en cada ruta | TypeScript estricto y DTO con lista blanca |
| 12 | Baja | Contraseñas con scrypt y mínimo de 8 caracteres | Argon2id y mínimo de 10. Los hashes scrypt se renuevan solos al entrar |
| 13 | Baja | Las sesiones no tenían caducidad absoluta: con uso, duraban siempre | 14 días sin uso, 30 como máximo |
| 14 | Baja | Sin integración continua | GitHub Actions |
