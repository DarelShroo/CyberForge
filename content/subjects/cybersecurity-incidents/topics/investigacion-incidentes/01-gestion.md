## Gestión e investigación de incidentes

La **gestión de incidentes** abarca su detección, notificación, evaluación,
respuesta, tratamiento y aprendizaje. Es un conjunto ordenado de acciones
para:
- **prevenir** los ciberincidentes en la medida de lo posible;
- si ocurren, **restaurar** cuanto antes los niveles de operación.

### Fases

| Fase | Qué se hace |
|---|---|
| **Preparación** | Anticipación y entrenamiento sobre tres pilares: **personas, procedimientos y tecnología** |
| **Identificación** | Detectar anomalías frente a la operativa normal. Si el evento se descarta, se vuelve a preparación |
| **Contención** | Evitar que el daño crezca (más equipos, más fuga). Se clasifica el incidente, se registra en un ticket y se **preservan las evidencias** |
| **Mitigación** | Medidas según el tipo de incidente, con ayuda externa si hace falta (proveedor anti-DDoS, INCIBE-CERT) |
| **Recuperación** | Volver a la operación normal y vigilar la puesta en producción por si hay actividad sospechosa |
| **Post-incidente** | **Lecciones aprendidas** y medidas para que no se repita |

Es la misma idea que el ciclo de NIST SP 800-61 (preparación; detección y
análisis; contención, erradicación y recuperación; actividad
post-incidente), con otros nombres.

### El procedimiento del CSIRT de referencia

Una entidad afectada, un ciudadano, una pyme o una institución de RedIRIS
puede notificar a **INCIBE-CERT** para beneficiarse de su servicio de
respuesta, aunque luego resuelva el incidente por sus medios. INCIBE-CERT
trabaja en tres fases:

1. **Apertura**: análisis inicial para determinar el ámbito de actuación.
2. **Priorización** según la **peligrosidad** y el **impacto potencial**.
3. **Resolución**: la solución se comunica a todos los implicados y se
   cierra el incidente.
