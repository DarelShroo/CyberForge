## Centros de operaciones: NOC y SOC

### Dos centros, dos objetivos

| | **NOC** (*Network Operations Center*) | **SOC** (*Security Operations Center*, también CyOC) |
|:--|:--|:--|
| Objetivo | **Disponibilidad** y funcionamiento de la red y los servicios | **Seguridad**: monitorizar, evaluar y defender los sistemas |
| Ejemplos de tareas | Operar los dispositivos (configurar el cortafuegos, aplicar cambios), reducir el **tiempo de inoperatividad**, gestionar capacidad | Gestión de registros, detección de vulnerabilidades, análisis de malware, *threat hunting*, *threat intelligence*, informes técnicos y ejecutivos, ejercicios de defensa |
| Prioridad ante un DDoS | Que el servicio **siga funcionando** | Mantener el **nivel de seguridad** y dar las indicaciones de respuesta |

Muchas herramientas son **comunes**, pero el **uso** es distinto. La
**disponibilidad** es su terreno compartido (un DDoS afecta a los dos), y
por eso deben ser **complementarios**. Los integrantes del SOC forman el
***blue team***, con especialistas en forense, malware, inteligencia y caza
de amenazas. El SOC trabaja **24×7** u **8×5** según la criticidad y los
recursos; para que esté bien dimensionado cuenta, sobre todo, el **número de
personas** de que dispone.

### Matriz de responsabilidades (caso «vamos a llevarnos bien»)

Las fricciones entre IT y seguridad se reducen **delimitando** las tareas:

- La **operación** del dispositivo es responsabilidad del **NOC** (configurar
  el cortafuegos no es tarea del SOC).
- El NOC **recoge información** de operación y se la **proporciona al SOC**.
- Las **indicaciones** de qué hacer ante un incidente de seguridad, y las
  **prioridades**, son del **SOC**.
- Esas acciones no se improvisan: se **entrenan** antes en **ejercicios de
  simulación**.

Una forma habitual de escribirla es una matriz **RACI** (*Responsible,
Accountable, Consulted, Informed*):

| Actividad | NOC | SOC | Responsable de seguridad |
|:--|:--|:--|:--|
| Cambiar una regla del cortafuegos | R | C | A |
| Investigar una alerta del SIEM | I | R | A |
| Restaurar un servicio caído | R | I | I |
| Decidir el aislamiento de un equipo comprometido | R (ejecuta) | R (decide) | A |

### Fuentes que centraliza el SOC

Cortafuegos, **DNS**, **DHCP**, accesos al sistema, proxy, EDR… Se
centralizan en un punto común y, con el SIEM, se **normalizan** y se
**correlacionan** (y se enriquecen con información adicional).

### Fases de la gestión de un ciberincidente

1. **Preparación y prevención**: se crea y forma el Equipo de Respuesta a
   Ciberincidentes (ERC), con sus herramientas, y se despliegan las medidas
   que determina el análisis de riesgos.
2. **Identificación**: se detectan los ciberincidentes a partir de las
   medidas implantadas y se notifica.
3. **Contención**: reducir rápido las consecuencias e **impedir la
   propagación**, recogiendo **evidencias**. Incluye el **triaje** (importancia
   e impacto) y la comunicación interna y externa.
4. **Mitigación**: **eliminar** el incidente: acciones inmediatas
   (desconexiones, controles de acceso, revisiones) y posteriores
   (actualizaciones, cambios de infraestructura).
5. **Recuperación**: volver a la normalidad, **priorizando** los sistemas
   más críticos para el negocio, con medidas que eviten la repetición.
6. **Post-incidente**: registro completo (trazabilidad, escalado,
   notificación, actuaciones) y **lecciones aprendidas**, que mejoran la
   monitorización.

### Errores frecuentes

- Dar al SOC la operación de los dispositivos (o al NOC la decisión de
  seguridad).
- Improvisar la respuesta en lugar de entrenarla.
- Saltarse la contención para «limpiar» directamente y perder las
  evidencias.

> **Resumen.** El NOC cuida la disponibilidad y opera los dispositivos; el
> SOC vigila la seguridad, decide las prioridades ante un incidente y
> centraliza los registros. La gestión de incidentes sigue las fases
> preparación, identificación, contención, mitigación, recuperación y
> post-incidente.
