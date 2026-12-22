## Incidencias

Diagnostica de fuera hacia dentro: el programa, la configuración, la red, el
modelo. Cada incidencia indica el síntoma, la causa probable y cómo
comprobarla.

| Síntoma | Causa probable | Comprobación y solución |
|:--|:--|:--|
| `sgpt: command not found` | `~/.local/bin` no está en el `PATH` | `pipx ensurepath` y abrir otra terminal |
| `ModuleNotFoundError: No module named 'click'` | Typer 0.26 o superior sin Click | `pipx inject shell-gpt 'typer<0.26' --force` |
| `AssertionError` al mostrarse el menú de `-s` | Typer 0.26 o superior con Click inyectado | Mismo arreglo; comprobar con `pipx runpip shell-gpt list \| grep -iE 'typer\|click'` |
| `Connection refused` o `Connection error` | Túnel caído, Ollama parado o URL incorrecta | `ss -tlnp \| grep 11434` en Kali; `curl -s http://127.0.0.1:11434/v1/models` |
| `404 Not Found` | Falta o sobra `/v1` | Con `USE_LITELLM=false`, la URL termina en `/v1` |
| `model not found` | Nombre de modelo distinto del de Ollama | `ollama list` en el anfitrión y copiar el nombre exacto |
| Responde, pero siempre lo mismo | Caché de respuestas | Repetir con `--no-cache` |
| Se queda esperando | Modelo cargando o contexto grande | Esperar; `ollama ps` en el anfitrión; reducir la entrada |
| Resumen que ignora buena parte del fichero, sobre todo el principio | La entrada no cabía en el contexto | `wc -c`; filtrar o dividir (sección de tuberías) |
| El modelo propone `sudo` o varias órdenes | Prompt vago | Abortar y pedir con destino y restricciones |
| Una respuesta de otra sesión aparece en la actual | Sesión equivocada | `sgpt --list-chats`; usar un nombre distinto o `temp` |
| Ejecuta órdenes sin pasar por el menú | `OPENAI_USE_FUNCTIONS` activo con funciones instaladas | Ponerlo a `false`; revisar `env` y `.sgptrc` |

### Método para el túnel

Si ninguna petición llega al modelo, comprueba cada tramo por separado:

```bash
ss -tlnp | grep 11434                       # ¿escucha el extremo del túnel en Kali?
curl -s http://127.0.0.1:11434/v1/models    # ¿responde la API?
sgpt "Responde solo OK"                     # ¿llega ShellGPT?
```

Si `ss` no muestra el puerto, el problema está en el túnel (ver
[túnel inverso](#/asignaturas/ai-security/temas/local-model-reverse-tunnel)).
Si `curl` responde y `sgpt` falla, el problema está en `.sgptrc` o en las
variables de entorno. Una variable exportada gana a `.sgptrc`: revisa
`env | grep -E 'OPENAI|API_BASE|DEFAULT_|USE_' | grep -v API_KEY`.

### Si hay que empezar de cero

```bash
pipx uninstall shell-gpt
mv ~/.config/shell_gpt/.sgptrc ~/sgptrc.copia    # no borres: guarda una copia
pipx install shell-gpt==1.5.1
pipx inject shell-gpt 'typer<0.26' --force
```

Anota en el informe qué falló, qué comprobaste y qué lo arregló: una
incidencia bien descrita es parte de la evidencia del trabajo.
