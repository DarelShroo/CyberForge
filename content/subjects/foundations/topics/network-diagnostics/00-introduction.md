## Introducción

Cuando «no hay red», adivinar no sirve: hay que **subir capa a capa** con
las órdenes adecuadas hasta encontrar dónde se rompe. Este tema es una
referencia práctica de las herramientas de diagnóstico de Linux que se
usan en los laboratorios: para qué sirve cada una, cómo se lee su salida,
qué errores son típicos y en qué capa de TCP/IP trabaja.

La última sección explica la **resolución local de nombres**: por qué
`ping diana.lab.local` funciona y `dig diana.lab.local` no.

### Qué vas a aprender

1. A comprobar interfaces, vecinos, rutas y tráfico: `ip`, `arp-scan`,
   `tcpdump`.
2. A diagnosticar conectividad de forma ordenada: `ping`, `traceroute`,
   `tracepath`, `mtr`, `nmap -sn`, `ss`, `nc`, `curl`.
3. A distinguir una consulta **DNS directa** (`dig`, `host`, `nslookup`) de la
   **resolución del sistema** (`getent`), que tiene en cuenta `/etc/hosts`.
4. A usar `/etc/hosts` y `/etc/nsswitch.conf` en el laboratorio.

### Prerrequisitos

[Modelos de red](#/asignaturas/foundations/temas/network-models),
[redes informáticas](#/asignaturas/foundations/temas/computer-networks) y
[direccionamiento IP](#/asignaturas/foundations/temas/ip-addressing).

### Ruta del tema

| Sección | Nivel | Tiempo orientativo |
|:--|:--|:--|
| Interfaces, vecinos, rutas y tráfico | Fundamental y laboratorio | 30 min |
| Conectividad y servicios | Fundamental y laboratorio | 35 min |
| DNS y resolución local de nombres | Fundamental y ampliación | 30 min |

:::fundamental Solo en tu laboratorio
`arp-scan`, `nmap`, `tcpdump` y `nc` sirven para diagnosticar, pero también
para reconocer redes ajenas. Se usan **solo** en redes propias o con
autorización expresa: en el laboratorio, sobre `192.168.56.0/24`. Véase
[marco legal y reglas de enfrentamiento](#/asignaturas/foundations/temas/roles-legal-framework).
:::
