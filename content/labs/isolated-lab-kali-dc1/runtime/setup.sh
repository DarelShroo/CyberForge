#!/usr/bin/env bash
# Estado inicial del laboratorio "Kali y DC-1 en red aislada" (práctica 5).
#
# El contenedor hace de Kali. Su adaptador solo-anfitrión (eth1) se simula
# con un puente sin puertos que tiene una dirección /32 por cada equipo de
# la red 192.168.56.0/24 (Kali la primera, para que sea el origen); una ruta
# blackhole hace que las direcciones libres fallen al instante. La diana
# solo emula la cabecera HTTP de su Apache. Lo que no se puede reproducir
# (VirtualBox, el anfitrión, arp-scan, la tabla de rutas de Kali con NAT)
# son evidencias de texto en /root/lab/evidencias, con MAC y UUID ficticios.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source /labs/_common/base.sh
cf_reset_base

# cf_reset_base no toca /etc/hosts (lo escribe el arranque): quitar lo que
# hubiera añadido el alumno en un intento anterior. Se reescribe en el sitio
# porque puede ser un fichero montado.
grep -vE '(lab\.local|[[:space:]]diana([[:space:]]|$))' /etc/hosts > /tmp/hosts.cf || true
cat /tmp/hosts.cf > /etc/hosts
rm -f /tmp/hosts.cf

if ip link show eth1 >/dev/null 2>&1; then
  ip -d link show eth1 | grep -q bridge || { echo "eth1 existe y no es el puente del laboratorio" >&2; exit 1; }
  ip link del eth1
fi
ip link add eth1 type bridge
ip link set eth1 up
for a in 102 1 100 103 104; do ip addr add "192.168.56.$a/32" dev eth1; done
ip route add blackhole 192.168.56.0/24 proto static

# El agente de la plataforma escucha en 0.0.0.0:7070: que no aparezca como
# un servicio de los equipos simulados.
nft -f - <<'NFT'
table inet cf_p5 {
  chain entrada {
    type filter hook input priority -5; policy accept;
    ip daddr 192.168.56.0/24 tcp dport 7070 reject with tcp reset
  }
}
NFT

setsid -f python3 "$HERE/files/diana-http.py" 192.168.56.103 >/dev/null 2>&1 < /dev/null
cf_wait_port 80

E=/root/lab/evidencias
install -d -m 700 /root/lab "$E"

cat > "$E/arp-scan.txt" <<'X'
$ sudo arp-scan --interface=eth1 --localnet
Interface: eth1, type: EN10MB, MAC: 08:00:27:3c:9e:12, IPv4: 192.168.56.102
Starting arp-scan 1.10.0 with 256 hosts
192.168.56.1	0a:00:27:00:00:00	(Unknown: locally administered)
192.168.56.100	08:00:27:51:a0:64	(Unknown)
192.168.56.103	08:00:27:e4:2d:71	(Unknown)
192.168.56.104	08:00:27:88:19:c2	(Unknown)

4 packets received by filter, 0 packets dropped by kernel
Ending arp-scan 1.10.0: 256 hosts scanned in 1.912 seconds (133.89 hosts/sec). 4 responded
X

cat > "$E/vbox-DC-1.txt" <<'X'
$ VBoxManage showvminfo "DC-1" --machinereadable | grep -E '^(name|nic|macaddress|hostonlyadapter|bridgeadapter|clipboard|draganddrop|usb|ehci|xhci|SharedFolder)'
name="DC-1"
hostonlyadapter1="vboxnet0"
macaddress1="080027E42D71"
nic1="hostonly"
bridgeadapter2="enp3s0"
macaddress2="080027E42D72"
nic2="bridged"
nic3="none"
nic4="none"
nic5="none"
nic6="none"
nic7="none"
nic8="none"
clipboard="disabled"
draganddrop="bidirectional"
usb="off"
ehci="off"
xhci="off"

$ VBoxManage showvminfo "DC-1" | grep -E '^NIC [12]:'
NIC 1:                       MAC: 080027E42D71, Attachment: Host-only Interface 'vboxnet0', Cable connected: on, Trace: off (file: none), Type: 82540EM, Reported speed: 0 Mbps, Boot priority: 0, Promisc Policy: deny, Bandwidth group: none
NIC 2:                       MAC: 080027E42D72, Attachment: Bridged Interface 'enp3s0', Cable connected: on, Trace: off (file: none), Type: 82540EM, Reported speed: 0 Mbps, Boot priority: 0, Promisc Policy: deny, Bandwidth group: none
X

cat > "$E/vbox-Kali.txt" <<'X'
$ VBoxManage showvminfo "Kali" --machinereadable | grep -E '^(name|nic|macaddress|natnet|hostonlyadapter|clipboard|draganddrop)'
name="Kali"
natnet1="nat"
macaddress1="0800276A0B31"
nic1="nat"
hostonlyadapter2="vboxnet0"
macaddress2="0800273C9E12"
nic2="hostonly"
nic3="none"
nic4="none"
nic5="none"
nic6="none"
nic7="none"
nic8="none"
clipboard="disabled"
draganddrop="disabled"

$ VBoxManage showvminfo "Kali" | grep -E '^NIC [12]:'
NIC 1:                       MAC: 0800276A0B31, Attachment: NAT, Cable connected: on, Trace: off (file: none), Type: 82540EM, Reported speed: 0 Mbps, Boot priority: 0, Promisc Policy: deny, Bandwidth group: none
NIC 2:                       MAC: 0800273C9E12, Attachment: Host-only Interface 'vboxnet0', Cable connected: on, Trace: off (file: none), Type: 82540EM, Reported speed: 0 Mbps, Boot priority: 0, Promisc Policy: allow-all, Bandwidth group: none
X

cat > "$E/anfitrion.txt" <<'X'
$ sysctl net.ipv4.ip_forward net.ipv6.conf.all.forwarding
net.ipv4.ip_forward = 1
net.ipv6.conf.all.forwarding = 0

$ grep -rs ip_forward /etc/sysctl.conf /etc/sysctl.d/
/etc/sysctl.d/99-compartir-conexion.conf:net.ipv4.ip_forward=1
X

cat > "$E/instantaneas.txt" <<'X'
$ VBoxManage snapshot "Kali" list --machinereadable
SnapshotName="Base_Red_Aislada"
SnapshotUUID="5b7e2c1a-0d4f-4e1b-9a63-2f8c0d71e4a9"
CurrentSnapshotName="Base_Red_Aislada"
CurrentSnapshotUUID="5b7e2c1a-0d4f-4e1b-9a63-2f8c0d71e4a9"

$ VBoxManage snapshot "DC-1" list --machinereadable
SnapshotName="Base_Red_Aislada"
SnapshotUUID="c3a90f58-7e21-4d6b-b0f4-91e5a2d83c07"
CurrentSnapshotName="Base_Red_Aislada"
CurrentSnapshotUUID="c3a90f58-7e21-4d6b-b0f4-91e5a2d83c07"
X

cat > "$E/kali-ip-route.txt" <<'X'
$ ip -brief address show
lo               UNKNOWN        127.0.0.1/8 ::1/128
eth0             UP             10.0.2.15/24 fe80::a00:27ff:fe6a:b31/64
eth1             UP             192.168.56.102/24 fe80::a00:27ff:fe3c:9e12/64

$ ip route show
default via 192.168.56.1 dev eth1 proto static metric 50
default via 10.0.2.2 dev eth0 proto dhcp src 10.0.2.15 metric 100
10.0.2.0/24 dev eth0 proto kernel scope link src 10.0.2.15 metric 100
192.168.56.0/24 dev eth1 proto kernel scope link src 192.168.56.102 metric 101

$ curl -sI --max-time 5 https://www.kernel.org | head -1
$ echo $?
28
X

cat > /root/LEEME.txt <<'X'
Laboratorio aislado: Kali (este equipo) y la diana DC-1
=======================================================
Este equipo hace de Kali. Su adaptador solo-anfitrión es eth1 (192.168.56.102)
en la red 192.168.56.0/24 de vboxnet0. El adaptador NAT y el anfitrión no
se pueden reproducir aquí: sus salidas están en /root/lab/evidencias/.

Entregas en /root/lab: descubrimiento.txt, rutas.txt y opsec.txt.
La entrada de la diana va en /etc/hosts.

Solo la red 192.168.56.0/24 está en el alcance del laboratorio.
X
echo "Escenario preparado."
