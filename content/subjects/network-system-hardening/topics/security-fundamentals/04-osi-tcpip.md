## Modelo OSI y modelo TCP/IP: dónde actúa cada defensa

Los modelos de capas describen cómo viaja la información por una red. Para
seguridad son un mapa: cada ataque explota una capa concreta y cada defensa
protege unas capas y no otras. Saber en qué capa trabaja una herramienta
explica **qué puede ver y qué no**.

### Tabla de equivalencias

| OSI (7 capas) | TCP/IP (4 capas) | Unidad de datos | Protocolos | Ataques citados | Defensas |
|:--|:--|:--|:--|:--|:--|
| 7 Aplicación · 6 Presentación · 5 Sesión | **Aplicación** | Datos (mensajes) | HTTP/HTTPS, DNS, SSH, SMTP, TLS, APIs REST, JWT | Inyección SQL, XSS (ver [defensas](#/asignaturas/network-system-hardening/temas/defense-architecture)) | **WAF**, **proxy inverso** |
| 4 Transporte | **Transporte** | Segmento (TCP) / datagrama (UDP) | TCP, UDP, puertos | **SYN Flood**, **UDP Flood** | **Firewall stateful**, **IDS/IPS** |
| 3 Red | **Internet (red)** | Paquete | IPv4, IPv6, ICMP, IPsec, enrutamiento | Suplantación de IP, accesos entre redes no autorizados | **ACL** en *routers*, segmentación (LAN, **DMZ**), **VPN** |
| 2 Enlace · 1 Física | **Acceso a la red (enlace y física)** | Trama / bits | Ethernet, Wi-Fi (**WPA3**), ARP, direcciones MAC, VLAN | Suplantación ARP, conexión de equipos no autorizados, acceso físico | **VLAN**, **802.1X**, **Port Security**, **Dynamic ARP Inspection (DAI)**, **seguridad física** |

Regla para recordar la correspondencia: las tres capas superiores de OSI se
agrupan en la capa de **aplicación** de TCP/IP, y las dos inferiores en la de
**acceso a la red**; transporte y red se corresponden una a una.

### Aplicación

Es lo que ve el usuario: la web (**HTTP**, y **HTTPS** cuando va dentro de
**TLS**), la resolución de nombres (**DNS**), la administración remota
(**SSH**), el correo (**SMTP**) y las **APIs REST** con las que hablan las
aplicaciones, que suelen identificar al cliente con un **JWT** (*JSON Web
Token*, un *token* firmado que el servidor comprueba en cada petición).
Defensas de esta capa:

- **WAF** (cortafuegos de aplicaciones web): analiza el contenido de las
  peticiones HTTP y frena ataques como la inyección SQL o el XSS.
- **Proxy inverso**: recibe las peticiones de Internet en nombre de los
  servidores internos, que así no quedan expuestos directamente.

### Transporte

**TCP** establece una conexión fiable (saludo en tres pasos SYN, SYN-ACK,
ACK); **UDP** envía datagramas sin conexión. Los **puertos** identifican el
servicio (443 HTTPS, 22 SSH, 53 DNS).

- **SYN Flood**: el atacante envía miles de SYN sin completar el saludo y
  agota las conexiones pendientes del servidor.
- **UDP Flood**: inunda el servicio con datagramas UDP.
- Un **firewall stateful** sigue el estado de cada conexión y solo admite
  respuestas a conexiones autorizadas; un **IDS/IPS** analiza el tráfico en
  busca de patrones de ataque.

### Red

**IPv4** e **IPv6** direccionan los paquetes; **ICMP** transmite mensajes de
control y error (el *ping*); el **enrutamiento** decide el camino entre
redes; **IPsec** cifra y autentica a nivel de paquete (es la base de muchas
**VPN**). Las **ACL** (listas de control de acceso) de los *routers*
permiten o deniegan tráfico por dirección y protocolo, y la red se divide en
zonas: la **LAN** interna y la **DMZ**, donde se publican los servicios
accesibles desde Internet.

### Enlace y física

**Ethernet** y **Wi-Fi** transmiten tramas entre equipos de la misma red,
identificados por su dirección **MAC**; **ARP** traduce direcciones IP a MAC.
Defensas:

- **VLAN**: separa lógicamente un *switch* en varias redes.
- **802.1X**: el puerto (cable o wifi) no da acceso a la red hasta que el
  equipo o el usuario se autentica.
- **Port Security**: limita qué direcciones MAC pueden conectarse a cada puerto.
- **Dynamic ARP Inspection (DAI)**: el *switch* descarta respuestas ARP
  falsas, que permitirían a un atacante hacerse pasar por el *router*.
- **WPA3**: la protección actual de las redes wifi.
- **Seguridad física**: si alguien puede llegar al armario de red, las demás
  capas pierden valor.

Cómo se configuran estas defensas se trata en las unidades de redes:
[diseño de redes seguras](#/asignaturas/network-system-hardening/temas/redes-seguras)
y [seguridad perimetral](#/asignaturas/network-system-hardening/temas/seguridad-perimetral).
