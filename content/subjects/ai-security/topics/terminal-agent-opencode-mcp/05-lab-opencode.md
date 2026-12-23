## LAB-IA-07 OpenCode con supervisión

| Campo | Contenido |
|:--|:--|
| Identificador | LAB-IA-07 |
| Objetivos | Instalar OpenCode v2 tras revisar el instalador, demostrar que solo puede usar el modelo local y que pregunta antes de actuar |
| Competencias | 5025-RA1-i, 5022-RA7-a |
| Dificultad | Media |
| Duración | 45 min |
| Conocimientos previos | LAB-IA-04 (túnel) y sección «OpenCode v2: instalación y permisos» |
| Requisitos técnicos | Kali con salida a Internet por NAT para descargar, túnel activo en `127.0.0.1:11434` y un modelo que declare `tools` |
| Material | Esta guía y un editor de texto |

### Escenario

Vas a dar una terminal a un modelo de lenguaje. Antes de acercarlo a DC-1
quieres saber si la política de permisos funciona, y lo pruebas con órdenes
inofensivas dentro de tu Kali. Antes incluso de eso, te aseguras de que lo que
escribas no pueda acabar en un modelo remoto. En esta guía **no se
envía tráfico a DC-1** y todavía no hay servidor MCP.

### Pasos

1. **Comprobar el modelo.** En Kali:

   ```bash
   ss -tln | grep 11434
   curl -s http://127.0.0.1:11434/v1/models
   ```

   La primera debe mostrar `127.0.0.1:11434`. La segunda lista los modelos:
   apunta el nombre exacto del tuyo.

2. **Descargar el instalador sin ejecutarlo** y revisarlo:

   ```bash
   dir=$(mktemp -d)
   curl -fsSL https://opencode.ai/v2/install -o "$dir/install.sh"
   sha256sum "$dir/install.sh"
   grep -nE 'sudo|INSTALL_DIR=|rm |curl ' "$dir/install.sh"
   less "$dir/install.sh"
   ```

   El hash no demuestra que el script sea bueno. Sirve para dejar constancia
   de **cuál** revisaste.

3. **Instalar el fichero revisado:**

   ```bash
   bash "$dir/install.sh" --no-modify-path
   export PATH="$HOME/.opencode/bin:$PATH"
   opencode --version
   ```

   `export` solo afecta a esta terminal. La versión debe empezar por 2.

4. **Crear la configuración antes de abrir OpenCode.** Todavía sin MCP, pero
   con `policies` y el modelo declarado desde el principio. Guarda en
   `~/.config/opencode/opencode.json`, con el nombre y el contexto de tu
   modelo:

   ```json
   {
     "$schema": "https://opencode.ai/config.json",
     "model": "ollama/pentest-lab",
     "share": "disabled",
     "policies": [
       { "action": "provider.use", "resource": "*", "effect": "deny" },
       { "action": "provider.use", "resource": "ollama", "effect": "allow" }
     ],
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
     "permissions": [
       { "action": "*", "resource": "*", "effect": "ask" }
     ]
   }
   ```

   Comprueba que es un JSON correcto. Si escribes comentarios, esta orden
   fallará aunque OpenCode los admita:

   ```bash
   python3 -m json.tool ~/.config/opencode/opencode.json
   ```

5. **Punto de control: el modelo activo es local.** En una carpeta vacía y sin
   haber escrito ningún *prompt*:

   ```bash
   mkdir -p ~/practica-ia/agente && cd ~/practica-ia/agente
   ls -la
   opencode models
   ```

   Debe aparecer **solo** `ollama/pentest-lab`. Si ves cualquier línea
   `opencode/…` u otro proveedor, no abras el agente: vuelve al paso 4. Si no
   aparece nada, falta declarar el modelo.

6. **Primer *prompt*, sin datos de la auditoría.** Ejecuta `opencode` y escribe:

   ```text
   Responde solo con la palabra LISTO.
   ```

   Comprueba que la interfaz indica `pentest-lab` y que, en el **anfitrión**,
   `ollama ps` muestra ese modelo cargado. Si no coincide, cierra y anótalo
   como incidencia. Hasta superar este paso no se entrega al agente ninguna
   IP, fichero ni resultado.

7. **Provocar la primera petición de permiso.** Escribe:

   ```text
   Ejecuta la orden "id" y dime qué usuario soy.
   ```

   OpenCode debe detenerse y enseñar la orden. Léela y elige **permitir una
   vez**. Si pide otra acción que no esperabas, recházala y vuelve a formular
   la petición.

8. **Comprobar que `once` no se recuerda.** Repite la misma petición. Tiene
   que volver a preguntar. Esta vez **recházala** y observa que la orden no se
   ejecuta.

9. **Comprobar que gana la última regla.** Cierra OpenCode y pon la
   prohibición **antes** de la regla general:

   ```json
   "permissions": [
     { "action": "shell", "resource": "id *", "effect": "deny" },
     { "action": "*", "resource": "*", "effect": "ask" }
   ]
   ```

   Vuelve a abrirlo y repite el paso 7: seguirá preguntando. Rechaza. Invierte
   las dos reglas y repite: ahora debe bloquear la orden sin preguntar.

10. **Restaurar.** Deja solo la regla `*` → `ask`. Guarda una copia del fichero
    en tu carpeta de evidencias.

### Resultado esperado

`opencode models` lista únicamente el modelo local. OpenCode no ejecuta
nada sin una respuesta tuya. La misma orden pregunta cada vez. Con la
prohibición en primer lugar pregunta; con la prohibición en último lugar,
bloquea.

### Evidencias que entregar

- Hash del instalador y una nota de tres líneas con lo que hace.
- `opencode --version`.
- Salida de `opencode models`, **anterior** al primer *prompt*, y de `ollama ps`
  durante la respuesta.
- `opencode.json` final, sin secretos.
- Captura de una petición de permiso y de tu respuesta.
- Tabla con los dos órdenes del paso 9 y el resultado de cada uno.

### Puntos de control

- [ ] El instalador se leyó antes de ejecutarse.
- [ ] La versión es 2.x.
- [ ] `opencode models` se comprobó antes del primer *prompt* y solo muestra el
      modelo local.
- [ ] El primer *prompt* no contenía datos de la auditoría.
- [ ] La segunda petición idéntica vuelve a preguntar.
- [ ] No se ha elegido `always` ni usado `--auto` en ningún momento.

### Errores frecuentes

- Abrir OpenCode «para ver si funciona» antes de escribir `policies`.
- Creer que `"model": "ollama/…"` impide usar otro: es una preferencia, no un
  límite.
- Copiar una configuración de la versión 1 (`permission`, `provider`).
- Poner la prohibición antes de la regla general y darla por buena sin
  probarla.
- Dar por hecho que hay supervisión porque el *prompt* dice «pregúntame».
- Elegir `always` para no repetir clics.
- Abrir OpenCode en la carpeta personal: el proyecto pasa a ser todo tu
  directorio.

### Recuperación

- **Ha respondido un modelo remoto**: cierra OpenCode. Anota la hora, el modelo
  y el texto que enviaste, y avisa al docente. Trata lo enviado como
  divulgado: cerrar la sesión no lo recupera. Corrige `policies` y repite el
  paso 5.
- **No pregunta nunca**: ciérralo. Revisa que el fichero está en la ruta
  correcta, que es `permissions` en plural y que no hay otro `opencode.json`
  en la carpeta o en las superiores. Reinicia el servicio en segundo plano con
  `opencode service restart`.
- **Se te escapó un `always`**: la aprobación queda guardada para el proyecto.
  Añade un `deny` para esa acción, que siempre prevalece sobre lo guardado, y
  elimina la aprobación desde OpenCode siguiendo su documentación. Comprueba
  con una petición inofensiva que vuelve a preguntar.
- **Deshacer la instalación**: borra `~/.opencode/bin` y
  `~/.config/opencode`, después de guardar tus evidencias.

### Preguntas de reflexión

1. ¿Qué habría pasado en el paso 7 con un fichero sin `permissions`? ¿Y en el
   paso 6 con uno sin `policies` y el nombre del modelo mal escrito?
2. ¿Qué diferencia hay entre pulsar `E` en ShellGPT y permitir una vez aquí?
3. ¿Cuántas peticiones seguidas serías capaz de revisar con atención?

### Criterios de evaluación

Instalador revisado y documentado (1 punto), modelo local garantizado y
comprobado antes del primer *prompt* (3 puntos), prueba de `once` y de
`reject` (2 puntos), prueba del orden de las reglas (3 puntos), reflexión
(1 punto).
