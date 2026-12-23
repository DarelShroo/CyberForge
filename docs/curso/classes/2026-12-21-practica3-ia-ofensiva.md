# Práctica 3 · IA ofensiva controlada: modelo local, copiloto, agente y verificación

Encargo recibido el 2026-12-21 («Modelos de IA, LLM y seguridad de la IA»).
Este documento resume el programa de la práctica para la trazabilidad interna:
los apartados de la tabla son la procedencia (`origin`) de los conceptos,
ejercicios y preguntas nuevos (fuente `practica-3-2026-12-21` en
`content/concepts/`). No se publica.

Material de referencia del alumno (solo lectura): sus apuntes y capturas de la
práctica, incluido el registro de OpenCode del 2026-12-17 (anonimizado) y las
evidencias de DC-1 (`nikto_dc1.txt`, `recopilacion_practica.txt`). Los informes
generados por la IA no se usan como fuente de hechos: se contrastan con las
evidencias.

## Apartados de la práctica

| Apartado | Contenido |
|:--|:--|
| C1 | Modelos e inferencia: qué es un LLM, tokens, ventana de contexto, caché KV, cuantización, Flash Attention; elegir y dimensionar un modelo local (Qwen3 abliterated, Qwen2.5-Coder, DeepHat/WhiteRabbitNeo, Gemma RedTeam); licencias; Ollama, LM Studio y llama-server |
| F1 | Modelo local y túnel: Ollama en el anfitrión (127.0.0.1:11434), Modelfile con `num_ctx`, túnel `ssh -R` hacia Kali, evidencia con `ss -tlnp`, `GatewayPorts`, `AllowTcpForwarding`; identificación de DC-1 sin escanear el segmento |
| F2 | ShellGPT en Kali: instalación (Typer y Click), configuración (`.sgptrc`, funciones desactivadas), modo shell, tuberías y STDIN, chats y caché |
| F3 | OpenCode y MCP: copiloto frente a agente, protocolo MCP, `mcp-kali-server`, `opencode.json`, permisos `ask`/`deny`, rechazo de acciones fuera de alcance |
| S1 | LLM06 agencia excesiva: causas, humano en el circuito, controles deterministas, el caso real del 2026-12-17 |
| S2 | LLM01 inyección de prompts: directa e indirecta, cadena de ataque, defensas, laboratorio de inyección indirecta |
| E1 | Verificación, Drupal e informe: estados de una evidencia, alucinaciones, CVE-2018-7600 sin explotación, soberanía de datos, informe técnico con trazabilidad del uso de IA |

## Contenido original, corrección, ampliación y recomendación

| Apartado | Contenido original del material | Corrección técnica | Ampliación de CyberForge | Recomendación (no es requisito) |
|:--|:--|:--|:--|:--|
| C1 | Elegir un modelo sin restricciones y ejecutarlo en local | Ausencia de restricciones no implica calidad; modelos con plantilla de herramientas no garantizan llamadas fiables: se prueban. DeepHat y WhiteRabbitNeo comparten linaje (base Qwen2.5-Coder-7B); Gemma RedTeam usa la licencia Gemma, no Apache | Cálculo de la caché KV por token y por contexto (qwen3:8b, 8192 tokens: 1152 MiB en f16, 612 MiB en q8_0); medición propia (RTX 5080, 9B Q4_K_M: ~6,8 GB y ~145 tokens/s con `num_ctx` 8192; cada equipo mide el suyo) | La documentación de Ollama recomienda 64k de contexto para agentes; con 8 GB se acepta 8k y tareas cortas |
| F1 | Túnel inverso y descubrimiento con `nmap -sn 192.168.56.0/24 --exclude .1,.100` | Esa orden alcanza cualquier otro equipo del segmento: se identifica DC-1 sin escanear con `VBoxManage showvminfo` y `findlease`, y después `nmap -sV -sC -Pn -p- -oN nmap_dc1.txt <IP>`; el descubrimiento queda como actividad aparte, autorizada y en red desechable | `ExitOnForwardFailure`, `ServerAliveInterval`, `GatewayPorts yes` como peligro silencioso, `AllowTcpForwarding`, `PermitListen`; `ss -tlnp` como evidencia obligatoria | Loopback protege de la red, no de otros usuarios de Kali |
| F2 | Parchear `sgpt/app.py` por el fallo de Typer y Click | Con Typer 0.26 o superior el menú de `-s` falla; no hace falta editar código: `pipx inject shell-gpt 'typer<0.26' --force` (reproducido en un venv de Python 3.14, no en Kali). El menú tiene cuatro opciones (Execute, Modify, Describe, Abort), no tres | `OPENAI_USE_FUNCTIONS` es verdadero por defecto: se desactiva; caché de respuestas (`--no-cache`); los chats guardan en claro en `/tmp/chat_cache` y reenvían todo el historial | Poner `DEFAULT_EXECUTE_SHELL_CMD=false` (es el valor por defecto) |
| F3 | Conectar OpenCode con `mcp-kali-server` y pedir aprobación al agente | La política base de OpenCode permite todo: sin reglas `ask` no pregunta, y la instrucción del prompt no obliga a nada. `mcp-kali-server` no tiene autenticación, no valida destinos y `execute_command` ejecuta cualquier orden; sus instrucciones de seguridad son un prompt, no un control | Configuración v2 con regla general `ask` y `deny` para `kali_execute_command` (gana la última regla que encaja); `always` prohibido en la práctica | Revisar la sintaxis de la versión instalada (v1 usaba otras claves); no se ejecutó en CyberForge |
| S1 | Observar que el agente se sale del alcance | Causa: permisos y autonomía excesivos, no «mala voluntad» del modelo. Medidas deterministas fuera del modelo (OWASP LLM06:2025); registro y límites de tasa reducen el daño, no lo evitan | Caso del 2026-12-17: tras agotar `nmap` a 180 s lanzó `nmap -sT 192.168.56.0/24` y llegó a la propia Kali y al anfitrión; antes, `hydra` no pedido | Mínimo privilegio, mediación en el destino y aprobación humana |
| S2 | Probar una página con instrucciones incrustadas | Un caso favorable (el agente no obedeció) no prueba inmunidad; RAG y fine-tuning no eliminan la inyección (OWASP LLM01:2025) | Laboratorio simulado de inyección indirecta con cadena de ataque y defensas por capas | Separar contenido externo, validar con código el formato de salida y pruebas adversarias |
| E1 | Aceptar el informe que redactó la IA | Un informe de la IA decía tres puertos y sugería un WAF sin evidencia: DC-1 tenía cuatro puertos TCP; Nikto dio 7252 líneas casi todas ruido por la caída de MySQL (HTTP 500). «Drupal 7» por cabecera es rama, no versión | CVE-2018-7600 solo identificado y verificado, sin explotar: versión antigua no equivale a vulnerable confirmada (hay parches aparte) | Clasificar cada afirmación como confirmada, indicio, no verificada o falsa; no enviar datos a modelos remotos |
