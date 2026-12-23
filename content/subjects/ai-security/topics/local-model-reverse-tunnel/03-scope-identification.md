## Identificar DC-1 sin escanear la red

Para auditar DC-1 necesitas su dirección IP. DHCP puede cambiarla en cada
arranque, así que hay que averiguarla cada vez. La cuestión es **cómo**: una
mala forma de hacerlo ya sale del alcance autorizado.

:::precision Corrección del alcance respecto al material original
El material de la práctica propone descubrir DC-1 con
`nmap -sn 192.168.56.0/24 --exclude 192.168.56.1,192.168.56.100`. Esa orden
**no** acota el objetivo a DC-1: recorre las otras 254 direcciones del /24
(nmap cuenta también la `.0` y la `.255`) y alcanza a cualquier otro equipo que
esté en el segmento, incluidas
las máquinas de otros compañeros si la red es compartida y la propia Kali. La
regla de compromiso dice «objetivo único: DC-1», y excluir dos direcciones no
convierte a las demás en objetivos válidos.

Hay una forma que no toca la red: DC-1 es **tu** máquina virtual, así que
puedes preguntar a VirtualBox cuál es su [dirección MAC](#/biblioteca/conceptos/direccion-mac)
y a su servidor [DHCP](#/biblioteca/conceptos/dhcp) qué dirección IP le dio.
No se envía ningún paquete a ningún equipo. El descubrimiento de segmento con
`nmap -sn` solo es admisible como actividad **separada**, con autorización
expresa y en una red desechable donde todo lo que responda sea tuyo.
:::

### Paso 1: la MAC de DC-1

En el anfitrión (PowerShell o terminal Linux; en Windows puede ser necesario
usar `& "C:\Program Files\Oracle\VirtualBox\VBoxManage.exe"`):

```text
VBoxManage showvminfo "DC-1" --machinereadable | grep macaddress1
```

En PowerShell no existe `grep`; usa `Select-String`:

```text
VBoxManage showvminfo "DC-1" --machinereadable | Select-String macaddress1
```

La salida tiene la forma `macaddress1="080027AABBCC"` (valor de ejemplo). Una
dirección MAC identifica la tarjeta de red de la máquina virtual.

### Paso 2: la concesión DHCP

Con esa MAC, pregunta al servidor DHCP de VirtualBox qué IP concedió:

```text
VBoxManage dhcpserver findlease --interface=vboxnet0 --mac-address=080027AABBCC
```

En Windows el nombre de la interfaz es «VirtualBox Host-Only Ethernet
Adapter». La salida indica la dirección IP, el estado y la hora de la
concesión. Es la información que el servidor ya tenía; no genera tráfico. Si el
estado es `expired` o `released`, esa concesión ya no vale: arranca DC-1, espera
a que pida dirección y repite.

También puedes leer el fichero de concesiones, en Linux
`~/.config/VirtualBox/HostInterfaceNetworking-vboxnet0-Dhcpd.leases`, con
`grep -i -A2 '08:00:27:AA:BB:CC'` sobre él: ahí la MAC se escribe con dos puntos.

### Paso 3: comprobar y escanear solo ese destino

Apunta la IP, por ejemplo `192.168.56.103`, como IP_DC1. Desde Kali, y solo
contra ella:

```text
nmap -sV -sC -Pn -p- -oN nmap_dc1.txt 192.168.56.103
```

| Opción | Qué hace |
|:--|:--|
| `-sV` | Detecta la versión de cada servicio |
| `-sC` | Ejecuta los scripts por defecto de [nmap](#/biblioteca/conceptos/nmap) |
| `-Pn` | No hace descubrimiento previo: ya sabes que la máquina está |
| `-p-` | Todos los puertos TCP (1 a 65535) |
| `-oN fichero` | Guarda el resultado en texto |

`-p-` tarda más y genera mucho tráfico, pero solo hacia un destino autorizado.

### Comprobar que el objetivo es el correcto

Antes de escanear, comprueba tres cosas: que la IP del paso 2 pertenece a la
MAC de DC-1; que no es `.1` (anfitrión), `.100` (DHCP) ni la de Kali; y que
la orden lleva **una** IP, no un rango como `192.168.56.0/24` ni una lista.
Es un control humano: la herramienta no lo hará por ti, y un agente de IA
tampoco (lo verás en temas posteriores).

### Si no encuentras la concesión

- DC-1 está apagada o aún no pidió dirección: espera unos segundos.
- Usas el nombre de interfaz equivocado: lista las existentes con
  `VBoxManage list hostonlyifs`.
- DC-1 tiene la IP fija configurada a mano: míralo en su consola, no
  explorando la red.
