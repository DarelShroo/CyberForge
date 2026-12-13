## Reducción de servicios: Telnet, FTP/TFTP y SSH

El caso de la unidad: el responsable de seguridad de **ACME SL** comprueba que
los administradores usan **SSH** a diario y decide bastionarlo. Antes de
llegar ahí, la unidad repasa los protocolos clásicos de órdenes remotas y de
transferencia de ficheros, cuáles se pueden atacar y qué hacer con ellos.

### El principio: lo que no se necesita, se quita

Todo servicio en escucha es una puerta. La estrategia se llama **reducción
de la superficie de exposición**: dejar solo los protocolos y servicios
imprescindibles. Ante un protocolo vulnerable:

1. **Eliminarlo** si no es necesario (desinstalar o desactivar de forma
   persistente, no solo pararlo).
2. Si es **imprescindible** (por ejemplo, un *sistema legacy* que no se puede
   cambiar), aplicar **medidas compensatorias**:
   - **tunelizar** la comunicación por un canal cifrado (SSH, VPN, TLS);
   - **aislar** el servicio y acceder solo desde una **máquina de salto**
     (*jump host*) bien protegida;
   - filtrar con el **cortafuegos de red y el local** quién puede conectar;
   - **vigilar** más (monitorización) y reforzar el sistema operativo base;
   - mantener actualizaciones y copias de la configuración y de los datos.
3. **Sustituirlo** en cuanto sea posible por un protocolo seguro.

Para conocer las vulnerabilidades de un protocolo o producto: CVE Details,
MITRE CVE, el catálogo de INCIBE-CERT o Exploit-DB. Un protocolo vulnerable
da al atacante el **acceso inicial**; después vendrán *exploits*, *shells*
remotas o fugas de información.

**Caso práctico (robots con FTP).** En la fábrica, unos robots antiguos solo
hablan FTP. Unos auditores entregan un fichero con **todas las contraseñas**
de los robots. ¿Cómo? FTP **no cifra**: con una captura de tráfico basta.

### Telnet (TCP/23)

- Permite conectarse a un equipo y ejecutar órdenes en remoto.
- Todo viaja **en claro**: órdenes, usuarios y contraseñas.
- Herramientas de ataque típicas: `nmap` para identificar la versión
  (*fingerprint*) y **fuerza bruta** con hydra o medusa.
- **Bastionado**: sustituirlo por **SSH**. Si un sistema *legacy* lo exige,
  medidas compensatorias (aislamiento, máquina de salto, control de acceso,
  vigilancia).
- El **cliente** telnet sigue siendo útil para el auditor: abre una conexión
  TCP a cualquier puerto y permite leer el *banner* del servicio
  (*fingerprint*) o hablar a mano con protocolos de texto: SMTP (TCP/25),
  POP3 (TCP/110), IMAP (TCP/143) o HTTP (TCP/80).

> **Corrección.** El material cita «SNMP (TCP/25)». El puerto 25/TCP es de
> **SMTP** (correo); **SNMP** usa **UDP/161** (y UDP/162 para los *traps*) y
> no es un protocolo de texto que se pueda manejar con telnet. También
> menciona WinSCP como cliente de telnet: **PuTTY** sí lo es; WinSCP es un
> cliente de SFTP, SCP y FTP.

### FTP y TFTP

**FTP** separa dos canales: **control** (órdenes, TCP/21) y **datos**. Hay
dos modos, que hay que conocer para escribir las reglas del cortafuegos:

| Modo | Quién abre el canal de datos | Puertos |
|:--|:--|:--|
| **Activo** | El **servidor** conecta desde su puerto 20 a un puerto alto que el cliente le indica | Cortafuegos del cliente: conexiones entrantes a puertos aleatorios (problema) |
| **Pasivo** | El **cliente** conecta a un puerto alto que el servidor le indica | En el servidor se fija un rango de puertos pasivos y solo se abre ese rango |

**TFTP** es la versión mínima: va sobre **UDP/69** (no orientado a
conexión) y **no tiene autenticación**. Se usa para arranque por red y
firmware de dispositivos; hay que limitarlo con el cortafuegos a quien lo
necesite.

Riesgos comunes:

- Credenciales y ficheros **en claro**.
- **Acceso anónimo** mal configurado: el atacante **sube** un fichero y, en
  una segunda fase, lo ejecuta.
- Transferencia de herramientas del atacante al servidor.

Medidas: deshabilitar el usuario anónimo, exigir autenticación, limitar
quién conecta y, sobre todo, usar la **versión segura**: **SFTP** (sobre
SSH) o **FTPS** (FTP sobre TLS). Servidores habituales: vsftpd, ProFTPD,
FileZilla Server; en Windows, el FTP de IIS.

> **Matiz.** El material dice que por defecto se permite el usuario anónimo
> y que el rango pasivo es 1024-5000. Depende del producto: en vsftpd de
> Debian el anónimo viene **desactivado** (`anonymous_enable=NO`) y el rango
> pasivo lo fija el administrador (`pasv_min_port`/`pasv_max_port`). Lo
> importante es **comprobarlo** en cada instalación.

### RSSH y SSH

**SSH** (TCP/22) ofrece una sesión **cifrada** y **autenticada** para
administrar equipos y transferir ficheros (`scp`, `sftp`). **rssh** era una
*shell* restringida que solo permitía `scp`/`sftp` a ciertas cuentas.

> **Actualización.** rssh dejó de mantenerse (y tuvo fallos graves, como el
> CVE-2019-1000018). Hoy, para cuentas que solo deben transferir ficheros,
> se usa el propio OpenSSH: `ForceCommand internal-sftp` y
> `ChrootDirectory` en un bloque `Match`.

Medidas de protección del servicio SSH según la unidad:

- **Acceso inicial sin privilegios** de administración y elevación posterior
  (nada de entrar como root).
- **Autenticación robusta**: claves o certificados, integrada con el sistema
  de autenticación de la organización.
- **Limitar los intentos** (contra la fuerza bruta) y los **tiempos de
  sesión e inactividad**.
- **Proteger los ficheros de claves**: la clave privada solo para su dueño.
- Versión del software y del **protocolo** sin vulnerabilidades.
- Sin **entorno gráfico** en el servidor que aloja el servicio.
- **Quién** puede entrar y **desde dónde**.
- Ningún usuario **sin contraseña**.
- **Banner** con el contexto y la normativa aplicable (concienciación).
- Sin confianza tipo **rhosts**: la autenticación criptográfica basada en
  equipo es más segura que `.rhosts`, pero tampoco se recomienda que los
  equipos confíen unos en otros sin más.
- Que el usuario no pueda pasar **variables de entorno** al demonio.
- **Algoritmos de cifrado robustos**.

> **Corrección.** El material pide usar «la versión 1» del protocolo: es al
> revés. **SSH-1 es insegura**; solo se debe usar **SSH-2**, y OpenSSH ya no
> implementa SSH-1 desde la versión 7.6. También llama clave pública a
> `~/.ssh/id_rsa`: ese fichero es la clave **privada** (permisos `600`); la
> pública es `id_rsa.pub` y las claves admitidas para entrar en una cuenta
> se listan en `~/.ssh/authorized_keys`. La conexión con una clave concreta
> se hace con `ssh -i /ruta/clave_privada usuario@equipo`.

**¿Es SSH vulnerable a la fuerza bruta?** Sí, si acepta contraseñas. Por eso
se configura de forma segura: límite de intentos, solo claves, filtrado por
origen y por usuario.
