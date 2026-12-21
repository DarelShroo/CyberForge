# Cambios de la API respecto a la versión anterior

Las rutas y los cuerpos se mantienen salvo lo que sigue. Las rutas de lectura se
compararon una a una con el servidor anterior sobre los mismos datos.

| Antes | Ahora |
|:--|:--|
| `/api/…` | `/api/v1/…` |
| Error `{ "error": "…" }` | `{ "statusCode", "code", "message", "details"?, "requestId" }` |
| Cookie `cf_auth` | `cf_session`, o `__Host-cf_session` con HTTPS |
| — | Los cambios (`POST`, `PUT`, `PATCH`, `DELETE`) con sesión llevan `X-CSRF-Token`. El token llega en `csrfToken` al entrar, al registrarse, al cambiar la contraseña y en `GET /auth/status` |
| `GET /auth/status` → `profiles` (número) | `hasProfiles` (sí o no), `mail` y `csrfToken` |
| `profile` | Añade `role` |
| Contraseña nueva de 8 caracteres o más | 10 o más |
| Contraseña actual incorrecta al cambiarla: 401 | 403 (`WRONG_PASSWORD`): un 401 significa siempre que no hay sesión |
| `navigator.sendBeacon` para cerrar la terminal | `fetch` con `keepalive`, para poder enviar el token |
| `GET /health` → `service: cyberforge-web` | `GET /health`, `/health/live` y `/health/ready` |

## Rutas nuevas

| Ruta | Permiso |
|:--|:--|
| `GET /auth/me`, `PATCH /auth/profile`, `PUT /auth/email` | Sesión |
| `GET /auth/sessions`, `DELETE /auth/sessions[/:id]`, `POST /auth/logout-all` | Sesión |
| `POST /auth/password/forgot`, `/auth/password/reset`, `/auth/email/verify` | Públicas, con límite |
| `GET /teaching/students`, `GET /teaching/students/:id/progress` | `TEACHER` o `ADMIN` |
| `/admin/users…`, `/admin/ranking`, `/admin/audit`, `/admin/content…`, `/admin/queues…`, `/admin/job-failures` | `ADMIN` |

La descripción completa es la de Swagger: en desarrollo está en
`http://127.0.0.1:3000/api/docs`. En producción se desactiva por defecto.
