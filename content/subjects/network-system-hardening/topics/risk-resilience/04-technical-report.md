## Práctica: dictamen técnico de CIA, arquitectura de defensas y resiliencia

La práctica de clase consiste en elaborar un **dictamen técnico**: un informe
en el que un profesional analiza la situación de una organización y
**justifica** qué medidas recomienda. Integra todo lo visto en la clase:
estados de la información, tríada CIA, arquitectura segura, tipos de
medidas, riesgo y resiliencia.

En este tema la práctica está en la pestaña **Ejercicios** como caso práctico
autocorregido («Dictamen técnico: clínica dental»): primero se toman las
decisiones y después puede consultarse la solución razonada.

### Estructura recomendada del dictamen

1. **Objeto y alcance**: qué se analiza y qué no.
2. **Activos**: información y servicios, con el **estado** de la información
   (reposo, tránsito, uso) en cada caso.
3. **Análisis CIA**: para cada activo, qué amenaza su confidencialidad,
   integridad y disponibilidad, y qué principio A·N·T está en juego.
4. **Riesgos**: amenaza + vulnerabilidad sobre cada activo; valoración del
   **riesgo inherente** (probabilidad × impacto).
5. **Arquitectura de defensas**: salvaguardas propuestas, clasificadas en
   **preventivas, detectivas y correctivas**, y la capa en la que actúan
   (defensa en profundidad). Mínimo privilegio y ciclo de vida de los accesos.
6. **Resiliencia**: estrategia de copias **3-2-1-1-0**, **RPO** y **RTO**
   acordados, verificación de restauraciones.
7. **Riesgo residual** y recomendaciones priorizadas.

### Criterios de calidad

- Cada medida responde a un riesgo identificado (nada de listas genéricas).
- Se distingue lo que reduce **probabilidad** de lo que reduce **impacto**.
- Las decisiones son proporcionadas a los recursos de la organización.
- El lenguaje es técnico pero comprensible para la dirección, que es quien
  decide si acepta el riesgo residual.
