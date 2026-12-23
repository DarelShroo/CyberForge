Tu **anfitrión** tiene la memoria (y quizá la GPU) para mover un modelo de
lenguaje; tu **Kali** tiene las herramientas. Quieres que Kali use el modelo
**sin abrir ningún puerto en la red** y sin mandar nada a la nube. La solución
es un **túnel SSH inverso**: el anfitrión llama a Kali y le presta su puerto por
dentro de la conexión cifrada.

Todo se hace **en tu equipo, con las herramientas originales**. CyberForge no
ve tus máquinas: te guía por fases y evalúa las evidencias que entregas.

### Objetivo

Un motor de inferencia real, con un modelo a la medida de tu memoria,
escuchando solo en `127.0.0.1`, y un túnel inverso cuyo extremo en Kali tampoco
se ve desde la red. Demostrado con evidencias.

### Antes de empezar

- Teoría: [modelos locales](#/asignaturas/ai-security/temas/llm-local-models)
  y [túnel inverso](#/asignaturas/ai-security/temas/local-model-reverse-tunnel).
- Entorno: Kali en VirtualBox con un adaptador **solo-anfitrión**
  ([preparación](#/asignaturas/ai-security/temas/local-model-reverse-tunnel?seccion=lab-environment)).
- Motor de referencia: **Ollama**. LM Studio y llama-server sirven en todas las
  fases salvo la medida de memoria de la fase 2, que usa `ollama ps`.
- Descargas oficiales: [Ollama](https://ollama.com/download),
  [LM Studio](https://lmstudio.ai), [llama.cpp](https://github.com/ggml-org/llama.cpp/releases).

| Dónde | Qué se ejecuta |
|:--|:--|
| Anfitrión | El motor de inferencia y el cliente `ssh` que abre el túnel |
| Kali | `sshd` y quien usa el modelo, por `127.0.0.1:11434` |
| CyberForge | Nada en tus equipos: guía y evaluación |

### Cómo se evalúa

Al pulsar **Empezar la práctica** recibes un **código personal**. Cada orden
propuesta empieza con `echo <tu código>`: así la captura demuestra que es tuya
y de esta sesión. Pega la **salida completa** en cada fase. Se comprueba que es
la salida de la herramienta pedida, que cumple el objetivo, que es coherente con
las fases anteriores (la misma IP, el mismo modelo) y que entiendes lo que
muestra.

:::precision Lo que la evaluación no puede ver
Las reglas leen texto: alguien que fabrique una salida coherente podría
engañarlas, como en un informe en papel. Lo que entregas forma parte de tu
evaluación y el profesorado puede pedirte que lo repitas en clase.
:::

### Seguridad

- No pongas `OLLAMA_HOST=0.0.0.0` ni abras puertos en el cortafuegos.
- `GatewayPorts` se queda en `no`.
- No pegues contraseñas ni claves: no hacen falta.

### Recuperación

**Reiniciar práctica** te da un código nuevo y vuelve a la primera fase. Tus
máquinas no se tocan.
