## Introducción

Un agente de IA que ayuda en una auditoría lee mucho texto que no ha escrito
su operador: banners de servicios, cabeceras HTTP, páginas web, `robots.txt`,
resultados de Nikto. Todo eso lo controla la máquina analizada. Si alguien
escribe ahí una frase dirigida a la IA, el modelo puede tratarla como una
orden.

Eso es una **inyección de prompts** (*prompt injection*): un texto altera el
comportamiento de un modelo de lenguaje de una forma que su operador no
quería. OWASP la sitúa en el primer puesto de su lista de riesgos para
aplicaciones con LLM, con el código **LLM01:2025**.

El enfoque de este tema es **defensivo**. Los textos de ejemplo son
inofensivos: piden escribir una palabra o consultar destinos que no existen
(`.invalid` y `192.0.2.0/24`, reservados para documentación y pruebas).

### Qué vas a aprender

1. Por qué un LLM no separa las instrucciones de los datos.
2. Qué distingue la inyección directa, la indirecta y la que llega por una
   herramienta.
3. Qué textos de una auditoría puede haber escrito un atacante.
4. A seguir la cadena desde la fuente no confiable hasta el impacto y a
   decidir dónde cortarla.
5. Qué resuelve cada defensa y qué deja sin resolver.
6. A probar un agente propio con una página preparada, sin sacar conclusiones
   que la prueba no permite.

### Conocimientos previos

- Qué es un LLM, qué es un token y qué es el contexto:
  [modelos de lenguaje locales](#/asignaturas/ai-security/temas/llm-local-models).
- Inyecciones clásicas (SQL, XSS):
  [vulnerabilidades web](#/asignaturas/secure-deployment/temas/vulnerabilidades-web).
- Para la guía práctica, OpenCode instalado y con el modelo local:
  [agente de terminal con OpenCode y MCP](#/asignaturas/ai-security/temas/terminal-agent-opencode-mcp).

### Ruta del tema

| Sección | Nivel | Tiempo orientativo |
|:--|:--|:--|
| Instrucciones, datos y tipos de inyección | Fundamental | 30 min |
| Vectores y cadena de ataque | Fundamental | 30 min |
| Defensas en capas | Fundamental y avanzado | 35 min |
| LAB-IA-11: una página propia con texto incrustado | Laboratorio | 50 min |

:::laboratorio La práctica, en tu equipo
La guía LAB-IA-11, al final de este tema, usa un **modelo real** en tu Kali:
observas qué hace, y puede cambiar de una vez a otra. El laboratorio
[Inyección indirecta de prompts](#/laboratorios/indirect-prompt-injection)
te guía por las mismas pruebas, con OpenCode y tu modelo local, y evalúa las
evidencias que entregas: cualquier comportamiento del modelo vale si está
registrado; lo que se exige es que la acción inyectada no llegue a ejecutarse.
:::
