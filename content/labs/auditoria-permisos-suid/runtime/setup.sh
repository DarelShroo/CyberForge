#!/usr/bin/env bash
# Estado inicial del laboratorio «Auditoría de permisos del servidor de I+D» (BRS08).
# Reproduce la tarea de la unidad sobre un sistema Linux real:
#  - binarios con SUID/SGID que aparecen en GTFOBins (copias de find, env y less);
#  - directorios con escritura para todos (uno de ellos lo ejecuta root);
#  - PATH global con «.» y con un directorio que pueden modificar los usuarios;
#  - carpeta compartida con ACL que da control total a cualquiera;
#  - /etc/fstab sin nodev/nosuid/noexec en las particiones de datos;
#  - imagen de un USB comercial con planos confidenciales para borrar con seguridad.
set -euo pipefail
source /labs/_common/base.sh
cf_reset_base

groupadd -f idi
useradd -m -s /bin/bash -c "Laura Vidal (I+D)" -G idi investigadora
useradd -m -s /bin/bash -c "Becario de marketing" becario
echo 'investigadora:Propulsion-2026!' | chpasswd
echo 'becario:Becario-2026!' | chpasswd

# Los SUID/SGID legítimos del sistema (los de la imagen de Debian), por si un
# intento anterior los quitó: el reinicio común no restaura /usr.
while read -r mode file; do [[ -e "$file" ]] && chmod "$mode" "$file"; done <<'MODES'
2755 /usr/bin/chage
4755 /usr/bin/chfn
4755 /usr/bin/chsh
2755 /usr/bin/expiry
4755 /usr/bin/gpasswd
4755 /usr/bin/mount
4755 /usr/bin/newgrp
4755 /usr/bin/passwd
2755 /usr/bin/ssh-agent
4755 /usr/bin/su
4755 /usr/bin/sudo
4755 /usr/bin/umount
4755 /usr/lib/openssh/ssh-keysign
2755 /usr/sbin/unix_chkpwd
MODES

# --- Datos de I+D -------------------------------------------------------------
install -d -m 2775 -o root -g idi /srv/idi
install -d -m 755 /srv/idi/planos
echo "PLANOS DEL SISTEMA DE PROPULSIÓN — CONFIDENCIAL" > /srv/idi/planos/propulsion-v3.txt
chgrp -R idi /srv/idi/planos; chmod 750 /srv/idi/planos; chmod 640 /srv/idi/planos/propulsion-v3.txt

# Carpeta compartida mal configurada: ACL con control total para cualquiera.
install -d -m 770 -o root -g idi /srv/idi/compartido
setfacl -m o::rwx /srv/idi/compartido
setfacl -d -m o::rwx /srv/idi/compartido
echo "Resultados del banco de pruebas 12/2026" > /srv/idi/compartido/resultados.csv
chgrp idi /srv/idi/compartido/resultados.csv; chmod 660 /srv/idi/compartido/resultados.csv
setfacl -m o::rw /srv/idi/compartido/resultados.csv

# --- SUID/SGID peligrosos (GTFOBins) -------------------------------------------
install -d -m 755 /opt/lab/bin /opt/lab/mantenimiento /srv/herramientas/bin
install -m 4755 -o root /usr/bin/find /opt/lab/bin/find
install -m 4755 -o root /usr/bin/env /opt/lab/mantenimiento/env
install -m 2755 -o root -g shadow /usr/bin/less /srv/herramientas/bin/visor

# --- Directorios con escritura para todos -------------------------------------
install -d -m 777 /opt/lab/mantenimiento/tareas      # lo ejecuta root (cron)
install -d -m 777 /srv/idi/exportaciones             # sin bit sticky
cat > /opt/lab/mantenimiento/tareas/limpieza.sh <<'SH2'
#!/bin/sh
# Tarea nocturna de root (cron): limpia temporales de I+D
find /srv/idi/exportaciones -mtime +30 -delete
SH2
chmod 777 /opt/lab/mantenimiento/tareas/limpieza.sh
echo '15 3 * * * root /opt/lab/mantenimiento/tareas/limpieza.sh' > /etc/cron.d/limpieza-idi

# --- PATH global inseguro -----------------------------------------------------
chgrp idi /srv/herramientas/bin; chmod 2775 /srv/herramientas/bin
cat > /etc/profile.d/herramientas-idi.sh <<'SH2'
# Herramientas del departamento de I+D (añadido por el proveedor)
export PATH=".:/srv/herramientas/bin:$PATH"
SH2

# --- Particiones --------------------------------------------------------------
cat > /etc/fstab <<'FSTAB'
# /etc/fstab: static file system information (servidor idi-srv-01)
# <file system>                            <mount point>  <type>  <options>                  <dump> <pass>
UUID=3f6c1d2e-8a51-4b8e-9c71-2d4f5a6b7c80  /              ext4    errors=remount-ro          0      1
UUID=7b2e9f10-4c3d-4e21-8f65-0a1b2c3d4e5f  /home          ext4    defaults                   0      2
UUID=a91c3e44-5d6f-47a8-b9c0-d1e2f3a4b5c6  /srv/idi       ext4    defaults                   0      2
tmpfs                                      /tmp           tmpfs   defaults,size=2G           0      0
UUID=c4d5e6f7-0a1b-4c2d-8e3f-4a5b6c7d8e9f  /var/tmp       ext4    defaults                   0      2
/dev/sr0                                   /media/cdrom0  udf,iso9660 user,auto              0      0
FSTAB

# --- USB del comercial (imagen ext4 con los planos) ----------------------------
install -d -m 700 /root/usb
tmp="$(mktemp -d)"
echo "PLANOS DEL SISTEMA DE PROPULSIÓN — CONFIDENCIAL — copia para la feria" > "$tmp/propulsion-v3.txt"
echo "Presentación comercial" > "$tmp/presentacion.txt"
mke2fs -q -F -t ext4 -L USB-COMERCIAL -d "$tmp" /root/usb/usb-comercial.img 8M
rm -rf "$tmp"
# Segundo nombre (enlace duro) del mismo soporte, para la comprobación: sobrescribirlo
# en su sitio lo deja a ceros por los dos nombres; borrar el fichero y recrearlo a ceros
# (rm + dd) deja aquí los datos originales intactos.
install -d -m 700 /var/log/lab-brs08
ln /root/usb/usb-comercial.img /var/log/lab-brs08/usb.orig 2>/dev/null || true

cat > /root/LEEME.txt <<'TXT'
idi-srv-01 — revisión de seguridad pedida por el CISO (tarea BRS08)

 Usuarios: investigadora (grupo idi, I+D) · becario (marketing, sin acceso a I+D)
 Datos de I+D: /srv/idi (planos en /srv/idi/planos, carpeta compartida en
 /srv/idi/compartido, exportaciones en /srv/idi/exportaciones)

 1. SUID/SGID: informe en /root/auditoria/suid-gtfobins.txt con los ficheros
    SUID/SGID que aparecen en GTFOBins (https://gtfobins.github.io) y corrección.
 2. Directorios con escritura para todos (hay una tarea de root en cron).
 3. PATH de los usuarios y de root (/etc/profile.d).
 4. Carpeta compartida: solo para el grupo idi.
 5. /etc/fstab: opciones de montaje de datos, temporales, /home y CD.
 6. /root/usb/usb-comercial.img: USB que vuelve de una feria con una copia de
    los planos. Se reutiliza: su contenido no debe poder recuperarse.

Prueba los accesos como los usuarios: su becario -c '…'
TXT
echo "Escenario preparado: idi-srv-01 con permisos, SUID, PATH, compartido, fstab y USB por auditar"
