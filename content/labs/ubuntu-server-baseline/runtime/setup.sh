#!/usr/bin/env bash
# Estado inicial del laboratorio "Línea base de un servidor recién instalado"
# (práctica 4, parte que se puede hacer en una terminal). Idempotente.
set -euo pipefail

source /labs/_common/base.sh
cf_reset_base

# La cuenta que traía la plantilla (OVA) del aula.
useradd -m -s /bin/bash -c "Administrador de la plantilla" admin01
echo 'admin01:Plantilla2026' | chpasswd

# Instalación con valores cómodos y poco seguros, en un fichero incluido que
# se carga ANTES que /etc/ssh/sshd_config (el primer valor es el que vale).
install -d -m 755 /etc/ssh/sshd_config.d
printf '%s\n' '# Añadido durante la instalación' 'PermitRootLogin yes' 'PasswordAuthentication yes' \
  > /etc/ssh/sshd_config.d/50-instalacion.conf
cf_start_sshd

# Registro de autenticación del servidor (simulado, datos ficticios).
python3 - <<'PY'
lines = []
t = 'srv-fia-lab sshd-session[{pid}]: {msg}'
ts = lambda m, s: f'2026-12-14T09:{m:02d}:{s:02d}.000000+00:00 '
for i, u in enumerate(['admin', 'test', 'oracle', 'ubuntu', 'pi', 'guest']):
    port = 51022 + i * 2
    lines.append(ts(12, i * 3) + t.format(pid=1201 + i, msg=f'Invalid user {u} from 203.0.113.45 port {port}'))
    lines.append(ts(12, i * 3 + 1) + t.format(pid=1201 + i, msg=f'Failed password for invalid user {u} from 203.0.113.45 port {port} ssh2'))
lines.append(ts(15, 0) + 'srv-fia-lab CRON[1290]: pam_unix(cron:session): session opened for user root(uid=0) by (uid=0)')
lines.append(ts(17, 27) + t.format(pid=1310, msg='Failed password for operador from 192.168.20.15 port 50110 ssh2'))
lines.append(ts(17, 33) + t.format(pid=1310, msg='Failed password for operador from 192.168.20.15 port 50110 ssh2'))
lines.append(ts(17, 41) + t.format(pid=1310, msg='Accepted password for operador from 192.168.20.15 port 50110 ssh2'))
lines.append(ts(17, 41) + t.format(pid=1310, msg='pam_unix(sshd:session): session opened for user operador(uid=1001) by (uid=0)'))
open('/var/log/auth.log', 'w').write('\n'.join(lines) + '\n')
PY
chmod 640 /var/log/auth.log

install -d -m 700 /root/memoria
cat > /root/LEEME.txt <<'X'
Línea base de srv-fia-lab (servidor recién instalado)
=================================================
- Cuenta de la plantilla: admin01. Crea tu cuenta nominal: operador.
- SSH está en marcha (/usr/sbin/sshd, sin systemd). Para recargar su
  configuración: kill -HUP "$(cat /run/sshd.pid)".
- /var/log/auth.log: registro de autenticación de los últimos días.
Entregas: /root/memoria/huella-ssh.txt, /root/memoria/accesos.txt,
/root/auditoria_inicial.sh, /root/informe_inicial.txt y /root/informe_inicial.sha256
X
