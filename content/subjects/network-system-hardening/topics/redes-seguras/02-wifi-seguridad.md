## Seguridad wifi: protocolos, ataques y configuración

### Por qué el filtrado MAC no protege

La lista de MAC permitidas se evade **copiando la MAC** de un cliente
autorizado (que viaja en claro en cada trama) con `macchanger` o
`ip link set dev wlan0 address …`. Es lo que pide demostrar la tarea oficial.
Puede servir como inventario o freno menor, nunca como control de acceso.

### Protocolos de cifrado

| Protocolo | Año | Cifrado | Estado |
|:--|:--|:--|:--|
| **WEP** | 1999 | RC4 con IV de 24 bits | **Roto**: la clave se obtiene en minutos capturando suficientes paquetes |
| **WPA** | 2003 | **TKIP** (RC4 con clave por paquete), solución provisional | **Obsoleto**: TKIP está desaprobado desde 2012 |
| **WPA2** | 2004 | **AES-CCMP** | Aceptable con contraseña larga y parches (KRACK, 2017) |
| **WPA3** | 2018 | AES con **SAE** (*Dragonfly*) y PMF obligatorio | **Recomendado** |

> **Correcciones del material (págs. 9-10).** WPA3 es *Wi-Fi Protected
> Access **3*** (no «2»). El material afirma que «WPA y WPA2/3 se consideran
> seguros»: WPA con TKIP ya no lo es y no debe usarse. Y la frase «basta con
> conseguir una cantidad suficiente de paquetes» se refiere a **WEP**: en
> WPA/WPA2-PSK hace falta un ataque de **diccionario o fuerza bruta** sobre el
> *handshake*.

**Personal (PSK) frente a Enterprise**:

- **WPA2-PSK**: una contraseña compartida. Quien captura el **4-way
  handshake** (o el PMKID) puede probar contraseñas **sin conexión**: la
  defensa es una frase larga y aleatoria. Todos los usuarios comparten clave
  y cambiarla afecta a todos.
- **WPA3-SAE**: el intercambio SAE impide el ataque de diccionario sin
  conexión y da secreto hacia adelante.
- **WPA2/WPA3-Enterprise (802.1X)**: cada usuario o equipo se autentica
  contra un servidor **RADIUS** (BRS04) con sus credenciales o un certificado
  (EAP-TLS); la clave de sesión es distinta para cada uno. Es lo adecuado en
  una empresa.

### WPS

*Wi-Fi Protected Setup* permite unirse con un **PIN de 8 dígitos**. El PIN se
valida en dos mitades (10⁴ + 10³ combinaciones), así que se rompe por fuerza
bruta en horas (**Reaver**), y algunos fabricantes son vulnerables a
*Pixie Dust* (segundos). **Desactivar WPS**.

### Ataques

| Ataque | Descripción | Mitigación |
|:--|:--|:--|
| ***Man in the middle*** | Un usuario de la red intercepta el tráfico (suplantación ARP/DHCP) | Aislamiento de clientes, cifrado extremo a extremo (TLS) |
| **AP falso / *evil twin*** | AP con el mismo SSID para que se conecten a él | 802.1X con validación del certificado del servidor; WIDS |
| **Desautenticación** | Tramas *deauth* falsas que desconectan a los clientes (y fuerzan un nuevo *handshake* que capturar) | **PMF** (802.11w), obligatorio en WPA3 |
| **Denegación de servicio** | Saturar el canal o el AP | Detección (WIDS), redundancia |
| **Fuerza bruta del PSK / WPS** | Diccionario sobre el *handshake*; PIN WPS | Frase larga; WPA3-SAE; sin WPS |

### Configuración segura de un AP (criterio d del RA4)

1. Cambiar la contraseña de administración y **actualizar el firmware**.
2. **WPA3** (o WPA2/WPA3 de transición); en empresa, **Enterprise** con RADIUS.
3. Frase de paso larga y única; **WPS desactivado**.
4. **PMF** activado; administración solo desde la red cableada, nunca desde
   la wifi de invitados ni desde Internet.
5. **Red de invitados** separada (otra VLAN), con aislamiento de clientes.
6. Potencia ajustada al área que hay que cubrir.
