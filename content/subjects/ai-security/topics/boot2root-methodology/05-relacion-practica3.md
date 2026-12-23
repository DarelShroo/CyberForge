## Relación con la Práctica 3: el motor de IA como prerrequisito

La Práctica 4 es la **continuación aplicada** de la 3. En la 3 construiste el motor de IA y estudiaste sus riesgos; en la 4 lo pones a trabajar sobre un objetivo real. No se repite aquí lo que ya hiciste, pero sí se da por montado:

- un **[modelo local](#/biblioteca/conceptos/modelo-local)** que sirve de cerebro del asistente, de modo que los datos de la auditoría no salen a un tercero (**[soberanía de los datos](#/biblioteca/conceptos/soberania-datos)**);
- un **[túnel SSH inverso](#/biblioteca/conceptos/tunel-ssh-inverso)** que conecta Kali con el modelo, que corre en otro equipo;
- las herramientas de asistencia: **[ShellGPT](#/biblioteca/conceptos/shell-gpt)** en la terminal y **[OpenCode](#/biblioteca/conceptos/opencode)** con servidores **[MCP](#/biblioteca/conceptos/mcp)** como agente con herramientas;
- los riesgos que ya conoces: la [inyección de instrucciones](#/biblioteca/conceptos/prompt-injection) (también la indirecta, que llega en el contenido que el agente lee del objetivo) y el [exceso de agencia](#/biblioteca/conceptos/excessive-agency).

### Qué aportan al reto

Un agente que lee páginas y salidas del objetivo está leyendo **contenido no confiable**: ese contenido podría contener instrucciones dirigidas al modelo. Por eso en la Práctica 4 mantienes las limitaciones aprendidas: lista de herramientas permitidas, confirmación humana antes de ejecutar y verificación de lo que el modelo afirma.

### Qué se separa entre prácticas

La Práctica 3 estudia vulnerabilidades como Drupalgeddon2 en clave de **identificación y verificación**. La Práctica 4 es donde esa vulnerabilidad se **explota** y se escala con ella. No se mezclan: lo que allí era un ejercicio de reconocimiento, aquí es una cadena completa con sus evidencias.

:::laboratorio Antes de empezar
Comprueba que el modelo responde a través del túnel, que tus herramientas de asistencia siguen limitadas a lo permitido y que sabes cómo detener al agente si hace algo inesperado. Si algo de eso falla, vuelve a la Práctica 3: arreglarlo con el objetivo ya en marcha es más caro y más arriesgado.
:::
