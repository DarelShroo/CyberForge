## Anatomía de un ataque

Un ataque no es un instante: es una **secuencia de fases**. Conocerla
permite cortar la cadena en cualquier eslabón y saber, ante una alerta, en
qué punto está el atacante.

### Las fases (Cyber Kill Chain)

| # | Fase | Qué hace el atacante | Ejemplo (ataque a una empresa) | Dónde se le puede cortar |
|:-:|:--|:--|:--|:--|
| 1 | **Reconocimiento** | Reúne información del objetivo | Busca empleados en redes profesionales y servicios expuestos | Reducir la información pública y la superficie de ataque |
| 2 | **Armamentización** | Prepara el arma: *malware* y señuelo | Crea una factura en Word con una macro maliciosa | (Fuera de nuestro alcance: ocurre en su lado) |
| 3 | **Entrega** | Hace llegar el arma | Envía el correo de *spear phishing* | Filtrado del correo, formación |
| 4 | **Explotación** | Consigue que se ejecute su código | La víctima habilita las macros | Bloquear macros, parches, mínimo privilegio |
| 5 | **Instalación** | Se queda en el sistema (persistencia) | Instala un RAT que arranca con el equipo | EDR, control de aplicaciones |
| 6 | **Mando y control (C2)** | Establece comunicación con su servidor | El RAT se conecta a un dominio del atacante | Filtrado de salida, DNS controlado, detección de IOC |
| 7 | **Movimiento lateral** | Salta a otros equipos de la red | Usa credenciales robadas para entrar en el servidor de ficheros | Segmentación, cuentas nominales, MFA interno |
| 8 | **Acciones sobre el objetivo** | Consigue lo que buscaba | Roba datos y despliega *ransomware* | Copias inmutables, DLP, respuesta rápida |

> **Nota.** El modelo original de *Cyber Kill Chain* (Lockheed Martin) tiene
> siete fases y no incluye el **movimiento lateral** como fase propia; en la
> clase se añade porque en los incidentes reales es el paso que convierte un
> equipo infectado en una organización comprometida. En MITRE ATT&CK es una
> táctica (*Lateral Movement*).

Cuanto **antes** se corta la cadena, menor es el daño: detectar la entrega
cuesta un correo bloqueado; detectar las acciones sobre el objetivo puede
costar la empresa.

### Cyber Kill Chain y MITRE ATT&CK

La *Kill Chain* da la **visión general** (las fases). **MITRE ATT&CK** es una
base de conocimiento, construida a partir de ataques reales, que describe con
mucho más detalle **cómo** actúan los atacantes. Se organiza en tres niveles,
las **TTP**:

| Nivel | Responde a | Ejemplo |
|:--|:--|:--|
| **Táctica** | **Por qué**: el objetivo del atacante en ese momento | *Initial Access* (acceso inicial), *Persistence*, *Lateral Movement*, *Impact* |
| **Técnica** | **Cómo** lo consigue | **T1566** *Phishing* (acceso inicial); **T1021** *Remote Services* (movimiento lateral); **T1486** *Data Encrypted for Impact* (*ransomware*) |
| **Procedimiento** | **Cómo lo hace exactamente** un grupo concreto | «El grupo X envía facturas falsas en Word con una macro que descarga su RAT desde un servicio de almacenamiento en la nube» |

Relación: cada fase de la *Kill Chain* se corresponde con una o varias
tácticas de ATT&CK (la **entrega** y la **explotación** con *Initial Access*
y *Execution*; la **instalación** con *Persistence*; el **mando y control**
con *Command and Control*; el **movimiento lateral** con *Lateral Movement*;
las **acciones sobre el objetivo** con *Collection*, *Exfiltration* o
*Impact*). ATT&CK sirve para describir un incidente con un lenguaje común,
comprobar qué técnicas detecta el SOC y planificar ejercicios de Purple Team.

:::referencia Las 14 tácticas de ATT&CK Enterprise
| Táctica | Objetivo del atacante |
|:--|:--|
| *Reconnaissance* | Reunir información para planificar |
| *Resource Development* | Preparar infraestructura, cuentas y herramientas |
| *Initial Access* | Entrar en la red |
| *Execution* | Ejecutar su código |
| *Persistence* | Mantener el acceso |
| *Privilege Escalation* | Conseguir más permisos |
| *Defense Evasion* | Evitar ser detectado |
| *Credential Access* | Robar credenciales |
| *Discovery* | Conocer el entorno por dentro |
| *Lateral Movement* | Moverse a otros equipos |
| *Collection* | Reunir los datos que busca |
| *Command and Control* | Comunicarse con los equipos comprometidos |
| *Exfiltration* | Sacar los datos |
| *Impact* | Dañar: cifrar, destruir, interrumpir |

Las técnicas pueden tener **subtécnicas**: T1566 *Phishing* incluye
T1566.001 (*Spearphishing Attachment*) y T1566.002 (*Spearphishing Link*).
La matriz completa se consulta en `attack.mitre.org`.
:::

### Un incidente completo, fase a fase

:::ampliacion Caso didáctico
Incidente ficticio que recorre todas las fases con su técnica de ATT&CK. Es
el tipo de cronología que aparece en un informe postincidente.
:::

| Día y hora | Hecho | Fase | Táctica · técnica |
|:--|:--|:--|:--|
| −20 días | El atacante revisa perfiles de empleados de administración | Reconocimiento | *Reconnaissance* · T1593 (búsqueda en webs y redes abiertas) |
| −2 días | Registra `ejernplo-suministros.es` y prepara una factura con macro | Armamentización | *Resource Development* · T1583 (adquirir infraestructura) |
| Lunes 09:12 | Correo con la factura a contabilidad | Entrega | *Initial Access* · T1566.001 |
| Lunes 09:20 | La víctima habilita las macros; PowerShell descarga el RAT | Explotación | *Execution* · T1059.001 (PowerShell) |
| Lunes 09:21 | Tarea programada para arrancar con el equipo | Instalación | *Persistence* · T1053.005 (tarea programada) |
| Lunes 09:22 → | Conexiones HTTPS cada 60 s a 203.0.113.50 | Mando y control | *Command and Control* · T1071.001 (protocolos web) |
| Martes 02:00 | Vuelca credenciales de la memoria y entra por RDP en el servidor de ficheros | Movimiento lateral | *Credential Access* · T1003 · *Lateral Movement* · T1021.001 (RDP) |
| Martes 03:30 | Comprime y sube 40 GB a un almacenamiento en la nube | Acciones sobre el objetivo | *Exfiltration* · T1567 (a un servicio web) |
| Martes 04:10 | Borra instantáneas y cifra el servidor | Acciones sobre el objetivo | *Impact* · T1490 (inhibir la recuperación) · T1486 |

**Dónde se pudo cortar:** filtrado del dominio parecido (entrega), macros
bloqueadas (explotación), EDR ante Word → PowerShell (explotación),
detección del *beaconing* (C2), MFA y segmentación para el RDP interno
(movimiento lateral). Cada eslabón roto antes del martes habría evitado el
cifrado y la fuga.
