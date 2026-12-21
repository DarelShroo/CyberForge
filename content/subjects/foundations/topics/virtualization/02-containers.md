## LXC, Incus y Docker

Una máquina virtual emula un ordenador completo con su propio kernel. Un
**contenedor** es otra cosa: un conjunto de procesos del anfitrión al que
el kernel le **oculta** el resto del sistema. Todos los contenedores
comparten el **mismo kernel** que el anfitrión.

### Cómo aísla el kernel de Linux

Dos mecanismos del kernel hacen posibles los contenedores:

| Mecanismo | Qué hace | Ejemplos |
|:--|:--|:--|
| **Namespaces** (espacios de nombres) | Dan a los procesos una **vista propia** de un recurso | `pid` (sus propios PID), `net` (sus interfaces y rutas), `mnt` (su sistema de ficheros), `uts` (su hostname), `user` (sus usuarios), `ipc`, `cgroup`, `time` |
| **cgroups** (grupos de control) | **Limitan y miden** cuánto consumen | CPU, memoria, E/S de disco, número de procesos |

Se comprueba en un minuto: un contenedor de Debian ejecutado en un
anfitrión Ubuntu muestra la distribución del contenedor, pero el **kernel
del anfitrión**, y su propio árbol de procesos empieza en el PID 1:

```bash
docker run --rm debian:bookworm-slim sh -c 'uname -r; head -1 /etc/os-release; readlink /proc/self/ns/pid'
uname -r; readlink /proc/self/ns/pid   # lo mismo en el anfitrión
```

```text
7.0.0-48-generic                            ← kernel del ANFITRIÓN
PRETTY_NAME="Debian GNU/Linux 12 (bookworm)"
pid:[4026533607]                            ← espacio de PID propio
7.0.0-48-generic
pid:[4026531836]                            ← el del anfitrión, distinto
```

La versión del kernel será la de tu anfitrión y los números de los
espacios de nombres cambian en cada ejecución; lo importante es que el
kernel coincide y el espacio de PID no.

### LXC e Incus: contenedores de sistema

**LXC** (*Linux Containers*) crea contenedores que se comportan como un
servidor Linux completo: arrancan **systemd**, tienen usuarios, servicios,
red propia y persisten como una máquina. **Incus** es el gestor moderno de
LXC (una bifurcación comunitaria de LXD, de 2023): crea, configura,
copia y hace instantáneas de contenedores y, también, de máquinas
virtuales.

Se usan para **servidores Linux persistentes** ligeros: un servidor web, un
DNS interno, un proxy. Arrancan en segundos y consumen mucho menos que una
VM. Los contenedores **sin privilegios** (*unprivileged*) usan el
namespace `user`: el `root` del contenedor es un usuario sin privilegios en
el anfitrión, lo que reduce mucho el daño de una fuga.

### Docker y OCI: contenedores de aplicación

**Docker** empaqueta **una aplicación** con sus dependencias:

| Concepto | Qué es |
|:--|:--|
| **Imagen** | Plantilla de solo lectura, formada por **capas** apiladas |
| **Capa** | Cambios de un paso de construcción; se comparten entre imágenes |
| **Dockerfile** | Receta para construir la imagen (`FROM`, `RUN`, `COPY`, `CMD`…) |
| **Contenedor** | Instancia en ejecución de una imagen, **efímera**: lo que escribe se pierde al borrarlo salvo que use volúmenes |
| **OCI** | *Open Container Initiative*: estándar de imágenes y ejecución, para que una imagen funcione con Docker, Podman o Kubernetes |
| **Docker Compose** | Define en un YAML varios contenedores que trabajan juntos |
| **Podman** | Alternativa compatible, sin demonio central y pensada para ejecutarse sin root |

Es la base de los **microservicios** y del despliegue moderno: la misma
imagen funciona igual en el portátil y en producción (**portabilidad**).

### Comparativa técnica

| | Hipervisor tipo 1 | Hipervisor tipo 2 | LXC/Incus | Docker |
|:--|:--|:--|:--|:--|
| Kernel | Propio de cada VM | Propio de cada VM | **Compartido** | **Compartido** |
| Sistemas invitados | Cualquiera (Windows, Linux, BSD) | Cualquiera | Solo Linux | Solo Linux (en Windows/macOS, dentro de una VM) |
| Arranque | Minutos | Minutos | Segundos | Segundos o menos |
| Consumo | Alto | Alto | Bajo | Muy bajo |
| Persistencia | Persistente | Persistente | Persistente (servidor) | Efímero (aplicación) |
| Aislamiento | **Muy alto** | Alto | Medio | Medio-bajo |
| Uso típico | Producción, nube | Laboratorio en el portátil | Servidores Linux ligeros | Aplicaciones y microservicios |

### Riesgos de escape

Un **escape** es salir del entorno aislado y alcanzar el anfitrión:

- **Escape de contenedor.** Como el kernel es compartido, un fallo del
  kernel o del entorno de ejecución basta. Ejemplos reales: CVE-2019-5736 y
  CVE-2024-21626 en `runc` (el componente que lanza los contenedores), o
  CVE-2022-0847 (*Dirty Pipe*) en el kernel. También lo facilitan
  configuraciones peligrosas: `--privileged`, montar `/var/run/docker.sock`
  o el sistema de ficheros del anfitrión dentro del contenedor.
- **Escape de máquina virtual.** Exige un fallo en el propio hipervisor o
  en sus dispositivos emulados, mucho más raro y caro. Ejemplo: VENOM
  (CVE-2015-3456), en el controlador de disquete emulado de QEMU.

:::fundamental Regla del laboratorio
Las **máquinas vulnerables** y las **muestras desconocidas** se ejecutan en
una **máquina virtual**, nunca en un contenedor: un contenedor comparte el
kernel con el anfitrión, y un exploit del kernel lo atraviesa. El
hipervisor añade una frontera mucho más difícil de cruzar.
:::

:::avanzado Lo mejor de los dos mundos
Hay tecnologías que ejecutan cada contenedor dentro de una micro-VM con su
propio kernel: **Kata Containers** o **Firecracker** (usado en servicios de
funciones en la nube). Mantienen la comodidad de las imágenes OCI con un
aislamiento cercano al de una máquina virtual. **gVisor** sigue otro
camino: intercepta las llamadas al sistema con un kernel de usuario.
:::
