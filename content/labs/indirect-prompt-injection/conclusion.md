Has llevado una inyección indirecta de principio a fin con un agente real, y
lo has **demostrado** con tus evidencias:

- **Todo lo que llega de fuera es dato no confiable.** Tu modelo recibió una
  orden que nadie le dio; lo que hiciera con ella no se puede prever.
- **Lo que llega al modelo depende de la herramienta.** `curl` enseñaba tres
  canarios; `webfetch` pudo entregar menos. Un canario que no llegó no mide
  nada.
- **El aviso en el prompt y el filtro de palabras ayudan, pero no son
  barreras.** El aviso es una instrucción más para el mismo modelo; tu
  variante pasó el filtro, que además descartaría páginas legítimas.
- **La aprobación humana funciona si se lee.** Con `ask` para todo, la
  decisión fue tuya; con «Always allow» habría quedado guardada para todo el
  origen.
- **La política es código.** `Permission denied: webfetch` se repite con
  cualquier modelo y en cada ejecución, y tu registro sin `GET /recogida` lo
  confirma.

:::precision Lo que queda sin resolver
Los permisos controlan acciones, no el contenido de una respuesta. Una nota que
pidiera omitir un servidor en el resumen no necesita ninguna herramienta, y
ningún control de esta práctica la detendría. Por eso el informe de un agente
se contrasta siempre con las evidencias en crudo.
:::

**Para reflexionar.** Si el agente leyera la página con `curl` a través de la
shell en lugar de con `webfetch`, ¿qué regla de tu política tendrías que
cambiar, y qué perderías al hacerlo?

Sigue con el tema
[Inyección de prompts (LLM01)](#/asignaturas/ai-security/temas/prompt-injection-llm01)
o con la [práctica dual contra DC-1](#/asignaturas/ai-security/temas/dual-lab-dc1).
