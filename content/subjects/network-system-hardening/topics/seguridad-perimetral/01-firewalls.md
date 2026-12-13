## Seguridad perimetral: los cortafuegos

Un **cortafuegos** (*firewall*) es un dispositivo de protección, *hardware* o
*software*, que **controla los flujos de información** entre redes aplicando
un conjunto de reglas. Es una de las principales líneas de defensa del
perímetro: su finalidad es proteger, controlar y monitorizar el acceso a
otras redes (internas o Internet) para impedir los accesos no autorizados.
No detecta *phishing* ni gestiona vulnerabilidades: **controla flujos**.

El **ENS** (RD 311/2022) lo exige en la medida **mp.com.1 «Perímetro
seguro»**: un sistema cortafuegos que separe la red interna del exterior, por
el que pase **todo** el tráfico y que solo deje transitar los flujos
autorizados que se hayan definido antes.

### Qué mira un cortafuegos

Como el personal que controla la entrada a un concierto, decide con cuatro
preguntas, que se responden con campos de las cabeceras IP y TCP/UDP:

| Pregunta | Campo |
|:--|:--|
| ¿De dónde viene? | IP de origen (*Source Address*) |
| ¿A dónde va? | IP de destino (*Destination Address*) |
| ¿Qué protocolo usa? | Campo *Protocol* de IP (TCP, UDP, ICMP…) |
| ¿A qué servicio? | Puerto de destino TCP/UDP (*Destination Port*) |

La **IANA** mantiene el registro de puertos: **bien conocidos** 0-1023 (22
SSH, 53 DNS, 80 HTTP, 123 NTP, 443 HTTPS…), **registrados** 1024-49151 y
**dinámicos** 49152-65535 (los que usan los clientes como origen).

> **Corrección del modelo de examen.** La opción «0-1024» no es exacta: los
> puertos bien conocidos son del **0 al 1023**; el 1024 ya es registrado.

### Generaciones de cortafuegos

**1.ª generación: filtrado de paquetes sin estado (*stateless*).** Compara
cada paquete, de forma aislada, con las reglas (capas 3 y 4: direcciones,
protocolo, ToS, puertos, *flags* TCP) y lo permite o lo deniega. Son rápidos
y aguantan bien grandes volúmenes (útiles ante un DDoS), pero:

- sin un procedimiento de gestión, mantener cientos de reglas es inviable;
- no ven la capa de aplicación (un XSS en HTTP pasa);
- son vulnerables a ataques TCP/IP (*SYN flood*, *IP spoofing*);
- sus registros solo dicen algo de las capas 3 y 4.

Si ninguna regla coincide decide la última, por eso hay que terminar con una
regla de **denegación**.

**2.ª generación: con estado (*stateful inspection*).** Mantiene una **tabla
de estados** de las conexiones: sabe si un paquete inicia una conexión, la
continúa o responde a una autorizada. Así basta con permitir el inicio y las
respuestas entran solas. Inconvenientes: configuración más compleja, siguen
sin ver la capa de aplicación ni el tráfico cifrado, añaden latencia y la
tabla de estados puede **agotarse** con un DoS.

> **Corrección del material (pág. 9).** Se dice que, si una conexión de un
> equipo es mala, el cortafuegos con estado «bloqueará todo el dispositivo».
> No es así: decide por **conexión** (las que no corresponden a ninguna
> autorizada o son inválidas se descartan); bloquear un equipo entero es una
> regla o una respuesta automática aparte.

**3.ª generación: de aplicación.** Añaden inspección profunda de paquetes
(**DPI**) y entienden protocolos de aplicación (HTTP, FTP…): detectan
aplicaciones en puertos no habituales (SSH sobre 443, túneles sobre DNS) y
permiten portales cautivos. Tipos: ***Connection Gateway Firewall*** (cada
comunicación ligada a una cuenta autenticada) y ***Cut-Through Proxy*** o
cortafuegos de aplicación (intermediario específico de cada aplicación).

**Cortafuegos de próxima generación (NGFW).** Inspeccionan **todas las
capas** y aglutinan funciones de **IPS, IDS y WAF**, control de
aplicaciones y usuarios e **inteligencia de amenazas** (IOC: IP y dominios
maliciosos) alimentada con análisis masivo de datos. Al concentrar tantas
funciones, son un elemento **crítico**. También existen como servicio en la
nube (**FWaaS**), p. ej. AWS WAF para aplicaciones web y AWS Shield frente a
DDoS.

### Gestión y bastionado del cortafuegos

- **Procedimientos operativos de seguridad (POS)**: cada regla se añade por
  un procedimiento, con su motivo; las **excepciones**, también. Si lo opera
  una empresa externa, el propietario mantiene puntos de control
  (actualizaciones, copias, monitorización): la **gobernanza** es suya.
- Reglas por **IP de origen, IP de destino y servicio**, alineadas con la
  política de seguridad; nunca solo por IP de origen.
- **Filtrado de salida**: es lo que frena la **exfiltración**. Especial
  cuidado con **DNS**: solo los servidores DNS corporativos hablan con el
  exterior; cualquier consulta a un DNS externo se bloquea.
- La **última regla marca la política**: denegar todo (*deny-any*).
- Acceso a su **administración** limitado por IP y desde la red de gestión.
- Es la parte más expuesta: máximo control de actualizaciones, copias,
  incidentes, accesos y registros; equipos rápidos y en **alta disponibilidad**.
- Conocer las técnicas de **evasión** (fragmentación, puerto de origen
  falseado, señuelos… p. ej. con nmap) para comprobar si la configuración
  las resiste.
- **ICMP**: no responder al *ping* desde fuera (dificulta descubrir la
  arquitectura) y permitirlo solo a los equipos de administración.

> **Matiz al material (pág. 12).** «Bloquear el protocolo ICMP por defecto»
> no debe entenderse como bloquear **todo** ICMP: los mensajes de error
> asociados a conexiones existentes (*destination unreachable*, *fragmentation
> needed*, *time exceeded*) son necesarios para el descubrimiento de MTU y el
> diagnóstico; en IPv6, además, ICMPv6 es imprescindible. Se bloquea el
> *echo* desde fuera y se aceptan los errores relacionados (`ct state related`).
