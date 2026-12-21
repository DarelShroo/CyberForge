## DNS y resolución local de nombres

### Dos caminos para resolver un nombre

Cuando un programa como `ping`, `curl` o el navegador necesita la IP de
un nombre, **no** pregunta directamente al DNS: pide al **sistema** que lo
resuelva. El sistema consulta varias fuentes en el orden que marca
`/etc/nsswitch.conf`:

```text
$ grep '^hosts:' /etc/nsswitch.conf
hosts:          files mdns4_minimal [NOTFOUND=return] dns
```

| Fuente | Qué es |
|:--|:--|
| `files` | El fichero **`/etc/hosts`** |
| `mdns4_minimal` | mDNS (multidifusión), solo para nombres `.local` |
| `dns` | Los servidores DNS configurados |

Como `files` va primero, **una línea en `/etc/hosts` gana a cualquier
DNS**.

Las herramientas **`dig`**, **`host`** y **`nslookup`**, en cambio, son
clientes DNS: **preguntan directamente** a un servidor DNS y **no leen
`/etc/hosts`**. **`getent hosts`** hace lo mismo que `ping` y `curl`: usa la
resolución del sistema.

| Herramienta | Lee `/etc/hosts` | Uso |
|:--|:--|:--|
| `getent hosts NOMBRE` | **Sí** | Saber qué IP usará realmente el sistema |
| `ping`, `curl`, `ssh` | **Sí** | Lo mismo, de forma indirecta |
| `dig NOMBRE` | No | Depurar el DNS: registros, servidor que responde, TTL |
| `host NOMBRE` | No | Consulta DNS rápida y legible |
| `nslookup NOMBRE` | No | Consulta DNS; disponible también en Windows |

### `/etc/hosts` en el laboratorio

```text
127.0.0.1       localhost
127.0.1.1       srv-fia-nombre
192.168.56.103  diana.lab.local diana
```

- Cada línea: **IP**, nombre principal y alias opcionales.
- La línea `127.0.1.1 srv-fia-nombre` la añaden Debian y Ubuntu para que el
  **propio nombre del equipo** se resuelva aunque no tenga IP fija. Al
  cambiar el nombre con `hostnamectl set-hostname`, conviene actualizarla:
  si no, `sudo` tarda y avisa de que no puede resolver el nombre.
- La línea de la diana permite usar `diana.lab.local` en lugar de la IP.

```bash
echo '192.168.56.103  diana.lab.local diana' | sudo tee -a /etc/hosts
getent hosts diana.lab.local
```

```text
192.168.56.103  diana.lab.local diana
```

En cambio, `dig diana.lab.local` **no** devuelve esa dirección: pregunta a
un servidor DNS, que no conoce un nombre que solo existe en el
`/etc/hosts` de Kali. No es un fallo: son dos caminos distintos.

:::precision El dominio .local
`.local` está reservado para mDNS (RFC 6762). En el laboratorio funciona
porque `files` se consulta antes que `mdns4_minimal`. Pero si el nombre
**no** está en `/etc/hosts`, la regla `[NOTFOUND=return]` hace que el
sistema se rinda tras mDNS **sin preguntar al DNS**. Para nombres de
laboratorio fuera de `/etc/hosts` es mejor un dominio reservado para usos
privados, como `home.arpa` (RFC 8375) o `.test`.
:::

### Las órdenes DNS

**`resolvectl status`** muestra qué servidores DNS usa cada interfaz cuando
la resolución la gestiona `systemd-resolved` (Ubuntu):

```text
$ resolvectl status
Global
         Protocols: -LLMNR -mDNS -DNSOverTLS DNSSEC=no/unsupported
  resolv.conf mode: stub
Link 2 (eth0)
    Current Scopes: DNS
Current DNS Server: 10.0.2.3
```

En ese modo, `/etc/resolv.conf` apunta a `127.0.0.53`, un resolutor local
que reenvía a los servidores reales: por eso ver `nameserver 127.0.0.53` es
normal.

**`dig`** es la herramienta más completa:

```bash
dig example.com              # consulta A completa: pregunta, respuesta, servidor, tiempo
dig +short example.com       # solo la respuesta
dig example.com MX           # otro tipo de registro
dig @9.9.9.9 example.com     # preguntar a un servidor concreto
```

En la salida completa, `status: NOERROR` indica respuesta correcta;
`NXDOMAIN`, que el nombre **no existe**; y `SERVFAIL`, que el servidor
falló al resolverlo.

**`host example.com`** y **`nslookup example.com`** dan la misma
información de forma más breve.

| Aspecto | `getent` | `dig` / `host` / `nslookup` |
|:--|:--|:--|
| Finalidad | Resolver como lo hará el sistema | Interrogar al DNS |
| Capa TCP/IP | Aplicación (biblioteca del sistema) | Aplicación (protocolo DNS, UDP/TCP 53) |
| Error habitual | Esperar que muestre registros MX o TTL | Usarlos para comprobar una entrada de `/etc/hosts` |

:::ampliacion /etc/hosts en seguridad
Como gana al DNS, `/etc/hosts` es también un objetivo: un malware que
añade `203.0.113.66 banco.example` envía a la víctima a un servidor falso
sin tocar el DNS. Revisar ese fichero forma parte del triaje de un equipo,
y su huella SHA-256 sirve para detectar cambios.
:::
