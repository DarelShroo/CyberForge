## Interfaces, vecinos, rutas y tráfico

### La escalera del diagnóstico

Se empieza por abajo y se sube. Si un peldaño falla, los de arriba no
importan todavía:

| Peldaño | Pregunta | Orden |
|:--|:--|:--|
| 1. Enlace | ¿La interfaz está `UP` y tiene IP? | `ip -brief address show` |
| 2. Vecinos | ¿Respondo y me responden en la red local? | `ip neigh`, `arp-scan` |
| 3. Rutas | ¿Sé por dónde salir? | `ip route show` |
| 4. Red | ¿Llego a una IP de fuera? | `ping -c 3 8.8.8.8` |
| 5. Nombres | ¿Resuelvo nombres? | `ping -c 3 google.com`, `getent hosts` |
| 6. Servicio | ¿Responde el puerto y la aplicación? | `nc -zv`, `curl -I` |

### `ip -brief address show`

| Aspecto | Detalle |
|:--|:--|
| Finalidad | Ver las interfaces, su estado y sus direcciones IP |
| Sintaxis | `ip -brief address show [dev IFAZ]` (abreviable `ip -br a`) |
| Parámetros | `-brief`: una línea por interfaz; `-4`/`-6`: solo una familia |
| Capa TCP/IP | Acceso a la red e Internet |

```text
$ ip -brief address show
lo     UNKNOWN  127.0.0.1/8 ::1/128
eth0   UP       10.0.2.15/24 fe80::a00:27ff:fe4e:66a1/64
eth1   UP       192.168.56.102/24 fe80::a00:27ff:fe8c:1d2e/64
```

- **Resultado esperado:** cada interfaz `UP` con su IP y prefijo.
- **Interpretación:** `DOWN` = desactivada o sin cable; sin dirección IPv4 =
  no hay DHCP o no está configurada; `169.254.x.x` = DHCP sin respuesta.
- **Errores habituales:** usar `ifconfig`, obsoleto y ausente en muchas
  distribuciones; confundir el nombre de la interfaz (`eth0`, `enp0s3`).

### `ip neigh`

| Aspecto | Detalle |
|:--|:--|
| Finalidad | Ver la **caché ARP** (IPv4) y de vecinos (IPv6): qué MAC tiene cada IP de la red local |
| Sintaxis | `ip neigh [show dev IFAZ]` |
| Capa TCP/IP | Acceso a la red (ARP) |

```text
$ ip neigh show dev eth1
192.168.56.103 lladdr 08:00:27:aa:bb:03 REACHABLE
192.168.56.1 lladdr 0a:00:27:00:00:00 REACHABLE
```

- **Interpretación:** `REACHABLE` = confirmado hace poco; `STALE` = no
  verificado últimamente, pero se usará; `FAILED` o `INCOMPLETE` = nadie
  respondió a ARP: el equipo no está en ese segmento o está apagado.
- **Error habitual:** esperar ver equipos con los que nunca se ha
  comunicado: la caché solo se llena al hablar con ellos.

### `arp-scan --localnet`

| Aspecto | Detalle |
|:--|:--|
| Finalidad | **Descubrir** los equipos activos de la red local preguntando por ARP a todas las direcciones |
| Sintaxis | `sudo arp-scan --interface=IFAZ --localnet` |
| Parámetros | `--interface`: por qué interfaz; `--localnet`: toda la red de esa interfaz |
| Capa TCP/IP | Acceso a la red |

```text
$ sudo arp-scan --interface=eth1 --localnet
192.168.56.1    0a:00:27:00:00:00   (Unknown: locally administered)
192.168.56.100  08:00:27:aa:bb:01   (Unknown)
192.168.56.103  08:00:27:aa:bb:03   (Unknown)
```

- **Interpretación:** `.1` es el anfitrión, `.100` el DHCP de VirtualBox y
  el resto, VM. La diana se identifica comparando la MAC con la que muestra
  VirtualBox en la configuración de su adaptador.
- **Ventaja:** ARP no se puede filtrar en la red local: un equipo con el
  cortafuegos bloqueando `ping` aparece igualmente.
- **Errores habituales:** olvidar `sudo`; no indicar la interfaz y escanear
  la red equivocada (la de NAT).

### `ip route show`

| Aspecto | Detalle |
|:--|:--|
| Finalidad | Ver la **tabla de rutas**: por dónde sale cada destino |
| Sintaxis | `ip route show`; `ip route get IP` para un destino concreto |
| Capa TCP/IP | Internet (red) |

```text
$ ip route get 8.8.8.8
8.8.8.8 via 10.0.2.2 dev eth0 src 10.0.2.15 uid 1000
```

- **Resultado esperado en el laboratorio:** una única `default`, por `eth0`
  (NAT).
- **Interpretación:** sin `default` no hay salida a Internet; dos `default`
  gana la de menor métrica.

### `tcpdump -i eth1 -n`

| Aspecto | Detalle |
|:--|:--|
| Finalidad | **Capturar** y mostrar el tráfico que pasa por una interfaz |
| Sintaxis | `sudo tcpdump -i IFAZ -n [filtro]` |
| Parámetros | `-i`: interfaz; `-n`: no resolver nombres (más rápido y sin generar tráfico DNS); `-c N`: parar tras N paquetes; `-w f.pcap`: guardar para Wireshark |
| Capa TCP/IP | Todas: ve las tramas completas |

```text
$ sudo tcpdump -i eth1 -n -c 4 icmp or arp
ARP, Request who-has 192.168.56.103 tell 192.168.56.102, length 28
ARP, Reply 192.168.56.103 is-at 08:00:27:aa:bb:03, length 46
IP 192.168.56.102 > 192.168.56.103: ICMP echo request, id 3, seq 1, length 64
IP 192.168.56.103 > 192.168.56.102: ICMP echo reply, id 3, seq 1, length 64
```

- **Interpretación:** si sale la petición y no vuelve la respuesta, el
  problema está en el otro extremo; si ni siquiera sale, está en el propio
  equipo (ruta, interfaz).
- **Errores habituales:** capturar en la interfaz equivocada; olvidar `-n`;
  no filtrar y ahogarse en paquetes.

:::precision Modo promiscuo
Para ver tráfico que **no** va dirigido a su MAC, la interfaz tiene que
estar en **modo promiscuo**. En VirtualBox además hay que permitirlo en la
configuración del adaptador («Permitir todo» o «Permitir VM»). Se activa
solo en el adaptador que lo necesita, como se explica en
[OPSEC](#/asignaturas/foundations/temas/isolated-lab-opsec).
:::
