# Arquitectura

## Vista general

```
 Navegador ──► proxy inverso externo (TLS) ──► api :3000   (red «public»)
                                                │
              ┌─────────────────────────────────┤
   red «data» │ (interna)                       │ socket Unix
       ┌──────┴─────┐                    ┌──────┴──────┐
       │ postgres   │                    │ lab-runner  │  fuera de Docker (systemd)
       │ redis      │                    └──────┬──────┘
       └──────┬─────┘                           │ containerd + Kata
       ┌──────┴─────┐                    ┌──────┴──────────────┐
       │ worker     │─► «egress» ► SMTP  │ una microVM por     │ …
       └────────────┘                    │ alumno, con su red  │
                                         └─────────────────────┘
```

Los laboratorios se detallan en [LAB_EXECUTION_ARCHITECTURE](LAB_EXECUTION_ARCHITECTURE.md).

| Proceso | Imagen | Función |
|:--|:--|:--|
| `api` | `cyberforge-api` | API e interfaz compilada. Único puerto publicado |
| `worker` | `cyberforge-api`, orden `node dist/worker.js` | Colas BullMQ: correo, publicación de contenido y limpieza |
| `migrate` | `cyberforge-tools` | En cada arranque y antes que los demás: migraciones, permisos y contenido |
| `tools` | `cyberforge-tools` | CLI de administración, a petición |
| `lab-runner` | Ninguna: binario del equipo | Crea y destruye las microVM de laboratorio. Único con acceso al motor |

Es un monolito modular con procesos separados, no un conjunto de microservicios:
comparten código, esquema y versión.

## Tecnologías

Node.js 24 LTS · NestJS 12 · TypeScript 6 estricto · PostgreSQL 18 · Prisma 7 ·
Redis 8 · BullMQ 6 · Argon2id · Pino · Prometheus. Las versiones exactas están
fijadas en [`backend/package.json`](../../backend/package.json); ninguna es
preliminar.

## Código (`backend/src`)

| Directorio | Responsabilidad |
|:--|:--|
| `auth`, `users` | Cuentas, sesiones, contraseñas, tokens de un solo uso |
| `admin`, `teaching` | Gestión de cuentas y sistema; consulta de progreso por el profesorado |
| `catalog` | Contenido: lectura, validación, publicación y catálogo en memoria |
| `subjects`, `evaluations`, `concepts`, `laboratories`, `progress` | Lo que usa el alumno |
| `mail`, `maintenance`, `queues` | Trabajos en segundo plano |
| `audit`, `metrics`, `health` | Operación |
| `legacy-import` | Migración desde SQLite y JSON |
| `common`, `config`, `cache`, `database` | Infraestructura |

Cada petición pasa, en este orden, por: rechazo de redes de laboratorio →
cabeceras → límite por IP → sesión → CSRF → permisos → límite por usuario →
validación del DTO → controlador → servicio. Las rutas exigen sesión salvo las
marcadas con `@Public()`.

## Modelo de datos

El esquema comentado está en
[`schema.prisma`](../../backend/prisma/schema.prisma). Tiene tres zonas:

- **Identidad**: `users`, `profiles`, `sessions`, tokens de un solo uso,
  `audit_events`, `job_failures`.
- **Catálogo**: asignaturas, unidades, temas, secciones, ejercicios, preguntas,
  laboratorios, conceptos y currículo, con su revisión de publicación.
- **Progreso**: visitas, lecturas, ejercicios, evaluaciones e intentos,
  laboratorios y favoritos, con claves foráneas a las otras dos zonas.

JSONB solo donde la forma depende del tipo de elemento (opciones de una
pregunta, respuesta de un alumno, detalle de un evento). El resto son columnas
con sus restricciones.

## Decisiones

| Decisión | Motivo |
|:--|:--|
| El contenido se redacta en `content/` y se **publica** en PostgreSQL por revisiones | Se mantiene la edición en git, y el progreso puede tener claves foráneas a lo que existe. Lo retirado se archiva, no se borra |
| La API sirve el catálogo desde memoria y mira cada 5 s si hay otra revisión | Son pocos MB y casi no cambian: evita decenas de consultas por página |
| Permisos en código, no en tablas | Son los que comprueba el propio código. Se revisan en cada cambio y no se amplían con una petición |
| Dos roles de PostgreSQL | La aplicación no puede alterar el esquema ni reescribir la auditoría, ni siquiera con una inyección SQL |
| Las acciones del alumno son transacciones, no trabajos en cola | Necesitan respuesta inmediata. A las colas va lo lento, lo falible y lo periódico |
| Sin Redis se puede seguir estudiando; los contadores pasan a memoria | Una caída de la caché no debe parar la clase |
| Sesiones en PostgreSQL y no en Redis | Revocación inmediata, y sobreviven a un reinicio de la caché |
