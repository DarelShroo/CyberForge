## Protección ante ataques de denegación de servicio (DoS y DDoS)

Una **denegación de servicio** ataca la **disponibilidad**. En un **DDoS**
(distribuido) el tráfico llega desde muchos orígenes a la vez, normalmente
una **botnet** repartida por varios países, lo que dificulta mitigarlo.
Los servicios que la empresa ofrece a sus clientes suelen estar en la
**DMZ**: su caída supone pérdida de negocio y **penalizaciones** por
incumplir los **SLA**.

### Tipos de ataque de la unidad

| Ataque | Cómo funciona | Qué agota |
|:--|:--|:--|
| **SYN flood** | Abre conexiones TCP con el *three-way handshake* y **no envía el ACK final**: el servidor guarda cada conexión **semiabierta** esperando | La cola de conexiones semiabiertas (memoria del servidor o del cortafuegos) |
| **Connection flood** | Un número muy elevado de **conexiones completas** o peticiones al servicio | Conexiones/hilos del servicio |
| **UDP flood** | Muchos datagramas UDP; a cada puerto cerrado el servidor responde con un **ICMP destino inalcanzable**. El atacante usa **IP falsas** para no recibir esos ICMP | Ancho de banda y CPU |

Otros que conviene conocer: ataques de **amplificación** (DNS, NTP,
memcached: una petición pequeña con la IP de la víctima falseada provoca una
respuesta enorme hacia ella) y ataques de **capa 7** (HTTP flood, Slowloris).

```
# Simulación de un SYN flood (solo en un entorno de pruebas autorizado)
hping3 -S --flood --rand-source -p 80 192.0.2.80
#       │    │         │            └ puerto destino
#       │    │         └ IP de origen aleatoria (falseada)
#       │    └ enviar tan rápido como se pueda
#       └ flag SYN
```

> El material escribe `hping --syn --flood --rand-source -p <Port>
> <IP-Adresse>`; en las distribuciones actuales la herramienta es **hping3**
> y `-S` equivale a `--syn`.

### Contramedidas frente al SYN flood

Las de la unidad, con su explicación:

- **Aumentar los recursos** para conexiones semiabiertas (`tcp_max_syn_backlog`):
  no sirve si el ataque supera la capacidad del equipo.
- **Reciclar la conexión semiabierta más antigua** cuando la cola se llena.
- Almacenar **menos información** por conexión en curso (un **TCB**,
  *Transmission Control Block*, mínimo; el material escribe «TBC»).
- **Servicio externo en la nube** que absorba y distribuya el ataque: con
  botnets de gran tamaño es la única opción realista.

Y la más usada en los sistemas actuales (ampliación, RFC 4987): las ***SYN
cookies***, que no guardan nada hasta recibir el ACK: el estado viaja
codificado en el número de secuencia de la respuesta.

```
sysctl net.ipv4.tcp_syncookies=1        # SYN cookies cuando la cola se llena
sysctl net.ipv4.tcp_max_syn_backlog=4096
sysctl net.ipv4.tcp_synack_retries=2    # liberar antes las semiabiertas
```

### Medidas técnicas y de procedimiento

- **Dimensionar** la protección con un estudio del **volumen de tráfico
  esperado**.
- **Alarmas** en los dispositivos perimetrales (cortafuegos y routers son la
  primera línea) para tomar las primeras medidas de mitigación.
- **Procedimientos documentados** de activación de la defensa: a quién se
  llama y qué se hace, para reaccionar rápido.
- Contactar con el **ISP** propio (que filtre el tráfico antes de que llegue
  a nuestra línea) y con los **ISP de origen** del ataque. Por eso, en el
  caso de la unidad, el SOC necesita saber **desde qué ISP** llega el ataque.
- **Servicios especializados** de mitigación (*scrubbing* en la nube, CDN):
  ciertos DDoS requieren infraestructura y conocimientos muy específicos.
- **Inteligencia de amenazas**: los grupos preparan su botnet antes de
  atacar; conocer esa infraestructura (IOC) permite **prevenir**.
- Limitar el tráfico en el propio equipo o cortafuegos:

```
# nftables: bloquear los orígenes del ataque y limitar el UDP al servicio
nft add set inet filtro ddos '{ type ipv4_addr; flags interval; }'
nft add element inet filtro ddos '{ 198.51.100.0/24, 203.0.113.77 }'
nft insert rule inet filtro entrada ip saddr @ddos drop
nft add rule inet filtro entrada udp dport 27960 limit rate over 200/second drop
```

### Que no nos usen para atacar

También hay que evitar que **nuestra** infraestructura participe en un
ataque (equipos infectados, servicios mal configurados que amplifican):

- Filtrado de salida de direcciones falseadas (**BCP 38**, *ingress
  filtering*; en routers, *unicast RPF*): de nuestra red solo deben salir
  paquetes con IP de origen nuestras.
- No exponer servicios que amplifican (DNS recursivo abierto, NTP `monlist`,
  memcached, SNMP).
- Atender los avisos de otras organizaciones que detecten ataques desde
  nuestras IP.

### Un detalle importante del análisis

Con **IP de origen falseadas** (habitual en el UDP flood y el SYN flood con
`--rand-source`), las direcciones de los registros **no son** las de los
atacantes: avisar a esos ISP sirve de poco y bloquear esas IP no detiene el
ataque. Si el ataque viene de una **botnet** con IP reales (conexiones
completas, peticiones HTTP), las direcciones sí identifican los equipos
infectados y su ISP.

> **Resumen.** SYN flood, connection flood y UDP flood atacan la
> disponibilidad. Se combinan medidas técnicas (SYN cookies, límites,
> bloqueo de orígenes, servicios de mitigación en la nube) y de
> procedimiento (alarmas, procedimientos, contacto con los ISP), y se evita
> que la propia red participe en ataques.
