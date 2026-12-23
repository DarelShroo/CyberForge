## Diagnóstico de averías

### Recorrer la cadena desde abajo

Cuando «el agente no funciona» puede fallar cualquiera de estas piezas. Se
comprueban en orden, y no se pasa a la siguiente hasta que la anterior
responde:

| Orden | Pieza | Comprobación en Kali | Correcto si… |
|:--|:--|:--|:--|
| 1 | Túnel | `ss -tln \| grep 11434` | Escucha en `127.0.0.1` |
| 2 | Modelo | `curl -s http://127.0.0.1:11434/v1/models` | Lista tu modelo |
| 3 | Modelo activo en OpenCode | `opencode models` | Solo aparece `ollama/pentest-lab` |
| 4 | API de Kali | `curl -s http://127.0.0.1:5000/health` | Responde, con `nmap` en `true` |
| 5 | Puente MCP | `opencode mcp list` | `kali` está conectado |
| 6 | Permisos | Una petición inofensiva | Pregunta antes de actuar |

### Incidencia: el agente usó un modelo remoto

Es la avería más seria de la práctica, porque **parece que todo funciona**:
el agente responde, y a menudo mejor que el modelo local.

**Cómo se produce.** Se escribe `"model": "ollama/pentest-lab"` y se da por
hecho que basta. Si OpenCode no encuentra ese modelo (no está declarado, el
nombre está mal o no se ha descubierto), elige otro disponible. Sin
`policies`, los disponibles son modelos gratuitos en la nube.

**Cómo se detecta.** `opencode models` enumera `opencode/…`; la respuesta
indica un modelo que no es el tuyo; `ollama ps` en el anfitrión no muestra
actividad.

**Qué se hace:**

1. Cerrar OpenCode. Si puede estar en marcha en segundo plano,
   `opencode service stop`.
2. Anotar la hora, el modelo que respondió y **qué texto se envió**.
3. Avisar al docente. Si había datos de la auditoría, se tratan como
   divulgados.
4. Añadir las `policies` y declarar el modelo.
5. Repetir el punto de control y un primer *prompt* sin datos.

En el informe se cuenta como incidencia, con su causa y su corrección. Ver
también [soberanía de los datos](#/biblioteca/conceptos/soberania-datos).

### `mcp list` y `/health` miran cosas distintas

El puente arranca **aunque la API esté parada**: escribe un aviso en su
registro y sigue. Por eso las dos comprobaciones se necesitan:

| `opencode mcp list` | `/health` | Diagnóstico |
|:--|:--|:--|
| Conectado | Responde | La cadena está completa |
| Conectado | No responde | La API está parada o en otro puerto: `systemctl status kali-server-mcp` |
| Falla | Responde | El puente no arranca: revisa `command` y que `mcp-server` existe (`command -v mcp-server`) |
| Falla | No responde | Empieza por la API |

### Tabla de síntomas

| Síntoma | Causa probable | Qué hacer |
|:--|:--|:--|
| El agente actúa sin preguntar | Falta la regla `*` → `ask`, hay un `allow` posterior o una aprobación `always` guardada | Cierra el agente y revisa `permissions`, los ficheros del proyecto y las aprobaciones |
| Una herramienta prohibida sigue preguntando | El `deny` está antes que la regla general | Muévelo al final |
| La regla no hace nada | Nombre incorrecto: `nmap_scan` en lugar de `kali_nmap_scan`, o `permission` en singular | Usa `<servidor>_<herramienta>` y el formato de la versión 2 |
| `mcp list` dice «No MCP servers configured» justo al empezar | El servicio en segundo plano está arrancando (observado en la 2.5.1) | Espera unos segundos y repite |
| `kali` sigue sin aparecer en `mcp list` | Está bajo `mcp` y no bajo `mcp.servers`, o `disabled` vale `true` | Corrige la estructura |
| «Request failed» en todas las herramientas | El puente no llega a la API | Pieza 4 de la cadena |
| El modelo escribe la orden y no llama a nada | El modelo no maneja bien las herramientas | `ollama show <modelo>`; prueba otro que declare `tools` |
| Respuestas cortadas u olvida el objetivo | El contexto está lleno | Sesión nueva, tarea más corta; declara `limit` con tu `num_ctx` |
| Escaneo «correcto» pero incompleto | Se agotaron los 180 segundos: `timed_out: true` | Divide los puertos o hazlo a mano |
| La salida contiene `\| head` o `\| grep` | `execute_command` no interpreta tuberías | Pide la orden sin tubería y filtra después |
| «requires root privileges» en `nmap` | La API se ejecuta como `_mcp-kali` | Usa `-sT`; no ejecutes la API como administrador |
| No encuentra un fichero de tu carpeta | El servicio no tiene acceso a `/home` | Deja el fichero en un directorio que pueda leer |
| `opencode models` muestra `opencode/…` | Faltan las `policies` | No envíes nada. Prohíbe todos los proveedores salvo el local |
| `opencode models` no muestra nada, o «No model is available for session» | Las `policies` bloquean lo remoto, pero el modelo local no está declarado | Añade `package` y `models` al proveedor; no quites las `policies` |
| «Can't reach opencode.ai» | Está intentando usar un modelo **remoto** | Cierra el agente: no es un problema de red, es la configuración |
| «ECONNREFUSED» al enviar un *prompt* | El modelo local está bien configurado, pero el túnel está cerrado | Vuelve a abrir el túnel |
| `opencode run` rechaza todas las herramientas | Sin interfaz no puede preguntar | Usa la interfaz interactiva; no añadas `--auto` |

### Lo que no se hace para que funcione

- Ejecutar la API como administrador o abrirla a `0.0.0.0`.
- Sustituir `ask` por `allow` porque hay muchas preguntas. Si son demasiadas,
  la tarea es demasiado grande.
- Quitar las `policies` porque «sin ellas responde»: responde otro modelo, fuera
  de tu equipo.
- Pedir al modelo que «se salte» un bloqueo. Un `deny` que aparece es la
  política funcionando.

### Reunir información para pedir ayuda

```bash
opencode --version
opencode models
opencode mcp list
systemctl status kali-server-mcp --no-pager
sudo journalctl -u kali-server-mcp -n 30 --no-pager
```

Antes de compartir la salida, quita rutas personales y resultados de la
auditoría.
