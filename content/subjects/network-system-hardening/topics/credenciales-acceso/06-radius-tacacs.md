## Protocolos AAA: RADIUS, DIAMETER y TACACS+

**AAA** son las siglas de **autenticación** (quién eres), **autorización**
(qué puedes hacer) y **contabilidad** (*accounting*: qué hiciste y cuánto
tiempo). Un servidor AAA centraliza estas decisiones para routers, *switches*,
puntos de acceso wifi, VPN y portales cautivos.

| Protocolo | Uso |
|:--|:--|
| **RADIUS** | Acceso a la red (wifi, VPN, 802.1X, portales cautivos) |
| **DIAMETER** | Evolución de RADIUS, sobre todo en redes de operadores móviles (4G/5G) |
| **TACACS+** | Administración de dispositivos de red (quién entra al *router* y qué órdenes ejecuta) |
| **EAP** | Marco de métodos de autenticación que viaja dentro de 802.1X y RADIUS (EAP-TLS, PEAP…) |
| **LDAP** | Acceso al directorio donde suelen estar las cuentas (no es AAA, pero RADIUS lo consulta) |

### RADIUS

*Remote Authentication Dial-In User Service* (1991, RFC 2865/2866). Piezas:

- **Cliente/usuario**: quien quiere conectarse.
- **NAS** (*Network Access Server*): el AP, *switch* o concentrador VPN. Es el
  **cliente RADIUS**: reenvía la petición al servidor.
- **Servidor RADIUS** (p. ej. **FreeRADIUS**): comprueba las credenciales y
  responde `Access-Accept` (con atributos: VLAN, tiempo…) o `Access-Reject`.

El NAS y el servidor comparten un **secreto** (*shared secret*), configurado en
ambos. Puertos **UDP 1812** (autenticación) y **1813** (contabilidad).

**Debilidades**:

- Va sobre **UDP** y solo se identifica al NAS por su IP y el secreto
  compartido: un secreto débil permite suplantar a un NAS o descifrar
  contraseñas capturadas.
- Solo se oculta la **contraseña**; el resto de atributos viaja **en claro**.
- La protección se basa en **MD5**. En 2024 se publicó **BlastRADIUS**
  (CVE-2024-3596): un atacante en el camino puede convertir un `Access-Reject`
  en `Access-Accept` aprovechando colisiones de MD5. Mitigación:
  **exigir el atributo Message-Authenticator** en todos los paquetes
  (`require_message_authenticator = yes` en FreeRADIUS) y, mejor, transportar
  RADIUS sobre **TLS** (**RadSec**, RFC 6614) o por una red de gestión aislada.

### DIAMETER

Basado en RADIUS con mejoras: transporte fiable (**TCP o SCTP**), **TLS/IPsec**
para proteger todo el tráfico, notificación de errores, modelos con y sin
estado, mejor soporte de *roaming*, y compatibilidad de transición con RADIUS
(mediante pasarelas: los mensajes no son iguales).

### TACACS+

Creado por **Cisco**, está publicado como **RFC 8907** (2020) y lo soportan
otros fabricantes y servidores libres (p. ej. `tac_plus`).

> **Corrección del material (pág. 25).** El material dice que TACACS es
> «específico de tecnología CISCO» y que hacen falta equipos de esa marca.
> TACACS+ nació en Cisco, pero hoy es un estándar documentado que implementan
> muchos fabricantes (Juniper, Arista, Fortinet…).

Frente a RADIUS: usa **TCP 49**, **cifra todo el cuerpo** del paquete (no solo
la contraseña) y **separa** autenticación, autorización y contabilidad, lo que
permite autorizar **orden a orden** a los administradores de red. Por eso se
usa para la administración de dispositivos, y RADIUS para el acceso de
usuarios a la red.

### FreeRADIUS en la práctica (Debian)

| Fichero | Contenido |
|:--|:--|
| `/etc/freeradius/3.0/clients.conf` | Clientes NAS: `client nombre { ipaddr = … secret = … }` |
| `/etc/freeradius/3.0/mods-config/files/authorize` | Cuentas locales: `ana Crypt-Password := "$6$…"` |

```bash
freeradius -XC                    # valida la configuración
freeradius -X                     # primer plano con depuración (Ctrl+C para salir)
radtest ana 'Clave' 127.0.0.1 0 <secreto>     # prueba como si fueras el NAS
```

En el **laboratorio** sanearás un servidor heredado: cuentas personales con
*hash*, eliminación de la cuenta compartida, un único NAS autorizado con
secreto aleatorio y `Message-Authenticator` obligatorio. La tarea oficial
(criterio e) pide además usarlo desde un *router* wifi o desde PAM
(`pam_radius_auth`) para autenticar inicios de sesión.
