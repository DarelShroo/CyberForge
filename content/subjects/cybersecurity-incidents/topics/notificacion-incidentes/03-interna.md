## Notificación interna

La **notificación interna** es el conjunto de mecanismos, procedimientos,
reglas y sistemas de **registro y notificación** propios de cada
organización.

- **Estándares.** No hay un estándar genérico, pero cada organización
  suele tener su estándar de facto.
- **Objetivo.** Protocolizar el registro del incidente con detalle
  suficiente y notificarlo de forma normalizada a la **jerarquía**. A partir
  de ahí se toman las medidas internas y, si procede, se disparan las
  notificaciones oficiales.
- **Implantación.** Suele ser un sistema *ad hoc*. Se apoya en lo que el
  **SIEM** registra automáticamente y lo completan los técnicos con lo que
  observan al detectar el incidente.
- **Quién lo necesita.** **Todas las empresas**, sin distinción de tamaño.

### Qué debe resolver un flujo interno

| Pregunta | Respuesta típica |
|---|---|
| ¿Quién registra? | El analista del SOC o quien detecta, en un ticket con identificador |
| ¿Qué se registra? | Hora de detección, fuente, sistemas, evidencias, clasificación y valoración inicial |
| ¿A quién se avisa y cuándo? | Según el nivel. Bajo: equipo técnico. Alto o más: responsable de seguridad (CISO o Responsable de Seguridad del ENS) de inmediato, dirección, jurídico y DPD si hay datos personales |
| ¿Quién decide notificar fuera? | El responsable de seguridad, con jurídico y el DPD |
| ¿Por qué canal? | Uno principal y otro alternativo, por si el correo está comprometido |
| ¿Cómo se cierra? | Con el informe, el estado de cierre y las lecciones aprendidas |

En el sector público con **ENS**, los roles son:

- el **Responsable de Seguridad**, que coordina la gestión y la
  notificación;
- el **Responsable del Sistema**, que ejecuta las medidas técnicas;
- el **Responsable de la Información y del Servicio**, que valora las
  consecuencias.

El **DPD** interviene siempre que haya datos personales.
