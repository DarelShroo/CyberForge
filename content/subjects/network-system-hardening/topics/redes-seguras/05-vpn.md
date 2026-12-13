## Redes privadas virtuales (VPN) y túneles

Una **VPN** construye una red privada sobre una red pública (Internet)
mediante un **túnel** cifrado. El equipo conectado recibe una dirección de
la red interna y se comporta como un equipo más de ella, con sus permisos y
políticas. Es la solución de Mari Carmen para unir su nueva oficina con la
sede (criterio e del RA4) sin pagar un enlace dedicado.

### Tipos

| Tipo | Uso |
|:--|:--|
| **Acceso remoto** (cliente-red) | Teletrabajo y empleados en itinerancia |
| **Sede a sede** (red-red) | Unir oficinas: los *routers*/cortafuegos de cada sede crean el túnel y los equipos no necesitan cliente |

> **Nota de actualización (pág. 17).** El material dice que el acceso
> remoto «usa PPP». Así funcionaban PPTP y L2TP; las VPN actuales (IPsec
> IKEv2, OpenVPN, WireGuard) no usan PPP. **PPTP está roto** y no debe usarse.

### Tunelización

Consiste en **encapsular** un paquete (PDU) dentro de otro: se añade una
cabecera exterior para que el paquete viaje por Internet hasta el otro
extremo, que la retira y entrega el paquete original. Si además se **cifra**,
los nodos intermedios no ven el contenido.

### Protocolos

| Protocolo | Capa | Notas |
|:--|:--|:--|
| **IPsec** | 3 (red) | **AH** (integridad y autenticación) y **ESP** (además, cifrado). Modo **transporte** (entre equipos) o **túnel** (entre *gateways*). Claves con **IKEv2**. Protege cualquier protocolo sin cambiar las aplicaciones |
| **TLS** (OpenVPN, SSL VPN) | 4-7 | Atraviesa NAT y cortafuegos con facilidad (TCP/UDP 443) |
| **WireGuard** | 3 | Moderno, código pequeño, criptografía fija (Curve25519, ChaCha20); en el núcleo Linux desde 5.6 |
| **SSH** | 7 | Túneles puntuales (`ssh -L`, `-R`, `-D`) para un servicio concreto |

Servicios de seguridad de IPsec: control de acceso (también con PKI),
integridad, autenticación del origen, confidencialidad y protección contra
repeticiones. IPsec era obligatorio en IPv6; desde 2011 (RFC 6434) es
recomendado.

> **Nota (pág. 19).** El material dice que TLS y SSH operan «en la capa de
> transporte (capas OSI 4 a 7)». TLS y SSH funcionan **sobre** la capa de
> transporte (TCP); la idea correcta es que protegen aplicaciones concretas,
> mientras que IPsec protege todo el tráfico IP.

### Ventajas e inconvenientes

| Ventajas | Inconvenientes |
|:--|:--|
| Barata: usa Internet | Depende de la conexión y del caudal del ISP |
| Confidencialidad e integridad en un canal inseguro | Gestión de claves y autenticación laboriosa |
| El cliente queda sujeto a las políticas corporativas | Más carga de CPU por el cifrado |
| Acceso desde cualquier lugar | Un equipo remoto comprometido entra en la red interna |

Buenas prácticas: **MFA** para la VPN de acceso remoto, parches del
concentrador (objetivo frecuente de ataques), mínimo acceso a la red interna
tras conectar (o ZTNA, BRS01), registro de conexiones y evitar el *split
tunneling* si se necesita inspeccionar todo el tráfico.

```bash
ssh -N -L 15432:bd-sede.interna:5432 admin@vpn.empresa.es   # túnel SSH puntual
wg show                                                     # estado de WireGuard
```
