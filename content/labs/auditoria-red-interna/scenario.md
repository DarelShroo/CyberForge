Eres el auditor de **una** máquina: una **Metasploitable 2**, el sistema Linux
que Rapid7 distribuye vulnerable a propósito. Tu **Kali** hace la auditoría
desde una red solo-anfitrión. Recorres las fases de una auditoría de verdad:
reglas de enfrentamiento, reconocimiento, inventario de servicios, relación con
vulnerabilidades conocidas e informe. **No se explota nada**: la explotación
llega en las unidades siguientes.

Todo se hace **en tu equipo, con las herramientas originales**. CyberForge no
ve tus máquinas: te guía por fases, te da pistas y evalúa las evidencias que
entregas.

### Objetivo

Auditar una sola diana con nmap y searchsploit, sin salirte del alcance que
tú mismo has escrito, y entregar un resumen ejecutivo con cuatro
vulnerabilidades conocidas (con su CVE) que has comprobado sin explotar.

### Antes de empezar

- Teoría: [el alcance y las fases](#/asignaturas/ethical-hacking/temas/conceptos-auditoria-hacking-etico?seccion=fases),
  [las herramientas, nmap incluido](#/asignaturas/ethical-hacking/temas/conceptos-auditoria-hacking-etico?seccion=herramientas)
  y [las vulnerabilidades y CVSS](#/asignaturas/ethical-hacking/temas/conceptos-auditoria-hacking-etico?seccion=vulnerabilidades).
- Descargas oficiales: [VirtualBox](https://www.virtualbox.org/wiki/Downloads),
  [Kali Linux](https://www.kali.org/get-kali/) y
  [Metasploitable 2](https://docs.rapid7.com/metasploit/metasploitable-2/)
  (también en [SourceForge](https://sourceforge.net/projects/metasploitable/files/Metasploitable2/)).
  Verifica la suma de control cuando la publique el sitio.
- Metasploitable 2 viene como un disco `.vmdk`: crea una máquina nueva en
  VirtualBox (Linux, Ubuntu de 32 bits, 1 GB de RAM) y elige ese disco existente.
- Red: el adaptador solo-anfitrión de VirtualBox (`192.168.56.0/24`; anfitrión
  `.1`, DHCP `.100`, máquinas `.101`-`.200`). Metasploitable 2 solo con **ese**
  adaptador; Kali con NAT y el solo-anfitrión. Las reglas de evaluación esperan
  este rango.
- En Kali: `sudo apt install nmap exploitdb` si no los tienes.

| Dónde | Qué se ejecuta |
|:--|:--|
| Anfitrión | VirtualBox y las dos máquinas; `VBoxManage` para saber la IP de la diana |
| Kali | nmap, searchsploit y los ficheros `roe.txt`, `hallazgos.txt` y `resumen.txt` |
| Metasploitable 2 | Solo está encendida: no inicias sesión ni cambias nada dentro |
| CyberForge | Nada en tus equipos: guía y evaluación |

### Cómo se evalúa

Al pulsar **Empezar la práctica** recibes un **código personal**. Cada orden
propuesta empieza con `echo <tu código>`: así la captura demuestra que es tuya
y de esta sesión. Pega la **salida completa** en cada fase. Se comprueba que es
la salida de la herramienta pedida, que cumple el objetivo sin salirse del
alcance, que es **coherente** con las fases anteriores (la misma IP de la
diana en las reglas, el barrido, el inventario y el informe) y que entiendes lo
que muestra con unas preguntas.

:::precision Lo que la evaluación no puede ver
Las reglas leen texto: alguien que fabrique una salida coherente podría
engañarlas, como en un informe en papel. Lo que entregas forma parte de tu
evaluación y el profesorado puede pedirte que lo repitas en clase. Tampoco
sabe si Metasploitable 2 es **tu** máquina ni si el segmento es tuyo: eso lo
afirmas tú en tus reglas de enfrentamiento.
:::

### Seguridad

- Metasploitable 2 tiene fallos graves a propósito. **Nunca** con adaptador
  puente ni NAT, y nunca en una red que no sea tuya.
- Todas las órdenes van contra la IP de tus reglas (salvo el barrido del
  segmento solo-anfitrión de la fase 2). No escanees el anfitrión, el DHCP ni
  ninguna otra máquina.
- No uses `--script vuln`, Metasploit ni scripts de puerta trasera: son
  explotación.
- No pegues contraseñas ni claves: no hacen falta.

### Recuperación

**Reiniciar práctica** te da un código nuevo y vuelve a la primera fase. Tus
máquinas no se tocan. Si Metasploitable 2 cambia de IP al reiniciarla, rehaz
las reglas con la nueva dirección y repite desde la fase 1.
