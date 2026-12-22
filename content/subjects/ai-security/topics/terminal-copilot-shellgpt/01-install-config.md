## Instalación y configuración

### Instalar con pipx

**pipx** instala programas de Python escritos como aplicaciones en un entorno
virtual propio, para que sus dependencias no se mezclen con las del sistema.
En Kali ya viene el paquete `pipx`.

```bash
pipx install shell-gpt==1.5.1
pipx ensurepath          # añade ~/.local/bin al PATH; abre otra terminal
```

No lo ejecutes todavía: antes hay que fijar la versión de una dependencia.

Fijar la versión (`==1.5.1`) es deliberado: así toda la clase trabaja con el
mismo programa y los resultados se pueden comparar.

### El problema real: Typer y Click

ShellGPT está hecho con **Typer**, una biblioteca para escribir programas de
línea de órdenes que, hasta hace poco, se apoyaba en **Click**. Typer 0.26.0
(26 de mayo de 2026) dejó de depender de Click y lleva su propia copia
interna (`typer._click`). ShellGPT 1.5.1 sigue usando `click` directamente, y
al instalar sin fijar versión ocurre esto:

| Situación | Síntoma |
|:--|:--|
| Typer 0.26 o superior, sin `click` | `ModuleNotFoundError: No module named 'click'` al ejecutar `sgpt` |
| Typer 0.26 o superior y `pipx inject shell-gpt click` | Arranca, pero el menú de `sgpt -s` falla con `AssertionError` |

El segundo caso es traicionero: lo primero que se prueba funciona y falla
justo al llegar al menú de ejecución. La causa es que ShellGPT usa
`click.types.Choice` y Typer espera su propia clase interna: son dos clases
distintas con el mismo nombre.

**Solución: fijar Typer por debajo de 0.26.** Se hace sin tocar el código de
ShellGPT:

```bash
pipx install shell-gpt==1.5.1
pipx inject shell-gpt 'typer<0.26' --force
pipx runpip shell-gpt list | grep -iE 'typer|click'
```

Si ya lo instalaste, basta con la segunda línea. La última orden comprueba el resultado: debe aparecer Typer 0.25.x y Click
8.x. En la comprobación hecha para este material salió Typer 0.25.1 y Click
8.5.1, y el menú respondió bien a las opciones E, D y A.

:::precision El parche de sgpt/app.py del material no hace falta
El material original propone editar `sgpt/app.py` dentro del entorno de
pipx. No es necesario: fijar `typer<0.26` resuelve el fallo sin modificar
ningún fichero del programa. Editar código instalado tiene un coste: el
cambio se pierde al actualizar, no queda reflejado en ninguna lista de
versiones y es difícil de reproducir en otro equipo. Esta comprobación se
hizo con pip en un entorno virtual de Python 3.14; no se hizo en Kali, así
que si tu resultado es distinto, anótalo como incidencia.
:::

Para volver atrás: `pipx uninstall shell-gpt && pipx install shell-gpt` (vuelve
también el fallo, mientras ShellGPT no lo corrija).

### Configuración: .sgptrc y variables

La primera vez que lo ejecutas (`sgpt --version` sirve), ShellGPT te pide una
clave y crea `~/.config/shell_gpt/.sgptrc`, un fichero de líneas `CLAVE=valor`,
sin comillas ni comentarios al final de la línea. Con
Ollama la clave no se comprueba: escribe un texto cualquiera. **No pegues
nunca una clave real de un servicio externo**: la práctica no usa ninguno.

```ini
OPENAI_API_KEY=local
API_BASE_URL=http://127.0.0.1:11434/v1
DEFAULT_MODEL=pentest-lab
USE_LITELLM=false
OPENAI_USE_FUNCTIONS=false
DEFAULT_EXECUTE_SHELL_CMD=false
```

| Variable | Qué hace | Valor en la práctica |
|:--|:--|:--|
| `API_BASE_URL` | Dirección de la API | `http://127.0.0.1:11434/v1` (loopback del túnel) |
| `DEFAULT_MODEL` | Modelo por defecto | `pentest-lab`, creado en LAB-IA-03 con `num_ctx` 8192 |
| `USE_LITELLM` | Usa la capa LiteLLM | `false`; con `false` la URL **debe** terminar en `/v1` |
| `OPENAI_USE_FUNCTIONS` | Deja al modelo pedir funciones | `false` (ver abajo) |
| `DEFAULT_EXECUTE_SHELL_CMD` | Intro ejecuta en vez de abortar | `false` |

Las **variables de entorno mandan** sobre el fichero: si
`OPENAI_USE_FUNCTIONS=true` está exportada en tu shell, ganará a lo que diga
`.sgptrc`. Para ver qué vale cada cosa:

```bash
env | grep -E 'OPENAI|API_BASE|DEFAULT_|USE_' | grep -v API_KEY
grep -v API_KEY ~/.config/shell_gpt/.sgptrc
```

El `grep -v API_KEY` evita mostrar la clave en pantalla o en una captura.

Con LiteLLM (`pipx install 'shell-gpt[litellm]'==1.5.1`) cambian dos cosas: el
modelo se escribe `ollama/qwen2.5-coder:7b` y la URL base va **sin** `/v1`. En
la práctica no se usa; si la configuración falla, un `/v1` de más o de menos
es la primera sospecha.

### Por qué desactivar las funciones

ShellGPT puede registrar **funciones**: herramientas que el modelo pide
llamar (mecanismo conocido como *tool calling*, ver
[llamada a herramientas](#/biblioteca/conceptos/tool-calling)). `OPENAI_USE_FUNCTIONS`
vale **true por defecto**. Si además hay funciones instaladas (por ejemplo,
una que ejecuta órdenes de shell), el modelo puede provocar ejecuciones sin
pasar por el menú que vas a ver en la siguiente sección: el copiloto se
convierte en agente sin que lo hayas decidido. Afecta a las consultas normales
y a los chats; en modo `-s` la versión 1.5.1 no envía las funciones. En esta práctica se pone en
`false` y se comprueba al empezar:

```bash
grep -i USE_FUNCTIONS ~/.config/shell_gpt/.sgptrc
```

### El alias gptshell

El material usa `gptshell` como nombre corto. Un **alias** es un atajo que
la shell sustituye antes de ejecutar:

```bash
echo "alias gptshell='sgpt'" >> ~/.zshrc    # Kali usa zsh por defecto
source ~/.zshrc
type gptshell                                 # gptshell is an alias for sgpt
```

No incluyas opciones como `-s` en el alias: si siempre entras en modo shell,
no podrás usar `sgpt` para resumir texto sin que intente proponerte una
orden.

### Primera prueba

```bash
sgpt "Explica en dos frases qué hace el puerto 111 de un servidor Linux"
```

Si responde, la cadena completa (Kali, túnel, Ollama) funciona. Si no, ve a
[incidencias](#/asignaturas/ai-security/temas/terminal-copilot-shellgpt).

:::referencia Para ampliar
- Repositorio de ShellGPT: https://github.com/TheR1D/shell_gpt
- Documentación de pipx: https://pipx.pypa.io
- API compatible con OpenAI en Ollama: https://docs.ollama.com/api/openai-compatibility
:::
