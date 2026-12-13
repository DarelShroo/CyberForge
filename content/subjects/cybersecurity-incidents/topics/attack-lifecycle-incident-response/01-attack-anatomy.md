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
