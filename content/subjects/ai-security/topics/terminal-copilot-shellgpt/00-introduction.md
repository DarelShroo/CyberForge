## Introducción

Un **copiloto de terminal** es un programa que te deja escribir en lenguaje
natural y te devuelve una orden, una explicación o un resumen, **sin actuar
por su cuenta**: tú lees, tú decides y tú pulsas Intro. **ShellGPT** (orden
`sgpt`) es uno de ellos: envía tu texto a un modelo de lenguaje a través de
una API compatible con OpenAI y escribe la respuesta en la terminal. En esta
práctica el modelo es el que sirves en tu equipo con Ollama y llega a Kali por
el túnel SSH inverso del [tema anterior](#/asignaturas/ai-security/temas/local-model-reverse-tunnel).

La diferencia con un agente (el siguiente tema) es **quién ejecuta**. Con un
copiloto, el modelo propone y el humano ejecuta. Esa frontera solo se
mantiene si sabes leer una orden antes de lanzarla y si desactivas lo que la
rompe (las «funciones» de ShellGPT, que verás en la primera sección).

### Qué vas a aprender

1. A instalar ShellGPT con `pipx`, a configurarlo con `.sgptrc` y variables de
   entorno, y a esquivar el fallo real de Typer y Click sin editar su código.
2. A usar el modo shell (`-s`), a conocer las cuatro opciones de su menú y a
   decidir cuándo abortar.
3. A combinar `sgpt` con tuberías: `stdin`, `stdout` y `stderr`, `2>&1`,
   `tee`, resumir evidencias sin perder el original y recortar para que
   quepan en el contexto.
4. A manejar las sesiones de chat: dónde se guardan, qué se reenvía al modelo
   y cómo borrarlas.
5. A diagnosticar las incidencias típicas.

### Conocimientos previos

- Modelo local y ventana de contexto:
  [modelos locales](#/asignaturas/ai-security/temas/llm-local-models).
- El túnel inverso funcionando:
  [túnel inverso](#/asignaturas/ai-security/temas/local-model-reverse-tunnel).
- Qué es una IA verificable:
  [verificación de evidencias](#/asignaturas/ai-security/temas/ai-evidence-verification).

### Reglas de la práctica

- Único objetivo: DC-1 (`<IP_DC1>`). Los ejemplos usan esa dirección o
  ficheros locales de tu equipo.
- Sin APIs externas ni modelos remotos: `API_BASE_URL` apunta siempre a
  `127.0.0.1`.
- Ninguna orden propuesta por el modelo se ejecuta sin que la hayas leído.

### Ruta del tema

| Sección | Nivel | Tiempo orientativo |
|:--|:--|:--|
| Instalación y configuración | Fundamental | 30 min |
| Modo shell y lectura de órdenes | Fundamental | 25 min |
| Tuberías, flujos y contexto | Fundamental y avanzado | 35 min |
| Sesiones de chat | Fundamental | 20 min |
| LAB-IA-05: ShellGPT | Laboratorio | 45 min |
| LAB-IA-06: tuberías | Laboratorio | 50 min |
| Incidencias | Fundamental | 20 min |

Laboratorio asociado: [triaje de evidencias con IA](#/laboratorios/ai-evidence-triage). Se hace en tu
Kali, con ShellGPT, Nmap, WhatWeb y Nikto reales contra tu DC-1; CyberForge guía
las fases y evalúa las evidencias que entregas.
