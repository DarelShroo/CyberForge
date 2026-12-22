Vas a montar, **en tu equipo**, el laboratorio con el que harás las prácticas de
hacking ético: una **Kali** oficial y la diana vulnerable **DC-1**, dentro de
VirtualBox. Antes de lanzar nada contra la diana tienes que confinarla,
saber exactamente cuál es, poder llamarla por su nombre y **demostrar** que no
puede salir del laboratorio.

Todo se hace **con las herramientas originales**. CyberForge no ve tus máquinas:
te guía por fases y evalúa las evidencias que entregas.

### Objetivo

Una red solo-anfitrión (`vboxnet0`, 192.168.56.0/24) con Kali y DC-1, DC-1
con un único adaptador y sin salida a Internet, su IP localizada solo dentro de
esa red, y los cinco controles de aislamiento comprobados con salidas reales.
**No hay explotación** en esta práctica: eso es la práctica 4.

### Antes de empezar

- Teoría: [laboratorio aislado y OPSEC](#/asignaturas/foundations/temas/isolated-lab-opsec),
  en especial [los cinco controles](#/asignaturas/foundations/temas/isolated-lab-opsec?seccion=five-controls)
  y [la lista previa a encender una diana](#/asignaturas/foundations/temas/isolated-lab-opsec?seccion=pre-power-checklist).
- Redes: [modos de red de VirtualBox](#/asignaturas/foundations/temas/computer-networks?seccion=virtualbox-network-modes)
  y [equipos con dos adaptadores](#/asignaturas/foundations/temas/computer-networks?seccion=dual-homed).
- Diagnóstico: [interfaces y rutas](#/asignaturas/foundations/temas/network-diagnostics?seccion=interfaces-routes)
  y [resolución de nombres](#/asignaturas/foundations/temas/network-diagnostics?seccion=dns-resolution).
- Alcance: [reglas de enfrentamiento](#/asignaturas/foundations/temas/roles-legal-framework?seccion=rules-of-engagement).
- Descargas oficiales:
  [DC-1 en VulnHub](https://www.vulnhub.com/entry/dc-1,292/) (autor: DCAU) y
  [Kali para VirtualBox](https://www.kali.org/get-kali/#kali-virtual-machines).
  **Comprueba los hashes**: VulnHub publica para `DC-1.zip` el MD5
  `D052D37F7C819A2B5488FE2BFF4571D8` y el SHA1
  `BDDCADF7E8CFA1FF8BE04E446886EAD50B33761D` (`sha1sum DC-1.zip` en Linux,
  `Get-FileHash -Algorithm SHA1 DC-1.zip` en PowerShell). Kali publica el
  SHA256 de cada imagen en su página de descargas.
- Importa los dos (`Archivo → Importar servicio virtualizado`) **sin
  encenderlos**. DC-1 llega configurada en **puente**: si la enciendes antes de
  cambiarlo, estará en tu red real.

| Dónde | Qué se ejecuta |
|:--|:--|
| Anfitrión | VirtualBox y `VBoxManage` (red solo-anfitrión, adaptadores, instantáneas) y la comprobación del reenvío IP |
| Kali | `netdiscover`, `nmap -sn`, `ip`, `getent` y `curl -I`, siempre contra DC-1 o 192.168.56.0/24 |
| DC-1 | Solo está encendida; no se entra en ella ni se ataca |
| CyberForge | Nada en tus equipos: guía y evaluación |

### Cómo se evalúa

Al pulsar **Empezar la práctica** recibes un **código personal**. Cada orden
propuesta empieza con `echo <tu código>`: así la captura demuestra que es tuya
y de esta sesión. Pega la **salida completa** en cada fase. Se comprueba que es
la salida de la herramienta pedida, que cumple el objetivo, que es coherente con
las fases anteriores (la misma MAC y la misma IP de DC-1 en todas) y que
entiendes lo que muestra.

Las fases:

1. **Descubrimiento**: red solo-anfitrión, adaptadores de DC-1 y su IP en 192.168.56.0/24.
2. **Nombre**: `diana.lab.local` en `/etc/hosts` y cabeceras HTTP con `curl -I`.
3. **Rutas**: Kali sin ruta por defecto por la red del laboratorio.
4. **OPSEC**: reenvío IP, portapapeles, arrastrar y soltar, promiscuo e instantáneas.

:::precision Lo que la evaluación no puede ver
Las reglas leen texto: alguien que fabrique una salida coherente podría
engañarlas, como en un informe en papel. Tampoco ven si DC-1 está de verdad
apagada mientras la configuras, ni si la instantánea se tomó con la
configuración correcta. Lo que entregas forma parte de tu evaluación y el
profesorado puede pedirte que lo repitas en clase.
:::

### Seguridad

- **Alcance**: solo DC-1 y, en el descubrimiento, solo 192.168.56.0/24. Ni la
  `.1` (tu anfitrión), ni la `.100` (el servidor DHCP), ni tu Kali, ni la red
  del centro, ni Internet son objetivos.
- DC-1 nunca en puente, NAT ni red NAT. Si un control falla, no la enciendas.
- No pegues contraseñas ni claves: no hacen falta.

### Recuperación

**Reiniciar práctica** te da un código nuevo y vuelve a la primera fase. Tus
máquinas no se tocan; si algo salió mal en ellas, restaura la instantánea
`Base_Red_Aislada` (solo si se tomó con la configuración ya corregida).
