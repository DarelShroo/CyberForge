## Soluciones CASB y gestión de dispositivos móviles

Muchas veces el dato no está solo en el dispositivo: está en servicios en la
**nube** (correo, almacenamiento de ficheros, CRM, mensajería). Y con el
**teletrabajo**, muchos empleados acceden a esos servicios desde sus
**dispositivos personales**. El resultado: la empresa pierde **visibilidad**
(qué servicios se usan, qué datos salen), **trazabilidad** y **control**
(no hay reglas de detección ni de bloqueo). Al uso de servicios en la nube no
autorizados por la empresa se le llama **shadow IT**.

### CASB

Un **CASB** (*Cloud Access Security Broker*, intermediario de seguridad para
el acceso a la nube) se sitúa entre los usuarios y los servicios en la nube y
aplica las políticas de la empresa. Gartner resume sus funciones en cuatro
pilares:

| Pilar | Ejemplos |
|:--|:--|
| **Visibilidad** | Qué servicios en la nube se usan, quién, desde dónde y con qué volumen; descubrir el *shadow IT* |
| **Cumplimiento** | Detectar datos regulados (RGPD, tarjetas) en servicios donde no deberían estar |
| **Seguridad de los datos** | Prevención de fuga de información (DLP): impedir subir o descargar ciertos documentos, **cifrar** o *tokenizar* datos antes de enviarlos a la nube |
| **Protección frente a amenazas** | Detectar accesos anómalos, cuentas comprometidas o malware en ficheros compartidos; **UEBA** (*User and Entity Behaviour Analytics*), que aprende el comportamiento habitual de usuarios y equipos y avisa de lo que se sale de él |

No hay **una** tecnología CASB única: cada fabricante la implementa a su
manera, y hay tres **modos de despliegue**, que se suelen combinar:

| Modo | Cómo funciona | Ventajas | Inconvenientes |
|:--|:--|:--|:--|
| **API** | El CASB se conecta a las API de los servicios en la nube (Microsoft 365, Google Workspace…) | Sin agentes; ve los datos ya almacenados | Actúa después: detecta, pero no bloquea en el momento |
| **Proxy directo** (*forward proxy*) | El tráfico del dispositivo pasa por el CASB; requiere un **agente** o configuración en el dispositivo | Control en tiempo real de cualquier servicio | Hay que gestionar el dispositivo; problemas de privacidad y con apps que fijan su certificado |
| **Proxy inverso** | El servicio en la nube redirige el acceso a través del CASB | Sin agente: sirve para dispositivos no gestionados | Solo funciona con los servicios integrados |

> **Matiz al material.** La unidad describe el CASB como «un agente que se
> instala en el dispositivo y recibe de forma centralizada la lista de
> políticas y reglas». Ese es el modo con agente (proxy directo), muy común en
> móviles, pero no el único. Hoy los CASB suelen integrarse en plataformas
> **SSE/SASE** junto con la pasarela web segura (SWG) y el acceso de
> confianza cero (ZTNA).

Ninguna solución es **definitiva**: los ataques evolucionan y los atacantes
encuentran maneras de saltarse los controles. El CASB es una capa más de
detección y prevención de fuga de información.

### MDM, BYOD y la gestión de los móviles

Un **MDM** (*Mobile Device Management*) gestiona los **dispositivos**: los
inscribe, les aplica configuración (código obligatorio, cifrado, versión
mínima del sistema, wifi y VPN corporativas), instala o retira apps y permite
**bloquearlos o borrarlos** a distancia. Hoy suele formar parte de un **UEM**
(*Unified Endpoint Management*) que gestiona todo tipo de equipos.

| | MDM | CASB |
|:--|:--|:--|
| Protege | El **dispositivo** | Los **datos y el acceso** a los servicios en la nube |
| Actúa sobre | Configuración, apps, borrado del terminal | Tráfico y contenido hacia la nube, cuentas, ficheros |
| Necesita | Inscribir el dispositivo | Según el modo: nada (API, proxy inverso) o un agente |
| No ve | Lo que el usuario hace en la nube desde otro equipo | El estado del dispositivo (salvo con agente o integración) |

Se complementan: el MDM asegura el terminal y el CASB, los datos en la nube.

**Problemas con los que se han encontrado los MDM**, sobre todo con **BYOD**
(*Bring Your Own Device*, el empleado usa su propio móvil):

- **Privacidad**: el empleado no quiere que la empresa vea sus apps, su
  ubicación o pueda **borrarle el teléfono entero**; muchos se niegan a
  inscribirlo, y el uso real queda fuera de control.
- **Adopción y experiencia**: restricciones que molestan, inscripción
  complicada, consumo de batería.
- **Diversidad** de fabricantes, versiones y sistemas.
- **Ámbito**: gestionar el dispositivo no controla los datos que ya están en
  la nube.

La respuesta actual es separar lo personal de lo corporativo:

- **Perfil de trabajo** (Android Enterprise) y **inscripción de usuario**
  (iOS *User Enrollment*): las apps y datos de la empresa viven en un
  contenedor aparte que la empresa gestiona, sin ver el resto.
- **MAM** (*Mobile Application Management*): se gestionan solo las **apps**
  corporativas (por ejemplo, impedir copiar y pegar de la app de correo
  corporativo a una personal), sin inscribir el dispositivo.

### Cuando un empleado se va (BYOD)

Es el caso que plantea la tarea: el móvil es suyo, pero tiene datos de la
empresa. Los mecanismos para resolverlo sin romper el BYOD:

1. **Revocar el acceso** en la identidad corporativa: desactivar la cuenta,
   invalidar sesiones y tokens; el CASB (modo API) retira los permisos de
   compartición en la nube.
2. **Borrado selectivo**: eliminar solo el perfil de trabajo o los datos de
   las apps gestionadas (MAM), no el teléfono.
3. Que los datos estuvieran **cifrados** con claves de la empresa, que se
   revocan.
4. **Acceso condicional**: solo se accede a los datos desde dispositivos que
   cumplen la política, de forma que un acceso posterior se bloquea.
5. Registro y **auditoría** de lo que se descargó en los últimos días.

### Capacidades que se esperan de un CASB moderno

Integración con el MDM/UEM y con la gestión de identidades (acceso
condicional, MFA adaptativo), UEBA con aprendizaje automático, DLP con
clasificación de documentos, cifrado gestionado por el cliente, integración
con el SIEM, evaluación de la postura de seguridad de los servicios en la
nube (SSPM) y respuesta automática (revocar una sesión, poner un fichero en
cuarentena).
