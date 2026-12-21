## Conectividad y servicios

### `ping -c 3 8.8.8.8` y `ping -c 3 google.com`

| Aspecto | Detalle |
|:--|:--|
| Finalidad | Comprobar si un destino responde, con ICMP *echo request* / *echo reply* |
| Sintaxis | `ping -c N DESTINO` |
| Parámetros | `-c`: número de paquetes (sin él, en Linux no para); `-W`: tiempo de espera; `-I IFAZ`: salir por una interfaz |
| Capa TCP/IP | Internet (ICMP) |

```text
$ ping -c 3 8.8.8.8
3 packets transmitted, 3 received, 0% packet loss, time 2003ms
```

Las dos pruebas juntas **separan dos problemas**:

| `ping 8.8.8.8` | `ping google.com` | Diagnóstico |
|:--|:--|:--|
| Funciona | Funciona | Red y DNS correctos |
| Funciona | `Temporary failure in name resolution` | Hay red, pero **falla el DNS** |
| Falla | Falla | No hay salida: interfaz, ruta por defecto o puerta de enlace |

- **Errores habituales:** concluir que un equipo está apagado porque no
  responde a `ping`: muchos cortafuegos (Windows, por defecto) **bloquean
  ICMP**. Hay que confirmar con ARP (`ip neigh`, `arp-scan`) o con un puerto
  (`nc -zv`).

### `traceroute`, `tracepath` y `mtr`

| | `traceroute` | `tracepath` | `mtr` |
|:--|:--|:--|:--|
| Finalidad | Ver los **saltos** (routers) hasta un destino | Igual, sin privilegios, y descubre la MTU del camino | `ping` + `traceroute` en continuo, con pérdidas por salto |
| Sintaxis | `traceroute -n DESTINO` | `tracepath -n DESTINO` | `mtr -n DESTINO` (`-r -c 10` para un informe) |
| Cómo funciona | Envía paquetes con TTL 1, 2, 3…; cada router que agota el TTL responde | Igual, por UDP | Repite el proceso y acumula estadísticas |
| Capa TCP/IP | Internet | Internet | Internet |

```text
$ tracepath -n 127.0.0.1
 1:  127.0.0.1    0.019ms reached
     Resume: pmtu 65535 hops 1 back 1
```

- **Interpretación:** `* * *` en un salto no siempre es un problema: muchos
  routers no responden a estas sondas. Importa dónde **se para** la
  traza. En `mtr`, una pérdida en un salto intermedio que no se arrastra a
  los siguientes suele ser limitación de ICMP de ese router, no una avería.
- **Error habitual:** pensar que en NAT de VirtualBox se ven los routers
  reales: el motor NAT altera la traza.

### `nmap -sn 192.168.56.0/24`

| Aspecto | Detalle |
|:--|:--|
| Finalidad | **Descubrir equipos activos** sin escanear puertos (*ping scan*) |
| Sintaxis | `sudo nmap -sn RED/PREFIJO` |
| Parámetros | `-sn`: solo descubrimiento; `-n`: sin DNS inverso; `-e IFAZ`: interfaz |
| Capa TCP/IP | Acceso a la red (ARP, en la red local y con privilegios) o Internet/transporte (ICMP y TCP 80/443, en otro caso) |

```text
$ sudo nmap -sn 192.168.56.0/24
Nmap scan report for 192.168.56.103
Host is up (0.00045s latency).
MAC Address: 08:00:27:AA:BB:03 (Oracle VirtualBox virtual NIC)
Nmap done: 256 IP addresses (4 hosts up) scanned in 2.10 seconds
```

- **Interpretación:** en la red local, con `sudo`, usa ARP y es fiable. Sin
  privilegios, prueba conexiones TCP y puede no ver equipos con
  cortafuegos.
- **Errores habituales:** escanear `10.0.2.0/24` (NAT) buscando la diana;
  escanear redes que no son tuyas.

### `sudo ss -tulpn`

| Aspecto | Detalle |
|:--|:--|
| Finalidad | Ver qué **puertos escucha** el propio equipo y qué proceso los abre |
| Sintaxis | `sudo ss -tulpn` |
| Parámetros | `-t` TCP, `-u` UDP, `-l` solo en escucha, `-p` proceso (requiere `sudo`), `-n` puertos en número |
| Capa TCP/IP | Transporte |

```text
$ sudo ss -tulpn
Netid State  Local Address:Port  Process
udp   UNCONN 127.0.0.53%lo:53    users:(("systemd-resolve",pid=612,fd=13))
tcp   LISTEN 0.0.0.0:22          users:(("sshd",pid=901,fd=3))
tcp   LISTEN [::]:22             users:(("sshd",pid=901,fd=4))
```

(Salida resumida: se han quitado las columnas de colas y de extremo remoto.)

- **Interpretación:** `0.0.0.0` o `[::]` = escucha en **todas** las
  interfaces (expuesto a la red); `127.0.0.x` = solo local. Todo puerto
  abierto que no se sepa justificar es un hallazgo.
- **Error habitual:** ejecutarlo sin `sudo` y no ver los procesos.

### `nc -zv IP PUERTO`

| Aspecto | Detalle |
|:--|:--|
| Finalidad | Comprobar si un **puerto TCP** concreto de otro equipo acepta conexiones |
| Sintaxis | `nc -zv [-w SEG] IP PUERTO` |
| Parámetros | `-z`: solo comprobar, sin enviar datos; `-v`: detallado; `-w`: tiempo máximo |
| Capa TCP/IP | Transporte |

```text
$ nc -zv 127.0.0.1 18081
Connection to 127.0.0.1 18081 port [tcp/*] succeeded!
$ nc -zv 127.0.0.1 2222
nc: connect to 127.0.0.1 port 2222 (tcp) failed: Connection refused
```

| Resultado | Significado |
|:--|:--|
| `succeeded` | Puerto abierto: hay un servicio escuchando |
| `Connection refused` | El equipo responde, pero **no hay servicio** en ese puerto |
| Se queda esperando hasta `-w` (*timed out*) | Un **cortafuegos** descarta los paquetes, o el equipo no existe |

En Windows, el equivalente es `Test-NetConnection IP -Port 22`
(`TcpTestSucceeded : True`).

### `curl -I` y `curl -v https://…`

| Aspecto | Detalle |
|:--|:--|
| Finalidad | Probar un **servicio web** de verdad: el servidor responde HTTP |
| Sintaxis | `curl -I URL` (solo cabeceras); `curl -v URL` (todo el diálogo, incluido TLS) |
| Parámetros | `-I`: petición HEAD; `-v`: detallado; `-s`: silencioso; `-k`: no verificar el certificado (**solo** para diagnosticar, nunca como solución) |
| Capa TCP/IP | Aplicación |

```text
$ curl -I http://127.0.0.1:18081/
HTTP/1.0 200 OK
Server: SimpleHTTP/0.6 Python/3.14.4
Content-type: text/html; charset=utf-8
```

- **Interpretación:** `200` correcto; `301/302` redirección; `403`
  prohibido; `404` no existe; `5xx` error del servidor. Con `-v` se ven la
  resolución, la conexión TCP, el saludo TLS, el certificado y las
  cabeceras: es la forma más rápida de ver **en qué paso** falla HTTPS.
- **Error habitual:** «arreglar» un error de certificado con `-k`.

:::laboratorio El triángulo de pruebas de la práctica 5
Desde Kali, tres comprobaciones demuestran que el laboratorio está bien
montado:

1. Kali → anfitrión: `ping -c 3 192.168.56.1` y `ip neigh show dev eth1`.
2. Kali → diana: `ping -c 3 diana.lab.local` y
   `curl -I http://diana.lab.local`.
3. Kali → Internet: `curl -sI https://www.kernel.org | head -n 3` (por NAT).

Y una cuarta, la que demuestra el **aislamiento**: desde la diana, cualquier
intento de salir a Internet debe **fallar**.
:::
