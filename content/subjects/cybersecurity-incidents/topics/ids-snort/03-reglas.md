## Reglas de detección

### La torre OSI

Para escribir reglas hay que saber en qué capa vive lo que se busca:

| Capa | Función | Ejemplos |
|---|---|---|
| 7 Aplicación | Servicios y aplicaciones a disposición del usuario | HTTP, SSH, DNS |
| 6 Presentación | Que la información llegue comprensible para el sistema (formato, cifrado) | TLS, codificación |
| 5 Sesión | Inicio, desarrollo y fin de la transmisión | |
| 4 Transporte | **Integridad**: los datos no se deterioran; puertos | TCP, UDP |
| 3 Red | Direccionamiento y comunicación entre redes | IP, **ICMP** |
| 2 Enlace de datos | Transferencia de datos en la red local | Ethernet, ARP |
| 1 Física | Hardware de conexión | Cable, radio |

- **ICMP** es de la **capa de red**. Lleva mensajes de control y error;
  `ping` lo usa para comprobar si una máquina es alcanzable (y para
  descubrir equipos).
- **SSH** es de la **capa de aplicación**, sobre TCP/22. Abre sesiones
  remotas y transporta **SFTP**. Es el blanco típico de la fuerza bruta y
  los diccionarios.

### Estructura de una regla

```
alert tcp 192.168.1.23 any -> $HOME_NET any (msg:"Trafico TCP desde Claudia"; sid:666003;)
\________________ cabecera (header) ________/ \___________ trailer: opciones ___________/
```

| Parte | Elemento | Ejemplo |
|---|---|---|
| **Header** | Acción | `alert`, `log`, `pass`, `drop` (IPS), `reject` |
| | Protocolo | `tcp`, `udp`, `icmp`, `ip`; en Suricata también `http`, `tls`, `dns`… |
| | IP y puerto de origen | `192.168.1.23 any`, `$EXTERNAL_NET any` |
| | Dirección | `->` (de izquierda a derecha) o `<>` (ambos sentidos) |
| | IP y puerto de destino | `$HOME_NET 22` |
| **Trailer** | Mensaje y opciones | `(msg:"…"; …; sid:…; rev:…;)` |

### Opciones más usadas

| Opción | Para qué |
|---|---|
| `msg:"…"` | Texto de la alerta: qué tipo de conexión o ataque es |
| `sid:N` | Identificador **único**; las reglas locales usan **1000000 o más** (los rangos bajos son de las reglas oficiales) |
| `rev:N` | Revisión de la regla |
| `itype:8` / `itype:0` | Tipo ICMP: 8 = solicitud de eco, 0 = respuesta |
| `flags:S` | Solo paquetes con el bit SYN: un aviso por **intento de conexión** |
| `flow:to_server,established` | Solo tráfico del cliente al servidor dentro de una conexión ya establecida |
| `content:"…"` | Busca bytes o texto en la carga útil |
| `nocase` | Sin distinguir mayúsculas y minúsculas |
| `http_uri` (Snort 2) / `http.uri` (Suricata) | Busca solo en la URI de la petición HTTP |
| `startswith` (Suricata) | El contenido debe estar al principio del búfer |
| `classtype`, `priority` | Clasificación y prioridad de la alerta |
| `threshold` / `detection_filter` | Avisar solo a partir de N eventos en T segundos (fuerza bruta) |

### Del ejemplo del material a una regla precisa

El material usa reglas amplias:

```
alert icmp any any -> $HOME_NET any (msg:"¡Trafico ICMP!"; sid:3000001;)
alert tcp any any -> any 22 (msg:"Acceso SSH"; sid:3000002;)
```

Sirven para ver que la sonda funciona, pero en producción inundan el SIEM:
- la primera avisa también de las **respuestas**;
- la segunda, en Snort, de **cada paquete** de cada sesión SSH.

Versiones precisas:

```
alert icmp $EXTERNAL_NET any -> $HOME_NET any (msg:"PING del exterior a la DMZ"; itype:8; sid:1000002; rev:1;)
alert tcp any any -> 172.16.10.10 22 (msg:"Intento SSH a WebServer"; flags:S; sid:1000003; rev:1;)
alert tcp $EXTERNAL_NET any -> 172.16.10.10 22 (msg:"Posible fuerza bruta SSH"; flags:S;
      detection_filter:track by_src, count 10, seconds 60; sid:1000006; rev:1;)
```

Para una ruta web hay que buscar en la **URI**, no en todo el paquete:

```
# Snort 2
alert tcp any any -> 172.16.10.10 80 (msg:"Acceso a phpMyAdmin"; flow:to_server,established;
      content:"/phpmyadmin"; nocase; http_uri; sid:1000005; rev:1;)
# Suricata
alert http any any -> 172.16.10.10 any (msg:"Acceso a phpMyAdmin"; flow:to_server,established;
      http.uri; content:"/phpmyadmin"; nocase; startswith; sid:1000005; rev:1;)
```

### Probar antes de desplegar

Las reglas se validan con **capturas** antes de llevarlas a producción:
- `snort -c snort.conf -r captura.pcap -A console`;
- `suricata -c suricata.yaml -r captura.pcap -l salida/`.

`suricata -T` comprueba la configuración y la sintaxis. Una regla buena
salta con lo que busca **y con nada más**, y no depende de las IP concretas
de la prueba.
