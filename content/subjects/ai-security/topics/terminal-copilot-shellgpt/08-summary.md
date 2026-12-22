## Resumen

- ShellGPT es un **copiloto**: el modelo propone y el humano ejecuta. Esa
  frontera se mantiene leyendo cada orden y poniendo
  `OPENAI_USE_FUNCTIONS=false`.
- Se instala con `pipx install shell-gpt==1.5.1`. Con Typer 0.26 o superior
  falla (sin Click o con `AssertionError` en el menú): se arregla con
  `pipx inject shell-gpt 'typer<0.26' --force`, sin editar `sgpt/app.py`.
- La configuración vive en `~/.config/shell_gpt/.sgptrc`; las variables de
  entorno mandan. Con `USE_LITELLM=false`, la URL termina en `/v1`.
- El menú de `sgpt -s` tiene **cuatro** opciones: Execute, Modify, Describe y
  Abort. Intro es Abort salvo `DEFAULT_EXECUTE_SHELL_CMD=true`.
- Antes de ejecutar: qué programa, contra qué destino, qué modifica y qué
  descarga. Ante la duda, abortar.
- `stdin` se antepone al prompt; `2>&1` lleva los errores a la tubería;
  `tee` guarda el original sin cortar la tubería. Nunca se escribe sobre la
  entrada.
- Hay que recortar lo que no cabe en el contexto y declararlo; la caché
  devuelve respuestas antiguas hasta que se usa `--no-cache`.
- Las sesiones se guardan **en claro** en `/tmp/chat_cache` y se reenvían
  **enteras** en cada pregunta: contienen tus evidencias y arrastran los
  errores. Se borran al terminar, tras copiar lo que haya que entregar.

Siguiente paso: el
[agente con OpenCode y MCP](#/asignaturas/ai-security/temas/terminal-agent-opencode-mcp),
donde el modelo sí puede ejecutar herramientas.
