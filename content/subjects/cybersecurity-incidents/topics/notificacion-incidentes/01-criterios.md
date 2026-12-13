## Procedimientos y criterios de notificación

### Detectar a tiempo

La unidad empieza con la caída de **Constantinopla** (1453). La ciudad
resistió 22 asedios tras triples murallas, y una cadena de hierro cerraba
su puerto. Cayó porque nadie detectó que la **Kerkaporta**, una pequeña
puerta de servicio, se había quedado entreabierta. Unos pocos jenízaros
bastaron. Un incidente detectado a tiempo, en tiempo y forma, no habría
pasado de anécdota.

Un procedimiento de notificación recoge:

- la **apertura** del incidente;
- la **información** que se comunica;
- las **ventanas temporales** de reporte;
- los **destinatarios**;
- las condiciones de **cierre**.

### CSIRT y Guía nacional

- **CSIRT** (*Computer Security Incident Response Team*). Equipo que
  **recibe, revisa y responde** a informes y actividad sobre incidentes de
  seguridad. La notificación se dirige al **CSIRT de referencia** o a la
  autoridad competente para que el incidente quede registrado.
- **Guía nacional de notificación y gestión de ciberincidentes.** La edita
  y mantiene el **Consejo Nacional de Ciberseguridad**. Fija la taxonomía,
  las tablas de peligrosidad e impacto, la información a notificar, los
  plazos y los estados de cierre.

### El criterio: la peligrosidad

- **Criterio de referencia.** Se usa el **nivel de peligrosidad**, sin
  perjuicio de que el **nivel de impacto** que se vaya conociendo aconseje
  notificar.
- **Varios tipos posibles.** Si un suceso puede asociarse a **más de un
  tipo** de la taxonomía, se asocia al de **mayor peligrosidad**.

La **peligrosidad** mide la amenaza potencial según el tipo de incidente.
Tabla 4 de la Guía, resumida:

| Nivel | Tipos de incidente |
|---|---|
| **Crítico** | APT |
| **Muy alto** | Distribución y configuración de malware; robo y sabotaje (físicos); interrupciones (por causas ajenas, como un desastre natural) |
| **Alto** | Pornografía infantil y contenido sexual o violento*; sistema infectado; servidor C&C; compromiso de aplicaciones; compromiso de cuentas con privilegios; ataque desconocido; DoS y DDoS; acceso no autorizado, modificación no autorizada (p. ej., cifrado por ransomware) y pérdida de información; phishing |
| **Medio** | Discurso de odio; ingeniería social; explotación de vulnerabilidades conocidas; intento de acceso con vulneración de credenciales; compromiso de cuentas sin privilegios; mala configuración; uso no autorizado de recursos; derechos de autor; suplantación; criptografía débil; amplificador DDoS; servicios con acceso no deseado; revelación de información; sistema vulnerable |
| **Bajo** | Spam; escaneo de redes; análisis de paquetes; otros |

\* En la Tabla 4, «pornografía infantil, contenido sexual o violento
inadecuado» figura en **muy alto**. El resumen del material la sitúa en
alto, y también simplifica otros grupos:

- deja la denegación de servicio en medio;
- reúne «intrusión o intento de intrusión» y «fraude» en medio.

Ante la duda, manda la tabla oficial: un **DoS es alto** y, dentro del
fraude, el **phishing es alto**.

> **Ojo con el ransomware.** La Tabla 3 lo cita expresamente como
> «modificación no autorizada de información», y el equipo queda como
> «sistema infectado»: los dos son de nivel **alto**. El sabotaje y las
> interrupciones de nivel muy alto son físicos o por causas ajenas.

### El impacto

El **impacto** mide las consecuencias reales o potenciales. Se valora con
estos parámetros:

- seguridad nacional o ciudadana;
- servicios esenciales e infraestructuras críticas;
- tipo de información o sistemas afectados;
- grado de afectación a las instalaciones;
- interrupción del servicio;
- tiempo y costes hasta la recuperación;
- pérdidas económicas;
- extensión geográfica;
- daños reputacionales.

Niveles: crítico, muy alto, alto, medio, bajo y sin impacto. Algunos
umbrales medibles de la Tabla 5:

| Nivel | Sistemas afectados | Interrupción | Esfuerzo | Extensión |
|---|---|---|---|---|
| Crítico | > 90 % | > 24 h y > 50 % de usuarios | > 100 jornadas-persona | Supranacional |
| Muy alto | > 75 % | > 8 h y > 35 % | 30–100 JP | > 4 CC. AA. |
| Alto | > 50 % | > 1 h y > 10 % | 5–30 JP | > 3 CC. AA. |
| Medio | > 20 % | > 5 % de usuarios | 1–5 JP | > 2 CC. AA. |
| Bajo | Afecta a sistemas | Interrupción de un servicio | < 1 JP | > 1 CC. AA. |

El nivel de impacto es el **más alto que alcance cualquiera** de los
criterios. La tabla tiene más criterios: infraestructura crítica, servicio
esencial, información clasificada, porcentaje del PIB y daños
reputacionales con eco mediático.

### Niveles con notificación obligatoria

Los sujetos obligados por su normativa específica deben notificar, en
tiempo y forma, los incidentes de nivel **crítico, muy alto o alto**. Las
tablas de reporte se consultan con el **mayor** entre peligrosidad e
impacto.
