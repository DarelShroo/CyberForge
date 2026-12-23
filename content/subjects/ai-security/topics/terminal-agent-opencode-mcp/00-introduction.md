## Introducción

Con [ShellGPT](#/asignaturas/ai-security/temas/terminal-copilot-shellgpt) la
IA **propone** una orden y tú decides si se ejecuta. En este tema el modelo
pasa a manejar herramientas: elige `nmap`, escribe los argumentos, lee el
resultado y decide el paso siguiente. Eso es un **agente**.

La cadena que vas a montar tiene cuatro piezas:

| Pieza | Papel |
|:--|:--|
| Modelo local | Decide qué herramienta usar y con qué argumentos |
| **OpenCode** | Programa de terminal que ejecuta el bucle del agente y aplica los permisos |
| **MCP** (*Model Context Protocol*) | Idioma común entre OpenCode y las herramientas |
| **mcp-kali-server** | Paquete de Kali que lanza `nmap`, `nikto` y otras órdenes |

Un agente mal configurado hace en segundos lo que a una persona le llevaría
una tarde, también si es un error. Por eso el tema dedica tanto espacio a
los permisos como a la instalación.

### Qué vas a aprender

1. A distinguir un copiloto de un agente por quién decide y quién ejecuta.
2. Cómo pide un modelo una herramienta (*tool calling*) y qué hace el bucle.
3. Qué es MCP, cómo son sus mensajes y qué **no** hace por ti.
4. Cómo funciona por dentro mcp-kali-server y dónde están sus riesgos.
5. A escribir un `opencode.json` que pregunte antes de cada acción.
6. A comprobar por separado cada pieza de la cadena.

### Conocimientos previos

- El modelo local servido por el
  [túnel SSH inverso](#/asignaturas/ai-security/temas/local-model-reverse-tunnel),
  con la evidencia de `ss` hecha.
- Qué son el contexto y los tokens:
  [modelos locales](#/asignaturas/ai-security/temas/llm-local-models).
- Leer un JSON y saber qué es un [puerto](#/biblioteca/conceptos/puerto) y la
  interfaz de [loopback](#/biblioteca/conceptos/loopback).

### Ruta del tema

| Sección | Nivel | Tiempo orientativo |
|:--|:--|:--|
| Copilotos y agentes | Fundamental | 20 min |
| El protocolo MCP | Fundamental | 30 min |
| mcp-kali-server por dentro | Fundamental y avanzado | 30 min |
| OpenCode v2: instalación y permisos | Fundamental y avanzado | 40 min |
| LAB-IA-07 OpenCode con supervisión | Laboratorio | 45 min |
| LAB-IA-08 Herramientas de Kali por MCP | Laboratorio | 50 min |
| Diagnóstico de averías | Fundamental | 20 min |

### Reglas de esta práctica

- El servidor MCP y su API escuchan **solo en loopback**, dentro de tu Kali.
- **No se exponen a Internet** ni a la red del laboratorio.
- **No se integran en el servidor de CyberForge**: la plataforma no ejecuta
  este agente ni tiene acceso a él.
- **No se comparten entre alumnos**: cada persona usa su máquina, su modelo y
  su DC-1.
- El modelo es **siempre local**, y se comprueba antes de enviar el primer
  *prompt*.
- El único objetivo es DC-1, y cada acción del agente la apruebas tú.

:::precision Qué hemos comprobado y qué no
- **OpenCode**: la sintaxis procede de su documentación oficial (consultada el
  2026-12-21). Hemos ejecutado la versión **2.5.1** en un entorno **sin red**,
  con un modelo y un servidor MCP **simulados**, para comprobar la elección de
  modelo, las políticas y el orden de los permisos. No hemos probado ahí la
  interfaz interactiva ni un modelo real.
- **mcp-kali-server**: hemos leído el código del paquete y probado sin red
  cómo construye y ejecuta las órdenes.
- **La cadena completa** (Kali, túnel, modelo real y DC-1) la compruebas tú,
  con `opencode models`, `opencode mcp list` y `/health`, como indican las
  guías. Los menús y los textos pueden cambiar entre versiones.
:::

:::laboratorio
Las guías LAB-IA-07 y LAB-IA-08 se hacen en tu equipo. El laboratorio
[agent-scope-guard](#/laboratorios/agent-scope-guard) las recorre por fases,
con tu OpenCode, tu modelo local y el `mcp-kali-server` real de tu Kali:
entregas las evidencias y CyberForge las evalúa.
:::
