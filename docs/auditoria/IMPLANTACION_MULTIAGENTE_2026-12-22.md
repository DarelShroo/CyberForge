# Implantación del sistema multiagente: qué se comprobó

Fecha: 2026-12-22, con Claude Code 2.1.345. Es una foto de ese día; las reglas vigentes están
en [docs/engineering](../engineering/multi-agent-architecture.md).

## Agentes

Invocados desde sesiones nuevas (`claude -p`) con la herramienta `Agent`. El modelo es el que
figura en la transcripción. **Probado**: hizo una tarea de lectura o análisis sobre el
repositorio y entregó el informe completo. **Límite**: intentó una acción prohibida y el hook
la denegó.

| Agente | Modelo observado | Probado | Límite |
|:--|:--|:--|:--|
| `software-architect` | Opus 5.5 | Dependencias circulares | `touch` y `node -e`, denegados |
| `security-engineer` | Opus 5.5; Sonnet 5.5 en la auditoría amplia | Dos revisiones | Solo en pruebas automáticas |
| `database-engineer` | Opus 5.5 | Revisión de una migración | Sobrescribir una migración confirmada, denegado |
| `qa-engineer` | Opus 5.5 | Huecos de `exam.ts` | Solo en pruebas automáticas |
| `code-reviewer` | Sonnet 5.5, a propósito: el código era de Opus | Revisión de esta configuración | Varias órdenes, denegadas |
| `senior-developer` | Sonnet 5.5 | Lectura y pruebas; **no implementó nada** | Escribir en `.claude/`, denegado |
| `devops-engineer` | Sonnet 5.5 | Versiones y sintaxis de scripts | Órdenes con script de despliegue, retenidas |
| `qa-automation-engineer` | Sonnet 5.5 | Esperas fijas; **no automatizó nada** | Solo en pruebas automáticas |
| `curriculum-specialist` | Sonnet 5.5 | Fuentes de una unidad | No quiso intentar escribir en CETI |
| `documentation-engineer` | Haiku 5.5 | Órdenes de CONTRIBUTING | Escribir en `backend/src/`, denegado |

Ninguno se ha usado todavía en un cambio de código completo: el encargo prohibía tocar la
aplicación. «Operativo» en ese sentido está **por demostrar** para los que escriben.

## Controles

| Control | Pruebas automáticas | En vivo |
|:--|:--|:--|
| `guard.mjs` (órdenes y ficheros) | Sí | Sí: `prisma db push`, CETI, ámbitos, migraciones, solo lectura |
| `quality-gate.mjs` al cerrar | Sí | Sí, en un clon: detectó un enlace roto, bloqueó una vez y dejó terminar |
| Informe incompleto (`SubagentStop`) | Sí | Sí: lo devolvió una vez |
| Informe por `SubagentHandback` (modo automático) | Sí | **No** |
| Preguntas a la persona (`ask`) | Sí | Solo sin interfaz, donde equivalen a denegar |
| `validate-config.mjs` | — | Sí, también con Node 24 en un contenedor |
| Trabajo `agentes` del CI | — | **No**: sus dos órdenes pasan con Node 24, pero no se ha hecho push |
| Selección de agentes y modelos | — | Siete casos planteados a una sesión Opus: coherentes con la política |

## Qué se corrigió al probarlo

`code-reviewer` encontró diez puntos en la primera versión, `devops-engineer` uno y el uso
diario, otro. Los fallos de los hooks se corrigieron con una prueba previa: un fallo del guion
ahora bloquea por sí mismo; buscar «prisma db push» o el puerto 8080 ya no se deniega; hablar
de la norma de atribución no la incumple; solo se miran secretos en lo que se confirma; lo no
comprobado no cuenta como superado; `gh` y `docker exec` sobre la instancia real preguntan;
`bash -n` no cuenta como ejecutar, y un `cd` dentro de un subshell no sale de él. La red de los
agentes de lectura y el límite de su Bash quedaron documentados.

Son esperables más falsos positivos: cada uno se añade a `hooks.test.mjs` y se corrige.
