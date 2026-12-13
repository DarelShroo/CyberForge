#!/usr/bin/env bash
# Estado inicial del laboratorio «La cámara IP del almacén» (AFI04).
#
# Evidencias de un caso de robo en un almacén, en /evidencias:
#  - firmware/vigicam-c200_v3.4.12.bin: firmware de la cámara IP, construido
#    como los reales: cabecera U-Boot (uImage) con un núcleo Linux comprimido
#    y, en el desplazamiento 0x100000, un sistema de ficheros SquashFS con
#    BusyBox, cuentas (passwd/shadow), el script de arranque con sus
#    servicios y una clave de la nube del fabricante escrita en claro;
#  - firmware/bombilla-wb10_v1.2.bin: firmware de una bombilla inteligente,
#    cifrado (AES-256-CBC tras una cabecera mínima): no se puede extraer;
#  - camara/sd/eventos.log: registro de la tarjeta SD de la cámara. Tras un
#    corte de luz arrancó sin hora (1970) hasta sincronizar por NTP: las
#    horas anteriores hay que corregirlas.
# Todo es ficticio y se genera aquí de forma determinista.
# Huellas para las comprobaciones: /var/log/lab-afi04.
set -euo pipefail
source /labs/_common/base.sh
cf_reset_base

ESTADO=/var/log/lab-afi04
install -d -m 700 "$ESTADO"
install -d -m 755 /evidencias/firmware /evidencias/camara/sd
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

# --- Sistema de ficheros raíz de la cámara -------------------------------
R="$TMP/rootfs"
install -d "$R"/{bin,sbin,usr/bin,usr/sbin,etc/init.d,etc/config,var/run,tmp,dev,proc,sys,home/admin,mnt/sd,usr/share/www}
python3 - "$R/bin/busybox" <<'PY'
import struct, sys
# Cabecera ELF32 MIPS little endian y las cadenas típicas de BusyBox.
eh = b"\x7fELF\x01\x01\x01" + b"\0" * 9 + struct.pack("<HHIIIIIHHHHHH", 2, 8, 1, 0x400190, 52, 0, 0x70001005, 52, 32, 0, 40, 0, 0)
body = b"\0" * 64 + b"BusyBox v1.24.1 (2026-03-02 10:12:40 CST) multi-call binary.\0" \
     + b"Usage: busybox [function [arguments]...]\0telnetd\0httpd\0ntpd\0udhcpc\0ifconfig\0/bin/sh\0" + b"\0" * 2048
open(sys.argv[1], "wb").write(eh + body)
PY
chmod 755 "$R/bin/busybox"
for a in sh ash ls cat cp mv rm mount ps; do ln -s busybox "$R/bin/$a"; done
for a in telnetd httpd ntpd udhcpc ifconfig; do ln -s ../bin/busybox "$R/sbin/$a"; done
for d in dropbear rtspd p2pcam; do
  { printf '\177ELF\001\001\001'; head -c 9 /dev/zero; printf '%s\0' "$d"; } > "$R/usr/sbin/$d"
  chmod 755 "$R/usr/sbin/$d"
done
cat > "$R/etc/passwd" <<'X'
root:x:0:0:root:/root:/bin/sh
daemon:x:1:1:daemon:/usr/sbin:/bin/false
admin:x:1000:1000:Administrador:/home/admin:/bin/sh
ftp:x:55:55:ftp:/mnt/sd:/bin/false
nobody:x:65534:65534:nobody:/nonexistent:/bin/false
X
H_ROOT="$(openssl passwd -1 -salt vG7q2LmP 'vigi1234')"
H_ADMIN="$(openssl passwd -1 -salt Xk3dW9aZ 'admin')"
cat > "$R/etc/shadow" <<X
root:${H_ROOT}:19800:0:99999:7:::
daemon:*:19800:0:99999:7:::
admin:${H_ADMIN}:19800:0:99999:7:::
ftp:!:19800:0:99999:7:::
nobody:*:19800:0:99999:7:::
X
chmod 600 "$R/etc/shadow"
cat > "$R/etc/init.d/rcS" <<'X'
#!/bin/sh
# Arranque de VigiCam C200
mount -t proc proc /proc
mount -t sysfs sysfs /sys
mount -t vfat /dev/mmcblk0p1 /mnt/sd 2>/dev/null
/sbin/ifconfig lo 127.0.0.1 up
/sbin/udhcpc -i wlan0 -b -q
# Servicios
/sbin/telnetd -p 23 -l /bin/sh &
/usr/sbin/dropbear -p 22 -R &
/sbin/httpd -p 80 -h /usr/share/www &
/usr/sbin/rtspd -p 554 -c /etc/config/rtsp.conf &
/usr/sbin/p2pcam -c /etc/config/cloud.conf &
/sbin/ntpd -p pool.ntp.org &
echo "VigiCam C200 lista" > /dev/console
X
chmod 755 "$R/etc/init.d/rcS"
printf '%s\n' '::sysinit:/etc/init.d/rcS' '::respawn:/sbin/getty -L ttyS0 115200 vt100' > "$R/etc/inittab"
cat > "$R/etc/version" <<'X'
VigiCam C200
firmware 3.4.12 (build 20260302)
Linux 3.10.14 / BusyBox 1.24.1
X
cat > "$R/etc/config/cloud.conf" <<'X'
# Agente P2P de la nube del fabricante
server=iot.vigicam-cloud.example
port=8443
device_id=VC200-7F3A91
api_key=vc_live_9f2b7c41e8d05a36
upload_motion=1
X
cat > "$R/etc/config/rtsp.conf" <<'X'
port=554
auth=none
stream=/live/ch0
X
echo '<html><body>VigiCam C200</body></html>' > "$R/usr/share/www/index.html"
mksquashfs "$R" "$TMP/rootfs.sqsh" -comp gzip -noappend -all-root -all-time 1772446360 -mkfs-time 1772446360 -no-progress -quiet >/dev/null

# --- Firmware: cabecera uImage + núcleo + SquashFS en 0x100000 -----------
python3 - "$TMP/rootfs.sqsh" /evidencias/firmware/vigicam-c200_v3.4.12.bin <<'PY'
import gzip, hashlib, struct, sys, zlib
sq = open(sys.argv[1], "rb").read()
rnd = b"".join(hashlib.sha256(b"kernel%d" % i).digest() for i in range(9000))
kern = gzip.compress(b"Linux version 3.10.14 (vigibuild@srv-ci) (gcc version 4.7.2 (Buildroot 2013.02)) #1 PREEMPT Mon Mar 2 10:21:33 CST 2026\n" + rnd, mtime=0)
name = b"Linux-3.10.14".ljust(32, b"\0")
def hdr(hcrc):
    return struct.pack(">IIIIIIIBBBB32s", 0x27051956, hcrc, 1772446893, len(kern), 0x80010000, 0x80010000, zlib.crc32(kern), 5, 5, 2, 1, name)
h = hdr(zlib.crc32(hdr(0)))
img = (h + kern).ljust(0x100000, b"\xff") + sq
img = img.ljust((len(img) + 0xffff) // 0x10000 * 0x10000, b"\xff")
open(sys.argv[2], "wb").write(img)
PY

# --- Firmware de la bombilla: cabecera + cuerpo cifrado ------------------
python3 -c "
import hashlib,sys
sys.stdout.buffer.write(b''.join(hashlib.sha512(b'wb10-%d' % i).digest() for i in range(4096)))" > "$TMP/wb10.plain"
openssl enc -aes-256-cbc -nosalt -K "$(printf 'wb10-key' | sha256sum | cut -c1-64)" -iv 6f2a91c0d3b4e5f60718293a4b5c6d7e -in "$TMP/wb10.plain" -out "$TMP/wb10.enc"
{ printf 'WB10\001\002\000\000'; head -c 8 /dev/zero; cat "$TMP/wb10.enc"; } > /evidencias/firmware/bombilla-wb10_v1.2.bin

# --- Registro de la tarjeta SD -------------------------------------------
cat > /evidencias/camara/sd/eventos.log <<'X'
2026-12-04 19:02:11 motion: zone 1 triggered, clip MOV_0412.mp4
2026-12-04 19:02:40 motion: zone 1 cleared
2026-12-05 02:09:57 power: supply lost
1970-01-01 00:00:03 system: boot, firmware 3.4.12
1970-01-01 00:00:09 wifi: connected to ESSID "ALMACEN-2G"
1970-01-01 00:00:11 net: dhcp lease 192.168.1.40
1970-01-01 00:01:47 motion: zone 2 triggered, clip MOV_0001.mp4
1970-01-01 00:02:20 rtsp: client 192.168.1.77 connected (/live/ch0, no auth)
1970-01-01 00:02:58 rtsp: client 192.168.1.77 disconnected
1970-01-01 00:03:12 ntp: clock synchronised with pool.ntp.org, time set to 2026-12-05 02:14:40
2026-12-05 02:14:52 motion: zone 2 triggered, clip MOV_0002.mp4
2026-12-05 02:16:03 motion: zone 2 cleared
2026-12-05 07:58:30 motion: zone 1 triggered, clip MOV_0003.mp4
X

python3 - "$ESTADO" "$R" <<'PY'
import hashlib, json, sys
from pathlib import Path
st, R = Path(sys.argv[1]), Path(sys.argv[2])
sha = lambda p: hashlib.sha256(Path(p).read_bytes()).hexdigest()
ev = ["/evidencias/firmware/vigicam-c200_v3.4.12.bin", "/evidencias/firmware/bombilla-wb10_v1.2.bin", "/evidencias/camara/sd/eventos.log"]
(st / "hashes.json").write_text(json.dumps({p: sha(p) for p in ev}))
(st / "rootfs.json").write_text(json.dumps({f: sha(R / f) for f in ("etc/passwd", "etc/shadow", "etc/init.d/rcS", "etc/config/cloud.conf")}))
PY
chmod 444 /evidencias/firmware/* /evidencias/camara/sd/eventos.log
chmod 555 /evidencias/firmware /evidencias/camara/sd /evidencias/camara

install -d -m 700 /root/caso
cat > /root/LEEME.txt <<'X'
CASO 2026-151 · Robo en el almacén de Logística Duero

La noche del 4 al 5 de diciembre hubo un corte de luz y desapareció
material del almacén. La cámara IP de la puerta (VigiCam C200) no dejó
vídeo útil en la nube del fabricante. Se han entregado:

  /evidencias/firmware/vigicam-c200_v3.4.12.bin    firmware de la cámara (web del fabricante)
  /evidencias/firmware/bombilla-wb10_v1.2.bin      firmware de la bombilla inteligente de la entrada
  /evidencias/camara/sd/eventos.log                registro de la tarjeta SD de la cámara

Herramientas: sha256sum, file, binwalk, dd, unsquashfs, strings, xxd, grep.
Trabaja en /root/caso (los originales son de solo lectura).
Escribe los hallazgos en /root/caso/informe.txt, una línea «CLAVE: valor».
X
