## Introducción

Un laboratorio de seguridad contiene, a propósito, cosas peligrosas:
máquinas con vulnerabilidades conocidas, herramientas de ataque y, a
veces, malware. **OPSEC** (*seguridad de las operaciones*) es el conjunto
de hábitos y controles que impiden que ese peligro salga del laboratorio:
hacia el anfitrión, hacia la red de casa o del aula, o hacia Internet.

Este tema reúne los **cinco controles obligatorios** del laboratorio, la
forma de **verificarlos** antes de encender una máquina vulnerable y los
límites de la arquitectura NAT + solo-anfitrión.

### Qué vas a aprender

1. Por qué caminos puede escapar el peligro de una máquina virtual.
2. Los cinco controles obligatorios y cómo se comprueba cada uno.
3. Un procedimiento verificable, con un script, antes de encender una
   diana.
4. Por qué NAT + solo-anfitrión no basta frente a malware activo, y qué se
   hace entonces.

### Prerrequisitos

[Virtualización](#/asignaturas/foundations/temas/virtualization),
[redes informáticas](#/asignaturas/foundations/temas/computer-networks) y
[diagnóstico de red](#/asignaturas/foundations/temas/network-diagnostics).

### Ruta del tema

| Sección | Nivel | Tiempo orientativo |
|:--|:--|:--|
| Por dónde se escapa el peligro | Fundamental | 20 min |
| Los cinco controles obligatorios | Fundamental y laboratorio | 35 min |
| Antes de encender una diana | Laboratorio | 20 min |
| Límites y aislamiento adicional | Avanzado | 15 min |

:::laboratorio Práctica 5
El laboratorio
[Laboratorio aislado con Kali y DC-1](#/laboratorios/isolated-lab-kali-dc1)
aplica estos controles y las comprobaciones de red de Kali paso a paso.
:::
