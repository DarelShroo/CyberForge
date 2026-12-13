## Configuración segura de cortafuegos, enrutadores y proxies

Los tres son los principales dispositivos de **protección perimetral**. Se
configuran para protegerse a **sí mismos** y a las redes que separan. Los
aspectos a revisar, aplicables a **cualquier** elemento del sistema:

| Aspecto | Ejemplos |
|:--|:--|
| Control de acceso | Administración solo desde la red de gestión y desde equipos concretos |
| Autenticación | Sin usuarios ni contraseñas por defecto; doble factor |
| Control de sesión | Tiempo de inactividad, límite de intentos |
| Configuración de servicios | Deshabilitar lo que no se usa; solo protocolos seguros |
| Mantenimiento | Actualizaciones, copias de la configuración |
| Certificación de seguridad del producto | Productos evaluados (p. ej. Common Criteria, catálogo CPSTIC del CCN) |
| Auditoría y gestión de eventos | Registro activado y enviado al SOC |
| Protección de las comunicaciones | Cifrado de la administración y de los registros |

Se colocan donde haya que **separar zonas**, sobre todo en el perímetro que
conecta con las redes de **menor confianza**. Un solo cortafuegos **no
basta**: antes era la única defensa perimetral; hoy se complementa con el
**proxy** (que además controla la navegación de los usuarios), el IDS/IPS,
el WAF, etc.

### Cortafuegos

Han evolucionado del único equipo que separaba «dentro» y «fuera» a los
cortafuegos en la **nube**, que difuminan el perímetro y controlan los
flujos hacia servicios externos. No solo están en el perímetro: también
separan la red **IT** de la **OT** (la OT es más crítica) y hay
**cortafuegos locales** en cada equipo.

Qué aportan:

- Impiden obtener información de los equipos y de los puertos abiertos de
  las capas internas.
- Controlan el acceso a IP y puertos internos y los **flujos de entrada y de
  salida**; las reglas de **salida** impiden conectar con IP y dominios
  maliciosos.
- Sus registros dan conocimiento de la red.
- Son el elemento principal de la **defensa en profundidad** y reducen la
  exposición.

Un cortafuegos **tradicional** trabaja en las capas **3 y 4** (IP y
puertos): detecta conexiones con **IP maliciosas**, pero no virus (no analiza
ficheros; los NGFW sí) ni phishing (no ve el contenido del correo).

El **cortafuegos local** complementa al de red: ¿para qué permitir un
protocolo en un equipo que no ofrece ese servicio? Debe estar **activado**
en todos los equipos.

Bastionado del propio cortafuegos (es un punto **crítico** y expuesto; sus
vulnerabilidades son de **parcheo prioritario**):

- Software **actualizado**, entre los primeros de la lista.
- Acceso de administración **segmentado**: solo desde ciertos equipos.
- **Doble factor** para los administradores.
- **Eliminar** usuarios y contraseñas **por defecto**.
- Eliminar los servicios de administración **no confiables** (HTTP, Telnet).
- **Auditorías** de seguridad periódicas.

### Auditoría: técnicas de evasión con nmap

Tras configurarlo, se **audita** si resiste las técnicas de evasión
(manualmente o con *scripts*). Solo en sistemas propios o con autorización.

| Técnica | Opción de nmap | Idea |
|:--|:--|:--|
| Señuelos | `-D RND:10` o `-D ip1,ip2,ME` | El escaneo parece venir de muchas IP |
| Proxies | `--proxies http://…` | Encadenar la conexión por proxies |
| IP de origen falsa | `-S <ip> -e <iface> -Pn` | Cambiar la IP de origen (las respuestas van a esa IP) |
| MAC falsa | `--spoof-mac 0` (aleatoria), fabricante o MAC concreta | Para capturar respuestas hay que usar una MAC **de la red** a la que se está conectado |
| Fragmentación | `-f` (fragmentos de 8 bytes), `-ff` (16), `--mtu 24` (múltiplo de 8) | Evade cortafuegos que no reensamblan los fragmentos |
| Longitud de datos | `--data-length 50` | Añade datos aleatorios a los paquetes |
| Cabeceras | `--ttl 13`, `--badsum` | Cada sistema responde distinto; con `--badsum` solo responde un equipo intermedio que no valida la suma |
| Puerto de origen | `-g 53` / `--source-port 53` | Aprovecha reglas que confían en el puerto de origen (ampliación) |

```
nmap -sS -Pn -f --data-length 40 -D RND:5 -p 22,80,443 192.0.2.80
```

Un cortafuegos bien configurado **reensambla** o descarta los fragmentos,
descarta los paquetes **inválidos** (`ct state invalid drop`) y no confía en
el puerto de origen.

> **Matiz al material.** El apartado 5.1.1 se titula «medidas de evasión de
> antivirus», pero lo que describe es la **evasión de cortafuegos** (y de
> IDS) con nmap.

### Router

Trabaja en la **capa 3**: interconecta redes y aísla zonas; con **ACL**
permite o deniega tráfico entre ellas. Es un elemento de control y, por
tanto, **crítico**.

Lista de comprobación (caso de Alejandro y apartado 5.2):

- **Firmware** actualizado; **arranque seguro**.
- Sin usuarios ni contraseñas **por defecto**; contraseñas **cifradas** en
  la configuración; política de contraseñas alineada con la de la empresa.
- **Grupos** con perfiles (administrador, operador, monitorización) y acceso
  remoto con **mínimo privilegio**.
- Solo protocolos de administración **seguros** (**SSH v2**, HTTPS,
  **SNMPv3**); fuera Telnet, HTTP y SNMP v1/v2c.
- Deshabilitar los **servicios** que no se usan (BOOTP, CDP, FTP, TFTP,
  HTTP, DNS…) y los **protocolos de enrutamiento** no usados.
- Puertos sin uso **deshabilitados** y en una **VLAN de «puertos sin uso»**;
  cambiar la **VLAN por defecto**.
- Acceso de administración solo desde el **segmento de administración**;
  red de administración **separada** de la de operación.
- **Tiempo de inactividad** de las sesiones y **límite de intentos** de
  autenticación (fuerza bruta).
- **Registro** activado y enviado a un servidor externo / al SOC.
- **Copias** periódicas de la configuración.

Ejemplo con un router Cisco IOS (como pide el caso: «mira el comando del
fabricante»):

```
service password-encryption          ! contraseñas cifradas en la configuración
enable secret <secreto>
no ip http server                     ! fuera la administración web en claro
ip http secure-server
no cdp run
no service tcp-small-servers
ip ssh version 2
login block-for 120 attempts 3 within 60
line vty 0 4
 transport input ssh
 exec-timeout 5 0
 access-class GESTION in              ! solo desde la red de administración
logging host 10.20.99.50              ! registros al SOC
snmp-server group MONITOR v3 priv     ! SNMPv3 con autenticación y cifrado
```

**SNMP** recopila información de los dispositivos. v1 y v2c autentican con
una *community* que viaja **en claro** (y suele ser `public`/`private`);
**v3** es la versión **segura** (usuarios, autenticación e integridad,
cifrado con `authPriv`). Herramientas de auditoría: `snmpwalk`, `snmpget`,
`snmp-check` (el material escribe «smpcheck»), `onesixtyone` y módulos de
Metasploit como `auxiliary/scanner/snmp/snmp_login`.

```
snmpwalk -v2c -c public 192.0.2.1 system          # si responde, mal
snmpwalk -v3 -l authPriv -u monitor -a SHA -A … -x AES -X … 192.0.2.1 system
```

Administrar el cortafuegos o el router por la **web que trae por defecto no
es seguro**: suele ser HTTP sin cifrar, con credenciales por defecto, sin
todas las opciones de seguridad y con posibles vulnerabilidades. Mejor un
protocolo cifrado (SSH, HTTPS) y desde la red de gestión.

### Proxy

Se coloca **entre los equipos de la red e Internet** y trabaja en la **capa
de aplicación**: analiza el tráfico y, según sus reglas, permite o no la
conexión. Es quien se presenta ante el servidor de destino, lo que
**anonimiza** al cliente original. Puede trabajar con distintos protocolos
(HTTP, FTP…).

Dos arquitecturas:

- **Proxy central** al que se conectan todos los usuarios: una **política
  común** para toda la empresa.
- **Proxy en la nube** (externalizado en un proveedor).

Aporta **control, anonimización y vigilancia** de las conexiones. Su
efectividad mejora integrando **listas de IOC** (IP y dominios maliciosos)
y enviando sus registros al **SOC**.

```
# Squid: bloquear los dominios de un feed de IOC
acl iocs dstdomain "/etc/squid/iocs-dominios.txt"
http_access deny iocs
access_log daemon:/var/log/squid/access.log    # y reenvío al SIEM
```

### Errores frecuentes

- Pensar que un cortafuegos solo va en el perímetro.
- Dejar SNMP v2c con `public` «porque solo es lectura»: revela la
  configuración entera.
- Usar la administración web por defecto del equipo.
- Bloquear el tráfico de entrada y olvidar las reglas de **salida**.

> **Resumen.** Cortafuegos, router y proxy se bastionan como cualquier
> sistema (acceso, autenticación, servicios, mantenimiento, auditoría) y se
> auditan con técnicas de evasión. El router aplica ACL y usa SSHv2 y
> SNMPv3; el proxy controla y vigila la navegación con listas de IOC.
