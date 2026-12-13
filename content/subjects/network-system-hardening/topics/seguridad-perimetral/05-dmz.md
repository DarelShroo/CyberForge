## DMZ (zona desmilitarizada)

La **DMZ** es la capa de la red que aloja los servicios **expuestos al
exterior**. Está separada del resto de la red corporativa porque se conecta a
redes no confiables (normalmente Internet): es la superficie con más
probabilidad de sufrir ataques, así que es donde más hay que **reducir la
superficie de exposición**. Los flujos **desde la DMZ hacia la red interna**
se controlan con un cortafuegos: si un servidor de la DMZ cae, el atacante no
debe poder saltar desde él al interior.

Puede haber **varias DMZ** con distintos niveles de seguridad; el nivel marca
las reglas para pasar de una red de menor seguridad a otra de mayor. La guía
**CCN-STIC-811** (interconexión en el ENS) describe los dispositivos de
protección perimetral (DPP) para estas interconexiones.

### Uno o dos cortafuegos

- **Un cortafuegos con tres patas** (Internet, DMZ, red interna): más barato,
  pero un único punto de fallo; si se compromete, cae todo.
- **Dos cortafuegos en serie**: el externo controla la entrada a la DMZ y el
  interno el paso de la DMZ a la red interna, con la comunicación entre ambos
  limitada. Un atacante tiene que comprometer **los dos** sin ser detectado
  por las medidas de la DMZ.

Para que no caigan con el mismo vector de ataque, conviene la
**biodiversidad**: cortafuegos de **distinto fabricante**, distinto
*software*, distinta configuración y, si es posible, distintos
administradores. Lo importante no es que sean los más baratos ni los más
rápidos, sino que **no compartan vulnerabilidades**.

### Servicios típicos de la DMZ

| Servicio | Observaciones |
|:--|:--|
| **Proxy** | Filtra el tráfico de entrada y salida; el cortafuegos autoriza los accesos al proxy y el proxy, todos los paquetes |
| **Web** | HTTP/HTTPS: solo la capa de presentación; la base de datos, dentro |
| **Transferencia de ficheros** | SFTP/FTPS o SSH, nunca FTP en claro |
| **DNS** | El DNS público de la empresa (no el interno de la red corporativa) |
| **Concentrador VPN** | Punto de entrada del acceso remoto y de las sedes |

Un servicio interno (directorio activo, ficheros, impresión, intranet) **no**
va en la DMZ: no se ofrece al exterior.

### Arquitectura segura de una DMZ

1. **Protección perimetral**: cortafuegos, anti-DDoS, proxy inverso, IPS/IDS,
   WAF. No debe ser posible llegar a un servicio de la DMZ sin atravesarlos.
2. **Servicios propios de la DMZ**, bastionados y con parches al día.
3. **Protección de la red interna** con cortafuegos internos, de distinto
   fabricante que el perimetral.

### Ejemplo: reglas del cortafuegos de una DMZ

En la DMZ solo hay un servidor web. Hay que permitir la web desde el exterior
y desde la red interna, DNS y NTP desde el servidor web hacia los servidores
internos, y bloquear el resto del tráfico hacia la red interna:

| # | Origen | Destino | Protocolo/puerto | Acción |
|:-:|:--|:--|:--|:--|
| 1 | Cualquiera | Servidor web (DMZ) | TCP 80 | Permitir |
| 2 | Cualquiera | Servidor web (DMZ) | TCP 443 | Permitir |
| 3 | Servidor web | Servidores DNS internos | TCP/UDP 53 | Permitir |
| 4 | Servidor web | Servidor NTP interno | UDP 123 | Permitir |
| 5 | Cualquiera | Cualquiera | Cualquiera | **Denegar** (*deny-any*) |

Cada regla indica **IP de origen, IP de destino, protocolo y puerto**; la
última es la política. Con un cortafuegos con estado, las respuestas a estos
flujos se permiten solas. En el laboratorio aplicarás estas mismas reglas,
ampliadas, en el cortafuegos de host del servidor web.
