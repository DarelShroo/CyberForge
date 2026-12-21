## Direcciones MAC y problemas de red

### La MAC de una máquina virtual

Cada adaptador de red virtual tiene una **dirección MAC** de 48 bits.
VirtualBox las genera con su prefijo de fabricante (OUI) `08:00:27`; el
resto es aleatorio. Esa MAC se guarda en el `.vbox` y, por tanto, **viaja
con la máquina** cuando se exporta.

En una red física, cada MAC debe ser **única**: el conmutador y el servidor
DHCP identifican a cada equipo por ella.

### El problema de importar la misma OVA

Si veinte alumnos importan la misma OVA **conservando las MAC** y la
conectan en **modo puente** a la red del aula, aparecen veinte equipos con
la misma MAC en la misma red. Consecuencias:

| Síntoma | Causa |
|:--|:--|
| Varias VM reciben **la misma IP** | El servidor DHCP asocia la concesión a la MAC (o al identificador de cliente): para él, son el mismo equipo |
| Conexiones que se cortan y vuelven | Dos equipos responden a la misma IP; las cachés ARP cambian sin parar |
| El conmutador registra ***MAC flapping*** | Ve la misma MAC entrar por dos puertos distintos y su **tabla CAM** cambia constantemente de puerto |
| SSH avisa de que la huella del servidor ha cambiado | Cada conexión llega a una máquina distinta con la misma IP |

La **tabla CAM** (*Content Addressable Memory*) del conmutador asocia cada
MAC con el puerto por el que la ha visto. Si la misma MAC aparece por dos
puertos, la entrada salta de uno a otro (*flapping*) y las tramas llegan
unas veces a un equipo y otras al otro. Muchos conmutadores gestionados lo
detectan y lo registran como alerta; algunos bloquean el puerto.

### La política de MAC al importar

Al importar una OVA, VirtualBox ofrece tres políticas:

| Política | Efecto | Cuándo |
|:--|:--|:--|
| Incluir todas las direcciones MAC | Conserva todas | Solo si la máquina original **no** va a coexistir con la copia (traslado, restauración) |
| Incluir solo las MAC de adaptadores NAT | Conserva las de los adaptadores en NAT y regenera las demás | Adaptadores NAT, que nunca se ven entre sí |
| **Generar nuevas MAC para todos los adaptadores** | Regenera todas | **La opción segura** para repartir una misma OVA entre varios equipos |

Desde la línea de órdenes, `VBoxManage import` genera MAC nuevas por
defecto, salvo que se pida conservarlas con `--options keepallmacs` o
`--options keepnatmacs`.

Si la máquina ya está importada, se regenera la MAC con la VM apagada
(Configuración → Red → Avanzadas → botón de regenerar) o con:

```bash
VBoxManage modifyvm "Ubuntu-Server" --mac-address1 auto
```

:::ampliacion Misma IP con MAC distintas: el machine-id
A veces, aun con MAC distintas, dos clones reciben la misma IP. En Ubuntu,
`systemd-networkd` (el que usa netplan) no identifica al cliente DHCP por
la MAC, sino por un identificador derivado de `/etc/machine-id`, y dos
clones de la misma OVA tienen el mismo. Se arregla regenerando el
identificador en el clon:

```bash
sudo rm /etc/machine-id
sudo systemd-machine-id-setup
sudo reboot
```

o pidiendo a netplan que use la MAC (`dhcp-identifier: mac` en la
interfaz). Por el mismo motivo, conviene regenerar también las **claves de
host SSH** de un clon: si no, todos los clones presentan la misma huella.
:::

### Casos de diagnóstico

**Caso 1.** Dos alumnos importan la misma OVA en puente y ambos ven la IP
`192.168.0.57`. El `ping` funciona a ratos. **Diagnóstico:** MAC
duplicada. **Comprobación:** `ip link show enp0s3` en las dos VM muestra la
misma `link/ether`. **Solución:** apagar una, regenerar su MAC y renovar la
concesión (`sudo networkctl renew enp0s3` o reiniciar).

**Caso 2.** Las MAC son distintas, pero el router sigue dando la misma IP a
los dos clones. **Diagnóstico:** el identificador de cliente DHCP es el
mismo porque comparten `/etc/machine-id`. **Solución:** regenerarlo, como
en el recuadro anterior.

**Caso 3.** Tras importar una OVA, la VM no tiene red. `ip -brief link`
muestra la interfaz `DOWN` o con otro nombre. **Diagnóstico:** la
configuración de red del invitado hacía referencia a la MAC antigua o a un
nombre de interfaz distinto. **Solución:** revisar `/etc/netplan/*.yaml` y
aplicar con `sudo netplan apply`.

| Orden | Para qué |
|:--|:--|
| `ip -brief link` | MAC y estado de cada interfaz |
| `ip neigh` | Caché ARP: qué MAC responde a cada IP |
| `sudo arp-scan --localnet` | Detecta IP duplicadas: la misma IP aparece con dos MAC (`DUP:`) |
| `VBoxManage showvminfo <vm> --machinereadable \| grep macaddress` | MAC configuradas en VirtualBox |
