## Resumen y errores frecuentes

### Resumen

- **OSI** tiene 7 capas y **TCP/IP** 4: aplicación, presentación y sesión →
  aplicación; transporte → transporte; red → internet; enlace y física →
  acceso a la red.
- Cada capa encapsula lo de arriba con su cabecera: **datos → segmento →
  paquete → trama → bits**.
- Cada defensa ve unas capas: **WAF** (L7), **firewall stateful** e
  **IDS/IPS** (L4), **ACL**, segmentación y **VPN** (L3), **802.1X**, **Port
  Security** y **DAI** (L2), **seguridad física** (L1).
- Cada capa tiene sus herramientas de diagnóstico: de `ip link`/`ip neigh`
  (L1-L2) a `ip route`/`ping` (L3), `ss`/`nc` (L4) y `dig`/`curl` (L7).
- El diagnóstico se hace **de abajo arriba**.

### Errores frecuentes

| Error | Corrección |
|:--|:--|
| Decir que TCP/IP tiene «las mismas 7 capas que OSI» | TCP/IP agrupa: 4 capas (o 5 en el modelo híbrido) |
| Situar ARP en la capa 3 «porque usa direcciones IP» | Trabaja con tramas de la red local: a efectos de ataque y defensa es capa 2 |
| Pensar que un cortafuegos L3/L4 bloquea un XSS | El XSS va dentro del HTTP permitido: capa 7, WAF y código seguro |
| Buscar el fallo en el DNS sin comprobar antes la ruta por defecto | Se diagnostica de abajo arriba |
| Confundir segmento, paquete y trama | Segmento = L4, paquete = L3, trama = L2 |
| Bloquear todo ICMP «por seguridad» | Rompe el descubrimiento de MTU y el diagnóstico; se filtra por tipos |

### Relación con otros temas

- Qué hace cada defensa: [arquitectura de defensas](#/asignaturas/foundations/temas/defense-architecture).
- TLS, certificados y SSH a fondo: [PKI y TLS](#/asignaturas/foundations/temas/pki-tls)
  y [criptografía aplicada](#/asignaturas/foundations/temas/applied-cryptography).
- Redes, direccionamiento y herramientas de diagnóstico en la práctica:
  [redes informáticas](#/asignaturas/foundations/temas/computer-networks),
  [direccionamiento IP](#/asignaturas/foundations/temas/ip-addressing) y
  [diagnóstico de red en Linux](#/asignaturas/foundations/temas/network-diagnostics).
