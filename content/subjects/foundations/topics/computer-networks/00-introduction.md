## Introducción

Antes de conectar una máquina vulnerable hay que saber **a qué red** se
conecta y **quién más** puede verla. Este tema repasa los tipos de red y
las tecnologías que se encuentran en cualquier organización, y después
aplica todo al laboratorio: los cinco modos de red de VirtualBox y la
arquitectura de doble adaptador (*dual-homed*) que se usa con Kali Linux.

### Qué vas a aprender

1. Los tipos de red por alcance (PAN, LAN, WLAN, MAN, WAN) y por función
   (VLAN, DMZ, VPN).
2. Ethernet, Wi-Fi, WPA2/WPA3, 802.1Q y las tres VPN más usadas.
3. Qué puede ver y alcanzar una máquina virtual en cada **modo de red** de
   VirtualBox.
4. Cómo se monta y se verifica una máquina **dual-homed**: NAT para salir a
   Internet y solo-anfitrión para hablar con la diana.
5. Las subredes que usa VirtualBox y para qué sirve cada dirección.

### Prerrequisitos

[Modelos de red](#/asignaturas/foundations/temas/network-models) y
[virtualización](#/asignaturas/foundations/temas/virtualization).

### Ruta del tema

| Sección | Nivel | Tiempo orientativo |
|:--|:--|:--|
| Tipos de red y tecnologías | Fundamental y ampliación | 30 min |
| Modos de red de VirtualBox | Fundamental | 25 min |
| Arquitectura dual-homed y subredes de VirtualBox | Fundamental y laboratorio | 30 min |
