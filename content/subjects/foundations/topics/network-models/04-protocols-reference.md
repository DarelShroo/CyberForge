## Referencia de protocolos

Ficha rápida de cada protocolo que pide el programa. «Puerto» indica el
puerto estándar cuando lo hay; los protocolos de capas 2 y 3 no usan
puertos.

:::referencia Protocolos de aplicación y transporte
| Protocolo | Capa OSI · TCP/IP | Puerto | Para qué sirve | Riesgo típico | Defensa |
|:--|:--|:--|:--|:--|:--|
| **HTTP** | 7 · Aplicación | TCP 80 | Web sin cifrar | Todo viaja en claro: credenciales, cookies | Redirigir a HTTPS, HSTS |
| **HTTPS** | 7 · Aplicación | TCP 443 | HTTP dentro de TLS | Certificado falso o caducado aceptado por el usuario | Certificados válidos, HSTS |
| **DNS** | 7 · Aplicación | UDP/TCP 53 | Traducir nombres a direcciones IP | Respuestas falsificadas, secuestro de dominios, túneles DNS | DNSSEC, resolvers de confianza, DoT/DoH |
| **SSH** | 7 · Aplicación | TCP 22 | Administración remota y transferencia cifradas | Fuerza bruta de contraseñas, claves privadas expuestas | Claves Ed25519, sin login de root, MFA |
| **SMTP** | 7 · Aplicación | TCP 25 (entre servidores), 587 (envío) | Enviar correo | Suplantación del remitente, *spam*, retransmisión abierta | SPF, DKIM, DMARC, STARTTLS |
| **TLS** | 5-6 · Aplicación | — (sobre TCP) | Cifrar y autenticar una conexión | Versiones antiguas (SSL, TLS 1.0/1.1), certificados mal validados | TLS 1.2/1.3, validación completa del certificado |
| **TCP** | 4 · Transporte | — | Entrega fiable y ordenada entre procesos | SYN Flood, escaneo de puertos | Firewall *stateful*, SYN cookies |
| **UDP** | 4 · Transporte | — | Envío rápido sin conexión | UDP Flood, amplificación (DNS, NTP) | Limitación de tasa, cerrar servicios UDP innecesarios |
:::

:::referencia Protocolos de red y de enlace
| Protocolo o elemento | Capa OSI · TCP/IP | Identificador | Para qué sirve | Riesgo típico | Defensa |
|:--|:--|:--|:--|:--|:--|
| **IPv4** | 3 · Internet | Dirección de 32 bits | Direccionar y encaminar paquetes | *IP spoofing*, escaneo | ACL, cortafuegos, uRPF |
| **IPv6** | 3 · Internet | Dirección de 128 bits | Lo mismo, con espacio de direcciones enorme | Redes con IPv6 activo «sin vigilar» | Mismas reglas de cortafuegos en IPv4 e IPv6, RA Guard |
| **ICMP** | 3 · Internet | Tipo y código | Mensajes de control: *ping*, «destino inalcanzable» | Inundación, reconocimiento, túneles | Filtrar por tipos, sin bloquear el ICMP necesario |
| **IPsec** | 3 · Internet | Protocolos ESP/AH, IKE en UDP 500/4500 | Cifrar y autenticar paquetes (VPN) | Configuración débil (algoritmos antiguos) | Suites modernas, autenticación con certificados |
| **Ethernet** (IEEE 802.3) | 2 · Acceso a la red | Dirección MAC | Tramas en la red cableada | MAC flooding, suplantación de MAC | Port Security, 802.1X |
| **Wi-Fi** (IEEE 802.11) | 1-2 · Acceso a la red | MAC + SSID | Tramas por radio | Puntos de acceso falsos, captura del saludo de WPA2 | WPA3, 802.1X (WPA-Enterprise) |
| **ARP** | 2 (entre 2 y 3) · Acceso a la red | IP → MAC | Averiguar la MAC de una IP de la red local | ARP spoofing (intermediario) | DAI, entradas estáticas en equipos críticos |
| **MAC** | 2 · Acceso a la red | 48 bits, p. ej. `08:00:27:3a:1b:2c` | Identificar la tarjeta de red en la red local | Suplantación, MAC duplicadas en VM clonadas | Port Security; regenerar la MAC al importar una VM |
| **VLAN** (802.1Q) | 2 · Acceso a la red | Etiqueta de 12 bits (VLAN ID 1-4094) | Varias redes lógicas sobre un mismo *switch* | VLAN hopping | No usar la VLAN nativa para datos, puertos de acceso fijos |
| **802.1X** | 2 · Acceso a la red | EAP + servidor RADIUS | Autenticar antes de dar acceso al puerto o a la wifi | Equipos sin 802.1X (impresoras) como puerta trasera | MAB controlado, VLAN de cuarentena |
:::

:::precision Ethernet y Wi-Fi ocupan dos capas
Ethernet y Wi-Fi definen tanto la capa **física** (señales, cables, radio)
como la de **enlace** (formato de trama, direcciones MAC). Por eso se citan
en ambas. La «dirección MAC» no es un protocolo: es el identificador de capa
2 que usan Ethernet y Wi-Fi.
:::

### Cómo usar la referencia en un diagnóstico

Ante un fallo de conectividad, se sube por las capas:

1. **Física y enlace**: ¿la interfaz está `UP`? ¿Hay entrada ARP del
   gateway (`ip neigh`)?
2. **Red**: ¿la IP y la máscara son correctas (`ip -brief a`)? ¿Hay ruta por
   defecto (`ip route`)? ¿Responde el gateway y una IP externa (`ping`)?
3. **Transporte**: ¿el servicio escucha (`ss -tulpn`)? ¿El puerto responde
   desde fuera (`nc -zv`)?
4. **Aplicación**: ¿se resuelve el nombre (`getent hosts`, `dig`)? ¿Qué
   contesta el servicio (`curl -I`)?

Si `ping 8.8.8.8` funciona pero `ping google.com` no, el problema está en el
DNS (aplicación), no en la red. Este método se desarrolla en el bloque 4.
