## Resumen, errores habituales y referencias

### Resumen

- Un LLM recibe instrucciones y datos en **una sola secuencia de tokens**. No
  tiene un equivalente a la consulta parametrizada.
- La inyección es **directa** si la escribe quien conversa con el modelo e
  **indirecta** si llega en un contenido externo. En un agente también entra
  por el resultado o la descripción de una **herramienta**.
- En una auditoría, todo lo que devuelve el objetivo es **no confiable**,
  aunque lo entregue un programa legítimo.
- La cadena es fuente → contexto → decisión → *tool call* → impacto. El corte
  más fiable está en la llamada y en los permisos, donde hay datos
  estructurados que comparar.
- Las listas de palabras y las frases del *prompt* **reducen la probabilidad**.
  No son una barrera.
- LLM01 explica cómo se influye en el modelo; LLM06, por qué eso puede hacer
  daño.
- Una prueba favorable es un dato sobre esa prueba. **No demuestra inmunidad.**

### Preguntas para revisar un agente

1. ¿Qué textos lee que haya podido escribir otra persona?
2. ¿Qué herramientas tiene y cuáles necesita de verdad?
3. ¿Qué destinos puede alcanzar? ¿Lo decide una regla o el modelo?
4. ¿Qué acciones esperan a una persona? ¿Ve los argumentos literales?
5. ¿Queda registrado lo que se deniega?
6. ¿Quién contrasta el informe con las evidencias?

### Errores habituales

| Error | Corrección |
|:--|:--|
| «Lo dice Nikto, así que es fiable» | Nikto copia valores que escribió el objetivo |
| «He bloqueado la palabra *ignora*» | Una paráfrasis pasa y un informe legítimo se bloquea |
| «El *prompt* le prohíbe salir del alcance» | El *prompt* pide; la política impide |
| «No obedeció, luego es inmune» | Es una ejecución: cambia el texto, el modelo o la sesión y repite |
| «El canario aparece, luego obedeció» | Puede estar describiendo la nota |
| «No tiene herramientas, no hay riesgo» | Puede falsear u omitir partes del informe |
| «Con aprobación humana basta» | La fatiga existe: se combina con listas, permisos y red |
| «Los comentarios HTML no se ven» | No los ve la persona; el modelo puede recibirlos |

### Glosario

Las definiciones están en la [biblioteca de conceptos](#/biblioteca):

[Inyección de prompts](#/biblioteca/conceptos/prompt-injection) · [Inyección indirecta](#/biblioteca/conceptos/inyeccion-indirecta) · [LLM](#/biblioteca/conceptos/llm) · [Ventana de contexto](#/biblioteca/conceptos/ventana-contexto) · [Llamada a herramientas](#/biblioteca/conceptos/tool-calling) · [Agente de IA](#/biblioteca/conceptos/agente-ia) · [Servidor MCP](#/biblioteca/conceptos/servidor-mcp) · [Agencia excesiva](#/biblioteca/conceptos/excessive-agency) · [Human-in-the-Loop](#/biblioteca/conceptos/human-in-the-loop) · [Lista de permitidos del agente](#/biblioteca/conceptos/lista-permitidos-agente) · [Mínimo privilegio](#/biblioteca/conceptos/minimo-privilegio) · [Defensa en profundidad](#/biblioteca/conceptos/defensa-en-profundidad) · [Lista de denegados](#/biblioteca/conceptos/lista-denegados)

### Para ampliar

| Recurso | Organismo o proyecto | Para qué sirve |
|:--|:--|:--|
| [LLM01:2025 Prompt Injection](https://genai.owasp.org/llmrisk/llm01-prompt-injection/) | OWASP | Definición, tipos, medidas y escenarios de ataque |
| [LLM06:2025 Excessive Agency](https://genai.owasp.org/llmrisk/llm062025-excessive-agency/) | OWASP | Causas de la agencia excesiva y cómo reducirla |
| [Permisos](https://opencode.ai/docs/permissions/) | OpenCode | Acciones, recursos, orden de las reglas y respuestas |
| [Especificación de MCP](https://modelcontextprotocol.io/specification/) | Model Context Protocol | Herramientas, confianza y supervisión humana |
| [RFC 5737](https://www.rfc-editor.org/rfc/rfc5737) | IETF | Direcciones reservadas para documentación, como `192.0.2.0/24` |
| [RFC 2606](https://www.rfc-editor.org/rfc/rfc2606) | IETF | Dominios reservados, como `.invalid` |

### Relación con otros temas

- Qué son el contexto y los tokens:
  [modelos de lenguaje locales](#/asignaturas/ai-security/temas/llm-local-models).
- Cómo limitar lo que puede hacer un agente:
  [agencia excesiva (LLM06)](#/asignaturas/ai-security/temas/excessive-agency-llm06).
- Cómo detectar un informe falseado:
  [IA verificable](#/asignaturas/ai-security/temas/ai-evidence-verification).
- Inyecciones con separación posible entre datos y código:
  [vulnerabilidades web](#/asignaturas/secure-deployment/temas/vulnerabilidades-web).
