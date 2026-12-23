# Selección de modelos

Comprobado el 2026-12-22 con Claude Code 2.1.345 y la documentación oficial
([modelos](https://code.claude.com/docs/en/model-config.md),
[subagentes](https://code.claude.com/docs/en/sub-agents.md),
[precios](https://platform.claude.com/docs/en/about-claude/pricing.md)). Los precios y los
alias cambian: vuelve a comprobarlos antes de decidir con ellos.

## Qué hay disponible

| Alias | Perfil según Anthropic | Entrada / salida por MTok (API) | Uso aquí |
|:--|:--|:--|:--|
| `haiku` | Rápido y eficiente, tareas simples | 0,10 $ / 0,50 $ (hasta 100.000 tokens de entrada) | Documentación, tareas mecánicas |
| `sonnet` | Trabajo acotado | 2 $ / 10 $ | Implementación e infraestructura |
| `opus` | Punto de partida para código complejo | 4 $ / 20 $ | Diseño, seguridad, datos, QA, revisión |
| `fable` | El más capaz, tareas largas y difíciles | 8 $ / 40 $ | Ninguno por defecto |

Con suscripción no se paga por token, pero el consumo del límite va en la misma línea.
Los cuatro admiten los esfuerzos `low`, `medium`, `high`, `xhigh` y `max`.

Se usan alias y no versiones: se actualizan solos. Con `opus`, si la sesión también es Opus,
el agente usa la misma versión que ella. Desde una sesión de otro modelo, en esta versión
instalada `opus` dio Opus 5.5 y `sonnet`, Sonnet 5.5: la documentación pide la 2.1.354 o
posterior para que den la 5.6.

## Asignación

| Agente | Modelo | Esfuerzo | Por qué |
|:--|:--|:--|:--|
| `software-architect` | opus | high | Una mala decisión de estructura se paga durante meses; se usa poco |
| `security-engineer` | opus | xhigh | Un fallo no visto es lo más caro. Es el único en `xhigh` |
| `database-engineer` | opus | high | Concurrencia y pérdida de progreso: errores difíciles de ver y de deshacer |
| `qa-engineer` | opus | high | Imaginar cómo falla algo es razonamiento, no escritura |
| `code-reviewer` | opus | high | Distinto del implementador habitual (Sonnet) |
| `backend-engineer` | sonnet | high | Con la especificación y las pruebas hechas, el trabajo es acotado |
| `frontend-engineer` | sonnet | high | Ídem; los errores se ven y se deshacen pronto |
| `laboratory-engineer` | sonnet | high | Ídem; las trampas las diseña `qa-engineer` y el aislamiento lo revisa `security-engineer` |
| `devops-engineer` | sonnet | high | Cambios acotados; lo sensible lo revisa `security-engineer` |
| `curriculum-specialist` | sonnet | high | Mucho texto y fidelidad a la fuente |
| `qa-automation-engineer` | sonnet | medium | Automatiza casos ya diseñados |
| `documentation-engineer` | haiku | medium | Comprobar y redactar; un error se ve y se corrige barato |

`validate-config.mjs` comprueba que esta tabla coincide con los ficheros de los agentes.

## Cambiar de modelo en una invocación

El parámetro `model` de la herramienta `Agent` gana a la definición. Úsalo así:

| Situación | Cambio |
|:--|:--|
| Implementación con concurrencia, algoritmo delicado o muchos módulos | El agente que implementa, con `opus` |
| El código lo escribió Opus, sesión principal incluida | `code-reviewer` con `sonnet` |
| Riesgo alto | Dos revisiones: `opus` y `sonnet` |
| Búsqueda amplia o tarea mecánica | `haiku` |
| Un agente falla dos veces por falta de profundidad | El modelo superior, no más intentos |
| Documentación de arquitectura o seguridad | `documentation-engineer` con `sonnet` |

No se baja de modelo en trabajo de riesgo alto para ahorrar. Tampoco se sube «por si acaso».

## Por qué no Fable

Es más capaz y cuesta el doble que Opus. No se asigna por dos motivos:

1. Según el plan, puede consumir créditos de pago aparte y, con `claude -p`, **sin preguntar**.
2. En ciberseguridad, sus clasificadores pueden pasar la petición a Opus 4.8. Aquí casi todo
   el contenido es de ciberseguridad, así que se pagaría Fable para acabar con otro modelo.

Para un problema que Opus no resuelva, se puede usar `fable` en una invocación, con permiso
de la persona.

## Limitaciones conocidas

- **El modelo asignado puede no ser el que responde.** También Opus y Sonnet cambian de versión
  ante contenido de ciberseguridad (Opus 5.6 → Opus 4.8, Sonnet 5.6 → Sonnet 5). El real está
  en `/tasks` o en la transcripción del agente.
- Todos los modelos son de Anthropic: cambiar de modelo reduce los sesgos compartidos, no los
  elimina. La independencia viene también del contexto limpio y de repetir las pruebas.
- Los modelos locales de Ollama no se pueden asignar a un subagente: `model` solo admite modelos
  del proveedor de la sesión.
- `CLAUDE_CODE_EFFORT_LEVEL` y `CLAUDE_CODE_SUBAGENT_MODEL_FORCE`, si están definidas, anulan
  esta tabla.
- El esfuerzo por invocación existe, pero solo se usa si la persona lo pide.
