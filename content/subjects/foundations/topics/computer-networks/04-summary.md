## Resumen, errores frecuentes y glosario

### Resumen

- Por alcance: **PAN**, **LAN**, **WLAN**, **MAN**, **WAN**. Por función: **VLAN**
  (segmentación lógica), **DMZ** (servicios públicos) y **VPN** (túnel
  cifrado).
- **Ethernet** es IEEE 802.3; **Wi-Fi**, IEEE 802.11. **WPA3** sustituye la
  clave compartida de WPA2 por **SAE**, que resiste el diccionario fuera de
  línea. **802.1Q** etiqueta las tramas con un VID de 12 bits.
- VPN: **WireGuard** (sencilla, moderna), **IPsec** (estándar entre
  fabricantes) y **OpenVPN** (sobre TLS).
- Modos de VirtualBox: **NAT** (sale, aislada), **red NAT** (sale, VM juntas),
  **puente** (expuesta a la LAN), **red interna** (solo VM) y
  **solo-anfitrión** (VM y anfitrión, sin Internet).
- **Dual-homed**: Kali con NAT (`eth0`, ruta por defecto por `10.0.2.2`) y
  solo-anfitrión (`eth1`, `192.168.56.0/24`); la diana, con un único
  adaptador solo-anfitrión.
- Solo la interfaz NAT debe dar la **ruta por defecto**.

### Errores frecuentes

| Error | Corrección |
|:--|:--|
| Poner la diana vulnerable en modo puente «para que Kali la vea» | Solo-anfitrión: Kali la ve igual y la LAN no |
| Pensar que en NAT las VM se ven entre sí | Cada VM en NAT tiene su propio NAT; para verse, red NAT |
| Creer que solo-anfitrión aísla también del anfitrión | El anfitrión está en `192.168.56.1` |
| Dar a la diana un segundo adaptador NAT «para actualizarla» | La diana no sale nunca; se actualiza antes, fuera del laboratorio, o no se actualiza |
| No mirar la tabla de rutas | `ip route show`: una sola `default`, por `eth0` |
| Confundir WPA2 y WPA3 «porque las dos usan AES» | La diferencia está en el intercambio de autenticación (PSK frente a SAE) |
| Pensar que una VLAN cifra el tráfico | Una VLAN separa; no cifra |

### Glosario

Las definiciones están en la [biblioteca de conceptos](#/biblioteca):

[DMZ](#/biblioteca/conceptos/dmz) · [Dual-homed](#/biblioteca/conceptos/dual-homed) · [Ethernet](#/biblioteca/conceptos/ethernet) · [IPsec](#/biblioteca/conceptos/ipsec) · [LAN](#/biblioteca/conceptos/lan) · [Modos de red de VirtualBox](#/biblioteca/conceptos/modos-red-virtualbox) · [Ruta por defecto](#/biblioteca/conceptos/ruta-por-defecto) · [VLAN](#/biblioteca/conceptos/vlan) · [VPN](#/biblioteca/conceptos/vpn) · [WAN](#/biblioteca/conceptos/wan) · [WireGuard](#/biblioteca/conceptos/wireguard) · [WPA3](#/biblioteca/conceptos/wpa3)

### Relación con otros temas

- [Direccionamiento IP](#/asignaturas/foundations/temas/ip-addressing): de
  dónde salen `/24`, la dirección de red y la de difusión.
- [Diagnóstico de red](#/asignaturas/foundations/temas/network-diagnostics):
  las órdenes para comprobar interfaces, rutas y conectividad.
- [Laboratorio aislado y OPSEC](#/asignaturas/foundations/temas/isolated-lab-opsec):
  reenvío IP, modo promiscuo y demás controles.
