Vas a empezar las prácticas de hacking ético con una **Kali** y una diana
vulnerable, **DC-1**. Las dos comparten la red **solo-anfitrión**
`vboxnet0` (192.168.56.0/24), y Kali tiene además un adaptador **NAT** para
actualizarse. Antes de lanzar nada contra la diana tienes que saber
exactamente cuál es, poder llamarla por su nombre y, sobre todo, comprobar
que **no puede salir** del laboratorio.

### Objetivo

Aplicar la parte de la práctica 5 que se hace desde Kali: descubrir la
diana por su MAC, darle nombre en `/etc/hosts`, comprobar su servicio web,
interpretar una tabla de rutas con dos rutas por defecto y revisar los
cinco controles de aislamiento a partir de las evidencias de VirtualBox y
del anfitrión.

### Conceptos relacionados

- Los cinco controles y la comprobación antes de encender: [laboratorio aislado y OPSEC](#/asignaturas/foundations/temas/isolated-lab-opsec).
- NAT, solo-anfitrión y equipos con dos adaptadores: [redes de computadores](#/asignaturas/foundations/temas/computer-networks).
- `ip`, `getent`, `/etc/hosts` y `curl -I`: [diagnóstico de red](#/asignaturas/foundations/temas/network-diagnostics).
- Instantáneas y políticas de MAC: [virtualización](#/asignaturas/foundations/temas/virtualization).

### Entorno y preparación

Este equipo hace de **Kali**. Su adaptador solo-anfitrión es `eth1`, con
la dirección `192.168.56.102`; los demás equipos de esa red están simulados
dentro del propio laboratorio, así que `nmap` y `curl` funcionan con
paquetes reales sin salir de él.

| Ruta | Contenido |
|:--|:--|
| `/root/lab/evidencias/arp-scan.txt` | Barrido ARP de `eth1` hecho en la Kali real |
| `/root/lab/evidencias/vbox-DC-1.txt` | Configuración de DC-1 en VirtualBox |
| `/root/lab/evidencias/vbox-Kali.txt` | Configuración de Kali en VirtualBox |
| `/root/lab/evidencias/anfitrion.txt` | Reenvío IP del anfitrión |
| `/root/lab/evidencias/instantaneas.txt` | Instantáneas de las dos máquinas |
| `/root/lab/evidencias/kali-ip-route.txt` | Interfaces y rutas de una Kali con un problema |

:::ampliacion Diferencias con la práctica original
- No hay VirtualBox ni una DC-1 real: la diana solo imita la cabecera de su
  servidor web (`Apache/2.2.22`) y no tiene nada que explotar.
- `arp-scan` no puede funcionar en una red simulada en la propia máquina, por
  eso su salida es una evidencia. Las MAC y los UUID son inventados.
- Las evidencias de VirtualBox incluyen fallos a propósito para que
  practiques la revisión de los cinco controles. La Kali de la ruta errónea
  es la de un supuesto compañero; en la práctica original la ruta por
  defecto era la correcta.
:::

### Procedimiento

1. **Descubrimiento**: qué IP corresponde a la MAC de DC-1.
2. **Nombre**: `diana.lab.local` en `/etc/hosts`, `getent` y `curl -I`.
3. **Rutas**: por qué la Kali del compañero no sale a Internet y cómo se
   arregla sin romper nada más.
4. **OPSEC**: los cinco controles, uno por uno, con su evidencia.

### Guía para tu laboratorio en VirtualBox

:::ampliacion Pasos en VirtualBox
La memoria de la práctica recoge los resultados; este procedimiento
completa los pasos como ampliación didáctica.

**1. Red solo-anfitrión.** *Archivo → Herramientas → Administrador de red →
Redes solo-anfitrión*: `vboxnet0` con `192.168.56.1/24` y el servidor DHCP
activo (en la práctica, `192.168.56.100` con el rango `.101–.200`).

**2. Kali con dos adaptadores.** Adaptador 1 en **NAT**; adaptador 2 en
**Adaptador solo-anfitrión** `vboxnet0`, con *Modo promiscuo: Permitir
todo* solo en este. Dentro de Kali, `ip -brief address show` debe mostrar
`eth0` en 10.0.2.15 y `eth1` en 192.168.56.x, e `ip route show` **una
sola** ruta `default`, la de `eth0`.

**3. DC-1 con un único adaptador** en solo-anfitrión `vboxnet0`; el resto
desactivados. Portapapeles y arrastrar y soltar desactivados, sin
carpetas compartidas:

```bash
VBoxManage modifyvm "DC-1" --nic1=hostonly --host-only-adapter1=vboxnet0 --nic2=none
VBoxManage modifyvm "DC-1" --clipboard-mode=disabled --drag-and-drop=disabled
```

**4. Anfitrión sin reenvío** (Linux): `sysctl net.ipv4.ip_forward` debe
dar `0`. En Windows, servicio *Conexión compartida a Internet*
(`SharedAccess`) detenido.

**5. Descubrir y nombrar la diana desde Kali:**

```bash
sudo arp-scan --interface=eth1 --localnet      # o: sudo nmap -sn 192.168.56.0/24
echo '192.168.56.<x> diana.lab.local diana' | sudo tee -a /etc/hosts
getent hosts diana.lab.local
curl -sI http://diana.lab.local | head -n 3
```

**6. Golden Snapshots** con las dos máquinas **apagadas** y la
configuración ya revisada (el script del tema de laboratorio aislado lo
comprueba por ti):

```bash
VBoxManage snapshot "Kali" take "Base_Red_Aislada"
VBoxManage snapshot "DC-1" take "Base_Red_Aislada"
```

**7. Trazabilidad del entorno y uso de IA.** Anota el sistema anfitrión,
la versión de VirtualBox y de Kali, si usaste asistencia con IA (herramienta
y modelo) y con qué órdenes verificaste cada prueba de red y de aislamiento.

La diana nunca debe quedar expuesta a la LAN física ni a Internet: si un
control falla, no la enciendas hasta corregirlo.
:::
