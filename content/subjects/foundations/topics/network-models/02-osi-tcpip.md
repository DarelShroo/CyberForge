## Modelo OSI y modelo TCP/IP: dónde actúa cada defensa

Los modelos de capas describen cómo viaja la información por una red. Para
seguridad son un mapa: cada ataque explota una capa concreta y cada defensa
protege unas capas y no otras. Saber en qué capa trabaja una herramienta
explica **qué puede ver y qué no**.

<figure class="diagram"><svg viewBox="0 0 640 330" role="img" aria-labelledby="osi-t osi-d"><title id="osi-t">Correspondencia OSI y TCP/IP</title><desc id="osi-d">A la izquierda las siete capas OSI; a la derecha las cuatro de TCP/IP. Aplicación, presentación y sesión equivalen a aplicación; transporte a transporte; red a internet; enlace y física a acceso a la red.</desc><text x="110" y="20" text-anchor="middle" class="t-title">OSI</text><text x="470" y="20" text-anchor="middle" class="t-title">TCP/IP</text><rect class="box" x="20" y="30" width="180" height="36" rx="4"/><text x="110" y="53" text-anchor="middle">7 · Aplicación</text><rect class="box" x="20" y="70" width="180" height="36" rx="4"/><text x="110" y="93" text-anchor="middle">6 · Presentación</text><rect class="box" x="20" y="110" width="180" height="36" rx="4"/><text x="110" y="133" text-anchor="middle">5 · Sesión</text><rect class="box" x="20" y="150" width="180" height="36" rx="4"/><text x="110" y="173" text-anchor="middle">4 · Transporte</text><rect class="box" x="20" y="190" width="180" height="36" rx="4"/><text x="110" y="213" text-anchor="middle">3 · Red</text><rect class="box" x="20" y="230" width="180" height="36" rx="4"/><text x="110" y="253" text-anchor="middle">2 · Enlace de datos</text><rect class="box" x="20" y="270" width="180" height="36" rx="4"/><text x="110" y="293" text-anchor="middle">1 · Física</text><rect class="box-accent" x="380" y="30" width="180" height="116" rx="4"/><text x="470" y="85" text-anchor="middle" class="t-title">Aplicación</text><text x="470" y="103" text-anchor="middle" class="t-muted">datos · WAF</text><rect class="box-accent" x="380" y="150" width="180" height="36" rx="4"/><text x="470" y="166" text-anchor="middle" class="t-title">Transporte</text><text x="470" y="180" text-anchor="middle" class="t-muted">segmento · FW stateful</text><rect class="box-accent" x="380" y="190" width="180" height="36" rx="4"/><text x="470" y="206" text-anchor="middle" class="t-title">Internet</text><text x="470" y="220" text-anchor="middle" class="t-muted">paquete · ACL, VPN</text><rect class="box-accent" x="380" y="230" width="180" height="76" rx="4"/><text x="470" y="264" text-anchor="middle" class="t-title">Acceso a la red</text><text x="470" y="282" text-anchor="middle" class="t-muted">trama/bits · 802.1X, DAI</text><line class="line" x1="200" y1="48" x2="380" y2="60"/><line class="line" x1="200" y1="128" x2="380" y2="120"/><line class="line" x1="200" y1="168" x2="380" y2="168"/><line class="line" x1="200" y1="208" x2="380" y2="208"/><line class="line" x1="200" y1="248" x2="380" y2="250"/><line class="line" x1="200" y1="288" x2="380" y2="290"/></svg><figcaption>Tres capas OSI forman la aplicación de TCP/IP y dos forman el acceso a la red; transporte y red se corresponden una a una.</figcaption></figure>

### Encapsulación

Al enviar, cada capa **añade su cabecera** a lo que recibe de la de arriba;
al recibir, cada capa **la retira**. Una petición web viaja así:

```text
Datos HTTP                                   ← aplicación (L7)
[TCP: puerto 51234 → 443][Datos]             ← segmento (L4)
[IP: 192.168.1.20 → 203.0.113.10][TCP][Datos]     ← paquete (L3)
[Ethernet: MAC origen → MAC router][IP][TCP][Datos][FCS]   ← trama (L2)
0101100110…                                  ← bits (L1)
```

Por eso un dispositivo de capa 3 (un *router* o un cortafuegos L3/L4) ve
direcciones y puertos pero no el contenido HTTP, y por eso con TLS ni
siquiera un WAF ve el contenido si no termina él mismo la conexión cifrada.

### Tabla de equivalencias

| OSI (7 capas) | TCP/IP (4 capas) | Unidad de datos | Protocolos | Ataques citados | Defensas |
|:--|:--|:--|:--|:--|:--|
| 7 Aplicación · 6 Presentación · 5 Sesión | **Aplicación** | Datos (mensajes) | HTTP/HTTPS, DNS, SSH, SMTP, TLS, APIs REST, JWT | Inyección SQL, XSS (ver [defensas](#/asignaturas/foundations/temas/defense-architecture)) | **WAF**, **proxy inverso** |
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

:::precision Cuántas capas tiene TCP/IP y dónde va TLS
- El material usa el modelo **TCP/IP de 4 capas** (RFC 1122: aplicación,
  transporte, internet y acceso a la red). Muchos libros usan un modelo
  híbrido de **5 capas**, que separa enlace y física. Las dos versiones son
  correctas; lo importante es la correspondencia con OSI.
- **TLS** no encaja limpiamente en OSI: cifra los datos de la aplicación y
  viaja sobre TCP. Se suele situar entre transporte y aplicación (capas 5-6
  de OSI) y, en TCP/IP, dentro de la capa de aplicación. Por eso la tabla lo
  pone en «aplicación».
- **ARP** trabaja entre la capa 2 y la 3: traduce direcciones IP (L3) a MAC
  (L2) y sus mensajes viajan en tramas Ethernet, no en paquetes IP. Se
  considera de capa 2 a efectos de ataques y defensas.
:::

Cómo se configuran estas defensas se trata en las unidades de redes:
[diseño de redes seguras](#/asignaturas/network-system-hardening/temas/redes-seguras)
y [seguridad perimetral](#/asignaturas/network-system-hardening/temas/seguridad-perimetral).
