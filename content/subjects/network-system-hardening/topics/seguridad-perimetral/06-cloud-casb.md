## Seguridad en entornos cloud. CASB

Al llevar servicios a la nube, el perímetro de la empresa se **difumina**: ya
no basta con controlar la salida a Internet, hay que configurar de forma
segura los servicios contratados (**SaaS**, **PaaS**, **IaaS**), vigilarlos y
controlar desde qué dispositivos se accede.

### Modelos de servicio y responsabilidad compartida

| Modelo | El proveedor gestiona… | El cliente sigue siendo responsable de… |
|:--|:--|:--|
| **IaaS** | Infraestructura física, red y virtualización | Sistema operativo, parches, aplicaciones, datos, identidades, reglas de red |
| **PaaS** | Además, el sistema operativo y la plataforma | Aplicaciones, datos, identidades y configuración |
| **SaaS** | Casi todo: infraestructura y aplicación | **Datos**, **usuarios y permisos**, configuración del servicio |

En SaaS, el control de acceso a la **infraestructura** es del proveedor; el
control de acceso de **nuestros usuarios** a la aplicación sigue siendo nuestro.
Y en todos los modelos, la **gobernanza de la seguridad es del cliente**: es
quien fija los requisitos, aunque muchas medidas las ejecute el proveedor.

### Desde qué dispositivos

| Modelo | Significado | Control |
|:--|:--|:--|
| **COBO** | *Corporate-Owned, Business Only*: de la empresa, solo para trabajar | Máximo |
| **COPE** | *Corporate-Owned, Personally Enabled*: de la empresa, con uso personal | Alto |
| **CYOD** | *Choose Your Own Device*: el empleado elige entre modelos aprobados | Alto |
| **BYOD** | *Bring Your Own Device*: dispositivo personal | **Mínimo** (la política menos restrictiva) |

En todos los casos se gestionan con un **MDM** (*Mobile Device Management*);
también pueden usarse escritorios virtuales (**VDI**) para que los datos no
salgan del entorno controlado.

> **Corrección del material (pág. 39).** COPE se describe como «dispositivos
> externos personales/corporativos». COPE es un dispositivo **de la empresa**
> en el que se permite el uso personal. (En el modelo de examen aparece
> «COBE», que no es un modelo; el que existe es **COBO**).

### CASB (*Cloud Access Security Broker*)

Un CASB se sitúa entre los usuarios y los servicios en la nube para
**controlar y gestionar su uso**. Sus cuatro funciones clásicas son:
**visibilidad** (qué servicios se usan, incluida la *shadow IT*),
**cumplimiento**, **seguridad de los datos** (DLP, cifrado) y **protección
frente a amenazas** (comportamientos anómalos, cuentas comprometidas). El
material incluye en la gestión: monitorización en el punto de intercambio con
la nube, prevención de fugas, gestión de usuarios y permisos, gestión de
incidentes, copias y recuperación ante desastres, cumplimiento del RGPD e
integración con las herramientas corporativas (directorio, SIEM, DNS, correo,
proxy, cortafuegos). El CASB protege los servicios **en la nube**, no los
alojados en las instalaciones propias.

### Qué exigir al proveedor

- Control de las comunicaciones y de los **accesos privilegiados** a la
  administración del servicio.
- Control de acceso, protección de los datos de configuración y de la
  información almacenada, y **auditoría**.
- Actualizaciones de seguridad de todos los componentes.
- Medidas de su responsabilidad: control de acceso de sus administradores,
  copias de seguridad, monitorización de eventos, gestión de usuarios,
  autenticación con doble factor y gestión de contraseñas.
- **Garantías**: certificaciones e informes de auditoría reconocidos (ISO/IEC
  27001 y 27017/27018, SOC 2, PCI DSS y, para el sector público español,
  certificación de conformidad con el ENS) y cómo gestiona los incidentes que
  afectan a sus clientes.
- **Ubicación de los datos**: la ley aplicable depende de dónde estén; las
  transferencias fuera del Espacio Económico Europeo deben cumplir el RGPD.
- **Integración segura** con la parte que sigue en las instalaciones propias
  (*on-premise*): interconexiones cifradas y autenticadas.

MITRE ATT&CK tiene una matriz específica de **cloud** con las técnicas de
ataque y, en cada una, las mitigaciones (*mitigations*). El CCN publica una
guía de configuración segura de herramientas CASB.
