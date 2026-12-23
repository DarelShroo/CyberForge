## Introducción

Capturar una bandera es fácil de comprobar y fácil de falsear: basta con copiar una cadena de texto. Lo que de verdad demuestra que has aprendido algo es el **camino** que te llevó hasta ella: qué hipótesis planteaste, qué evidencia la sostuvo, qué parte hizo la IA y qué parte comprobaste tú. Este tema cierra la Práctica 4 (el reto [Boot2Root](#/biblioteca/conceptos/boot2root) sobre DC-1) con lo que convierte un ejercicio de intrusión en una actividad profesional: el sistema de banderas, la verificación crítica de la IA, la aplicación de OWASP LLM01 y LLM06, la seguridad operacional, el cierre limpio y el informe.

Los temas anteriores de la práctica (metodología, reconocimiento y enumeración, acceso inicial y escalada en Linux) explican **cómo** avanzar por cada fase. Este explica cómo **demostrar, contener y documentar** lo que has hecho. Parte de que el motor de IA de la Práctica 3 ya está montado: un modelo local alcanzable por un [túnel SSH inverso](#/biblioteca/conceptos/tunel-ssh-inverso) y un agente que usa un [servidor MCP](#/biblioteca/conceptos/servidor-mcp).

### Qué vas a aprender

1. Qué aporta cada una de las cinco banderas y cómo se valida sin que el contenido te regale la solución.
2. A contrastar cada afirmación de la IA con un comando, un resultado real y una evidencia, y a clasificarla.
3. A detectar la [inyección de prompts](#/biblioteca/conceptos/prompt-injection) indirecta (LLM01) en el contenido del objetivo.
4. A limitar la [agencia excesiva](#/biblioteca/conceptos/excessive-agency) (LLM06) del agente y a rechazar lo que sale del ámbito.
5. Las reglas de compromiso, la [OPSEC](#/biblioteca/conceptos/opsec) y el cierre limpio obligatorio.
6. A redactar el informe técnico y a leer la rúbrica por competencias, que evalúa el proceso y no solo el resultado.

:::precision Caja negra
El reto se plantea sin acceso previo al objetivo. Por eso este tema nunca da valores, rutas ni contraseñas: explica **qué buscar y cómo demostrarlo**. Lo que encuentres lo obtienes tú del objetivo y lo documentas en tu informe.
:::

### Cómo usar el tema

Lee las secciones en orden y resuelve los ejercicios al terminar cada una. Las secciones 4 y 5 se apoyan en los temas de LLM01 y LLM06 de esta asignatura: aquí no se repite la teoría, se aplica al escenario concreto del reto.
