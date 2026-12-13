## Monitorización, detección y alerta

No siempre es fácil saber si ha habido un incidente, de qué tipo es y lo
peligroso que es. Por eso se despliegan **controles, herramientas y
mecanismos** de monitorización, identificación, detección y alerta.

### Precursores e indicadores

| | Qué es | Ejemplos |
|---|---|---|
| **Precursor** | Indicio de que un incidente **puede ocurrir en el futuro** | Registros web con los resultados de un **escáner de vulnerabilidades**. Anuncio de un **nuevo exploit** para algo que usa la organización. **Amenazas explícitas** de grupos hacktivistas |
| **Indicador** | Indicio de que un incidente **puede haber ocurrido o estar ocurriendo** | Alerta del IDS por un desbordamiento de búfer. Alerta del antivirus. Fichero con un nombre extraño. Cambio de configuración no previsto. Muchos inicios de sesión fallidos desde fuera. Correos rebotados sospechosos. Desviación inusual del tráfico |

Un precursor da **tiempo para prevenir**, por ejemplo parcheando o
bloqueando el escáner. Un indicador obliga a **responder**.

### Fuentes de detección

- **Red**: IDS/IPS (Snort, Suricata), cortafuegos, NetFlow, DNS y proxy.
- **Equipos**: antivirus o EDR, registros del sistema, monitorización de
  integridad (AIDE, Wazuh).
- **Aplicaciones**: registros de acceso y de errores.
- **Centralización y correlación**: un **SIEM** (ELK, Splunk, Wazuh) que
  reúne todas las fuentes y genera alertas.
- **Personas**: usuarios que avisan de algo raro y el servicio de
  atención.
- **Externas**: CSIRT (INCIBE-CERT, CCN-CERT), proveedores, inteligencia de
  amenazas y fuentes abiertas (OSINT).

Para el **sector público**, el CCN-CERT ofrece sistemas de alerta temprana:
- **SAT-SARA**, sobre la Red SARA, que interconecta las
  Administraciones;
- **SAT-INET**, para el acceso a Internet de los organismos;
- **SAT-ICS**, para sistemas de control industrial.

### Del evento al incidente

No todo evento es un incidente. El ciclo habitual:
1. Llega una **alerta**.
2. Se **valida** si es un falso positivo.
3. Se **clasifica** con la taxonomía.
4. Se **valora** su peligrosidad y su impacto.
5. Se **registra** con su ticket.
6. Se hace el **seguimiento** hasta el cierre.
