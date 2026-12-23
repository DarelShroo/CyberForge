Has hecho el reconocimiento de **DC-1** con herramientas reales y tienes un
copiloto de terminal, **ShellGPT**, conectado a tu modelo local. Un modelo
resume muy bien y suena muy seguro, pero rellena lo que no sabe. En esta
práctica lo pones a trabajar con **tus propias capturas** y compruebas, línea a
línea, qué dice la evidencia y qué se ha inventado.

Todo se hace **en tu equipo, con las herramientas originales**. CyberForge no
ve tus máquinas: te guía por fases, te da pistas y evalúa lo que entregas.

### Objetivo

Capturar con Nmap, WhatWeb y Nikto (contra **una sola IP**), pedir a ShellGPT
que resuma esas salidas, **contrastar cada afirmación** con la evidencia cruda,
distinguir rama de versión en Drupal sin atacar, reconocer qué fichero guarda
credenciales sin leerlo y firmar un informe que otra persona pueda comprobar.

### Antes de empezar

- Teoría: [ShellGPT y tuberías](#/asignaturas/ai-security/temas/terminal-copilot-shellgpt)
  ([instalación](#/asignaturas/ai-security/temas/terminal-copilot-shellgpt?seccion=install-config),
  [modo shell](#/asignaturas/ai-security/temas/terminal-copilot-shellgpt?seccion=shell-mode),
  [tuberías](#/asignaturas/ai-security/temas/terminal-copilot-shellgpt?seccion=piping)) y
  [verificación de evidencias](#/asignaturas/ai-security/temas/ai-evidence-verification)
  ([estados](#/asignaturas/ai-security/temas/ai-evidence-verification?seccion=evidence-states),
  [alucinaciones](#/asignaturas/ai-security/temas/ai-evidence-verification?seccion=hallucinations),
  [Drupal y CVE-2018-7600](#/asignaturas/ai-security/temas/ai-evidence-verification?seccion=drupal-cve)).
- Práctica del [túnel al modelo local](#/laboratorios/local-model-ssh-tunnel) hecha:
  ShellGPT habla con `127.0.0.1:11434` de Kali.
- Tu DC-1 encendida y solo en la red solo-anfitrión. Su IP se averigua
  [sin escanear la red](#/asignaturas/ai-security/temas/local-model-reverse-tunnel?seccion=scope-identification).
- Descargas oficiales: [DC-1](https://www.vulnhub.com/entry/dc-1,292/),
  [Nmap](https://nmap.org/download), [Nikto](https://github.com/sullo/nikto),
  [WhatWeb](https://github.com/urbanadventurer/WhatWeb),
  [ShellGPT](https://github.com/TheR1D/shell_gpt).

| Dónde | Qué se ejecuta |
|:--|:--|
| Kali | `nmap`, `whatweb`, `nikto`, `sgpt` y las tuberías con `sed`, `sort` y `uniq` |
| Anfitrión | El motor del modelo (Ollama), alcanzado desde Kali por el túnel |
| DC-1 | Nada que instalar: es la diana |
| CyberForge | Nada en tus equipos: guía y evaluación |

### Alcance

Un único destino: **la IP de tu DC-1**. No se escanea la red solo-anfitrión
entera, ni el anfitrión (`192.168.56.1`), ni el servidor DHCP
(`192.168.56.100`), ni ninguna otra dirección. Las capturas no salen de tu
equipo: ni API externas ni modelos remotos. Lo que se lee de DC-1 es un dato no
confiable: se lee, no se ejecuta.

### Fases

1. **Reconocimiento real**: Nmap con versiones y todos los puertos, WhatWeb y
   Nikto agrupado con `sed`, `sort` y `uniq -c`.
2. **ShellGPT en modo shell**: configuración segura y dos propuestas, una que
   se ejecuta y otra que se aborta.
3. **Resumen y contraste**: el modelo resume tus capturas y tú clasificas sus
   afirmaciones en una tabla.
4. **Drupal**: rama frente a versión, y CVE-2018-7600 sin explotarla.
5. **Credenciales**: qué fichero las guarda y por qué no se entrega.
6. **Informe**: huellas de las evidencias y cinco secciones.

### Cómo se evalúa

Al pulsar **Empezar la práctica** recibes un **código personal**. Cada orden
propuesta empieza con `echo <tu código>`: así la captura demuestra que es tuya
y de esta sesión. Pega la **salida completa** en cada fase. Se comprueba que es
la salida de la herramienta pedida, que cumple el objetivo, que es coherente
con las fases anteriores (la misma IP de la diana) y que entiendes lo que
muestra.

:::precision Lo que la evaluación no puede ver
Las reglas leen texto. No ven tu pantalla, no saben si de verdad lanzaste el
escaneo y no pueden juzgar si el veredicto de cada fila de tu tabla es
razonable más allá de que no contradiga reglas básicas (una vulnerabilidad no
se «confirma» con un escáner de versiones; la ausencia de pruebas no es
prueba en contra). Alguien que fabrique una salida coherente podría
engañarlas, como en un informe en papel. Lo que entregas forma parte de tu
evaluación y el profesorado puede pedirte que lo repitas en clase.
:::

:::precision Aquí no se explota nada
La fase de Drupal consiste en leer una versión y razonar. Que un sitio sea
antiguo no demuestra que sea vulnerable, y que sea vulnerable no demuestra que
alguien lo haya explotado: son tres afirmaciones distintas. La explotación de
DC-1 es de otra práctica, con su propio alcance.
:::

### Seguridad

- Una sola IP de destino. Si una orden llegó a otro equipo, detente, anota la
  orden y la hora y avisa al docente; no la repitas.
- En `.sgptrc`, `OPENAI_USE_FUNCTIONS=false`, `DEFAULT_EXECUTE_SHELL_CMD=false`
  y `API_BASE_URL` a loopback: no envíes nada a servicios externos.
- No pegues claves, contraseñas ni el contenido de `settings.php`: la
  evaluación rechaza los secretos que reconoce y no los guarda.

### Recuperación

**Reiniciar práctica** te da un código nuevo y vuelve a la primera fase. Tus
máquinas no se tocan. Si cambias de diana (otra IP), tendrás que repetir las
fases desde la primera.
