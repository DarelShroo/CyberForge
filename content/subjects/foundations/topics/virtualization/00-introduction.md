## Introducción

El bloque 4 prepara el **laboratorio**: el lugar donde se practica con
máquinas vulnerables, herramientas ofensivas y, a veces, muestras de
malware sin poner en riesgo el equipo propio ni la red de nadie. La base
de ese laboratorio es la **virtualización**.

Este tema explica qué es un hipervisor, en qué se diferencia una máquina
virtual de un contenedor, cómo guarda VirtualBox sus máquinas, para qué
sirven las instantáneas y por qué importar la misma OVA en varios equipos
puede romper una red.

### Qué vas a aprender

1. Qué hace un **hipervisor** y la diferencia entre **tipo 1** y **tipo 2**.
2. Cómo aíslan **LXC/Incus** y **Docker**, y por qué una máquina vulnerable o
   una muestra desconocida van en una **máquina virtual**, no en un
   contenedor.
3. Qué hay dentro de una máquina de VirtualBox: `.vbox`, `.vdi`, `.ovf`,
   `.ova`.
4. Qué es una **instantánea** (*snapshot*), una **Golden Snapshot** y por qué
   una instantánea **no es una copia de seguridad**.
5. A diagnosticar **MAC duplicadas** tras importar una OVA.

### Prerrequisitos

[Modelos de red](#/asignaturas/foundations/temas/network-models): capa de
enlace, MAC y conmutadores.

### Ruta del tema

| Sección | Nivel | Tiempo orientativo |
|:--|:--|:--|
| Fundamentos de virtualización | Fundamental | 20 min |
| LXC, Incus y Docker | Fundamental y avanzado | 30 min |
| VirtualBox por dentro | Fundamental | 15 min |
| Instantáneas | Fundamental | 20 min |
| Direcciones MAC y problemas de red | Fundamental y ampliación | 25 min |

:::laboratorio Prácticas 4 y 5
Este tema y los cuatro siguientes preparan dos laboratorios:
[Ubuntu Server en red puente](#/laboratorios/ubuntu-server-baseline) y
[Laboratorio aislado con Kali y DC-1](#/laboratorios/isolated-lab-kali-dc1).
:::
