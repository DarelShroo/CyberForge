# Arquitectura: reglas de cambio

La arquitectura vigente está en [TARGET_ARCHITECTURE](../architecture/TARGET_ARCHITECTURE.md)
y [LAB_EXECUTION_ARCHITECTURE](../architecture/LAB_EXECUTION_ARCHITECTURE.md). Aquí, qué
conservar al cambiarla.

## Responsabilidades

| Pieza | Decide | No hace |
|:--|:--|:--|
| Navegador | Presentación | Identidad, notas, permisos, propiedad |
| `api` | Identidad, permisos, corrección, progreso | Ejecutar órdenes; elegir imagen, red o privilegios |
| `worker` | Correo, publicación de contenido, limpieza | Atender al navegador |
| `lab-runner` | Todo lo que define una máquina | Conocer alumnos, notas o contenido |
| Agente (`lab-env/agent.py`) | Ejecutar en su máquina | Dar fe de nada: su respuesta es hostil |
| `content/` | Qué se enseña y cómo se comprueba | Conceder privilegios |

Dentro del backend: el controlador traduce HTTP, el servicio decide y el repositorio
guarda. La lógica que se puede escribir como función pura se escribe así (`grading.ts`,
`exam.ts`, `evidence.ts`, `summary.ts`): es lo que permite probarla de forma exhaustiva.

## Dependencias

- Un módulo usa de otro solo lo que exporta. `catalog` no depende de quien lo consume.
- Sin ciclos nuevos. Hoy no los hay entre ficheros, pero sí entre carpetas: `metrics`↔`queues`, `laboratories`↔`progress`, y `common` con `auth` y `audit` (por los guards). No los amplíes.
- Una biblioteca nueva necesita autorización y una razón que la biblioteca estándar no cubra.

## Contratos

| Contrato | Definición | Al cambiarlo |
|:--|:--|:--|
| API ↔ interfaz | DTO y vistas del backend | `web/src/api/types.ts` y prueba de integración |
| API ↔ `lab-runner` | `backend/src/laboratories/lab-clients.ts` y `lab-runner/internal/lab/api.go` | Los dos lados, `fake-lab.ts` y pruebas de Go |
| `lab-runner` ↔ agente | `lab-env/agent.py` | Lista de rutas de `api.go`; imagen y gestor se despliegan juntos |
| Contenido ↔ backend | `content-validator.ts` | Validador, vista pública y README |
| Identificadores publicados | `content/` | No cambian; un traslado va en `content/moves.json` |

## Errores

Un error previsto es un `AppError` con código estable y un mensaje para la persona. Uno
imprevisto llega al filtro global: 500 genérico y detalle en el registro. Solo se captura
lo que se sabe tratar. Si se ignora un fallo a propósito (caché, `touch`), un comentario
dice por qué no importa.

## Persistencia y migraciones

- PostgreSQL es la fuente de verdad. Redis solo guarda lo que se puede perder o rehacer, y las colas.
- Escrituras atómicas o en transacción. Idempotentes si se pueden repetir.
- Una migración convive con la versión anterior mientras dura el despliegue: ampliar, migrar, retirar.
- Antes de una destructiva: copia de seguridad y vuelta atrás escrita.

## Compatibilidad

Se mantiene para datos guardados, identificadores y enlaces. No se mantienen capas de
compatibilidad para código interno: se cambia todo a la vez.

## Observabilidad

Un flujo nuevo que pueda fallar en producción deja una señal: registro estructurado con
`requestId`, métrica o evento de auditoría. `/health/ready` refleja dependencias reales.

## Contra la sobreingeniería

Antes de añadir una capa, interfaz, evento u opción: ¿qué problema de hoy resuelve?, ¿quién
más la usa?, ¿qué pasaría sin ella? Con un solo uso, suele sobrar. La excepción que ya
existe, `LabRuntime`, se justifica porque ya se cambió de motor una vez.

Las decisiones que cuesta deshacer se anotan en `docs/architecture/`: contexto, decisión,
alternativa y consecuencia.
