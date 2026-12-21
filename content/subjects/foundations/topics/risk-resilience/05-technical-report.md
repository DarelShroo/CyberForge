## Práctica: dictamen técnico de CIA, arquitectura de defensas y resiliencia

La práctica de clase consiste en elaborar un **dictamen técnico**: un informe
en el que un profesional analiza la situación de una organización y
**justifica** qué medidas recomienda. Integra todo lo visto en la clase:
estados de la información, tríada CIA, arquitectura segura, tipos de
medidas, riesgo y resiliencia.

La práctica tiene dos partes:

- En la pestaña **Ejercicios**, el caso práctico autocorregido «Dictamen
  técnico: clínica dental», para tomar las decisiones sobre el papel y
  comparar con la solución razonada.
- El laboratorio [Dictamen técnico de seguridad](#/laboratorios/security-assessment-report),
  en el que **recoges las evidencias** en un servidor Linux ficticio
  (puertos, cuentas, permisos, copias) y redactas el dictamen a partir de lo
  que encuentras.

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

### Ejemplo de hallazgo bien redactado

> **H-03 · Copias accesibles con las credenciales del dominio** (riesgo
> **crítico**, 4 × 5 = 20).
> **Evidencia:** la carpeta `/srv/copias` del servidor de ficheros se monta
> en todos los puestos con permisos de escritura (`ls -ld /srv/copias` →
> `drwxrwxrwx`).
> **Riesgo:** un *ransomware* con cualquier cuenta de usuario cifraría las
> copias junto con los datos (disponibilidad e integridad).
> **Recomendación:** copia diaria a un repositorio inmutable con
> credenciales propias y retención de 30 días; prueba de restauración
> mensual con verificación SHA-256 (regla 3-2-1-1-0).
> **Riesgo residual esperado:** 2 × 2 = 4 (medio).

Un hallazgo tiene siempre **evidencia** (lo que se ha observado, con la
orden que lo demuestra), **riesgo** (qué puede pasar y qué dimensión CIA
afecta), **recomendación** concreta y **riesgo residual**.
