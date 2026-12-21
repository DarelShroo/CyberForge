## VirtualBox por dentro

### Los ficheros de una máquina virtual

Cada máquina de VirtualBox vive en su propia carpeta (en Linux, por
defecto `~/VirtualBox VMs/<nombre>/`):

```text
VirtualBox VMs/
└── Kali/
    ├── Kali.vbox          ← configuración (XML)
    ├── Kali.vbox-prev     ← copia de la configuración anterior
    ├── Kali.vdi           ← disco virtual
    ├── Logs/              ← registros de arranque (VBox.log)
    └── Snapshots/         ← discos diferenciales y estados guardados
```

| Fichero | Qué contiene |
|:--|:--|
| `.vbox` | La **configuración** en **XML**: CPU, memoria, controladoras, discos conectados, **adaptadores de red** con su modo y su **dirección MAC**, carpetas compartidas, portapapeles… |
| `.vdi` | El **disco** en el formato propio de VirtualBox. También admite `.vmdk` (VMware) y `.vhd`/`.vhdx` (Microsoft) |
| `.sav` | El estado de la RAM cuando se guarda una máquina en ejecución |
| `.ovf` | *Open Virtualization Format*: descriptor XML estándar de una o varias máquinas, para llevarlas a otro hipervisor |
| `.ova` | *Open Virtual Appliance*: **un solo fichero** (un archivo `tar`) con el `.ovf`, los discos y un **manifiesto** `.mf` con sus hashes |

Un fragmento de la parte de red de un `.vbox` se lee sin dificultad:

```xml
<Adapter slot="0" enabled="true" MACAddress="080027A1B2C3" type="82540EM">
  <NAT/>
</Adapter>
<Adapter slot="1" enabled="true" MACAddress="080027D4E5F6" promiscuousModePolicy="AllowAll" type="82540EM">
  <HostOnlyInterface name="vboxnet0"/>
</Adapter>
```

Cada adaptador guarda también, dentro de `<DisabledModes>`, la última
configuración de los modos que no está usando, para recuperarla si se
cambia de modo.

El **hardware virtual** se elige en la configuración: número de CPU y RAM,
tipo de controladora de disco (SATA, NVMe), modelo de tarjeta de red
(Intel PRO/1000, *virtio-net*) y hasta ocho adaptadores de red, de los que
la interfaz gráfica muestra cuatro.

:::precision No edites el .vbox a mano con la máquina abierta
VirtualBox reescribe el `.vbox` al cerrar. Cualquier cambio manual se
pierde o, peor, deja la máquina inservible. La configuración se cambia
desde la interfaz o con `VBoxManage modifyvm`, con la máquina apagada.
:::

### Exportar e importar: OVF y OVA

Exportar una máquina como `.ova` es la forma habitual de repartir un
laboratorio: el docente prepara la máquina y cada alumno la importa. El
manifiesto `.mf` contiene el SHA-256 de cada fichero del paquete, y
VirtualBox lo comprueba al importar: si el disco se ha corrompido o
alterado, la importación falla. Es la misma verificación de integridad que
`sha256sum -c`.

```bash
tar -tvf Ubuntu-Server.ova          # una OVA es un tar: .ovf, .vmdk y .mf
VBoxManage import Ubuntu-Server.ova --dry-run   # ver qué se va a crear
```

Al importar, VirtualBox pregunta qué hacer con las **direcciones MAC**. Es
una decisión con consecuencias, que se trata en la sección de
[direcciones MAC](#/asignaturas/foundations/temas/virtualization).
