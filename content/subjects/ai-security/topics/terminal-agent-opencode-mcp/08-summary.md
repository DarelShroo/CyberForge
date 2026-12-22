## Resumen, errores habituales y referencias

### Resumen

- En un **copiloto** decide y ejecuta la persona. En un **agente** decide el
  modelo, ejecuta el programa y la salida vuelve al modelo.
- El modelo solo **pide** herramientas. El control se pone en el programa que
  las ejecuta, no en el *prompt*.
- **MCP** une un **host** (OpenCode) con **servidores** a través de un
  **cliente** por servidor. Usa JSON-RPC: `tools/list` para descubrir y
  `tools/call` para invocar.
- Con **stdio** el host arranca el servidor y no hay puerto. Con **HTTP** hay
  que autenticar y escuchar en local solo en loopback.
- MCP **no autoriza ni valida el alcance** por ti.
- **mcp-kali-server** son dos procesos: el puente `mcp-server` y la API
  `kali-server-mcp`, que ejecuta órdenes **sin autenticación** en
  `127.0.0.1:5000`.
- Cada orden se corta a los **180 s**, y el resultado puede decir
  `success: true` con `timed_out: true`.
- `additional_args` y `scan_type` pueden añadir destinos: se leen todos los
  campos.
- OpenCode puede recurrir **por su cuenta a un modelo remoto** si no encuentra
  el tuyo. Antes del primer *prompt*: `policies` que solo admitan `ollama`,
  modelo declarado con `package` y `models`, y `opencode models` para
  comprobarlo.
- La política de fábrica de OpenCode **lo permite todo**. La primera regla
  propia es `*` → `ask` y **gana la última** que encaja.
- `always` guarda un `allow` que no distingue destinos: prohibido en la
  práctica, igual que `--auto`.
- `/health` comprueba la API; `opencode mcp list`, el puente. Hacen falta las
  dos.
- El MCP escucha solo en loopback, no se expone a Internet, no se integra en
  el servidor de CyberForge y no se comparte entre alumnos.

### Errores habituales

| Error | Corrección |
|:--|:--|
| «Le he dicho que pregunte» | Una regla `ask`; el *prompt* no obliga |
| «He puesto `ollama/…` en `model`, así que es local» | `model` es una preferencia; lo garantizan las `policies` |
| «Va por MCP, así que es seguro» | MCP transporta peticiones; el control lo pone el host y el sistema de destino |
| Prohibir `kali_execute_command` y dejar `shell` | Prohibir las dos vías |
| Poner el `deny` en primer lugar | Primero lo general, después las excepciones |
| Aceptar mirando solo `target` | Leer también `scan_type`, `ports` y `additional_args` |
| Fiarse de `success: true` | Mirar `timed_out` y `return_code` |
| `curl … \| bash` a ciegas | Descargar, leer y ejecutar ese mismo fichero |
| Creer que loopback protege de todo | Protege de la red, no de los procesos y usuarios locales |

### Glosario

Las definiciones están en la [biblioteca de conceptos](#/biblioteca):

[Agente de IA](#/biblioteca/conceptos/agente-ia) · [Copiloto de terminal](#/biblioteca/conceptos/copiloto-terminal) · [Tool calling](#/biblioteca/conceptos/tool-calling) · [MCP](#/biblioteca/conceptos/mcp) · [Servidor MCP](#/biblioteca/conceptos/servidor-mcp) · [Cliente MCP](#/biblioteca/conceptos/cliente-mcp) · [OpenCode](#/biblioteca/conceptos/opencode) · [Human-in-the-loop](#/biblioteca/conceptos/human-in-the-loop) · [Lista de permitidos del agente](#/biblioteca/conceptos/lista-permitidos-agente) · [Mínimo privilegio](#/biblioteca/conceptos/minimo-privilegio) · [Loopback](#/biblioteca/conceptos/loopback) · [Reglas de compromiso](#/biblioteca/conceptos/roe)

### Para ampliar

| Recurso | Organismo o proyecto | Para qué sirve |
|:--|:--|:--|
| [Especificación de MCP: herramientas](https://modelcontextprotocol.io/specification/2026-07-28/server/tools) | Model Context Protocol | Mensajes `tools/list` y `tools/call`, errores y consideraciones de seguridad |
| [Especificación de MCP: transportes](https://modelcontextprotocol.io/specification/2026-07-28/basic/transports) | Model Context Protocol | stdio, Streamable HTTP y sus requisitos |
| [Permisos](https://opencode.ai/docs/permissions/) | OpenCode | Reglas, orden, política base y respuestas |
| [Servidores MCP](https://opencode.ai/docs/mcp-servers/) | OpenCode | Configuración de servidores locales y remotos |
| [Modelos](https://opencode.ai/docs/models/) | OpenCode | Modelo por defecto, modelos gratuitos y servidores locales |
| [Políticas](https://opencode.ai/docs/policies/) | OpenCode | Vetar proveedores y herramientas por encima del proyecto |
| [Migrar desde la versión 1](https://opencode.ai/docs/migrate-v1/) | OpenCode | Equivalencias entre versiones |
| [mcp-kali-server](https://www.kali.org/tools/mcp-kali-server/) | Kali Linux | Descripción del paquete y opciones de las dos órdenes |

### Relación con otros temas

- El modelo llega por el
  [túnel SSH inverso](#/asignaturas/ai-security/temas/local-model-reverse-tunnel).
- La alternativa con más control:
  [ShellGPT](#/asignaturas/ai-security/temas/terminal-copilot-shellgpt).
- Lo que puede salir mal y cómo contenerlo:
  [agencia excesiva](#/asignaturas/ai-security/temas/excessive-agency-llm06) e
  [inyección de prompts](#/asignaturas/ai-security/temas/prompt-injection-llm01).
- Qué hacer con lo que afirma el agente:
  [verificación de evidencias](#/asignaturas/ai-security/temas/ai-evidence-verification).
