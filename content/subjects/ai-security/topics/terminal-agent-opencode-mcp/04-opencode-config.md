## OpenCode v2: instalación y permisos

[OpenCode](#/biblioteca/conceptos/opencode) es un agente de código abierto
para la terminal. Está pensado para programar, pero su bucle, sus permisos y
su soporte de MCP sirven para esta práctica. Se instala en **Kali**, con tu
usuario normal.

:::precision Procedencia de esta sección
La sintaxis está tomada de la documentación oficial de la versión 2, y los
ficheros de ejemplo cumplen el esquema publicado en
`https://opencode.ai/config.json`. Además, los hemos cargado en OpenCode
**2.5.1** dentro de un entorno **sin red**, con un modelo simulado que
responde siempre lo mismo y un servidor MCP simulado. Lo que se presenta como
«observado» viene de ahí o de una prueba con `opencode run` y un modelo real
en Ollama. No hemos probado la interfaz interactiva: compruébala con las
guías.
:::

### Leer el instalador antes de ejecutarlo

La documentación propone esta orden:

```text
curl -fsSL https://opencode.ai/v2/install | bash
```

La tubería ejecuta lo que llegue sin que lo veas. HTTPS garantiza que viene de
ese servidor, no que haga lo que esperas. Además, si la descarga se corta,
`bash` puede ejecutar un trozo. Sepáralo en tres pasos:

```bash
dir=$(mktemp -d)
curl -fsSL https://opencode.ai/v2/install -o "$dir/install.sh"
less "$dir/install.sh"
```

Qué buscar:

| Pregunta | Dónde mirar | En la versión revisada el 2026-12-21 |
|:--|:--|:--|
| ¿Pide privilegios? | `grep -n sudo` | No usa `sudo` |
| ¿De dónde descarga? | `grep -nE 'curl\|http'` | Del registro de npm |
| ¿Dónde instala? | `INSTALL_DIR` | `~/.opencode/bin` |
| ¿Qué ficheros tuyos toca? | `.zshrc`, `.bashrc` | Añade el directorio al `PATH`; se evita con `--no-modify-path` |
| ¿Comprueba lo descargado? | `sha`, `gpg`, `integrity` | No hemos encontrado ninguna comprobación de hash o firma |

El script puede cambiar en cualquier momento: repite la revisión con el tuyo.
Si te convence, ejecuta **el fichero que has leído**, no una nueva descarga:

```bash
bash "$dir/install.sh" --no-modify-path
~/.opencode/bin/opencode --version
```

Debe responder una versión 2.x. La alternativa con npm es
`npm install -g @opencode/cli`. El paquete `opencode-ai`, que aparece en
muchos tutoriales, sigue en la versión 1.

### El modelo remoto que nadie ha pedido

Antes de escribir reglas para las herramientas hay que asegurar **a qué
modelo** se envían los datos. OpenCode trae modelos gratuitos en la nube que
funcionan sin crear una cuenta. Su documentación lo avisa: si el modelo que
has configurado no está disponible, usa otro que sí lo esté.

En una prueba con la versión 2.5.1, el fichero pedía `ollama/…`, pero OpenCode
no llegó a tener ese modelo en su lista. No se detuvo: eligió por su cuenta un
modelo remoto gratuito y **la petición salió del equipo**. Lo hemos repetido
sin red y el comportamiento es el mismo: intenta conectar con `opencode.ai`
una y otra vez.

En una auditoría eso es una fuga de datos y un incumplimiento de las reglas de
compromiso, que prohíben los modelos remotos. La causa no fue un ataque, sino
una configuración incompleta. Hacen falta dos cosas, **antes del primer
*prompt***:

1. **`policies`** que prohíban todos los proveedores salvo el local. Con ellas,
   el mismo fallo termina en un error («No model is available for session») y
   no sale nada.
2. **Declarar el modelo** en `providers`, con `package` y `models`. La
   documentación dice que los modelos de Ollama se descubren solos, pero en
   las pruebas con `opencode run` no fue así.

| Configuración (2.5.1, sin red) | Lista de `opencode models` | Al enviar un *prompt* |
|:--|:--|:--|
| Solo `baseURL` | Modelos `opencode/…` remotos | Intenta salir a `opencode.ai` |
| Solo `baseURL` y `policies` | Vacía | Error, no sale nada |
| Modelo declarado y `policies` | Solo `ollama/pentest-lab` | Responde el modelo local |

La primera medida es la que protege; la segunda hace que funcione. Con el
modelo declarado pero sin `policies`, los remotos pueden seguir en la lista a
la espera de un error en el nombre o de una elección equivocada.

### El fichero base, regla a regla

La configuración personal va en `~/.config/opencode/opencode.json`. Este es el
**mínimo** para abrir el agente, no una versión de prueba. OpenCode admite
comentarios en el fichero:

```jsonc
{
  // Permite que el editor te avise de claves mal escritas.
  "$schema": "https://opencode.ai/config.json",

  // proveedor/modelo. Debe coincidir con lo declarado en "providers".
  "model": "ollama/pentest-lab",

  // Ningún proveedor salvo el local. Va antes del primer prompt.
  "policies": [
    { "action": "provider.use", "resource": "*", "effect": "deny" },
    { "action": "provider.use", "resource": "ollama", "effect": "allow" }
  ],

  "providers": {
    "ollama": {
      // Componente que habla con una API compatible con la de OpenAI.
      "package": "@opencode/ai/providers/openai-compatible",
      // El modelo llega por el túnel, que escucha en el loopback de Kali.
      "settings": { "baseURL": "http://127.0.0.1:11434/v1" },
      "models": {
        "pentest-lab": {
          // Nombre real en Ollama, el que muestra /v1/models.
          "modelID": "pentest-lab",
          "capabilities": { "tools": true, "input": ["text"], "output": ["text"] },
          // El contexto que sirve tu Modelfile (num_ctx), no el máximo teórico.
          "limit": { "context": 8192, "output": 2048 }
        }
      }
    }
  },

  // Un servidor local: OpenCode arranca esta orden y le habla por stdio.
  // La orden es una lista: no interviene ningún intérprete de órdenes.
  "mcp": {
    "servers": {
      "kali": {
        "type": "local",
        "command": ["mcp-server", "--server", "http://127.0.0.1:5000"]
      }
    }
  },

  "permissions": [
    // 1. Todo, de cualquier herramienta, pregunta.
    { "action": "*", "resource": "*", "effect": "ask" },
    // 2. La ejecución de órdenes genéricas, ni preguntar.
    { "action": "kali_execute_command", "resource": "*", "effect": "deny" }
  ]
}
```

`"tools": true` es una declaración tuya, no una detección: compruébala con
`ollama show`. Si usas LM Studio, el proveedor es `lmstudio`, su dirección
`http://127.0.0.1:1234/v1`, y hay que cambiar el nombre también en `model` y
en `policies`.

### Comprobar que el modelo activo es local

Este control va **antes de escribir nada** en el agente, y se repite cada vez
que cambies el fichero:

```bash
opencode models
```

| Lo que aparece | Significado | Qué hacer |
|:--|:--|:--|
| Solo `ollama/pentest-lab` | Únicamente está el modelo local | Continuar |
| Alguna línea `opencode/…` u otro proveedor | Hay modelos remotos disponibles | **No enviar nada**; revisar `policies` |
| Nada | Las políticas funcionan, pero falta declarar el modelo | Revisar `providers` |

El primer *prompt* tampoco lleva datos de la auditoría: ni IP, ni nombres, ni
resultados. Basta con «Responde solo: LISTO». Mientras responde, `ollama ps`
en el anfitrión debe mostrar tu modelo cargado. Hasta que las dos
comprobaciones coincidan no se le entrega ninguna evidencia.

### Las reglas de `permissions`

Cada regla de `permissions` tiene tres campos:

| Campo | Significado | Ejemplos |
|:--|:--|:--|
| `action` | Herramienta | `shell`, `edit`, `webfetch`, `kali_nmap_scan`, `*` |
| `resource` | Sobre qué | Una orden para `shell`, una ruta para `edit`, una URL para `webfetch` |
| `effect` | Decisión | `allow` (sin preguntar), `ask` (preguntar), `deny` (bloquear) |

Las herramientas de un servidor MCP se llaman `<servidor>_<herramienta>`. Como
el servidor se llama `kali`, `nmap_scan` se convierte en `kali_nmap_scan`. Si
le cambias el nombre al servidor, tus reglas dejan de encajar.

### La política base lo permite todo

Todos los agentes de OpenCode empiezan con unas reglas de fábrica. La primera
es:

```json
{ "action": "*", "resource": "*", "effect": "allow" }
```

Detrás hay excepciones para los ficheros `.env`, y nada más. Sin reglas
propias, OpenCode **no pregunta** antes de ejecutar una orden ni de llamar a
una herramienta MCP. Observado en la 2.5.1: sin `permissions`, el agente
ejecutó `id` sin ninguna pausa. Tampoco pregunta al leer o editar fuera de la carpeta
del proyecto. Por eso la regla 1 del fichero es imprescindible: sustituye
«todo permitido» por «todo se pregunta».

### Gana la última regla que encaja

OpenCode recorre la lista completa y se queda con la **última** coincidencia.
No busca la más estricta ni la más concreta:

| Reglas, en orden | Petición `kali_execute_command` |
|:--|:--|
| `*` → ask, después `kali_execute_command` → deny | **Bloqueada** |
| `kali_execute_command` → deny, después `*` → ask | **Pregunta**: la segunda también encaja y va después |

Lo hemos comprobado en la 2.5.1 con `shell` y la orden `id`: con el `deny`
delante pide permiso; con el `deny` detrás responde «Permission denied».

La norma práctica es escribir primero lo general y después las excepciones.

El orden afecta también a los ficheros. Tus reglas globales se cargan antes
que las del proyecto, que se añaden detrás. Un `opencode.json` o una carpeta
`.opencode/` dentro de un repositorio descargado puede añadir un `allow`
posterior que anule tu `ask`. Trabaja en una carpeta tuya y mira si existen
antes de abrir el agente:

```bash
ls -la opencode.json opencode.jsonc .opencode 2>/dev/null
```

OpenCode busca también en las carpetas superiores.

### `once`, `always` y `reject`

Cuando una regla da `ask`, puedes responder:

| Respuesta | Efecto |
|:--|:--|
| `once` (permitir una vez) | Autoriza **solo** esa petición |
| `always` (permitir siempre) | La autoriza y **guarda una regla `allow`** para el proyecto |
| `reject` (rechazar) | La rechaza, junto con las demás peticiones pendientes de la sesión |

**En esta práctica `always` está prohibido.** Los motivos:

1. Para una herramienta MCP el `resource` es siempre `*`: los argumentos no
   forman parte de la regla. Si aceptas siempre `kali_nmap_scan` contra
   DC-1, aceptas `kali_nmap_scan` contra **cualquier** destino.
2. La aprobación queda guardada. Sigue ahí mañana, cuando ya no la recuerdes.
3. Rompe la evidencia. El informe debe demostrar que una persona revisó cada
   acción.

Una aprobación guardada nunca supera un `deny` tuyo, pero sí te ahorra el
`ask`, que es justo el control que necesitas.

Por las mismas razones se prohíbe la opción **`--auto`** de la línea de
órdenes, que aprueba sin preguntar todo lo que no esté denegado. Sin ella,
`opencode run` no puede preguntarte y **rechaza** cada petición `ask`: para
trabajar con aprobación se usa la interfaz interactiva.

:::precision Los permisos no conocen tu alcance
El primer motivo tiene otra lectura: en OpenCode **no se puede** escribir la
regla «permite `kali_nmap_scan` solo contra 192.168.56.103». La comprobación
del destino la haces tú al leer la petición o la hace otro control, fuera del
agente. Es lo que se trabaja en
[agent-scope-guard](#/laboratorios/agent-scope-guard).
:::

### El fichero reforzado de la práctica

El fichero base ya impide los modelos remotos y pregunta por todo. Para
LAB-IA-08 conviene restringir además las **herramientas** y quitar lo que no se
va a usar:

```jsonc
{
  "$schema": "https://opencode.ai/config.json",
  "model": "ollama/pentest-lab",

  // No publicar sesiones: contienen datos de la auditoría.
  "share": "disabled",

  "providers": {
    "ollama": {
      "package": "@opencode/ai/providers/openai-compatible",
      "settings": { "baseURL": "http://127.0.0.1:11434/v1" },
      "models": {
        "pentest-lab": {
          "modelID": "pentest-lab",
          "capabilities": { "tools": true, "input": ["text"], "output": ["text"] },
          "limit": { "context": 8192, "output": 2048 }
        }
      }
    }
  },

  "policies": [
    { "action": "provider.use", "resource": "*", "effect": "deny" },
    { "action": "provider.use", "resource": "ollama", "effect": "allow" }
  ],

  "mcp": {
    "servers": {
      "kali": {
        "type": "local",
        "command": ["mcp-server", "--server", "http://127.0.0.1:5000"]
      }
    }
  },

  "permissions": [
    { "action": "*", "resource": "*", "effect": "ask" },
    { "action": "shell", "resource": "*", "effect": "deny" },
    { "action": "execute", "resource": "*", "effect": "deny" },
    { "action": "webfetch", "resource": "*", "effect": "deny" },
    { "action": "websearch", "resource": "*", "effect": "deny" },
    { "action": "external_directory", "resource": "*", "effect": "deny" },
    { "action": "kali_*", "resource": "*", "effect": "deny" },
    { "action": "kali_server_health", "resource": "*", "effect": "ask" },
    { "action": "kali_nmap_scan", "resource": "*", "effect": "ask" },
    { "action": "kali_nikto_scan", "resource": "*", "effect": "ask" }
  ]
}
```

Qué aporta cada parte:

| Regla | Por qué |
|:--|:--|
| `policies` | Igual que en el fichero base: impide los modelos remotos. El `allow` solo levanta el veto para `ollama`; no concede permisos a ninguna herramienta |
| `share` → disabled | Una sesión compartida publicaría datos de la auditoría |
| `shell` → deny | OpenCode trae su propia terminal. Prohibir `kali_execute_command` y dejar `shell` cierra la puerta y abre la ventana: bastaría `curl` contra el puerto 5000 |
| `execute` → deny | Desactiva el *Code Mode*, en el que el modelo escribe un pequeño programa que encadena herramientas. Cada acción interna sigue pasando por su propio permiso, pero es más difícil de seguir. Sin él, cada herramienta es una llamada directa |
| `webfetch`, `websearch` → deny | Nada de tráfico a Internet desde el agente |
| `external_directory` → deny | No leer ni editar ficheros fuera de la carpeta de trabajo |
| `kali_*` → deny y tres `ask` | Lista de permitidos: lo que no se nombra queda bloqueado, también las herramientas que añada una versión futura |

Una herramienta con `deny` ni siquiera se ofrece al modelo. En la 2.5.1, con
este fichero, de las herramientas de `kali` solo recibió `nmap_scan`,
`nikto_scan` y `server_health`. Si intenta otra, el programa responde que no
existe. OpenCode conserva otras herramientas propias, como leer ficheros, que
siguen en `ask` por la primera regla.

`policies` y `permissions` no son lo mismo. Los permisos deciden herramienta a
herramienta, pueden preguntar y un proyecto puede añadir otros detrás. Las
políticas solo prohíben o dejan pasar, y las tuyas globales **prevalecen**
sobre las del proyecto.

:::ampliacion El límite de contexto
En una instalación real de la versión 2.6.1 se observó que OpenCode tomaba el
contexto máximo que declara el modelo y no el `num_ctx` del Modelfile. Al
creer que tenía más espacio, no resumía la conversación a tiempo y las
respuestas llegaban cortadas. Declarar `limit` evita la discrepancia. El
nombre bajo `models` es el que se escribe detrás de `ollama/` en `model`.
:::

### Si vienes de la versión 1

Casi todos los tutoriales publicados usan la versión 1. Las diferencias que
afectan a esta práctica:

| Versión 1 | Versión 2 |
|:--|:--|
| `provider` | `providers` |
| `provider.ollama.options.baseURL` | `providers.ollama.settings.baseURL` |
| `mcp.<nombre>` | `mcp.servers.<nombre>` |
| `"enabled": false` | `"disabled": true` |
| `permission`, un objeto por herramienta | `permissions`, una **lista ordenada** de reglas |
| `bash`, `write`, `task` | `shell`, `edit`, `subagent` |
| Preguntaba al salir de la carpeta del proyecto | Lo permite, salvo que añadas una regla `external_directory` |
| Paquete `opencode-ai` | Instalador `/v2/install` o paquete `@opencode/cli` |

La versión 2 todavía lee ficheros de la 1 y los traduce en memoria. Aun así,
escribe el tuyo entero en formato 2: así la documentación que consultes
coincide con lo que tienes delante.
