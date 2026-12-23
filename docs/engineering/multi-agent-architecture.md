# Arquitectura multiagente

La sesión principal coordina; doce especialistas aportan conocimiento, independencia o un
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
| `backend-engineer` | API, worker, CLI | `backend/` sin `prisma/` | Normal |
| `frontend-engineer` | Interfaz, accesibilidad, contrato con la API | `web/`, `tests/playwright/`, unitarias de la interfaz | Normal |
| `laboratory-engineer` | Laboratorios y su motor | `content/labs/`, `lab-env/`, `lab-runner/`, `tests/e2e/` | Normal |
| `database-engineer` | Esquema, migraciones, concurrencia | `backend/prisma/`, `backend/src/`, pruebas | Normal |
| `devops-engineer` | Docker, instalación de Kata, CI, operación | Infraestructura y su documentación | Normal |
| `documentation-engineer` | Documentación técnica | `docs/`, README, CONTRIBUTING | Normal |
| `curriculum-specialist` | Contenido y trazabilidad con CETI | `content/` sin `runtime/`, `docs/curso/` | Normal |

Bash de solo lectura: consultas de git, búsqueda, y las pruebas y linters del proyecto. No
admite `$(…)`, `node -e`, `awk` ni Docker: lo que necesite eso (por ejemplo, `lab-runner`) lo
ejecuta la sesión principal y pasa la salida. `software-architect` y `security-engineer`
pueden consultar la web (documentación, avisos de seguridad); los demás, no.

### Especialidades sin agente propio

| Especialidad | Por qué no |
|:--|:--|
| IA y LLM | La plataforma no llama a ningún modelo. Hay laboratorios de IA, en el equipo del alumno: son de `laboratory-engineer`, con `security-engineer` |
| Rendimiento | No hay objetivos ni pruebas de carga. Consultas: `database-engineer`; el resto, quien implementa |
| Accesibilidad | Va con cada componente: `frontend-engineer`, y axe en Playwright |
| Investigación técnica | Ya existe `Explore`, incluido en Claude Code |
| Desarrollador generalista | Un ámbito único para backend, interfaz y laboratorios impide repartir ficheros y limitar permisos. Lo pequeño que cruza zonas lo hace la sesión principal |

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

- **Un fichero, un agente a la vez.** Lo reparte la sesión principal. Además, `guard.mjs` reserva cada fichero para el primer agente que lo edita y rechaza a los demás, también a otra sesión en el mismo árbol, hasta que termina o pasa 30 minutos sin actividad.
- Los de solo lectura pueden ir en paralelo.
- Trabajan en el mismo árbol, no en worktrees: aquí suele haber trabajo sin confirmar, y un worktree nuevo parte de la rama principal y no lo vería.
- Discrepancia entre agentes: decide la sesión principal con una prueba o con el código, y lo dice.

## Instrucciones: quién recibe qué

| Capa | Dónde | Cuándo se carga |
|:--|:--|:--|
| Normas personales | `~/.claude/CLAUDE.md` | Siempre, también en los agentes |
| Normas del proyecto | `AGENTS.md`, importado por `CLAUDE.md` | Siempre, también en los agentes |
| Especialidad | `.claude/agents/<nombre>.md` | Al lanzar el agente: es su prompt de sistema |
| Zona | `.claude/rules/*.md` | Al leer o editar un fichero que coincide con `paths`. **No** con `sed -i` ni otros guiones |
| Estándares | `docs/engineering/` | Bajo demanda: cada agente enlaza los suyos |
| Tarea | El encargo | Es lo único que el agente recibe de la conversación |

Claude Code **suma** todas las capas, no las sustituye, y no resuelve contradicciones: puede
elegir cualquiera. Por eso el orden y qué hacer ante un conflicto están escritos en
[AGENTS.md](../../AGENTS.md#qué-norma-manda).

## Memoria

Es documental y está en git: se revisa como el código. Nada depende de que un agente recuerde
una ejecución anterior.

| Especialidad | Qué consulta |
|:--|:--|
| Arquitectura | `docs/engineering/architecture.md`, `docs/architecture/TARGET_ARCHITECTURE.md` (decisiones y motivo) |
| Seguridad | `docs/engineering/security.md`, `docs/security/THREAT_MODEL.md`, `docs/security/RESIDUAL_RISKS.md` |
| QA | `docs/engineering/testing.md`, `docs/engineering/known-issues.md` |
| Backend y datos | `backend/README.md`, `docs/engineering/code-quality.md`, `backend/prisma/schema.prisma` |
| Interfaz | `CONTRIBUTING.md`, `web/src/styles/main.css`, `web/src/components/ui/` |
| Laboratorios | `CONTRIBUTING.md`, `docs/architecture/LAB_EXECUTION_ARCHITECTURE.md`, `docs/operations/KATA_TROUBLESHOOTING.md` |
| Infraestructura | `docs/deployment/PRODUCTION_DEPLOYMENT.md`, `docs/operations/KATA_OPERATIONS.md` |
| Contenido | `CONTRIBUTING.md`, `docs/curso/REGISTRO.md` |

No se usa el campo `memory` de los agentes, aunque Claude Code lo admite: añade `Write` y
`Edit` a los que solo leen y carga en su prompt notas que nadie ha revisado. Cómo entra algo
nuevo en la memoria: [ai-workflow.md](ai-workflow.md#recordar).

## Informe

Diez apartados, definidos en `CLAUDE.md` (que cargan todos). Un hook devuelve **una vez** el
que llega sin algún apartado, sin órdenes en «Comprobaciones ejecutadas» o, si es de un
revisor, sin veredicto. Comprueba la
forma; la veracidad la comprueba la sesión principal.

## Controles

| Regla | Cómo se cumple |
|:--|:--|
| CETI es de solo lectura | Hook `guard.mjs`; en este equipo, además, permiso `deny` con la ruta absoluta |
| `.env` no se lee ni se escribe | Hook y permiso `deny` |
| Migraciones confirmadas y ficheros generados no se editan | Hook |
| Revisores sin escritura | Sin `Edit`/`Write`; Bash, con lista de órdenes de lectura (hook) |
| Cada agente, en su ámbito | Hook, sobre `Edit`, `Write` y las escrituras habituales de Bash (`>`, `tee`, `sed -i`, `cp`, `mv`, `rm`…). **Lo que un guion de Python o Node escriba por dentro no se ve** |
| Un fichero, un agente a la vez | Hook, con el mismo alcance |
| Revisión independiente de lo crítico | Hook `Stop`: la pide **una vez** por versión del fichero y la deja a la vista hasta que se hace. Cuenta si el veredicto no es RECHAZADO, el informe cita la ruta y el fichero no ha cambiado después. Un cambio que el hook no vio pasar (un guion u otra sesión) solo se avisa |
| Desactivar una prueba o una regla estática | Hook: pregunta a la persona |
| `git push`, publicar en GitHub, descartar trabajo, desplegar, `ssh`, dependencias, Docker sobre la instancia real | Hook: pregunta a la persona |
| Borrar los volúmenes reales, `migrate reset`, pruebas contra el 8080 | Hook: denegado |
| Commits sin atribución a la IA ni secretos | Hook y `attribution` vacío |
| Zonas cambiadas con tipos, lint y unitarias en verde | Hook `Stop` (`quality-gate.mjs`): devuelve el turno una vez |
| Configuración coherente | `validate-config.mjs`, en el control de cierre y en CI |
| TDD, especificación, que el revisor use otro modelo | **Solo documentadas.** Las sigue la sesión principal y las pide la persona |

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

## Qué ofrece Claude Code y qué no

Comprobado el 2026-12-22 en la [documentación oficial](https://code.claude.com/docs/en/sub-agents.md)
con la versión 2.1.345.

| Capacidad | Estado | Aquí |
|:--|:--|:--|
| Subagentes, `tools`, `model`, `effort` | Soportado | Se usa |
| Reglas por ruta, imports, skills, hooks | Soportado | Se usa |
| `memory`, `isolation: worktree`, agentes anidados | Soportado | No se usa: ver «Memoria» y «Coordinación» |
| Equipos de agentes (`CLAUDE_CODE_EXPERIMENTAL_AGENT_TEAMS`) | **Experimental** | No se usa: problemas conocidos al reanudar y coordinar |
| Ámbito de escritura por agente, reservas, veredictos, puerta de revisión | No existe | Hecho aquí con hooks |
| Obligar a delegar o a usar TDD; comprobar que un informe es cierto | No existe | Instrucciones y la sesión principal |
