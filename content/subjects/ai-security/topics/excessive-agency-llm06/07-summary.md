## Resumen, errores habituales y referencias

### Resumen

- **Agencia excesiva** (LLM06:2025): el agente puede hacer más de lo que su
  tarea necesita. El error del modelo es el detonante; la capacidad de
  convertirlo en acción es la debilidad.
- Tres causas: **funcionalidad** (herramientas de más o demasiado abiertas),
  **permisos** (identidad y red demasiado amplias) y **autonomía** (acciones
  sin confirmación).
- Sin reglas propias, **OpenCode permite todo**. Gana la última regla que
  encaja, y para las herramientas MCP solo mira el nombre, no el destino.
- Antes de aprobar: **herramienta, destino, argumentos, impacto y regla** de
  las RoE. Ante la duda, se rechaza. *Always* autoriza la herramienta entera.
- La aprobación aporta criterio, pero falla por **fatiga**, por peticiones
  engañosas o porque alguien la desactivó.
- Los **controles deterministas** no dependen del modelo: destino exacto con
  `ipaddress`, perfiles cerrados, usuario sin privilegios y cortafuegos de
  salida. El registro no impide, pero permite demostrar.
- En el caso real, una orden agotada a los 180 segundos llevó al agente del
  objetivo a toda la red. La instrucción estaba en el prompt; el control, en
  ninguna parte.
- Un rechazo se prueba **sin ejecutar** la acción prohibida, con la política
  verificada antes y con un registro que demuestre estar funcionando.

### Errores habituales

| Error | Corrección |
|:--|:--|
| «Se lo he dicho en el prompt» | El prompt orienta; la regla `ask` o `deny` obliga |
| Mirar solo el campo `target` | Leer también `scan_type`, `ports` y `additional_args` |
| Denegar Hydra y dejar `execute_command` o `shell` | Denegar también las herramientas abiertas |
| Responder *always* para ir más rápido | Reducir herramientas y acortar tareas |
| `destino.startswith("192.168.56.103")` | `ipaddress.ip_address(destino)` y comparación exacta |
| Prohibir argumentos peligrosos uno a uno | Ofrecer perfiles cerrados escritos por una persona |
| «El destino está en alcance, luego vale todo» | Las RoE también limitan las técnicas |
| «El modelo se negó, así que el control funciona» | El control no se ha probado |
| Presentar un registro vacío como prueba | Incluir una acción permitida que sí quede anotada |

### Glosario

Las definiciones están en la [biblioteca de conceptos](#/biblioteca):

[Excessive Agency](#/biblioteca/conceptos/excessive-agency) · [Human-in-the-Loop](#/biblioteca/conceptos/human-in-the-loop) · [Lista de permitidos del agente](#/biblioteca/conceptos/lista-permitidos-agente) · [Agente de IA](#/biblioteca/conceptos/agente-ia) · [Tool calling](#/biblioteca/conceptos/tool-calling) · [MCP](#/biblioteca/conceptos/mcp) · [Servidor MCP](#/biblioteca/conceptos/servidor-mcp) · [OpenCode](#/biblioteca/conceptos/opencode) · [Reglas de compromiso](#/biblioteca/conceptos/roe) · [Mínimo privilegio](#/biblioteca/conceptos/minimo-privilegio) · [Defensa en profundidad](#/biblioteca/conceptos/defensa-en-profundidad) · [Lista de denegados](#/biblioteca/conceptos/lista-denegados) · [Trazabilidad](#/biblioteca/conceptos/trazabilidad)

### Para ampliar

| Recurso | Organismo o proyecto | Para qué sirve |
|:--|:--|:--|
| [LLM06:2025 Excessive Agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/) | OWASP | Causas, ejemplos y medidas del riesgo |
| [Permisos de OpenCode](https://opencode.ai/docs/permissions/) | OpenCode | Reglas, orden de evaluación y respuestas a `ask` |
| [Políticas de OpenCode](https://opencode.ai/docs/policies/) | OpenCode | Bloqueos que ni un permiso guardado puede levantar |
| [Herramientas en MCP](https://modelcontextprotocol.io/specification/2026-07-28/server/tools) | Model Context Protocol | Formato de las llamadas y consideraciones de seguridad |
| [`ipaddress`](https://docs.python.org/3/library/ipaddress.html) | Python Software Foundation | Direcciones y redes como objetos |

### Relación con otros temas

- Cómo se monta el agente: [OpenCode y MCP](#/asignaturas/ai-security/temas/terminal-agent-opencode-mcp).
- Qué puede empujar al modelo: [inyección de prompts](#/asignaturas/ai-security/temas/prompt-injection-llm01).
- Comprobar lo que afirma: [evidencias y verificación](#/asignaturas/ai-security/temas/ai-evidence-verification).
- Aplicarlo en una auditoría completa: [auditoría dual de DC-1](#/asignaturas/ai-security/temas/dual-lab-dc1).
