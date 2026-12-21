## Introducción

Cuando dos equipos se comunican, la información atraviesa varias **capas**:
cada una resuelve un problema (dar formato a los datos, elegir el servicio,
encaminar, transmitir bits) y añade su cabecera. Los modelos **OSI** (7
capas) y **TCP/IP** (4 capas) describen ese recorrido.

Para seguridad son un **mapa**. Cada ataque explota una capa concreta y cada
defensa protege unas capas y no otras: un cortafuegos L3/L4 no ve una
inyección SQL (capa 7) y un WAF no ve una suplantación ARP (capa 2). Saber
en qué capa trabaja una herramienta explica **qué puede ver y qué no**, y
qué orden de diagnóstico usar cuando algo falla.

### Conocimientos previos

- CIA+ANT y estados de la información
  ([tema 1](#/asignaturas/foundations/temas/security-fundamentals)).
- Firewall, WAF, IDS e IPS
  ([tema 2](#/asignaturas/foundations/temas/defense-architecture)).

### Ruta del tema

1. OSI y TCP/IP: equivalencias, encapsulación y dónde actúa cada defensa.
2. Capa a capa: función, protocolos, unidad de información, amenazas,
   herramientas de diagnóstico y defensas de cada una de las siete capas.
3. Referencia de protocolos: HTTP/HTTPS, DNS, SSH, SMTP, TLS, TCP, UDP,
   IPv4, IPv6, ICMP, IPsec, Ethernet, Wi-Fi, ARP, MAC, VLAN y 802.1X.
4. Resumen y errores frecuentes.

:::laboratorio
Las herramientas de diagnóstico que aparecen en cada capa (`ip`, `ping`,
`traceroute`, `ss`, `dig`, `curl`, `tcpdump`…) se practican en el bloque 4,
en el tema [diagnóstico de red en Linux](#/asignaturas/foundations/temas/network-diagnostics).
:::
