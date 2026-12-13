# Backend de CyberForge

API REST, worker y herramientas de administración. NestJS 12, TypeScript
estricto, PostgreSQL 18 con Prisma 7, Redis 8 y BullMQ.

La arquitectura y sus porqués están en
[TARGET_ARCHITECTURE](../docs/architecture/TARGET_ARCHITECTURE.md).

## Desarrollo

Desde la raíz del repositorio, con Node 24 y Docker:

```bash
scripts/dev.sh      # PostgreSQL y Redis en Docker; API, worker y Vite con recarga
```

Interfaz en <http://127.0.0.1:5173> y Swagger en <http://127.0.0.1:3000/api/docs>.

## Puntos de entrada

| Fichero | Proceso |
|:--|:--|
| `src/main.ts` | API. También sirve `web/dist` |
| `src/worker.ts` | Worker de las colas |
| `src/cli.ts` | Administración y migración de datos (`node dist/cli.js --help`) |

## Base de datos

```bash
npx prisma migrate dev --name lo_que_cambia     # tras editar prisma/schema.prisma
```

Las migraciones aplicadas no se editan. En producción las aplica el servicio
`migrate` con `prisma migrate deploy`; `db push` no se usa. Hay dos conexiones:
`OWNER_DATABASE_URL` (migraciones) y `DATABASE_URL` (aplicación, sin permiso para
cambiar el esquema). Si añades una tabla, `db:grant` le da los permisos habituales.

## Pruebas

```bash
npm run test:unit
npm run test:integration    # necesita Docker y haber ejecutado «npm run build»
npm run lint && npm run typecheck && npm run format:check
```

Las de integración lanzan los **procesos compilados** (`dist/main.js` y
`dist/worker.js`) contra PostgreSQL y Redis efímeros de Testcontainers, cada
fichero con su propia base de datos. Los laboratorios se simulan; los reales se
prueban con `scripts/test-e2e.sh`.

## Al añadir una ruta

- Exige sesión por defecto. `@Public()` la abre: hay que añadirla también a la
  lista de `test/integration/security.spec.ts`, que comprueba que no haya otras.
- Si no es para cualquier alumno, lleva `@RequirePermission(…)`.
- El usuario sale de `@CurrentUser()`, nunca de la petición.
- Toda entrada tiene su DTO: los campos no declarados rechazan la petición.
