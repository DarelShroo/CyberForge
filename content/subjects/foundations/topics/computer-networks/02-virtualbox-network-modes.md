## Modos de red de VirtualBox

Cada adaptador de una máquina virtual se conecta en un **modo** que decide
qué puede ver y alcanzar. Elegir mal el modo es el error más grave de un
laboratorio: una máquina vulnerable en el modo equivocado queda expuesta a
toda la red del aula o de casa.

### Los cinco modos

**NAT.** La VM sale a Internet a través del anfitrión, como un equipo
detrás del router de casa. Cada VM en NAT tiene su **propio** NAT aislado:
ve la red `10.0.2.0/24`, con ella misma en `10.0.2.15`, pero no ve a las
demás VM. Desde fuera solo se llega a ella con **reenvío de puertos**.

**Red NAT** (*NAT Network*). Como NAT, pero **compartida**: las VM
conectadas a la misma red NAT se ven entre sí y salen a Internet. Se crea
en Herramientas → Red.

**Adaptador puente** (*Bridged*). La VM se conecta **directamente** a la red
física a través de la tarjeta del anfitrión, como un equipo más: recibe IP
del router de la red real y **cualquiera de esa red puede alcanzarla**.

**Red interna** (*Internal Network*). Una red **solo entre VM** que comparten
el mismo nombre de red (por ejemplo, `intnet`). Ni el anfitrión ni Internet
participan. No hay DHCP salvo que se configure uno.

**Solo-anfitrión** (*Host-only*). Una red privada entre las VM **y el
anfitrión**, a través de una interfaz virtual (`vboxnet0` en Linux,
«VirtualBox Host-Only Ethernet Adapter» en Windows). Por defecto,
`192.168.56.0/24`, con el anfitrión en `.1` y un servidor DHCP en `.100`.
**No tiene salida a Internet** por sí misma.

Existe además **No conectado**: el adaptador existe, pero sin cable.

### Matriz de alcance

| Modo | VM → anfitrión | Anfitrión → VM | VM ↔ VM | VM → Internet | LAN → VM |
|:--|:-:|:-:|:-:|:-:|:-:|
| NAT | Sí | Solo con reenvío de puertos | No | Sí | Solo con reenvío de puertos |
| Red NAT | Sí | Solo con reenvío de puertos | Sí | Sí | Solo con reenvío de puertos |
| Puente | Sí | Sí | Sí | Sí | **Sí** |
| Red interna | No | No | Sí | No | No |
| Solo-anfitrión | Sí | Sí | Sí | No | No |

### Exposición, aislamiento y uso recomendado

| Modo | Exposición a la LAN física | Aislamiento | Uso recomendado |
|:--|:--|:--|:--|
| NAT | Ninguna (salvo reenvíos) | Alto hacia dentro; sale a Internet | Actualizar e instalar herramientas |
| Red NAT | Ninguna (salvo reenvíos) | Medio | Varias VM que necesitan verse y salir a Internet |
| Puente | **Total** | **Bajo** | Servidores que deben ser accesibles desde la red real (práctica 4) |
| Red interna | Ninguna | **Muy alto** | Malware activo, redes de ataque y defensa sin anfitrión |
| Solo-anfitrión | Ninguna | Alto | Laboratorio con dianas vulnerables (práctica 5) |

:::fundamental Cuándo usar cada modo
- ¿La VM tiene que ser **un servidor más** de la red real? **Puente**, y
  solo si es una máquina **fiable y bastionada**.
- ¿Solo tiene que **descargar** cosas? **NAT**.
- ¿Es una **diana vulnerable**? **Solo-anfitrión** (o red interna), **nunca**
  puente ni NAT.
- ¿Es **malware activo** que podría atacar al anfitrión? **Red interna**, sin
  el anfitrión en la red.
:::

:::precision Solo-anfitrión no aísla del anfitrión
En modo solo-anfitrión, el **anfitrión** está en la red (`192.168.56.1`).
Una diana comprometida o un malware que se propague por la red pueden
atacar los servicios que el anfitrión escuche en esa interfaz. Por eso el
laboratorio aislado exige además los controles de
[OPSEC](#/asignaturas/foundations/temas/isolated-lab-opsec), y el malware
activo se lleva a una red interna.
:::
