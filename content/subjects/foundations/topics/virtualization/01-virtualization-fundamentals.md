## Fundamentos de virtualización

### Qué es virtualizar

**Virtualizar** es ejecutar varios sistemas operativos completos en un
mismo equipo físico, cada uno creyendo que tiene su propio hardware: CPU,
memoria, disco y tarjetas de red. Cada uno de esos sistemas es una
**máquina virtual** (VM, *virtual machine*); el equipo físico es el
**anfitrión** (*host*) y cada sistema virtualizado, un **invitado**
(*guest*).

El software que reparte el hardware real entre las máquinas virtuales y
las mantiene separadas es el **hipervisor**, también llamado **VMM**
(*Virtual Machine Monitor*).

### Ayuda del procesador: VT-x y AMD-V

Los procesadores actuales incluyen instrucciones específicas para que el
hipervisor ejecute el código del invitado directamente en la CPU, de
forma segura y rápida:

| Fabricante | Extensión | Bandera en `/proc/cpuinfo` |
|:--|:--|:--|
| Intel | **VT-x** (Intel Virtualization Technology) | `vmx` |
| AMD | **AMD-V** (también llamada SVM) | `svm` |

Suelen venir **desactivadas** en la BIOS/UEFI de fábrica. Si VirtualBox
avisa de que no puede arrancar una máquina de 64 bits, es lo primero que
hay que comprobar.

```bash
grep -cE 'vmx|svm' /proc/cpuinfo   # mayor que 0: la CPU lo admite y está activo
lscpu | grep -i virtualiz          # Virtualization: VT-x  /  AMD-V
```

En Windows, el Administrador de tareas (pestaña Rendimiento → CPU) muestra
«Virtualización: Habilitado».

### Hipervisores de tipo 1 y de tipo 2

<figure class="diagram"><svg viewBox="0 0 640 230" role="img" aria-labelledby="hv-t hv-d"><title id="hv-t">Hipervisor tipo 1 frente a tipo 2</title><desc id="hv-d">A la izquierda, tipo 1: el hipervisor se apoya directamente sobre el hardware y encima van las máquinas virtuales. A la derecha, tipo 2: sobre el hardware hay un sistema operativo anfitrión, sobre él el hipervisor como aplicación y encima las máquinas virtuales.</desc><text x="150" y="20" text-anchor="middle" class="t-title">Tipo 1 (nativo)</text><rect class="box-info" x="20" y="30" width="80" height="40" rx="4"/><text x="60" y="55" text-anchor="middle" class="t-small">VM 1</text><rect class="box-info" x="110" y="30" width="80" height="40" rx="4"/><text x="150" y="55" text-anchor="middle" class="t-small">VM 2</text><rect class="box-info" x="200" y="30" width="80" height="40" rx="4"/><text x="240" y="55" text-anchor="middle" class="t-small">VM 3</text><rect class="box-accent" x="20" y="80" width="260" height="40" rx="4"/><text x="150" y="105" text-anchor="middle">Hipervisor</text><rect class="box" x="20" y="170" width="260" height="40" rx="4"/><text x="150" y="195" text-anchor="middle">Hardware</text><text x="150" y="150" text-anchor="middle" class="t-muted t-small">ESXi · Hyper-V · Xen · KVM · Proxmox VE</text><text x="490" y="20" text-anchor="middle" class="t-title">Tipo 2 (alojado)</text><rect class="box-info" x="360" y="30" width="80" height="40" rx="4"/><text x="400" y="55" text-anchor="middle" class="t-small">VM 1</text><rect class="box-info" x="450" y="30" width="80" height="40" rx="4"/><text x="490" y="55" text-anchor="middle" class="t-small">VM 2</text><rect class="box" x="540" y="30" width="80" height="40" rx="4"/><text x="580" y="50" text-anchor="middle" class="t-small">Otras</text><text x="580" y="63" text-anchor="middle" class="t-small">apps</text><rect class="box-accent" x="360" y="80" width="170" height="40" rx="4"/><text x="445" y="105" text-anchor="middle">Hipervisor</text><rect class="box-warn" x="360" y="125" width="260" height="40" rx="4"/><text x="490" y="150" text-anchor="middle">SO anfitrión</text><rect class="box" x="360" y="170" width="260" height="40" rx="4"/><text x="490" y="195" text-anchor="middle">Hardware</text><text x="490" y="225" text-anchor="middle" class="t-muted t-small">VirtualBox · VMware Workstation · Parallels</text></svg><figcaption>El tipo 1 se apoya directamente sobre el hardware; el tipo 2 es una aplicación más del sistema anfitrión.</figcaption></figure>

| | Tipo 1 (nativo, *bare metal*) | Tipo 2 (alojado, *hosted*) |
|:--|:--|:--|
| Dónde se ejecuta | Directamente sobre el hardware | Como aplicación sobre un SO anfitrión |
| Rendimiento | Mayor: no hay SO intermedio | Menor: compite con el resto del anfitrión |
| Superficie de ataque | Pequeña: solo el hipervisor | Mayor: hipervisor **y** SO anfitrión completo |
| Uso típico | Centros de datos, servidores, nube | Equipo personal, formación, pruebas |
| Ejemplos | VMware ESXi, Microsoft Hyper-V, Xen, KVM, Proxmox VE | Oracle VirtualBox, VMware Workstation, Parallels Desktop |

Algunos casos frontera conviene conocerlos:

- **KVM** es un módulo del kernel de Linux que convierte el propio kernel
  en hipervisor; se clasifica como tipo 1 aunque el anfitrión sea un Linux
  completo. **QEMU** emula los dispositivos y, con KVM, aprovecha VT-x/AMD-V.
- **Proxmox VE** es una distribución basada en Debian que integra KVM (para
  máquinas virtuales) y LXC (para contenedores) con una interfaz web.
- **Hyper-V**, al activarse en Windows, pasa a ejecutarse por debajo del
  propio Windows.

:::precision VirtualBox y Hyper-V en el mismo Windows
Si en Windows están activos Hyper-V, WSL 2, la Plataforma de máquina
virtual o el aislamiento del núcleo, VirtualBox no puede usar VT-x
directamente y funciona sobre la API de Hyper-V: arranca, pero mucho más
lento, y aparece una tortuga verde en la barra de estado de la VM. Para el
laboratorio conviene saberlo antes de culpar a la máquina virtual.
:::

### Para qué sirve en seguridad

- **Laboratorios** con máquinas vulnerables a propósito, sin exponerlas.
- **Análisis de malware** en un entorno que se puede restaurar.
- **Separación** de servicios: un servidor comprometido no arrastra a los
  demás.
- **Recuperación** rápida con instantáneas y plantillas.
- **Pruebas** de parches y configuraciones antes de producción.
