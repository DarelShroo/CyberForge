# Calidad del código

Las convenciones de contenido e interfaz están en [CONTRIBUTING](../../CONTRIBUTING.md), y
las del backend en [backend/README](../../backend/README.md).

## Lo que comprueban las herramientas

| Herramienta | Backend | Interfaz | Cuándo |
|:--|:--|:--|:--|
| TypeScript estricto | Sí, con `noUncheckedIndexedAccess` | Sí (`vue-tsc`) | Control de cierre y CI |
| ESLint | Con información de tipos | Recomendado, sin tipos | Ídem |
| Prettier | Sí | **No** | Ídem |
| `go vet` y pruebas | `lab-runner` | — | Al construir y en CI |

Lo que ya comprueba una herramienta no se discute en una revisión.

## Reglas

**Nombres.** Dicen qué es o qué hace, en inglés. Sin abreviaturas propias. Los
identificadores de contenido, `^[a-z0-9][a-z0-9-]*$`.

**Tipos.** Sin `any`. Lo que viene de fuera es `unknown` hasta validarlo. `!` solo cuando la
línea anterior lo garantiza. Mejor una unión discriminada que varios booleanos.

**Errores.** Ver [architecture.md](architecture.md#errores). Nunca `catch {}`. Un valor por
defecto que esconde un fallo es un fallo.

**Funciones.** Una cosa cada una. No hay límite de líneas: divide cuando haya que recordar
demasiado para entenderla o cuando una parte merezca prueba propia.

**Simplicidad.** KISS y biblioteca estándar primero. SOLID como preguntas, no como
plantillas: una clase con una sola implementación no necesita interfaz.

**Duplicación.** Dos trozos iguales por casualidad pueden seguir separados. Se unifican
cuando tienen que cambiar juntos: una regla de negocio tiene un solo sitio.

**Código muerto.** Se borra: git lo recuerda. Pero solo el que deja tu cambio; el que ya
estaba, se comenta en el informe.

**Comentarios.** En español, para el porqué que no se ve: una carrera, un límite, una
decisión rara. No repiten el código.

**Dependencias.** Versiones exactas en el backend. No se actualizan de paso.

**Alcance.** El diff contiene la tarea y nada más. Sin reformatear ni renombrar de paso.

## Documentación

Se actualiza en el mismo cambio que la deja anticuada. Cada cosa se explica en un sitio y
los demás enlazan.
