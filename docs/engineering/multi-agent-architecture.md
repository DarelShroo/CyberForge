# Arquitectura multiagente

La sesión principal coordina; diez especialistas aportan conocimiento, independencia o un
contexto limpio. La mayoría de las tareas pequeñas no usan ninguno.

No existe un agente «orquestador» aparte: es la propia sesión, con las instrucciones de
`CLAUDE.md`. Lanzarla con `--agent` sustituiría las instrucciones de Claude Code sin
aportar nada.

## Agentes

| Agente | Aporta | Escribe en | Bash |
|:--|:--|:--|:--|
| `software-architect` | Estructura, contratos, dependencias | Nada | Solo lectura |
| `security-engineer` | Amenazas y revisión de lo sensible | Nada | Solo lectura |
| `code-reviewer` | Revisión independiente con veredicto | Nada | Solo lectura |
| `qa-engineer` | Diseño de pruebas desde los requisitos | `backend/test/`, `tests/` | Normal |
| `qa-automation-engineer` | Playwright, fixtures, CI, mutación | Pruebas y su infraestructura | Normal |
| `senior-developer` | Implementación con TDD | Código, pruebas, laboratorios | Normal |
| `database-engineer` | Esquema, migraciones, concurrencia | `backend/prisma/`, `backend/src/`, pruebas | Normal |
| `devops-engineer` | Docker, Kata, CI, operación | Infraestructura y su documentación | Normal |
| `documentation-engineer` | Documentación técnica | `docs/`, README, CONTRIBUTING | Normal |
| `curriculum-specialist` | Contenido y trazabilidad con CETI | `content/` sin `runtime/`, `docs/curso/` | Normal |

Bash de solo lectura: consultas de git, búsqueda, y las pruebas y linters del proyecto. No
admite `$(…)`, `node -e`, `awk` ni Docker: lo que necesite eso (por ejemplo, `lab-runner`) lo
ejecuta la sesión principal y pasa la salida. `software-architect` y `security-engineer`
pueden consultar la web (documentación, avisos de seguridad); los demás, no.

Ninguno puede lanzar otros agentes: no tienen la herramienta `Agent`. Quién interviene en
cada tarea está en la tabla de `CLAUDE.md`, que es la única: aquí no se repite.

## Cuándo compensa delegar

| Sí | No |
|:--|:--|
| Hace falta alguien que no haya visto la solución | Se tarda más en explicarlo que en hacerlo |
| La búsqueda llenaría el contexto de ruido | El contexto necesario ya está en la conversación |
| Hay trozos independientes con ficheros distintos | Los trozos comparten ficheros o decisiones |
| El riesgo pide una mirada especializada | Es una formalidad |

Cada agente empieza de cero y vuelve a leer el código: cuesta tiempo y tokens.

## Coordinación

- **Un fichero, un agente a la vez.** El hook no lo impide: lo reparte la sesión principal.
- Los de solo lectura pueden ir en paralelo.
- Trabajan en el mismo árbol, no en worktrees: aquí suele haber trabajo sin confirmar, y un worktree nuevo parte de la rama principal y no lo vería.
- Discrepancia entre agentes: decide la sesión principal con una prueba o con el código, y lo dice.

## Informe

Diez apartados, definidos en `CLAUDE.md` (que cargan todos). Un hook devuelve **una vez** el
que llega sin algún apartado o sin órdenes en «Comprobaciones ejecutadas». Comprueba la
forma; la veracidad la comprueba la sesión principal.

## Controles

| Regla | Cómo se cumple |
|:--|:--|
| CETI es de solo lectura | Hook `guard.mjs`; en este equipo, además, permiso `deny` con la ruta absoluta |
| `.env` no se lee ni se escribe | Hook y permiso `deny` |
| Migraciones confirmadas y ficheros generados no se editan | Hook |
| Revisores sin escritura | Sin `Edit`/`Write`; Bash, con lista de órdenes de lectura (hook) |
| Cada agente, en su ámbito | Hook, sobre `Edit` y `Write`. **Bash no se limita por ruta** |
| Desactivar una prueba o una regla estática | Hook: pregunta a la persona |
| `git push`, publicar en GitHub, descartar trabajo, desplegar, `ssh`, dependencias, Docker sobre la instancia real | Hook: pregunta a la persona |
| Borrar los volúmenes reales, `migrate reset`, pruebas contra el 8080 | Hook: denegado |
| Commits sin atribución a la IA ni secretos | Hook y `attribution` vacío |
| Zonas cambiadas con tipos, lint y unitarias en verde | Hook `Stop` (`quality-gate.mjs`): devuelve el turno una vez |
| Configuración coherente | `validate-config.mjs`, en el control de cierre y en CI |
| TDD, especificación, revisión independiente, elección de modelo | **Solo documentadas.** Las sigue la sesión principal y las pide la persona |

Los hooks reconocen las formas habituales de una orden; no son una barrera de seguridad.
Un script que haga lo mismo por dentro no se detecta. Son protección contra errores, y lo
irreversible sigue necesitando a una persona.

Si un control se equivoca: añade el caso a `.claude/hooks/hooks.test.mjs` y corrígelo. Para
desactivarlos en una sesión: `claude --settings '{"disableAllHooks": true}'`.

## Añadir o cambiar un agente

1. `.claude/agents/<nombre>.md` y sus permisos en `.claude/hooks/agents.mjs`.
2. Su fila en `CLAUDE.md`, aquí y en `model-selection.md`.
3. `node .claude/hooks/quality-gate.mjs agentes` y una invocación real.

Un agente nuevo tiene que aportar algo que ninguno de los actuales dé.
