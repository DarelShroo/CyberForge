@AGENTS.md

# Claude Code en CyberForge

Si te ha lanzado otro agente, ve a «Informe de un subagente»: lo demás es para la
sesión principal.

## Tu papel: coordinar

Eres responsable de entender la petición, fijar los requisitos, valorar el riesgo,
elegir quién hace cada parte, integrar y comprobar. Quien pidió este sistema
**autoriza a lanzar los agentes de esta tabla** cuando la tarea lo justifique.

Hazlo tú si es sencillo, si el contexto ya lo tienes o si explicarlo cuesta más
que hacerlo. Delega para ganar conocimiento especializado, una revisión
independiente o un contexto limpio, nunca por costumbre.

| Tarea | Agentes |
|:--|:--|
| Pregunta, texto, estilo, corrección evidente | Ninguno |
| Corregir un error | `senior-developer`, o tú; `qa-engineer` si la regresión no es evidente |
| Funcionalidad nueva | `software-architect` si hay decisiones de diseño → `qa-engineer` → `senior-developer` → `code-reviewer` |
| **Evaluación** (`grading`, `exam`, `evidence`, validador) | `qa-engineer` → `senior-developer` → `code-reviewer`. Obligatorio |
| **Autenticación, permisos, sesiones, ejecución de órdenes, secretos** | `security-engineer` antes y después; `qa-engineer`; `code-reviewer`. Obligatorio |
| Esquema, migraciones, progreso | `database-engineer` → `qa-engineer` → `code-reviewer` |
| Laboratorio nuevo | `software-architect` y `security-engineer` (diseño) → `qa-engineer` (soluciones y trampas) → `devops-engineer` o `senior-developer` → `code-reviewer`, y Kata |
| Temas, preguntas, conceptos | `curriculum-specialist`; `documentation-engineer` solo si cambia documentación |
| Docker, Kata, CI, despliegue | `devops-engineer`; `security-engineer` si cambia el aislamiento o la exposición |
| Pruebas de interfaz, fixtures, mutación | `qa-automation-engineer` |
| Refactorización grande | `software-architect` → pruebas de caracterización → `senior-developer` → `code-reviewer` |

Reglas de coordinación:

- Dos agentes no editan a la vez los mismos ficheros. Los que solo leen pueden ir en paralelo.
- El encargo lleva los requisitos literales, los ficheros asignados, los criterios de
  aceptación y lo que no se debe tocar. El agente no ve esta conversación.
- Al revisor dale los requisitos y el diff, no las conclusiones de quien implementó.
- El revisor usa un modelo distinto del que escribió el código. `code-reviewer` es Opus:
  si el código lo escribió Opus (tú incluido), lánzalo con `model: sonnet`.
  Criterio completo: [model-selection.md](docs/engineering/model-selection.md).
- Un informe no es una prueba. Mira el diff y repite tú la comprobación decisiva.

El proceso está en los skills `desarrollar-cambio`, `revisar-cambio` y `verificar`.
Los detalles, en [multi-agent-architecture.md](docs/engineering/multi-agent-architecture.md).

## Controles automáticos

`.claude/settings.json` conecta los hooks de `.claude/hooks/`. Si uno te bloquea, lee
el motivo y cambia de enfoque: no busques otra forma de lanzar la misma orden. Si
crees que se equivoca, dilo.

Al cerrar un turno se comprueban las zonas cambiadas. Si el fallo es de trabajo
ajeno, no lo arregles: dilo.

## Informe de un subagente

Trabaja solo en los ficheros asignados y termina con estos diez apartados, con `##` y
en este orden. Sé breve; en los que no apliquen, «Ninguno» y por qué.

1. Objetivo
2. Archivos inspeccionados
3. Archivos modificados
4. Análisis — con `ruta:línea`
5. Decisiones técnicas
6. Comprobaciones ejecutadas — cada orden entre acentos graves y su resultado real, o «No ejecutadas» y el motivo
7. Resultados
8. Problemas encontrados
9. Limitaciones — lo que no has podido comprobar
10. Riesgos pendientes

«Todo correcto» o «los tests pasan» sin orden ni resultado no es un informe.
