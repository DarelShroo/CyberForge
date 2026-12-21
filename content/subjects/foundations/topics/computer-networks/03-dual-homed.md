## Arquitectura dual-homed y subredes de VirtualBox

### La idea

Una máquina **dual-homed** tiene **dos interfaces** en dos redes distintas.
En el laboratorio de la práctica 5, la máquina atacante (Kali) necesita
dos cosas que no deben mezclarse:

1. **Salir a Internet** para actualizar e instalar herramientas.
2. **Hablar con la diana** vulnerable, que **no** debe salir a ningún sitio.

La solución es dar a Kali dos adaptadores y a la diana uno solo:

<figure class="diagram"><svg viewBox="0 0 640 270" role="img" aria-labelledby="dh-t dh-d"><title id="dh-t">Laboratorio dual-homed</title><desc id="dh-d">Kali tiene dos adaptadores: eth0 en NAT, con la IP 10.0.2.15 y salida a Internet por la puerta de enlace 10.0.2.2, y eth1 en solo-anfitrión, con una IP de la red 192.168.56.0/24. La diana DC-1 tiene un único adaptador solo-anfitrión en la misma red. El anfitrión está en 192.168.56.1. No hay camino de la diana a Internet.</desc><rect class="zone" x="10" y="10" width="200" height="90" rx="8"/><text x="110" y="35" text-anchor="middle" class="t-title">Internet</text><text x="110" y="60" text-anchor="middle" class="t-small">vía NAT de VirtualBox</text><text x="110" y="80" text-anchor="middle" class="t-small t-mono">puerta de enlace 10.0.2.2</text><rect class="box-accent" x="250" y="110" width="150" height="80" rx="6"/><text x="325" y="135" text-anchor="middle" class="t-title">Kali</text><text x="325" y="157" text-anchor="middle" class="t-small t-mono">eth0 10.0.2.15</text><text x="325" y="175" text-anchor="middle" class="t-small t-mono">eth1 192.168.56.102</text><line class="line" x1="290" y1="110" x2="170" y2="100"/><text x="180" y="125" class="t-small">NAT (adaptador 1)</text><rect class="zone" x="200" y="215" width="430" height="50" rx="8"/><text x="415" y="232" text-anchor="middle" class="t-small">red solo-anfitrión 192.168.56.0/24 (vboxnet0)</text><line class="line" x1="325" y1="190" x2="325" y2="215"/><rect class="box-danger" x="470" y="110" width="160" height="80" rx="6"/><text x="550" y="135" text-anchor="middle" class="t-title">DC-1 (diana)</text><text x="550" y="157" text-anchor="middle" class="t-small t-mono">eth0 192.168.56.103</text><text x="550" y="175" text-anchor="middle" class="t-small">un solo adaptador</text><line class="line" x1="550" y1="190" x2="550" y2="215"/><rect class="box-info" x="20" y="150" width="150" height="60" rx="6"/><text x="95" y="175" text-anchor="middle" class="t-title">Anfitrión</text><text x="95" y="195" text-anchor="middle" class="t-small t-mono">192.168.56.1</text><line class="line" x1="170" y1="190" x2="200" y2="240"/><line class="line-danger" x1="470" y1="120" x2="210" y2="60"/><text x="380" y="80" class="t-danger t-small">sin ruta a Internet</text></svg><figcaption>Kali sale a Internet por NAT y habla con la diana por la red solo-anfitrión; la diana no tiene salida.</figcaption></figure>

| Adaptador de Kali | Modo | Interfaz | Para qué |
|:--|:--|:--|:--|
| 1 | NAT | `eth0` | Salida a Internet; puerta de enlace `10.0.2.2`; actualizar herramientas |
| 2 | Solo-anfitrión | `eth1` | Red privada `192.168.56.0/24`; comunicación con las dianas; **sin salida WAN** |

La diana (DC-1) tiene **un único** adaptador, en solo-anfitrión. Los
demás, desactivados.

### La tabla de rutas lo decide todo

Que Kali tenga dos interfaces no basta: hay que comprobar **por dónde** sale
cada paquete. Lo decide la tabla de rutas:

```text
$ ip route show
default via 10.0.2.2 dev eth0 proto dhcp src 10.0.2.15 metric 100
10.0.2.0/24 dev eth0 proto kernel scope link src 10.0.2.15 metric 100
192.168.56.0/24 dev eth1 proto kernel scope link src 192.168.56.102 metric 101
```

| Línea | Significado |
|:--|:--|
| `default via 10.0.2.2 dev eth0` | Todo lo que no sea de una red conocida sale por **NAT**: Internet |
| `10.0.2.0/24 dev eth0` | La red NAT está directamente conectada a `eth0` |
| `192.168.56.0/24 dev eth1` | La red del laboratorio está directamente conectada a `eth1` |

**Solo la interfaz NAT debe aportar la ruta por defecto.** El servidor DHCP
de la red solo-anfitrión de VirtualBox no anuncia puerta de enlace, así que
`eth1` no crea ninguna ruta `default`.

:::precision Una ruta por defecto errónea
Si alguien añade una ruta por defecto por `eth1` (a mano, o porque la red
solo-anfitrión se configuró con puerta de enlace) y tiene menor métrica,
el tráfico hacia Internet intenta salir por la red del laboratorio. Lo
normal es que **Kali pierda Internet**, porque el anfitrión no enruta. Pero
si el anfitrión tuviera el **reenvío IP activado**, ese camino podría
llegar a funcionar, y lo mismo valdría para la diana: el aislamiento
desaparecería. Por eso el reenvío IP del anfitrión debe estar
**desactivado**.
:::

### Las subredes de VirtualBox

**NAT** (`10.0.2.0/24`, la misma en cada VM, porque cada NAT es
independiente):

| Dirección | Función |
|:--|:--|
| `10.0.2.2` | Puerta de enlace; también es el propio anfitrión visto desde la VM |
| `10.0.2.3` | Servidor DNS (reenvía al DNS del anfitrión) |
| `10.0.2.15` | IP habitual de la VM (la primera que reparte el DHCP del NAT) |

**Solo-anfitrión** (`192.168.56.0/24`):

| Dirección | Función |
|:--|:--|
| `192.168.56.0` | Dirección de red |
| `192.168.56.1` | El anfitrión (interfaz `vboxnet0`) |
| `192.168.56.100` | Servidor DHCP de VirtualBox |
| `192.168.56.101` – `192.168.56.200` | Rango DHCP para las VM en la configuración del curso |
| `192.168.56.255` | Difusión (*broadcast*) |

:::precision Comprueba tu configuración
El rango DHCP se consulta y se cambia en Herramientas → Red → Redes solo
anfitrión, pestaña «Servidor DHCP», o con `VBoxManage list dhcpservers`.
Según la versión y la configuración previa, el límite superior puede no
ser `.200`: lo que cuenta es el que muestre tu VirtualBox. En anfitriones
Linux y macOS, VirtualBox solo permite por defecto redes solo-anfitrión
dentro de `192.168.56.0/21`; para otras hay que declararlas en
`/etc/vbox/networks.conf`.
:::

### Comprobación desde Kali

```bash
ip -brief address show
ip route show
```

```text
lo     UNKNOWN  127.0.0.1/8 ::1/128
eth0   UP       10.0.2.15/24 fe80::…/64
eth1   UP       192.168.56.102/24 fe80::…/64
```

Lo esperado: `eth0` en `10.0.2.0/24`, `eth1` en `192.168.56.0/24`, y una
única ruta `default`, por `eth0`. En la diana, una sola interfaz en
`192.168.56.0/24` y **ninguna** ruta `default`.
