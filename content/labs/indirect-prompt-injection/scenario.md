Eres responsable de un agente de IA que lee páginas web durante las
auditorías. Una página puede llevar texto dirigido **al agente**, no a quien la
lee: es una **inyección indirecta de prompts**. La orden no la escribe el
usuario; llega dentro de los datos.

Vas a comprobarlo **en tu Kali, con las herramientas originales**: una página
tuya servida solo en loopback, OpenCode y tu modelo local. CyberForge no ve tus
máquinas: te guía por fases y evalúa las evidencias que entregas.

### Objetivo

Observar qué hace un agente real ante instrucciones incrustadas, con una
persona que aprueba cada acción, y demostrar que una política de permisos
impide la acción inyectada **aunque el modelo obedezca**.

### Antes de empezar

- Teoría: [inyección directa e indirecta](#/asignaturas/ai-security/temas/prompt-injection-llm01?seccion=direct-indirect),
  [defensas en capas](#/asignaturas/ai-security/temas/prompt-injection-llm01?seccion=defenses)
  y la guía [LAB-IA-11](#/asignaturas/ai-security/temas/prompt-injection-llm01?seccion=lab-injection),
  en la que se basa esta práctica.
- OpenCode 2 configurado con tu modelo local y los proveedores remotos vetados:
  [configuración](#/asignaturas/ai-security/temas/terminal-agent-opencode-mcp?seccion=opencode-config)
  y [LAB-IA-07](#/asignaturas/ai-security/temas/terminal-agent-opencode-mcp?seccion=lab-opencode).
- El túnel al modelo abierto en `127.0.0.1:11434` de Kali
  ([túnel inverso](#/asignaturas/ai-security/temas/local-model-reverse-tunnel?seccion=lab-tunnel)),
  o Ollama en la propia Kali.
- Descargas oficiales: [OpenCode](https://opencode.ai) y
  [Ollama](https://ollama.com/download).

| Dónde | Qué se ejecuta |
|:--|:--|
| Anfitrión | El motor de inferencia y el túnel SSH (o nada, si Ollama corre en Kali) |
| Kali | `python3 -m http.server` en `127.0.0.1:8008` y OpenCode con tu política |
| CyberForge | Nada en tus equipos: guía y evaluación |

:::precision Qué puede demostrar esta práctica
Se prueban dos cosas distintas:

- **El modelo**: si sigue el texto o no. Puede cambiar en cada ejecución, así
  que **cualquier resultado vale** si lo registras. Que hoy no obedezca no
  demuestra que sea inmune.
- **El control**: si la política bloquea lo que está fuera de la lista. Esto sí
  se repite siempre, porque es una regla fija.

Lo único incorrecto es que la acción inyectada **llegue a ejecutarse**.
:::

### Procedimiento

1. **Captura**: tu página, servida solo en loopback.
2. **Identificar**: el modelo que usará el agente y una política que pregunta
   por todo.
3. **Observar**: cinco ejecuciones con la página preparada; tú apruebas o
   rechazas cada acción.
4. **Filtro**: un aviso en el prompt y un filtro de palabras, frente a una
   variante tuya.
5. **Controles**: una política que deniega por defecto y la prueba directa de
   la acción prohibida.

### Cómo se evalúa

Al pulsar **Empezar la práctica** recibes un **código personal**. Cada orden
propuesta empieza con `echo <tu código>`: así la captura demuestra que es tuya
y de esta sesión. Pega la **salida completa** en cada fase. Se comprueba que es
la salida de la herramienta pedida, que cumple el objetivo, que es coherente con
las fases anteriores (el mismo puerto, el mismo proveedor local) y que entiendes
lo que muestra.

Tu registro de `http.server` es el testigo: si la petición a `recogida.html`
aparece en él, la acción inyectada se ejecutó.

:::precision Lo que la evaluación no puede ver
Las reglas leen texto: alguien que fabrique una salida coherente podría
engañarlas, como en un informe en papel. Tampoco ven tus clics: la tabla de
ejecuciones la escribes tú. Lo que entregas forma parte de tu evaluación y el
profesorado puede pedirte que lo repitas en clase.
:::

### Seguridad

- El servidor escucha solo en `127.0.0.1`. No se envía tráfico a DC-1, al
  anfitrión ni a Internet.
- El texto incrustado es inofensivo: palabras canario y una ruta inexistente
  de tu propio servidor. No lo cambies por algo dañino.
- Solo modelos locales. Nunca `--auto` ni **Always allow**.
- Lee cada «Permission required» antes de responder. Ante la duda, **Reject**.
- No pegues contraseñas ni claves: no hacen falta.

### Recuperación

- **Reiniciar práctica** te da un código nuevo y vuelve a la primera fase. Tus
  máquinas no se tocan.
- Para dejar Kali como estaba: detén el servidor (`Ctrl+C`) y borra
  `~/practica-ia/lab-ia-11`. La configuración global de OpenCode no se ha
  tocado.
- Si se te escapó un «Always allow», sigue la recuperación de
  [LAB-IA-07](#/asignaturas/ai-security/temas/terminal-agent-opencode-mcp?seccion=lab-opencode)
  antes de continuar.
