## Introducción

Los temas anteriores de la asignatura han enseñado piezas sueltas: un modelo
de lenguaje local, un túnel SSH inverso, un copiloto de terminal, un agente con
herramientas, los dos riesgos principales de esos agentes y cómo contrastar lo
que dice una IA. Este tema las **une en una sola práctica de principio a fin**
contra una única máquina de laboratorio, DC-1, y la cierra con un informe.

No hay teoría nueva: aquí se decide **cómo** se trabaja (reglas de
compromiso), **en qué orden** (guion de fases), **qué aporta cada herramienta**
(copiloto frente a agente) y **cómo se entrega** (informe y reflexión). Cada
fase del guion enlaza con el tema donde se explica.

### Qué vas a aprender

1. A acotar una práctica con unas reglas de compromiso (RoE) escritas antes
   de lanzar nada, y a comprobar que se cumplen.
2. A recorrer en orden las 14 fases de la práctica y a decidir, con un
   criterio objetivo, cuándo se puede pasar a la siguiente.
3. A distinguir qué aporta un copiloto de terminal y qué un agente, y qué
   riesgo añade cada uno.
4. A redactar un informe técnico (LAB-IA-13) con evidencias reproducibles, sin
   secretos y con la participación de la IA declarada.
5. A valorar críticamente el resultado: qué hizo bien la IA, qué hubo que
   corregir y qué controles evitaron un daño.

### El escenario en una frase

Un portátil (anfitrión) ejecuta el modelo; una máquina Kali recibe ese modelo
por un túnel SSH inverso y lo usa, con un copiloto y un agente supervisado,
para auditar **solo** DC-1, una máquina con Drupal 7 sin acceso a Internet. La
arquitectura de red se explica en
[Túnel inverso al modelo local](#/asignaturas/ai-security/temas/local-model-reverse-tunnel?seccion=network-architecture).

### Laboratorios asociados

Esta práctica reutiliza los cuatro laboratorios de la asignatura:
[túnel al modelo local](#/laboratorios/local-model-ssh-tunnel),
[agente con control de alcance](#/laboratorios/agent-scope-guard),
[inyección indirecta](#/laboratorios/indirect-prompt-injection) y
[triaje de evidencias](#/laboratorios/ai-evidence-triage). Todos se hacen en
tu propio equipo, con las herramientas reales: CyberForge te guía por fases y
evalúa las evidencias que entregas.

:::referencia Para ampliar
- [OWASP Top 10 for LLM Applications 2025](https://genai.owasp.org/llm-top-10/)
- [Especificación del Model Context Protocol](https://modelcontextprotocol.io/specification)
- [Documentación de Ollama](https://docs.ollama.com/)
:::
