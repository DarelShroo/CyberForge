## Interpretar la salida de nmap

Esta es una salida preparada, del tipo que obtendrías al escanear DC-1 (la IP y el número del puerto alto son orientativos: cambian entre ejecuciones).

```text
$ nmap -sV -p- 192.168.56.103
Starting Nmap 7.94 ( https://nmap.org )
Nmap scan report for 192.168.56.103
Host is up (0.00045s latency).
Not shown: 65531 closed tcp ports (reset)
PORT      STATE SERVICE VERSION
22/tcp    open  ssh     OpenSSH 6.0p1 Debian 4+deb7u7 (protocol 2.0)
80/tcp    open  http    Apache httpd 2.2.22 ((Debian))
111/tcp   open  rpcbind 2-4 (RPC #100000)
41873/tcp open  status  1 (RPC #100024)
MAC Address: 08:00:27:AA:BB:CC (Oracle VirtualBox virtual NIC)
Service Info: OS: Linux; CPE: cpe:/o:linux:linux_kernel
```

### Línea a línea

- **`Not shown: 65531 closed tcp ports`**: el resto de puertos responden «cerrado»; no hay cortafuegos que los esconda. Es información: el sistema no filtra.
- **`22/tcp ssh OpenSSH 6.0p1 Debian`**: acceso remoto por línea de órdenes. La versión es antigua (la rama 6.x es de 2012), pero **no hay credenciales**; hoy es un servicio que anotar, no un camino.
- **`80/tcp http Apache 2.2.22`**: el servicio más rico para un atacante, porque expone una aplicación. Aquí está la mayor parte de la enumeración.
- **`111/tcp rpcbind`**: el *portmapper* de RPC. Indica qué servicios RPC hay en el equipo y en qué puerto.
- **`41873/tcp status (RPC #100024)`**: el servicio RPC de estado de NFS (`rpc.statd`), que escucha en un **puerto dinámico**. Por eso `-p-` es necesario: un escaneo de los 1000 puertos habituales no lo habría mostrado. Es coherente con `rpcbind`: el portmapper lo registra.
- **`MAC Address … VirtualBox`**: confirma que es la máquina que identificaste en el descubrimiento.
- **`Service Info: OS: Linux`**: pista del sistema operativo, otra huella más.

### Qué sabes y qué solo supones

| Observación (evidencia) | Hipótesis (a validar) |
|:--|:--|
| El puerto 80 sirve Apache 2.2.22 | «Apache 2.2.22 tiene un CVE explotable» (falta ver si el parche de Debian lo corrige y si hay un módulo expuesto) |
| Existe `rpc.statd` en un puerto alto | «Se puede abusar de NFS» (falta ver si hay recursos exportados) |
| SSH acepta conexiones | «Se puede entrar por SSH» (no hay credenciales) |

La columna de la derecha **no es un hallazgo**. Un hallazgo es lo que has comprobado; lo demás son líneas de investigación. En un informe se separan.

:::precision No todo puerto abierto es un vector
De los cuatro puertos solo uno expone una aplicación web con contenido que explorar. Priorizar no es ignorar: SSH y RPC se anotan en la superficie de ataque, y se vuelve a ellos si aparecen credenciales o recursos compartidos. Pero el siguiente paso razonable, con la información que hay, es enumerar el servicio web.
:::
