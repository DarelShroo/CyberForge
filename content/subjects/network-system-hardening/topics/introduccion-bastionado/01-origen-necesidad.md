## Por qué hay que bastionar

Durante los años 70 y 80 la seguridad informática apenas iba más allá de la
protección física de los equipos. Con la conexión de las redes, la
externalización de servicios y, a partir del 2000, la nube, el móvil y el IoT,
la **superficie de ataque** de cualquier organización creció de forma
exponencial. Hoy un simple servicio web depende de un sistema operativo, de un
servidor de aplicaciones, de una red y de varios proveedores: cada pieza puede
fallar o estar mal configurada.

Un hito de esa evolución fue el **gusano Morris** (1988): saturó buena parte de
la Internet de la época y, como respuesta, se creó el primer **CERT**
(*Computer Emergency Response Team*) en la Universidad Carnegie Mellon. Hoy los
CERT/CSIRT (*Computer Security Incident Response Team*) coordinan la respuesta a
incidentes; en España, por ejemplo, INCIBE-CERT y CCN-CERT.

> **Corrección del material.** El texto del curso afirma que el autor del gusano
> Morris era «hijo de quien diseñaría uno de los primeros virus, Creeper». No es
> así: Robert Tappan Morris era hijo de Robert Morris, criptógrafo de la NSA y
> coautor de herramientas de Unix; **Creeper** (1971) lo escribió Bob Thomas en
> BBN como experimento, sin intención maliciosa.

### Las tres dimensiones que protegemos

| Dimensión | Pregunta que responde | Ejemplo de pérdida |
|:--|:--|:--|
| **Confidencialidad** | ¿Solo acceden quienes están autorizados? | Fuga de historiales clínicos |
| **Integridad** | ¿La información es exacta y no se ha alterado sin control? | Un atacante cambia el IBAN de una factura |
| **Disponibilidad** | ¿Está accesible cuando se necesita? | El ransomware cifra los servidores de citas |

Muchos marcos añaden **autenticidad** y **trazabilidad** (el ENS las incluye
como dimensiones propias).

### Motivos para bastionar

1. **Mantener la confidencialidad, integridad y disponibilidad** de la
   información de la que depende el negocio.
2. **Cumplimiento normativo.** El RGPD (art. 32 y considerando 83) exige medidas
   técnicas y organizativas apropiadas al riesgo —por ejemplo, el cifrado— para
   los datos personales; el ENS (RD 311/2022) obliga al sector público y a sus
   proveedores a aplicar configuraciones de seguridad.
3. **Requisito del propio sistema**: si la información es crítica, protegerla
   forma parte de su definición, no es un añadido.
4. **Las amenazas existen y evolucionan**, como se ve a continuación.

Lo que **no** justifica por sí solo un proyecto de bastionado es la opinión del
equipo técnico: los proyectos de seguridad necesitan el respaldo de la
dirección y deben estar alineados con los objetivos de la empresa.

### Principales amenazas

**Malware** (software malicioso):

| Tipo | Qué hace | Rasgo distintivo |
|:--|:--|:--|
| Ransomware | Cifra los datos (y a menudo los roba) y pide un rescate | Impacto directo en la disponibilidad |
| Spyware | Recopila información y la envía a un tercero | Pegasus (2022) espió a miembros del Gobierno de España |
| Troyano | Se disfraza de software legítimo | No se replica por sí mismo |
| Gusano | Se propaga solo por la red | No necesita un fichero portador |
| Bot | Convierte el equipo en un «zombi» controlado a distancia | Forma *botnets* para DDoS, spam o robo de credenciales |
| Keylogger | Registra pulsaciones y clics | Roba credenciales |
| Rootkit | Oculta la presencia del atacante (procesos, registros) | Se instala tras obtener el control |
| *Fileless* | Usa herramientas legítimas del sistema (p. ej. PowerShell) | No deja ejecutables en disco |

**Vulnerabilidades**: fallos de código, de configuración o de diseño que
permiten comprometer un activo. Todo software puede tenerlas; los fabricantes
publican parches (Microsoft, el segundo martes de cada mes, salvo urgencias).
También son vulnerabilidades las configuraciones incorrectas y las
**credenciales por defecto**.

**Fraude**: la motivación de la mayoría de los ciberdelincuentes es económica;
el *phishing* y las suplantaciones de correo o web están siempre entre los
incidentes más gestionados por INCIBE.

**Insiders**: empleados o personas con acceso legítimo que perjudican a la
organización (robo de información, sabotaje). Se mitigan con mínimo
privilegio, segregación de funciones, registro de actividad y sistemas **DLP**
(*Data Loss Prevention*) contra la **fuga de información**.

**Ataques externos**, intencionados o no: escaneos masivos con herramientas de
enumeración, búsqueda automatizada de vulnerabilidades, fuerza bruta…

Para clasificar incidentes de forma homogénea se usa la **taxonomía** de la
*Guía nacional de notificación y gestión de ciberincidentes*, que se estudia en
la asignatura de Incidentes.
