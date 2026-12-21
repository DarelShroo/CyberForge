## Capa a capa: función, amenazas, diagnóstico y defensas

Para cada capa OSI se indica su **función**, los **protocolos**, la **unidad
de información** (PDU), las **amenazas habituales**, las **herramientas de
diagnóstico** y las **defensas aplicables**. Cuando algo falla en una red,
el diagnóstico se hace **de abajo arriba**: no tiene sentido revisar el DNS
si el cable está desconectado.

### Capa 7 · Aplicación

- **Función**: ofrecer los servicios de red a las aplicaciones del usuario
  (web, correo, nombres, administración remota).
- **Protocolos**: HTTP/HTTPS, DNS, SSH, SMTP (y IMAP/POP3), FTP, SNMP, APIs
  REST.
- **Unidad**: datos o mensajes.
- **Amenazas**: inyección SQL, XSS, robo de sesión, *phishing*, abuso de
  API, envenenamiento o secuestro de DNS, fuerza bruta contra logins.
- **Diagnóstico**: `curl -I`/`curl -v` (HTTP), `dig`, `host`, `nslookup`
  (DNS), `ssh -v` (SSH), las herramientas de desarrollo del navegador (F12).
- **Defensas**: WAF, proxy inverso, validación de entradas, MFA, DNSSEC,
  filtrado de correo (SPF, DKIM, DMARC).

### Capa 6 · Presentación

- **Función**: representar los datos de forma que ambos extremos los
  entiendan: codificación de caracteres (UTF-8), formatos (JSON, XML),
  compresión y cifrado.
- **Protocolos y formatos**: TLS (en parte), MIME, JSON, XML, ASN.1 (el
  formato de los certificados X.509).
- **Unidad**: datos.
- **Amenazas**: errores de deserialización (objetos maliciosos que el
  servidor reconstruye), ataques con codificaciones (doble codificación URL
  para esquivar filtros), cifrado débil o mal configurado.
- **Diagnóstico**: `openssl s_client` (cifrado), `base64 -d`, `xxd`,
  CyberChef.
- **Defensas**: configuración TLS moderna (TLS 1.2/1.3), bibliotecas de
  deserialización seguras, normalizar la codificación antes de validar.

### Capa 5 · Sesión

- **Función**: abrir, mantener y cerrar el diálogo entre dos aplicaciones.
- **Protocolos**: RPC, NetBIOS, SMB (en parte); la gestión de sesión de una
  web (cookies) se implementa hoy en la capa de aplicación.
- **Unidad**: datos.
- **Amenazas**: secuestro de sesión (*session hijacking*), fijación de
  sesión, sesiones que no caducan.
- **Diagnóstico**: inspección de cookies en el navegador, registros de la
  aplicación.
- **Defensas**: identificadores de sesión aleatorios, cookies `Secure`,
  `HttpOnly` y `SameSite`, caducidad por inactividad, regenerar la sesión al
  iniciar sesión.

### Capa 4 · Transporte

- **Función**: llevar los datos de un proceso a otro (identificados por
  **puertos**), con o sin garantía de entrega.
- **Protocolos**: **TCP** (orientado a conexión: saludo SYN, SYN-ACK, ACK;
  reenvía lo perdido) y **UDP** (sin conexión ni reenvío: DNS, VoIP,
  WireGuard).
- **Unidad**: **segmento** (TCP) o **datagrama** (UDP).
- **Amenazas**: SYN Flood, UDP Flood, escaneo de puertos, secuestro de
  conexiones TCP.
- **Diagnóstico**: `ss -tulpn` (qué escucha), `nc -zv IP PUERTO` (si un
  puerto responde), `nmap` (escaneo autorizado), `tcpdump`.
- **Defensas**: firewall *stateful*, SYN cookies, limitación de conexiones,
  IDS/IPS, cerrar puertos que no se usan.

### Capa 3 · Red

- **Función**: direccionar los equipos (direcciones IP) y **encaminar** los
  paquetes entre redes distintas.
- **Protocolos**: **IPv4**, **IPv6**, **ICMP** (*ping* y mensajes de
  error), **IPsec**, protocolos de enrutamiento (OSPF, BGP).
- **Unidad**: **paquete**.
- **Amenazas**: suplantación de IP (*IP spoofing*), escaneo de red,
  inundación ICMP, secuestro de rutas (BGP), enrutamiento accidental entre
  redes que deberían estar aisladas.
- **Diagnóstico**: `ip -brief address show`, `ip route show`,
  `ping -c 3`, `traceroute`, `tracepath`, `mtr`, `nmap -sn`.
- **Defensas**: ACL en *routers*, cortafuegos, segmentación (LAN, DMZ,
  subredes), VPN (IPsec, WireGuard), filtrado antisuplantación (uRPF),
  desactivar el reenvío IP donde no hace falta.

### Capa 2 · Enlace de datos

- **Función**: entregar tramas entre equipos de la **misma red local**,
  identificados por su dirección **MAC**, y detectar errores de transmisión.
- **Protocolos**: **Ethernet** (IEEE 802.3), **Wi-Fi** (IEEE 802.11),
  **ARP**, **VLAN** (802.1Q), **802.1X**, PPP.
- **Unidad**: **trama**.
- **Amenazas**: suplantación ARP (*ARP spoofing*) para hacer de
  intermediario, desbordamiento de la tabla CAM del *switch* (*MAC
  flooding*), salto de VLAN (*VLAN hopping*), suplantación de MAC, puntos de
  acceso wifi falsos, *sniffing* en modo promiscuo.
- **Diagnóstico**: `ip neigh` (tabla ARP), `arp-scan --localnet`,
  `tcpdump -e` (muestra las MAC), `ip -brief link`.
- **Defensas**: VLAN, **802.1X**, **Port Security**, **Dynamic ARP
  Inspection (DAI)**, DHCP Snooping, WPA3.

### Capa 1 · Física

- **Función**: transmitir los **bits** por el medio: cable de cobre, fibra
  óptica u ondas de radio.
- **Elementos**: cables, conectores, tarjetas de red, repetidores, la parte
  de radio de Wi-Fi.
- **Unidad**: **bit**.
- **Amenazas**: acceso físico al armario de red, pinchazo del cable (TAP),
  inhibidores de frecuencia (*jamming*), corte de cable, robo de equipos.
- **Diagnóstico**: LED de enlace, `ip -brief link` (UP/DOWN),
  `ethtool eth0` (velocidad, dúplex), probadores de cable.
- **Defensas**: **seguridad física** (armarios cerrados, control de acceso a
  salas), cableado protegido, SAI, redundancia de enlaces.

### Tabla comparativa completa

:::referencia Las siete capas
| Capa OSI | TCP/IP | PDU | Protocolos | Amenazas | Diagnóstico | Defensas |
|:--|:--|:--|:--|:--|:--|:--|
| 7 Aplicación | Aplicación | Datos | HTTP/HTTPS, DNS, SSH, SMTP | SQLi, XSS, *phishing*, fuerza bruta | `curl`, `dig`, F12 | WAF, proxy inverso, MFA |
| 6 Presentación | Aplicación | Datos | TLS, JSON, XML, ASN.1 | Deserialización, codificaciones, cifrado débil | `openssl s_client`, `base64` | TLS moderno, librerías seguras |
| 5 Sesión | Aplicación | Datos | RPC, SMB, sesiones web | Secuestro y fijación de sesión | Cookies, registros | Cookies seguras, caducidad |
| 4 Transporte | Transporte | Segmento / datagrama | TCP, UDP | SYN/UDP Flood, escaneo | `ss`, `nc -zv`, `nmap` | FW *stateful*, IDS/IPS |
| 3 Red | Internet | Paquete | IPv4, IPv6, ICMP, IPsec | *IP spoofing*, rutas | `ip route`, `ping`, `traceroute` | ACL, segmentación, VPN |
| 2 Enlace | Acceso a la red | Trama | Ethernet, Wi-Fi, ARP, VLAN, 802.1X | ARP spoofing, MAC flooding, VLAN hopping | `ip neigh`, `arp-scan`, `tcpdump -e` | 802.1X, Port Security, DAI, WPA3 |
| 1 Física | Acceso a la red | Bit | Cable, fibra, radio | Acceso físico, *jamming* | LED, `ethtool` | Seguridad física |
:::
