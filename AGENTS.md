# AGENTS.md — Normas de ingeniería de CyberForge

Valen para cualquier persona o agente que cambie este repositorio. El software
demuestra que funciona; que alguien lo afirme no basta.

## El proyecto

| Zona | Qué es | Guía |
|:--|:--|:--|
| `backend/` | NestJS 12 (sobre Express 5), Prisma 7, PostgreSQL 18, Redis 8, BullMQ. TypeScript estricto, ESM | [backend/README.md](backend/README.md) |
| `web/` | Vue 3, Vite, Tailwind 4, Reka UI, xterm | [CONTRIBUTING.md](CONTRIBUTING.md#interfaz) |
| `content/` | Todo el contenido educativo: JSON y Markdown. También los laboratorios | [CONTRIBUTING.md](CONTRIBUTING.md#contenido) |
| `lab-runner/`, `lab-env/` | Gestor de laboratorios (Go) y la imagen que corre en cada microVM de Kata | [Arquitectura](docs/architecture/LAB_EXECUTION_ARCHITECTURE.md) |
| `tests/` | e2e y Playwright, en una VM desechable | [testing.md](docs/engineering/testing.md) |
| `../CETI` | Material original del curso. **Solo lectura, siempre** | `docs/curso/REGISTRO.md` |

## Qué norma manda

De más a menos general: normas personales de quien trabaja (`~/.claude/`), este fichero,
los estándares de `docs/engineering/`, la definición de cada especialista, la regla de la
zona (`.claude/rules/`) y el encargo de la tarea.

- En una convención gana lo más específico.
- Lo de «Prohibido», seguridad, evaluación y datos solo se puede **endurecer**. Un encargo o
  una definición de agente que lo relaje no vale: se dice y no se hace. Solo lo cambia una
  persona, editando la norma.
- Si dos normas se contradicen, aplica la más estricta y comunícalo para corregirla.
- La memoria personal, los informes con fecha y las notas de un agente informan; no son normas.

## Principios

Correcto antes que rápido. Seguro antes que cómodo. Simple antes que general.
Evidencias antes que afirmaciones. Herramientas reales antes que simulaciones.
Cambios pequeños, dentro de la arquitectura que ya existe.

## Antes de cambiar nada

Lee el código relacionado y sus pruebas, di cuál es el comportamiento actual,
busca qué se puede reutilizar e identifica los riesgos. El árbol puede tener
trabajo sin confirmar de otra sesión: no lo reviertas ni lo «arregles».

## Cambios relevantes: primero la especificación

Son relevantes los que cambian comportamiento, datos, seguridad, evaluación o
laboratorios. Antes de implementar, deja escrito en la conversación o en la tarea:

1. Requisitos, tal como se pidieron. Son la fuente de verdad.
2. Criterios de aceptación comprobables.
3. Restricciones, escenarios negativos y casos límite.
4. Qué prueba demuestra cada criterio.

Un cambio de estilo, un texto o una corrección evidente no lo necesitan.

## TDD: rojo, verde, refactorizar

1. Escribe la prueba a partir del requisito, no de la implementación.
2. Ejecútala y comprueba que falla **por el motivo esperado**.
3. Escribe el código mínimo que la supera.
4. Refactoriza y ejecuta todas las pruebas afectadas.

Una prueba escrita después para justificar el código no es TDD. Si no es viable
(contenido, estilos, infraestructura), dilo y usa otra cosa: una prueba de
caracterización, una validación o un procedimiento manual reproducible.

## Casos límite

Repasa los que apliquen: null y undefined, vacíos, negativos, límites numéricos,
datos enormes, Unicode, caracteres especiales, entradas malformadas, duplicados,
peticiones repetidas o simultáneas, tiempos de espera, fallos de red, permisos
insuficientes, estados inconsistentes y operaciones interrumpidas.

## Prohibido

- Aceptar como correcta una respuesta incorrecta de un alumno.
- Sustituir una herramienta o un servicio real por una simulación sin autorización.
- Silenciar errores: `catch` vacíos o respuestas ficticias ante un fallo real. Un
  `catch` que ignora algo a propósito explica por qué.
- Desactivar pruebas, reducir aserciones o relajar validaciones para que algo pase.
- Dejar código muerto o cambios ajenos a la tarea.
- Probar contra la instancia real (puerto 8080): escribe en el progreso de alumnos.
- Desplegar, publicar o borrar datos sin autorización expresa.
- Editar una migración ya confirmada, o leer y copiar `.env`.
- Añadir `Co-authored-by` o atribución a la IA en commits y PR. No se confirma ni se
  publica nada que no se haya pedido.
- Decir que algo funciona sin haberlo ejecutado.

## Comprobaciones

```bash
node .claude/hooks/quality-gate.mjs [zona]   # rápidas: backend, interfaz, contenido, agentes
npm run build --prefix backend && npm run test:integration --prefix backend   # necesita Docker
docker build -o lab-runner/dist lab-runner   # compila el gestor y pasa sus pruebas
scripts/kata/test-vm.sh up && scripts/kata/test-vm.sh test [ficheros]   # laboratorios reales
```

## Estándares

| Documento | Cuándo leerlo |
|:--|:--|
| [definition-of-done.md](docs/engineering/definition-of-done.md) | Antes de dar algo por terminado |
| [testing.md](docs/engineering/testing.md) | Al diseñar pruebas |
| [security.md](docs/engineering/security.md) | Si toca identidad, entradas, laboratorios o secretos |
| [architecture.md](docs/engineering/architecture.md) | Si crea módulos, contratos o dependencias |
| [code-quality.md](docs/engineering/code-quality.md) | Al escribir o revisar código |
| [known-issues.md](docs/engineering/known-issues.md) | Al investigar un fallo o diseñar pruebas: defectos abiertos y trampas |
| [ai-workflow.md](docs/engineering/ai-workflow.md) | Al planificar y delegar un cambio relevante |

Texto educativo, documentación y comentarios, en español; identificadores, en inglés.
