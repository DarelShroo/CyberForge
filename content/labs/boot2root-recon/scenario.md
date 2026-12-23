Has empezado la fase de **reconocimiento** de un ejercicio de tipo
[boot2root](#/biblioteca/conceptos/boot2root) contra **DC-1**, en modo
[caja negra](#/biblioteca/conceptos/caja-negra): no tienes credenciales ni
documentación de la diana. Solo sabes que estará en tu red solo-anfitrión de
VirtualBox y que su dirección IP la reparte DHCP, así que **puede cambiar**.
Tu trabajo es **montar** el laboratorio, **identificar** la diana y
**levantar su superficie** de servicios, anotando solo lo que puedas demostrar.

### Cómo funciona este laboratorio

DC-1 es la **imagen original** de [VulnHub](https://www.vulnhub.com/entry/dc-1,292/)
y se ejecuta en **tu VirtualBox**, junto a tu Kali. CyberForge no la ejecuta ni
ve tu red: te guía por fases y **evalúa las evidencias** que entregas (la salida
de tus herramientas, con tu código personal en la primera línea).

### Objetivo

- Montar DC-1 y tu Kali en una red solo-anfitrión aislada (`192.168.56.0/24`).
- Descubrir la IP de la diana, que es dinámica, con un
  [reconocimiento activo](#/biblioteca/conceptos/reconocimiento-activo)
  limitado a esa red.
- Escanear con [nmap](#/biblioteca/conceptos/nmap) solo la diana y registrar
  sus [puertos](#/biblioteca/conceptos/puerto) y versiones
  ([fingerprinting](#/biblioteca/conceptos/fingerprinting)).
- Separar lo observado de lo supuesto antes de pasar a la
  [superficie de ataque](#/biblioteca/conceptos/superficie-ataque).

No hay explotación en este laboratorio: eso llega más adelante.

### Conceptos relacionados

- Metodología, reconocimiento y enumeración: [tema de reconocimiento y enumeración](#/asignaturas/ai-security/temas/boot2root-recon-enum).
- Límites de lo que puedes tocar: [reglas de enfrentamiento](#/biblioteca/conceptos/roe) y [OPSEC](#/biblioteca/conceptos/opsec).
- Lo que no se debe dar por hecho: [falso positivo](#/biblioteca/conceptos/falso-positivo) y [enumeración](#/biblioteca/conceptos/enumeracion).

### Entorno y preparación

| Pieza | Detalle |
|:--|:--|
| Anfitrión | VirtualBox con una red solo-anfitrión `192.168.56.0/24` |
| Kali | Una interfaz en esa red (p. ej. `eth1`) |
| DC-1 | Imagen original, sin modificar, en la misma red |

:::ampliacion Alcance y buenas prácticas
- Escanea **únicamente** `192.168.56.0/24`. Una salida con direcciones de otra
  red se rechaza: es un exceso de alcance.
- En la red hay más equipos (el DHCP de VirtualBox, tu Kali, el anfitrión):
  descubrir un equipo no es tener permiso para escanearlo ni significa que sea
  tu objetivo.
- Entrega siempre salidas reales y completas, con tu código en la primera
  línea (`echo {{codigo}}; orden`).
:::

### Procedimiento

1. **Montaje**: red solo-anfitrión y Kali con dirección en ella.
2. **Descubrimiento**: qué IP tiene DC-1 en tu red, y confirmación con `ping`.
3. **Escaneo**: servicios y versiones de la diana con `nmap -sV`.

Las fases son secuenciales: la IP que descubres en la segunda es la que debe
aparecer en el escaneo de la tercera.
