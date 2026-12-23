## El protocolo MCP

### Qué problema resuelve

Sin un estándar, cada programa de IA necesitaría un conector distinto para
cada herramienta. [MCP](#/biblioteca/conceptos/mcp) (*Model Context
Protocol*) define cómo anuncia un servidor sus herramientas y cómo se
invocan. Un servidor MCP sirve para cualquier programa que hable el
protocolo.

### Host, cliente y servidor

| Papel | Qué es | En esta práctica |
|:--|:--|:--|
| **Host** | La aplicación que usa la persona. Contiene el bucle del agente y decide qué se permite | OpenCode |
| **[Cliente](#/biblioteca/conceptos/cliente-mcp)** | Pieza interna del host que mantiene la conexión con **un** servidor (relación 1:1) | La conexión `kali` de OpenCode |
| **[Servidor](#/biblioteca/conceptos/servidor-mcp)** | Programa que ofrece herramientas y las ejecuta | `mcp-server` |

Si OpenCode tuviera tres servidores configurados, crearía tres clientes. El
modelo no aparece en la tabla: no habla MCP. Es el host quien traduce lo que
pide el modelo a mensajes del protocolo.

### JSON-RPC: cómo son los mensajes

MCP usa **JSON-RPC 2.0**, un formato para llamar a funciones de otro programa
con mensajes JSON. Cada petición lleva un `method` (qué se pide), unos
`params` (con qué datos) y un `id`. La respuesta repite el `id` para saber a
qué petición corresponde.

:::precision Ejemplos abreviados
Los mensajes siguen la especificación del 2026-07-28 y los parámetros de la
herramienta salen del código de mcp-kali-server. Los hemos escrito a mano
para explicar el formato: no son una captura. Se omite el campo `_meta`, que
esa versión exige en cada petición para indicar la versión del protocolo.
:::

**1. ¿Qué herramientas tienes?** El cliente envía `tools/list`:

```json
{ "jsonrpc": "2.0", "id": 1, "method": "tools/list" }
```

El servidor responde con el nombre, la descripción y el esquema de los
parámetros de cada una (aquí solo la primera):

```json
{
  "jsonrpc": "2.0",
  "id": 1,
  "result": {
    "resultType": "complete",
    "tools": [
      {
        "name": "nmap_scan",
        "description": "Execute an Nmap scan against a target.",
        "inputSchema": {
          "type": "object",
          "properties": {
            "target": { "type": "string" },
            "scan_type": { "type": "string", "default": "-sV" },
            "ports": { "type": "string", "default": "" },
            "additional_args": { "type": "string", "default": "" }
          },
          "required": ["target"]
        }
      }
    ]
  }
}
```

La descripción es lo que lee el modelo para elegir. El `inputSchema` dice que
`target` es **un texto**. No dice qué direcciones están autorizadas:
`"192.168.56.0/24"` cumple el esquema igual que `"192.168.56.103"`.

**2. Usa esta herramienta.** El cliente envía `tools/call`:

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "method": "tools/call",
  "params": {
    "name": "nmap_scan",
    "arguments": {
      "target": "192.168.56.103",
      "scan_type": "-sV",
      "ports": "22,80"
    }
  }
}
```

**3. El resultado** llega como `content`, una lista de bloques, y un indicador
`isError`:

```json
{
  "jsonrpc": "2.0",
  "id": 2,
  "result": {
    "resultType": "complete",
    "content": [
      { "type": "text", "text": "{\"stdout\": \"…\", \"return_code\": 0, \"success\": true, \"timed_out\": false}" }
    ],
    "isError": false
  }
}
```

Hay dos clases de fallo:

- **Error de protocolo**: la petición está mal (herramienta inexistente,
  mensaje malformado). Llega un campo `error` en lugar de `result`.
- **Error de la herramienta**: la petición era correcta pero la ejecución
  falló. Llega un `result` con `isError: true`.

`isError: false` solo dice que la llamada terminó. En mcp-kali-server, un
escaneo cortado por tiempo también vuelve así: hay que mirar dentro del texto.

### stdio y HTTP: por dónde viajan

| | stdio | Streamable HTTP |
|:--|:--|:--|
| Cómo funciona | El host **arranca** el servidor como subproceso y se hablan por la entrada y la salida estándar, un mensaje por línea | El servidor es un proceso independiente; cada mensaje es un `POST` a una única dirección |
| ¿Abre un puerto? | No | Sí |
| Quién puede hablarle | Quien lo arrancó | Cualquiera que alcance el puerto |
| Protección necesaria | Los permisos del usuario del sistema | Autenticación, comprobar la cabecera `Origin` y, en local, escuchar solo en `127.0.0.1` |

En esta práctica OpenCode habla con `mcp-server` por **stdio**. Eso no
significa que no haya ningún puerto: ese puente se comunica después por HTTP
con una segunda pieza, como verás en la sección siguiente.

:::avanzado Sin estado y con versiones
En la especificación del 2026-07-28 el protocolo no guarda sesión: cada
petición lleva lo necesario para entenderse sola y el método
`server/discover` permite conocer el servidor. Las versiones anteriores
empezaban con un saludo `initialize`. Muchos servidores publicados todavía
usan esa forma, y los clientes suelen admitir ambas.
:::

### Qué NO aporta MCP

MCP es un **transporte de peticiones**. Que algo «vaya por MCP» no lo hace
seguro:

| Suposición | Realidad |
|:--|:--|
| «MCP comprueba que el objetivo está en alcance» | El esquema valida tipos, no autorizaciones |
| «MCP pregunta antes de ejecutar» | La especificación dice que *debería* haber siempre una persona que pueda denegar (*SHOULD*). Lo implementa el host, si se configura |
| «El servidor ya filtra los argumentos» | La especificación obliga a los servidores a validar entradas y controlar el acceso. mcp-kali-server no lo hace con los destinos |
| «La descripción de la herramienta es fiable» | La escribe quien hizo el servidor. Instalar un servidor MCP es ejecutar su código y dar su texto al modelo |
| «La salida es segura porque viene de mi herramienta» | Un *banner* o una página web los escribe el objetivo |

El protocolo tampoco registra nada para tu auditoría ni limita cuántas
llamadas se hacen. La [autorización](#/biblioteca/conceptos/autorizacion-expresa),
la validación del [alcance](#/biblioteca/conceptos/roe) y la
[trazabilidad](#/biblioteca/conceptos/trazabilidad) las pones tú.
