## Clasificación, valoración y seguimiento

La **gestión de incidentes** se basa en un **plan de acción** para atender
los incidentes que surjan. El plan también debe medir el rendimiento: la
calidad de la protección y las tendencias, antes de que se conviertan en
grandes problemas.

- La estrategia más importante es la **detección temprana**: un IDS eficaz
  y un análisis rápido en varias etapas (preliminar, profundo y forense)
  para responder de inmediato y ajustar la prevención (IPS).
- Se apoya en dos tipos de herramientas:
  - el **SIEM**, que guarda los incidentes de forma estructurada para
    estudiarlos y sacar conclusiones de prevención;
  - el **análisis forense** (por ejemplo, Volatility para la memoria),
    cuando el incidente ya ha ocurrido: para saber qué pasó, evitar que se
    repita y recuperar la información válida.
- Además, de forma continua, se analizan el **rendimiento y la solidez** de
  las protecciones frente a las amenazas más frecuentes.

### Valorar un incidente

La Guía Nacional de Notificación y Gestión de Ciberincidentes valora cada
incidente con dos criterios:

- **Peligrosidad**, según el tipo de amenaza (de *bajo* a *crítico*). Un APT
  es crítico; un SPAM, bajo. Si un suceso encaja en varios tipos, se toma el
  de mayor peligrosidad.
- **Impacto**, según lo que afecta: servicios, personas, datos, pérdidas
  económicas, extensión geográfica o daños a la reputación (de *sin
  impacto* a *crítico*).

Ambos niveles fijan la **prioridad**, el **escalado** y si hay que
**notificar** al CSIRT de referencia. Los niveles altos, muy altos y
críticos son de notificación obligatoria para los sujetos obligados (ENS,
NIS2 y su transposición).

### Documentar y hacer el seguimiento

Cada incidente tiene un **ticket** con:
- identificador, fecha y hora de detección y fuente;
- clasificación (taxonomía), peligrosidad e impacto;
- activos y personas afectados;
- acciones realizadas, con su autor y su hora;
- comunicaciones (internas, al CSIRT, a la AEPD);
- estado (abierto, en análisis, contenido, resuelto, cerrado);
- lecciones aprendidas.

Herramientas: RTIR, TheHive, **LUCIA** (la herramienta del CCN-CERT para la
gestión de ciberincidentes en el sector público) o el gestor de tickets de
la organización.

### Análisis de riesgos: prevenir los incidentes

La tarea de la unidad analiza los riesgos de una empresa con **MAGERIT
v3**, la metodología de la Administración española, y **PILAR**, la
herramienta del CCN que la implementa:

1. **Activos**: se identifican y se **jerarquizan**, con sus dependencias.
   Los esenciales son la información y los servicios; de ellos dependen
   equipos, aplicaciones, redes e instalaciones.
2. **Valoración** en las dimensiones de seguridad: disponibilidad,
   integridad, confidencialidad, autenticidad y trazabilidad (D-I-C-A-T).
3. **Amenazas**: para cada activo, su **degradación** (qué parte del valor
   se pierde) y su **frecuencia**.
4. **Impacto potencial** = valor × degradación. **Riesgo potencial** =
   impacto × frecuencia.
5. **Salvaguardas** con su madurez actual y la objetivo. Reducen la
   degradación o la frecuencia, y dejan el **riesgo residual**.
6. **Decisión**: aceptar, reducir, transferir o evitar cada riesgo.

Cada riesgo se asocia al **tipo de incidente** que lo materializaría. Por
ejemplo, el robo de credenciales del correo es fraude (*phishing*) que
lleva a una intrusión (compromiso de cuenta).
