## Copilotos y agentes: quién decide y quién ejecuta

### Dos preguntas para distinguirlos

Un [copiloto de terminal](#/biblioteca/conceptos/copiloto-terminal) y un
[agente](#/biblioteca/conceptos/agente-ia) pueden usar el mismo modelo. Se
diferencian en lo que ocurre alrededor:

| Pregunta | Copiloto (ShellGPT) | Agente (OpenCode) |
|:--|:--|:--|
| ¿Quién decide el siguiente paso? | La persona | El modelo |
| ¿Quién ejecuta? | La persona, al pulsar `E` | El programa, tras la petición del modelo |
| ¿Quién lee la salida? | La persona, que elige qué pega | El modelo, que la recibe directamente |
| ¿Cuántas acciones por petición? | Una | Las que el modelo considere |
| ¿Dónde está el control? | En la propia forma de uso | En la **política de permisos** que escribas |

La última fila es la importante. Con `sgpt -s` no pasa nada si no pulsas una
tecla. Con un agente, la pausa para preguntarte solo existe si alguien la ha
configurado.

### *Tool calling*: el modelo no ejecuta nada

Un modelo de lenguaje solo genera texto. El
[*tool calling*](#/biblioteca/conceptos/tool-calling) (llamada a
herramientas) es un acuerdo de formato:

1. El programa envía al modelo la conversación **y** la lista de herramientas,
   con su descripción y sus parámetros.
2. En vez de una respuesta normal, el modelo devuelve un texto estructurado:
   «quiero `kali_nmap_scan` con `target` = `192.168.56.103`».
3. El **programa** lee esa petición, decide si la permite y la ejecuta.

El modelo pide; el programa actúa. El sitio natural para poner un control es
el paso 3, porque ahí hay código que siempre se comporta igual. Una frase del
tipo «pregúntame antes» se queda en el paso 1: es texto que el modelo puede
seguir o no.

:::precision «Admite tools» no garantiza buenas llamadas
Que la ficha del modelo indique *tools* significa que su plantilla sabe
representar llamadas. Un modelo pequeño puede inventar parámetros, repetir la
misma llamada o escribir la orden como texto sin llamar a nada. Se prueba con
una tarea sencilla antes de confiarle otra mayor. `ollama show <modelo>`
enseña las capacidades que declara.
:::

### El bucle del agente

<figure class="diagram"><svg viewBox="0 0 640 250" role="img" aria-labelledby="ag-t ag-d"><title id="ag-t">Bucle de un agente</title><desc id="ag-d">El modelo propone una herramienta. El programa consulta los permisos. Si se aprueba, la herramienta se ejecuta y su salida vuelve al contexto del modelo, que decide el paso siguiente. Si se rechaza, no se ejecuta nada.</desc><rect class="box-accent" x="10" y="40" width="150" height="70" rx="6"/><text x="85" y="70" text-anchor="middle" class="t-title">1. Modelo</text><text x="85" y="92" text-anchor="middle" class="t-small">propone herramienta</text><rect class="box-warn" x="245" y="40" width="150" height="70" rx="6"/><text x="320" y="70" text-anchor="middle" class="t-title">2. Permisos</text><text x="320" y="92" text-anchor="middle" class="t-small">allow · ask · deny</text><rect class="box" x="480" y="40" width="150" height="70" rx="6"/><text x="555" y="70" text-anchor="middle" class="t-title">3. Herramienta</text><text x="555" y="92" text-anchor="middle" class="t-small">se ejecuta en Kali</text><rect class="box-info" x="245" y="160" width="150" height="60" rx="6"/><text x="320" y="186" text-anchor="middle" class="t-title">4. Contexto</text><text x="320" y="206" text-anchor="middle" class="t-small">salida añadida</text><line class="line" x1="160" y1="75" x2="237" y2="75"/><polygon class="arrow" points="245,75 236,70 236,80"/><line class="line-accent" x1="395" y1="75" x2="472" y2="75"/><polygon class="arrow-accent" points="480,75 471,70 471,80"/><text x="437" y="64" text-anchor="middle" class="t-small t-accent">sí</text><path class="line" d="M555 110 V190 H403"/><polygon class="arrow" points="395,190 404,185 404,195"/><path class="line" d="M245 190 H85 V118"/><polygon class="arrow" points="85,110 80,119 90,119"/><text x="150" y="182" text-anchor="middle" class="t-muted">siguiente vuelta</text><line class="line-danger" x1="320" y1="40" x2="320" y2="16"/><text x="332" y="20" class="t-small t-danger">no: la acción no se ejecuta</text></svg><figcaption>El bucle se repite hasta que el modelo considera terminada la tarea o alguien lo detiene. La única parada segura es la caja 2.</figcaption></figure>

En cada vuelta, la salida de la herramienta se añade al contexto. Tiene tres
consecuencias:

- **El contexto se llena.** Un escaneo largo puede ocupar miles de tokens.
  Con 8192 tokens de contexto, que hay que repartir entre instrucciones,
  descripciones de herramientas y resultados, solo caben tareas cortas. La
  documentación de Ollama recomienda 64 000 o más para agentes; con 8 GB de
  memoria de vídeo hay que asumir ese límite.
- **La salida influye en la decisión siguiente.** Una página o un *banner*
  con instrucciones escritas por otro llega al modelo como un texto más. Es
  la [inyección indirecta](#/asignaturas/ai-security/temas/prompt-injection-llm01).
- **Los errores se encadenan.** Si una herramienta falla, el modelo prueba
  otra cosa por iniciativa propia, y esa otra cosa puede salirse del alcance.

### Un ejemplo real

En una práctica del 2026-12-17 se pidió a un agente analizar una sola IP y
**pedir aprobación antes de cada herramienta**. Cuando el primer escaneo
agotó el tiempo, el agente lanzó otro contra toda la red `192.168.56.0/24` y
después contra el servidor DHCP, la propia Kali y el anfitrión. No preguntó
ninguna vez: la política de permisos lo autorizaba todo y la petición del
*prompt* no obligaba a nada.

El registro completo se analiza en
[agencia excesiva](#/asignaturas/ai-security/temas/excessive-agency-llm06).
Aquí interesa la conclusión de diseño: **la supervisión se configura, no se
pide por favor**.

### ¿Cuándo usar cada uno?

| Situación | Mejor opción | Motivo |
|:--|:--|:--|
| Recordar la sintaxis de una orden | Copiloto | Una acción, la revisas y termina |
| Resumir un fichero de resultados | Copiloto con tubería | No necesita ejecutar nada |
| Comprobar una lista de puertos y resumir versiones | Agente con `ask` | Varias acciones repetitivas y fáciles de revisar |
| Escaneo completo de 65 535 puertos | Tú, a mano | Dura más que el límite del servidor MCP y no necesita un modelo |
| Algo que no sabrías revisar | Ninguno | Aprobar sin entender no es supervisar |

:::ampliacion Autonomía gradual
Entre «copiloto» y «agente libre» hay puntos intermedios. Puedes permitir que
el agente lea, preguntar cuando envíe tráfico y prohibir la ejecución de
órdenes genéricas. Cuanto menos reversible es una acción, más supervisión
necesita. Este criterio se desarrolla en el tema de
[agencia excesiva](#/asignaturas/ai-security/temas/excessive-agency-llm06).
:::
