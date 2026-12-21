## Resumen, errores frecuentes y glosario

### Resumen

- Un **hipervisor** (VMM) reparte el hardware entre máquinas virtuales
  aisladas, con ayuda de **VT-x** (Intel) o **AMD-V** (AMD). El **tipo 1** se
  apoya en el hardware (ESXi, Hyper-V, Xen, KVM, Proxmox VE); el **tipo 2**
  es una aplicación del SO anfitrión (VirtualBox, VMware Workstation).
- Los **contenedores** comparten el kernel del anfitrión y se aíslan con
  **namespaces** y **cgroups**. **LXC/Incus** ofrece contenedores de sistema
  persistentes; **Docker/OCI**, contenedores de aplicación efímeros.
- Las máquinas vulnerables y las muestras desconocidas van en una **VM**: un
  exploit del kernel atraviesa un contenedor.
- Una máquina de VirtualBox es un `.vbox` (XML) y sus discos (`.vdi`). Se
  reparte como `.ova`: un `tar` con `.ovf`, discos y manifiesto de hashes.
- Una **instantánea** congela el disco y anota los cambios aparte (CoW). La
  **Golden Snapshot** es el estado limpio verificado. Una instantánea **no
  es una copia de seguridad**.
- Importar la misma OVA conservando las MAC provoca **MAC duplicadas**,
  conflictos DHCP y ***MAC flapping***: hay que **generar MAC nuevas**.

### Errores frecuentes

| Error | Corrección |
|:--|:--|
| «Docker es una máquina virtual ligera» | Docker comparte el kernel del anfitrión; una VM tiene el suyo |
| Analizar una muestra de malware en un contenedor | En una VM aislada, con instantánea previa |
| Activar VT-x en VirtualBox sin activarlo en la BIOS/UEFI | Primero en el firmware; comprobar con `lscpu` |
| Usar las instantáneas como copias de seguridad | Dependen del disco base y están en el mismo equipo |
| Tomar la Golden Snapshot después de empezar las pruebas | Se toma **antes**, con el estado verificado |
| Importar la OVA del aula con «incluir todas las MAC» en modo puente | Generar MAC nuevas para todos los adaptadores |
| Editar el `.vbox` con la máquina abierta | Usar la interfaz o `VBoxManage` con la VM apagada |

### Glosario

Las definiciones están en la [biblioteca de conceptos](#/biblioteca):

[Contenedores](#/biblioteca/conceptos/contenedores) · [Copy-on-Write](#/biblioteca/conceptos/copy-on-write) · [Docker](#/biblioteca/conceptos/docker) · [Escape de máquina virtual](#/biblioteca/conceptos/escape-vm) · [Golden Snapshot](#/biblioteca/conceptos/golden-snapshot) · [Hipervisor](#/biblioteca/conceptos/hipervisor) · [Instantánea de máquina virtual](#/biblioteca/conceptos/snapshot-vm) · [LXC](#/biblioteca/conceptos/lxc) · [MAC flapping](#/biblioteca/conceptos/mac-flapping) · [Máquina virtual](#/biblioteca/conceptos/maquina-virtual) · [Namespaces y cgroups](#/biblioteca/conceptos/namespaces-cgroups) · [OVA](#/biblioteca/conceptos/ova) · [Tabla CAM](#/biblioteca/conceptos/tabla-cam) · [VT-x y AMD-V](#/biblioteca/conceptos/virtualizacion-hardware)

### Relación con otros temas

- [Redes informáticas](#/asignaturas/foundations/temas/computer-networks):
  los modos de red de VirtualBox y la arquitectura de doble adaptador.
- [Laboratorio aislado y OPSEC](#/asignaturas/foundations/temas/isolated-lab-opsec):
  los controles que se aplican antes de encender una máquina vulnerable.
- [Resiliencia](#/asignaturas/foundations/temas/risk-resilience): copias de
  seguridad 3-2-1 frente a instantáneas.
