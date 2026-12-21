## Tipos de red y tecnologías

### Por alcance

| Tipo | Nombre | Alcance | Ejemplo |
|:--|:--|:--|:--|
| **PAN** | *Personal Area Network* | Unos metros, alrededor de una persona | Móvil con auriculares Bluetooth y reloj |
| **LAN** | *Local Area Network* | Un edificio o una planta | La red cableada de un aula o una oficina |
| **WLAN** | *Wireless LAN* | Como una LAN, sin cables | La Wi-Fi de la oficina |
| **MAN** | *Metropolitan Area Network* | Una ciudad | Fibra que une las sedes de un ayuntamiento |
| **WAN** | *Wide Area Network* | Países y continentes | Internet; la red que une las sedes de una empresa |

### Por función

| Tipo | Qué es | Para qué en seguridad |
|:--|:--|:--|
| **VLAN** | Red **lógica** separada dentro del mismo conmutador físico | **Segmentar**: separar usuarios, servidores, invitados e IoT sin cableado nuevo |
| **DMZ** | Zona intermedia entre Internet y la red interna | Alojar los servicios públicos (web, correo) sin exponer la red interna |
| **VPN** | Túnel **cifrado** sobre una red no confiable | Teletrabajo y unión de sedes con confidencialidad e integridad |

La [segmentación](#/biblioteca/conceptos/segmentacion-red) limita el
movimiento lateral: un atacante que entra en la red de invitados no debería
llegar a los servidores.

### Tecnologías de enlace

**Ethernet (IEEE 802.3)** es la red cableada: tramas con MAC de origen y de
destino, cable de par trenzado o fibra, velocidades de 100 Mb/s a cientos
de Gb/s. Los conmutadores reenvían cada trama según su
[tabla CAM](#/biblioteca/conceptos/tabla-cam).

**Wi-Fi (IEEE 802.11)** es la red inalámbrica. Sus generaciones se conocen
por nombre comercial: 802.11n (Wi-Fi 4), 802.11ac (Wi-Fi 5), 802.11ax
(Wi-Fi 6 y 6E) y 802.11be (Wi-Fi 7). Al viajar por el aire, **cualquiera en
alcance puede capturar** las tramas: la protección depende del cifrado.

| | WPA2 | WPA3 |
|:--|:--|:--|
| Año | 2004 | 2018 |
| Cifrado | AES-CCMP | AES-CCMP/GCMP |
| Autenticación personal | PSK: clave compartida | **SAE**: intercambio que resiste el diccionario fuera de línea |
| Ataque típico | Capturar el saludo de 4 vías (o el PMKID) y probar contraseñas fuera de línea | Mucho más difícil; hubo fallos en implementaciones tempranas (*Dragonblood*, 2019) |
| Tramas de gestión protegidas (PMF) | Opcionales | Obligatorias: frena la desautenticación forzada |
| Redes abiertas | Sin cifrado | *Enhanced Open* (OWE): cifradas aunque no tengan contraseña |

Ambas tienen modo **Enterprise**, con autenticación 802.1X individual
contra un servidor RADIUS, en lugar de una clave común.

:::ampliacion 802.1Q: cómo viaja una VLAN
Cuando varias VLAN comparten un enlace entre conmutadores (enlace
*troncal* o *trunk*), cada trama lleva una **etiqueta 802.1Q** de 4 bytes
insertada tras las MAC. Contiene el **identificador de VLAN** (VID) de 12
bits: 4.096 valores, de los que 0 y 4.095 están reservados, así que hay
**4.094 VLAN** utilizables. Los puertos de acceso (los de los equipos)
quitan y ponen la etiqueta; el equipo final no la ve. Un ataque clásico, el
*VLAN hopping* por doble etiquetado, aprovecha troncales mal configurados.
:::

### Las tres VPN más usadas

| | WireGuard | IPsec | OpenVPN |
|:--|:--|:--|:--|
| Capa | Red (L3), sobre UDP | Red (L3) | Usa TLS; sobre UDP o TCP |
| Puerto habitual | UDP 51820 | UDP 500 y 4500 (IKEv2), protocolo ESP | UDP/TCP 1194 |
| Criptografía | Fija y moderna: Curve25519, ChaCha20-Poly1305, BLAKE2s | Negociable (IKEv2, AES-GCM…) | Negociable (TLS) |
| Tamaño del código | Muy pequeño, en el kernel de Linux desde la 5.6 | Grande y complejo | Medio |
| Uso típico | Acceso remoto y sedes, sencillo y rápido | Sedes entre cortafuegos de distintos fabricantes; estándar de la industria | Acceso remoto; atraviesa casi cualquier cortafuegos por TCP 443 |
