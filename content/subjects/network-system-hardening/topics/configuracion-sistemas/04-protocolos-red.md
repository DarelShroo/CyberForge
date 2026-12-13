## Eliminación de protocolos de red innecesarios

**Caso práctico.** Un empleado de «Chocolates el Niño», aficionado a la
seguridad, descarga un escáner de puertos y avisa: hay puertos abiertos con
servicios configurados por defecto, muy fáciles de atacar. La contramedida
inicial: **cerrar el acceso** con los cortafuegos de red y local y pedir a
los administradores que **deshabiliten** lo que no se usa. Si un servicio
solo se usa internamente, se prohíbe ese protocolo en el resto de la red.

### Las comunicaciones se diseñan y se mantienen

- Desde el **diseño**, el **diagrama de arquitectura** indica los flujos de
  información entre componentes y los protocolos que usan. Con él, los
  administradores de redes y sistemas saben qué puertos deben estar abiertos
  y entre qué equipos.
- El diagrama se **actualiza** con cada cambio de arquitectura o de
  componentes.
- Los cortafuegos se **monitorizan**: una comunicación no prevista (o un
  intento) se analiza y se resuelve como **incidente** o como **falso
  positivo** (por ejemplo, un equipo mal configurado).
- Los protocolos innecesarios se eliminan **en la red** (cortafuegos de red)
  **y en el sistema** (cortafuegos local y desactivando el protocolo).

### IPv6 sin usar, pero activo

IPv6 suele estar **activo por defecto** en equipos y redes aunque no se use.
Los atacantes lo aprovechan: se conoce poco, y muchos servicios escuchan
también en IPv6 sin que nadie lo haya revisado (ni filtrado). **Si no se
usa, se desactiva**; si se usa, se filtra igual que IPv4.

### NAT no es una medida de seguridad

La escasez de direcciones IPv4 se resolvió con **NAT**, que se ha convertido
en un punto crítico de configuración. Pero NAT **no se concibió como
mecanismo de seguridad**: solo oculta la infraestructura, y los atacantes lo
saben y usan otras técnicas para descubrirla. La protección la dan las
**reglas del cortafuegos**, no la traducción de direcciones.

### ICMP con criterio

ICMP sirve para el diagnóstico (ping, traceroute) y para el **descubrimiento
de red** de un atacante. La respuesta no es bloquearlo entero:

| Tipo ICMP | Decisión habitual |
|:--|:--|
| `echo-request` (ping) | Solo desde **IP controladas** (monitorización, administración) |
| `timestamp-request`, `address-mask-request` | Descartar: solo dan información |
| `redirect` | Descartar en servidores: permite desviar rutas |
| `destination-unreachable` (incluido *fragmentation needed*) | **Permitir**: sin él falla el descubrimiento de MTU y las conexiones se cuelgan |
| `time-exceeded` | Permitir (traceroute, diagnóstico de bucles) |

Ejemplo con nftables:

```text
nft add rule inet filtro entrada ip saddr 10.99.0.0/24 icmp type echo-request accept
nft add rule inet filtro entrada icmp type { echo-request, timestamp-request, address-mask-request } drop
```

### Otros protocolos que sobran a menudo

- **DHCP** en una red con **direccionamiento estático**: un servidor DHCP
  no autorizado (*rogue*) puede repartir una puerta de enlace falsa.
- **NetBIOS/LLMNR/mDNS** en redes Windows que usan DNS: permiten el
  envenenamiento de nombres (ataques tipo Responder).
- **SMBv1**, **SNMPv1/v2c** (comunidades en claro), **UPnP** en servidores.
- **ARP** no se puede eliminar en IPv4 (es imprescindible), pero se protege:
  entradas estáticas en equipos críticos, *Dynamic ARP Inspection* en los
  conmutadores.
