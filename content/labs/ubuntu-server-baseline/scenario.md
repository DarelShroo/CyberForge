Acabas de importar en el aula la plantilla **Ubuntu Server** que comparte
todo el grupo y la has conectado en **red puente**, así que el servidor ya
tiene una IP de la red del centro y cualquiera de esa red puede intentar
entrar. Antes de darlo por bueno tienes que hacerlo tuyo: una cuenta con
nombre y apellidos, SSH sin root, saber quién ha intentado entrar y una
**línea base** con la que comparar más adelante.

### Objetivo

Hacer en la terminal la parte de la práctica 4 que no depende de
VirtualBox: cuenta nominal con `sudo`, configuración efectiva de SSH y
huella de su clave (TOFU), lectura de `/var/log/auth.log` y una auditoría
inicial automatizada y sellada con SHA-256. La parte de VirtualBox (importar,
red puente, instantánea) la haces en tu equipo con la guía del final.

### Conceptos relacionados

- Importar una OVA, políticas de MAC e instantáneas: [virtualización](#/asignaturas/foundations/temas/virtualization).
- Modos de red de VirtualBox y red puente: [redes de computadores](#/asignaturas/foundations/temas/computer-networks).
- `ip`, `ss` y comprobación de puertos: [diagnóstico de red](#/asignaturas/foundations/temas/network-diagnostics).
- Huellas SHA-256 como prueba de integridad: [funciones hash](#/asignaturas/foundations/temas/hash-functions).
- Mínimo privilegio y cuentas nominales: [arquitectura de defensas](#/asignaturas/foundations/temas/defense-architecture).

### Entorno y preparación

| Ruta | Contenido |
|:--|:--|
| `/root/LEEME.txt` | Instrucciones y entregas |
| `/etc/ssh/` | Configuración de SSH tal como quedó tras la instalación |
| `/var/log/auth.log` | Registro de autenticación de los últimos días (simulado) |
| `/root/memoria/` | Carpeta para tus respuestas |

SSH está en marcha, pero este laboratorio no tiene `systemd`: para recargar
la configuración usa `kill -HUP "$(cat /run/sshd.pid)"` en lugar de
`systemctl reload ssh`. Las IP del registro son de documentación
(`203.0.113.0/24`) o privadas inventadas.

:::ampliacion Diferencias con la práctica original
- Aquí el servidor es un contenedor Debian, no la máquina virtual Ubuntu: las
  órdenes son las mismas salvo las de `systemd` (`hostnamectl`,
  `timedatectl`, `resolvectl`, `systemctl`), que solo puedes usar en tu VM.
- La instalación deja `PermitRootLogin yes` en un fichero de
  `/etc/ssh/sshd_config.d/` para que veas por qué hay que comprobar la
  configuración **efectiva** con `sshd -T` y no solo el fichero principal.
- El registro de autenticación incluye además un intento de fuerza bruta
  desde Internet: con la red puente el servidor queda expuesto a toda la red
  a la que está conectado.
:::

### Procedimiento

1. **Cuenta nominal**: `operador`, con `sudo`, bash y contraseña.
2. **SSH**: sin acceso directo de root y con la huella Ed25519 anotada.
3. **Registro**: quién atacó, cuántas veces y quién entró de verdad.
4. **Línea base**: script de auditoría, informe y huellas SHA-256.

### Guía para tu máquina virtual en VirtualBox

:::ampliacion Pasos en VirtualBox y Ubuntu Server
La memoria de la práctica recoge los resultados, no todos los pasos. Este
procedimiento los completa como ampliación didáctica; los nombres entre
`<...>` son tuyos.

**1. Importar sin duplicar MAC.** *Archivo → Importar servicio
virtualizado*, elige la OVA y, en *Política de dirección MAC*, **Generar
nuevas direcciones MAC para todos los adaptadores de red**. Si todo el aula
conserva la MAC de la plantilla y conecta en puente, los equipos comparten
MAC en el mismo switch y el DHCP y la tabla CAM se vuelven locos. Desde la
línea de órdenes, `VBoxManage import` genera MAC nuevas por defecto.

**2. Red puente.** Con la VM apagada: *Configuración → Red → Adaptador 1 →
Conectado a: Adaptador puente* y elige la tarjeta física con la que sales a
la red (mejor la de cable: algunos puntos de acceso Wi-Fi rechazan MAC que no
son la del equipo). En línea de órdenes:

```bash
VBoxManage modifyvm "<vm>" --nic1 bridged --bridge-adapter1 "<tarjeta física>"
```

**3. Comprobar la red dentro de la VM.**

```bash
ip -br a                 # IP de la red del aula, no 10.0.2.15 (eso sería NAT)
ip route                 # puerta de enlace
resolvectl status        # servidores DNS
ping -c 4 <puerta de enlace>; ping -c 4 8.8.8.8; ping -c 4 ubuntu.com
```

Si falla el último pero no el segundo, el problema es de DNS, no de red.

**4. Identidad y hora.**

```bash
sudo hostnamectl set-hostname srv-fia-<nombre>   # y ajusta la línea 127.0.1.1 de /etc/hosts
sudo timedatectl set-timezone Atlantic/Canary    # o la zona que corresponda
timedatectl                                      # «System clock synchronized: yes»
sudo adduser <nombre> && sudo usermod -aG sudo <nombre>
```

**5. SSH desde el anfitrión.** En el servidor, `sudo sshd -T | grep -E
'permitrootlogin|passwordauthentication'` y `ssh-keygen -lf
/etc/ssh/ssh_host_ed25519_key.pub`. En Windows:

```powershell
Test-NetConnection <ip-del-servidor> -Port 22    # TcpTestSucceeded : True
ssh <nombre>@<ip-del-servidor>
```

La primera conexión muestra la huella del servidor: **compárala** con la que
has visto en la consola antes de escribir `yes` (TOFU). Para recargar SSH en
Ubuntu: `sudo sshd -t && sudo systemctl reload ssh`.

**6. Actualizaciones.** `sudo apt update && apt list --upgradable` y
`ls /var/run/reboot-required` (si existe, hay que reiniciar).

**7. Línea base e instantánea.** Ejecuta el mismo `auditoria_inicial.sh` y
calcula las huellas. Después apaga la VM y toma la instantánea de
referencia:

```bash
VBoxManage snapshot "<vm>" take "Linea_Base" --description "Servidor bastionado y auditado"
```

**8. Trazabilidad del entorno y uso de IA.** Cierra la memoria con el
sistema anfitrión y su versión, la versión de VirtualBox, el cliente SSH
(`ssh -V`), si usaste asistencia con IA (herramienta y modelo) y **cómo
comprobaste en la consola** cada resultado que te propuso.

No publiques en la memoria datos que identifiquen tu red: si tienes que
entregar IP o MAC, basta con indicar el rango o tacharlas en parte.
:::
