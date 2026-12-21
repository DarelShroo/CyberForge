#!/usr/bin/env bash
# Identificar la diana por su MAC entre los equipos de la red solo-anfitrión.
source "$(dirname "$0")/_lib.sh"
F=/root/lab/descubrimiento.txt
[[ -s $F ]] || fail "No encuentro $F. Escribe IP_DIANA, IP_ANFITRION e IP_DHCP, una por línea."
d=$(valor "$F" ip_diana); a=$(valor "$F" ip_anfitrion); h=$(valor "$F" ip_dhcp)
[[ -n $d && -n $a && -n $h ]] || fail "Faltan valores: usa IP_DIANA=..., IP_ANFITRION=... e IP_DHCP=...."
case $d in
  192.168.56.103) ;;
  192.168.56.104) fail "192.168.56.104 también es una VM de VirtualBox (08:00:27), pero su MAC no es ninguna de las de DC-1. Compara con macaddress1 de vbox-DC-1.txt." ;;
  192.168.56.102) fail "192.168.56.102 es la propia Kali (mira la línea Interface: de arp-scan)." ;;
  *) fail "IP_DIANA=$d no es correcta: busca en arp-scan.txt la MAC de la diana (macaddress1 en vbox-DC-1.txt, con dos puntos cada dos cifras)." ;;
esac
[[ $a == 192.168.56.1 ]] || fail "IP_ANFITRION=$a no es correcta: el anfitrión es la dirección de vboxnet0, con MAC 0a:00:27:00:00:00."
[[ $h == 192.168.56.100 ]] || fail "IP_DHCP=$h no es correcta: el servidor DHCP de VirtualBox no es una VM con sistema operativo, pero responde a ARP con su propia MAC."
pass "Correcto: DC-1 es 192.168.56.103 (MAC 08:00:27:e4:2d:71). Identificar la diana por su MAC evita atacar por error otra máquina de la red."
