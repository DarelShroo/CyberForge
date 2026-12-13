## Incidentes de seguridad física

La **seguridad física** protege la documentación y los equipos ante
pérdidas, robos y accesos de personas no autorizadas. Incluye también la
formación y la habilitación de quienes acceden a información clasificada.
Muchos incidentes «lógicos» empiezan por un fallo físico: un portátil
robado, un USB dejado en el aparcamiento, un visitante en el CPD.

El material sigue la ISO/IEC 27001 en su versión de 2013. En la
**ISO/IEC 27001:2022**, con controles detallados en la ISO/IEC 27002:2022,
son los **14 controles físicos del tema 7** del anexo A.

### Áreas seguras

Objetivo: impedir el acceso físico no autorizado, los daños y las
interferencias en la información y en los recursos que la tratan.

- **Perímetro de seguridad física** alrededor de las áreas con información
  sensible.
- **Controles físicos de entrada**: tarjetas, registro de visitas,
  acompañamiento, tornos.
- Seguridad de **oficinas, despachos y recursos**.
- Protección contra **amenazas externas y ambientales**: incendio,
  inundación, desastres naturales, ataques.
- Procedimientos para **trabajar en áreas seguras**.
- **Áreas de carga y descarga** controladas y, si es posible, aisladas de
  los recursos de información.
- En la versión de 2022, además, la **monitorización de la seguridad
  física** (control 7.4): cámaras, alarmas y detección de intrusos.

### Seguridad de los equipos

Objetivo: evitar la pérdida, el daño, el robo o el compromiso de los
activos y la interrupción de las operaciones.

- **Emplazamiento y protección** de los equipos.
- **Suministros**: SAI y generadores frente a fallos eléctricos.
- **Cableado** protegido frente a interceptación, interferencias o daños.
- **Mantenimiento** correcto.
- **Retirada de activos** de las instalaciones solo con autorización.
- Seguridad de los equipos **fuera de las instalaciones** (portátiles,
  teletrabajo).
- **Reutilización o eliminación segura**: borrado verificado de los
  soportes antes de desecharlos.
- **Equipo desatendido** protegido, con bloqueo de sesión.
- **Puesto de trabajo despejado y pantalla limpia.**

### Cómo se detectan

| Indicio | Fuente |
|---|---|
| Acceso fuera de horario o con la tarjeta de otra persona | Registros del control de accesos |
| Puerta del CPD abierta, alarma | Sensores y cámaras |
| Equipo que desaparece del inventario | Inventario y etiquetas RFID |
| Conexión de un dispositivo USB desconocido | Registros del sistema, EDR |
| Corte de suministro o subida de temperatura en el CPD | Monitorización ambiental |

En la taxonomía, el robo físico es **intrusión (robo)**, y el sabotaje o el
incendio provocado, **disponibilidad (sabotaje)**.
