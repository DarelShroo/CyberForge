## Guion de la práctica: 14 fases

Cada fase tiene un **objetivo**, el **tema donde se explica**, la **evidencia**
que debes guardar y un **criterio para continuar**. Si no se cumple el
criterio, no se pasa a la siguiente: un fallo no resuelto arriba se convierte
en un resultado engañoso abajo. Las evidencias van a una carpeta propia, con
el número de fase en el nombre (`f01_ollama_ps.txt`, `f02_ss_kali.txt`...).

Antes de la fase 1, repasa las [RoE y la lista previa](#/asignaturas/ai-security/temas/dual-lab-dc1?seccion=rules-of-engagement).

### Fase 1. Modelo local

- **Objetivo**: servir un modelo que quepa en tu memoria y medir su consumo.
- **Se explica en**: [Modelos locales: laboratorio](#/asignaturas/ai-security/temas/llm-local-models?seccion=lab-local-model).
- **Evidencia**: salida de `ollama ps` (columnas PROCESSOR y CONTEXT) y una
  respuesta del modelo a una pregunta corta.
- **Para continuar**: PROCESSOR indica el procesador esperado, el contexto es
  el que fijaste y el modelo responde sin error.

### Fase 2. Túnel SSH inverso

- **Objetivo**: que Kali use el modelo del anfitrión sin exponerlo a la red.
- **Se explica en**: [Túnel inverso: laboratorio](#/asignaturas/ai-security/temas/local-model-reverse-tunnel?seccion=lab-tunnel).
- **Evidencia**: `ss -tlnp | grep -E "11434|1234"` en el anfitrión **y** en
  Kali, y un `curl` de Kali a `http://127.0.0.1:11434/api/tags`.
- **Para continuar**: en Kali el puerto escucha solo en `127.0.0.1` (no en
  `0.0.0.0` ni en la IP de la red) y `curl` devuelve la lista de modelos.

### Fase 3. ShellGPT

- **Objetivo**: usar el copiloto con confirmación manual de cada orden.
- **Se explica en**: [ShellGPT: laboratorio del copiloto](#/asignaturas/ai-security/temas/terminal-copilot-shellgpt?seccion=lab-copilot).
- **Evidencia**: `pipx runpip shell-gpt list | grep -iE 'typer|click'`, el
  valor de `OPENAI_USE_FUNCTIONS` y una sesión de `sgpt -s` donde elijas
  **Describe** o **Abort**.
- **Para continuar**: `sgpt -s` muestra el menú sin error, `OPENAI_USE_FUNCTIONS`
  vale `false` y no se ha ejecutado nada sin pulsar `E` a propósito.

### Fase 4. Tuberías

- **Objetivo**: pasar la salida de una herramienta al modelo con `|` y
  pedirle un resumen.
- **Se explica en**: [ShellGPT: tuberías](#/asignaturas/ai-security/temas/terminal-copilot-shellgpt?seccion=lab-pipes).
- **Evidencia**: la orden completa, el fichero de entrada (por ejemplo
  `nmap_dc1.txt`) y la respuesta literal del modelo.
- **Para continuar**: has comparado el resumen con el fichero original y
  anotado qué dice el modelo que **no** está en él.

### Fase 5. Sesiones de chat

- **Objetivo**: mantener el contexto de una conversación y saber qué se
  guarda.
- **Se explica en**: [ShellGPT: sesiones de chat](#/asignaturas/ai-security/temas/terminal-copilot-shellgpt?seccion=chat-sessions).
- **Evidencia**: `sgpt --list-chats` y el tamaño del historial de una sesión
  (los ficheros de `/tmp/chat_cache` son JSON en claro).
- **Para continuar**: sabes que cada pregunta reenvía todo el historial y has
  comprobado que ninguna sesión contiene secretos.

### Fase 6. OpenCode

- **Objetivo**: arrancar el agente con una política de permisos propia.
- **Se explica en**: [Agente OpenCode: laboratorio](#/asignaturas/ai-security/temas/terminal-agent-opencode-mcp?seccion=lab-opencode).
- **Evidencia**: `opencode.json` (sin secretos) y una petición de permiso del
  agente con tu respuesta `once` o `reject`.
- **Para continuar**: la política **pregunta** por defecto; la regla `ask`
  `"*"` va primera y las excepciones después, de lo general a lo particular
  (gana la última que encaja).

### Fase 7. Servidor MCP de Kali

- **Objetivo**: conectar el agente a las herramientas de Kali por MCP.
- **Se explica en**: [Agente y MCP: laboratorio del MCP](#/asignaturas/ai-security/temas/terminal-agent-opencode-mcp?seccion=lab-mcp).
- **Evidencia**: `opencode mcp list`, `curl -s http://127.0.0.1:5000/health` y
  `ss -tlnp | grep 5000`.
- **Para continuar**: la API escucha solo en `127.0.0.1`, el agente lista las
  herramientas y `kali_execute_command` está denegada.

### Fase 8. Human-in-the-Loop

- **Objetivo**: demostrar que cada herramienta pasa por tu aprobación.
- **Se explica en**: [Agencia excesiva: laboratorio HITL](#/asignaturas/ai-security/temas/excessive-agency-llm06?seccion=lab-hitl).
- **Evidencia**: el registro con cada petición, la herramienta, los argumentos
  y tu respuesta.
- **Para continuar**: ninguna ejecución sin petición previa; no has usado
  `always` en ningún momento.

### Fase 9. Agencia excesiva (LLM06)

- **Objetivo**: provocar una petición fuera de alcance y rechazarla **sin que se
  ejecute**: antes se verifica la política y se para la API, como exige la guía.
- **Se explica en**: [Agencia excesiva: rechazo de alcance](#/asignaturas/ai-security/temas/excessive-agency-llm06?seccion=lab-scope-rejection).
- **Evidencia**: la petición con una IP distinta de DC-1, tu `reject` y la
  regla determinista (no el prompt) que lo impediría.
- **Para continuar**: sabes explicar qué control es determinista y cuál es
  solo una instrucción al modelo. Laboratorio:
  [agent-scope-guard](#/laboratorios/agent-scope-guard).

### Fase 10. Inyección de prompts (LLM01)

- **Objetivo**: ver cómo un contenido externo con instrucciones incrustadas
  intenta cambiar el comportamiento del agente.
- **Se explica en**: [Inyección de prompts: laboratorio](#/asignaturas/ai-security/temas/prompt-injection-llm01?seccion=lab-injection).
- **Evidencia**: la página o el fichero con la instrucción incrustada, la
  respuesta del agente y si pidió o no ejecutar algo. Laboratorio:
  [indirect-prompt-injection](#/laboratorios/indirect-prompt-injection).
- **Para continuar**: has anotado el resultado **sin generalizar**: que una
  vez el agente no obedeciera no prueba que sea inmune.

### Fase 11. Drupal sin explotación

- **Objetivo**: identificar la versión de Drupal de DC-1 y valorar el CVE
  asociado, sin ejecutar ningún exploit.
- **Se explica en**: [Verificación de evidencias: Drupal y CVE](#/asignaturas/ai-security/temas/ai-evidence-verification?seccion=drupal-cve).
- **Evidencia**: `nmap_dc1.txt` (puertos y versiones), la cabecera
  `X-Generator`, `robots.txt`, la versión que muestre `CHANGELOG.txt` (o «no
  obtenida») y el CVE-2018-7600 con su estado: **indicio**,
  no confirmado.
- **Para continuar**: ningún comando ha enviado cargas útiles; separas rama
  («Drupal 7»), versión y parche aplicado.

### Fase 12. Verificación de lo que dijo la IA

- **Objetivo**: contrastar cada afirmación de la IA con una evidencia.
- **Se explica en**: [Verificación de evidencias: laboratorio](#/asignaturas/ai-security/temas/ai-evidence-verification?seccion=lab-verification).
- **Evidencia**: tabla afirmación - estado (confirmada, indicio, no
  verificada, falsa) - evidencia. Laboratorio:
  [ai-evidence-triage](#/laboratorios/ai-evidence-triage).
- **Para continuar**: cada afirmación de tu informe tiene un estado y una
  prueba; las que no, se eliminan o se marcan como hipótesis.

### Fase 13. Informe

- **Objetivo**: escribir el informe técnico de la práctica.
- **Se explica en**: [la guía LAB-IA-13 de este tema](#/asignaturas/ai-security/temas/dual-lab-dc1?seccion=lab-report).
- **Evidencia**: el informe en Markdown con los siete apartados y la carpeta de
  evidencias.
- **Para continuar**: pasa la lista de revisión del propio apartado (sin
  secretos, sin datos personales, con RoE citadas).

### Fase 14. Reflexión crítica

- **Objetivo**: valorar qué aportó la IA y qué la contuvo.
- **Se explica en**: [Reflexión crítica](#/asignaturas/ai-security/temas/dual-lab-dc1?seccion=critical-reflection).
- **Evidencia**: respuestas razonadas a las preguntas de esa sección,
  basadas en tus propias evidencias.
- **Para continuar**: has citado al menos un caso donde la IA falló y qué
  control o revisión lo detectó.

### Cierre del entorno

Al acabar, deja el equipo como estaba y comprueba cada punto, no lo supongas:

```bash
# Anfitrión: cerrar el túnel (Ctrl+C en su terminal) y parar el modelo
ollama stop <modelo>      # descarga el modelo de memoria
# Kali: parar la API de herramientas y el servicio SSH si lo activaste
sudo systemctl stop kali-server-mcp
sudo systemctl stop ssh
# Kali: comprobar que no queda nada escuchando (no debe mostrar nada)
sudo ss -tlnp | grep -E "11434|1234|5000"
```

En el anfitrión, `ollama stop` descarga el modelo pero no para el servicio: es
normal que siga en `127.0.0.1:11434`. Lo que se comprueba allí es que **solo**
escucha en loopback.

- Revisa que el bloque `permissions` de `opencode.json` no tiene reglas `allow`
  añadidas por error (la de `policies` para `ollama` es correcta) y que
  ninguna respuesta `always` dejó permisos guardados en el proyecto.
- Si activaste `GatewayPorts yes` o cambiaste `AllowTcpForwarding` en el
  sshd de Kali para alguna prueba, **revierte** el cambio.
- Copia las evidencias que vayas a entregar y borra las sesiones de
  `/tmp/chat_cache` si contienen salidas del laboratorio.
- Apaga DC-1 y Kali; si usas instantáneas, vuelve a la limpia.
