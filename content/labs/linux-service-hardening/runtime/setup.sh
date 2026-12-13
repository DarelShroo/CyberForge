#!/usr/bin/env bash
# Restaura el estado inicial (deliberadamente inseguro) del laboratorio
# "Bastionado básico de servicios Linux". Es idempotente: se ejecuta al
# iniciar y al reiniciar la práctica.
set -euo pipefail

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# 1. Estado neutro común (procesos de intentos anteriores, cortafuegos, /etc,
#    /root y datos de trabajo): ver /labs/_common/base.sh.
source /labs/_common/base.sh
cf_reset_base

# 2. Cuentas: restaurar las bases de datos originales y añadir las del escenario.
cp -p /opt/cyberforge/baseline/{passwd,shadow,group,gshadow} /etc/
rm -rf /home/* /root/.ssh

useradd -m -s /bin/bash -c "Administrador del servidor" admin
# Cuenta con UID 0 duplicado: un "root" encubierto.
useradd -o -u 0 -g 0 -M -d /root -s /bin/bash -c "Soporte externo" soporte
# Cuenta sin contraseña.
useradd -m -s /bin/bash -c "Cuenta de invitado" invitado
passwd -d invitado >/dev/null

chown root:shadow /etc/shadow
chmod 644 /etc/shadow
chmod 644 /etc/passwd

# 3. SSH con una configuración heredada insegura.
rm -rf /etc/ssh/sshd_config.d
install -d -m 755 /etc/ssh/sshd_config.d
install -m 644 "$HERE/files/sshd_config" /etc/ssh/sshd_config
ssh-keygen -A >/dev/null           # regenera las claves de host si se borraron
rm -f /run/sshd.pid
install -d -m 755 /run/sshd
/usr/sbin/sshd

# 4. Servicio heredado innecesario: un servidor HTTP que publica copias de seguridad.
rm -rf /srv/backups
mkdir -p /srv/backups
cat > /srv/backups/clientes-2025.csv <<'EOF'
id;nombre;email;telefono
1;Cliente Ficticio Uno;uno@example.com;600000001
2;Cliente Ficticio Dos;dos@example.com;600000002
EOF
echo "# Volcado de configuración de srv-intranet-01" > /srv/backups/config-backup.txt
setsid nohup python3 -m http.server 8080 --directory /srv/backups \
    >/var/log/legacy-backup.log 2>&1 < /dev/null &

# 5. Nota para el alumno.
cat > /root/LEEME.txt <<'EOF'
srv-intranet-01 — servidor heredado pendiente de bastionado.
Revisa servicios en escucha, configuración SSH, cuentas y permisos.
EOF

# 6. Verificar el estado inicial: si algo falla, el reinicio se notifica como erróneo.
for _ in 1 2 3 4 5 6 7 8 9 10; do
  ss -tlnH 'sport = :22' | grep -q . && ss -tlnH 'sport = :8080' | grep -q . && break
  sleep 0.3
done
ss -tlnH 'sport = :22' | grep -q . || { echo "sshd no ha arrancado"; exit 1; }
ss -tlnH 'sport = :8080' | grep -q . || { echo "el servicio de copias no ha arrancado"; exit 1; }
echo "Escenario preparado: sshd en :22, servicio de copias en :8080"
