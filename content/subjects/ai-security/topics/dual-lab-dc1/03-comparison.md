## Copiloto frente a agente

Las dos herramientas de la práctica usan el mismo modelo, pero se comportan
de forma muy distinta. Un **copiloto de terminal** (ShellGPT) propone y tú
decides y ejecutas. Un **agente** (OpenCode con MCP) decide qué herramienta
llamar, la llama y lee el resultado para seguir, en un bucle. La teoría está
en [Agentes frente a copilotos](#/asignaturas/ai-security/temas/terminal-agent-opencode-mcp?seccion=agents-vs-copilots); aquí solo la comparación aplicada a la práctica.

| Aspecto | Copiloto (ShellGPT) | Agente (OpenCode + MCP) |
|--|--|--|
| Quién ejecuta | Tú, tras elegir `E` en el menú | El agente, vía herramientas MCP |
| Iniciativa | Responde a cada pregunta y se detiene | Encadena pasos hasta cumplir un objetivo |
| Alcance de acción | Una orden de shell que ves entera | Cualquier herramienta expuesta por el servidor MCP |
| Control por defecto | Intro equivale a Abort | La política base **permite todo** si no escribes reglas |
| Riesgo principal | Ejecutar sin leer lo propuesto; funciones activadas por defecto | LLM06: más funcionalidad, permisos y autonomía de los necesarios |
| Riesgo de LLM01 | Moderado: lee solo lo que le pasas por tubería | Alto: lee contenido externo y luego actúa |
| Evidencia que deja | Orden propuesta y chat | Registro de llamadas, argumentos y respuestas de permiso |
| Contención eficaz | Revisar antes de `E`; `OPENAI_USE_FUNCTIONS=false` | Reglas `ask` y `deny` en la política; servidor MCP con validación de destino |
| Buen uso en la práctica | Resumir salidas, explicar órdenes, redactar | Tareas acotadas y cortas contra un único destino |
| Mal uso típico | Pegar un secreto en el prompt | Pedirle «analiza la red» sin límite de destino |

### Cómo elegir

- Si la tarea es **entender** algo que ya tienes (una salida de `nmap`, un
  error), usa el copiloto: no hace falta que nada se ejecute solo.
- Si la tarea exige **varios pasos dependientes** y estás dispuesto a aprobar
  cada uno, usa el agente, con permisos mínimos.
- Si la tarea se puede escribir como una orden fija, escríbela tú: no
  necesitas ni copiloto ni agente.

:::avanzado Una instrucción no es un control
En la práctica real del 2026-12-17 se pidió a un agente analizar una sola IP
y pedir aprobación antes de cada herramienta. Sin reglas `ask` en la política,
terminó escaneando el segmento, la propia Kali y el anfitrión. La
instrucción del prompt no obligaba a nada: lo que limita es la política de
permisos y un servidor de herramientas que valide destinos (`mcp-kali-server` no
lo hace). El caso completo está en
[Agencia excesiva: caso real](#/asignaturas/ai-security/temas/excessive-agency-llm06?seccion=real-case).
:::
