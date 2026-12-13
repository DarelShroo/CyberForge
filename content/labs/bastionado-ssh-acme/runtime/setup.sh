#!/usr/bin/env bash
# Estado inicial del laboratorio "Bastionado del servicio SSH de ACME" (BRS09).
# Servidor con la configuración heredada: root entra por SSH, contraseñas,
# confianza tipo rhosts, reenvíos abiertos, MAC débiles, sin banner, sin
# registro y claves privadas legibles por cualquiera.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source /labs/_common/base.sh
cf_reset_base
rm -f /var/log/auth.log /var/log/syslog /etc/issue.net.lab

# Registro del sistema: receptor syslog mínimo en /dev/log.
install -m 755 "$HERE/files/minisyslogd.py" /usr/local/sbin/minisyslogd
setsid nohup /usr/local/sbin/minisyslogd >/dev/null 2>&1 < /dev/null &

# Cuentas. Solo adminacme debe administrar por SSH.
useradd -m -s /bin/bash -c "Administrador de sistemas" adminacme
useradd -m -s /bin/bash -c "Departamento de contabilidad" contable
useradd -m -s /bin/bash -c "Soporte externo" soporte
echo 'adminacme:Acme.Admin.2024' | chpasswd
echo 'contable:Contable2024' | chpasswd
echo 'soporte:Soporte2024' | chpasswd

# Clave del puesto de administración (root de este equipo), autorizada en
# varias cuentas, incluida root.
install -d -m 700 /root/.ssh
ssh-keygen -q -t ed25519 -N '' -C 'puesto-admin@acme' -f /root/.ssh/id_ed25519
for u in root adminacme contable; do
  home="$(getent passwd "$u" | cut -d: -f6)"
  install -d -m 700 -o "$u" -g "$u" "$home/.ssh"
  install -m 600 -o "$u" -g "$u" /root/.ssh/id_ed25519.pub "$home/.ssh/authorized_keys"
done

# Claves privadas de los usuarios con permisos descuidados.
su - adminacme -c "ssh-keygen -q -t ed25519 -N '' -C adminacme@acme -f ~/.ssh/id_ed25519"
chmod 644 /home/adminacme/.ssh/id_ed25519
su - contable -c "ssh-keygen -q -t ed25519 -N '' -C contable@acme -f ~/.ssh/id_ed25519"
chmod 777 /home/contable/.ssh
install -d -m 755 -o soporte -g soporte /home/soporte/.ssh
su - soporte -c "ssh-keygen -q -t rsa -b 3072 -N '' -C soporte@proveedor -f ~/.ssh/id_rsa"
chmod 666 /home/soporte/.ssh/id_rsa

# Confianza heredada de rsh: cualquiera desde cualquier equipo.
echo '+ +' > /home/soporte/.rhosts
chown soporte:soporte /home/soporte/.rhosts
echo '+' > /etc/ssh/shosts.equiv

install -m 644 "$HERE/files/sshd_config" /etc/ssh/sshd_config
cf_start_sshd

cat > /root/LEEME.txt <<'TXT'
ACME SL — srv-intranet-01. Bastionado del servicio SSH (orden del responsable
de seguridad):
   1. Nadie entra por SSH como root.
   2. Una sesión inactiva 5 minutos se cierra.
   3. Acceso solo con clave pública; las claves privadas, solo para su dueño.
   4. Solo el usuario adminacme puede usar SSH.
   5. Solo desde el puesto de salto (127.0.0.1 en este laboratorio); nada de
      confianza tipo .rhosts / hosts.equiv.
   6. Solo la versión segura del protocolo (SSH-2).
   7. Sin reenvío de puertos ni X11.
   8. Banner previo al inicio de sesión: tipo de sistema y obligación de
      cumplir la normativa interna de ACME.
   9. MAC: solo HMAC-SHA2-512 y HMAC-SHA2-256.
  10. Registro detallado del servicio (para enviarlo al SOC) en /var/log/auth.log.
Trabaja como root: este equipo es también tu puesto de administración y tu
clave es /root/.ssh/id_ed25519. Pruebas: ssh adminacme@127.0.0.1
TXT

cf_wait_port 22 || { echo "sshd no ha arrancado"; exit 1; }
for _ in $(seq 1 25); do [[ -S /dev/log ]] && break; sleep 0.2; done
echo "Escenario preparado: sshd en :22 con la configuración heredada"
