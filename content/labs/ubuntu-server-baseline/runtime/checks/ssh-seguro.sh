#!/usr/bin/env bash
# SSH sin acceso directo de root (configuración efectiva) y huella anotada.
source /labs/_common/base.sh
install -d -m 755 /run/sshd
sshd -t 2>/dev/null || fail "La configuración de SSH tiene errores (sshd -t): si recargas así, el servicio no arrancará."
efectivo=$(sshd -T 2>/dev/null | awk '$1=="permitrootlogin"{print $2}')
if [[ $efectivo != no ]]; then
  grep -qiE '^\s*PermitRootLogin\s+no' /etc/ssh/sshd_config && fail "Has puesto PermitRootLogin no en sshd_config, pero la configuración efectiva (sshd -T) sigue siendo «$efectivo»: otro fichero incluido antes manda. Revisa /etc/ssh/sshd_config.d/."
  fail "La configuración efectiva de SSH (sshd -T) tiene permitrootlogin «$efectivo»: debe ser no."
fi
ss -ltn | grep -qE '[:.]22\s' || fail "SSH no está escuchando en el puerto 22: arráncalo con /usr/sbin/sshd."
huella=$(ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub | awk '{print $2}')
[[ -s /root/memoria/huella-ssh.txt ]] || fail "Falta /root/memoria/huella-ssh.txt con la huella Ed25519 del servidor."
grep -qF "$huella" /root/memoria/huella-ssh.txt || fail "La huella de /root/memoria/huella-ssh.txt no es la de la clave Ed25519 del servidor."
# La configuración efectiva de sshd -T sale de los ficheros; el demonio en marcha solo la aplica al recargar.
pid="$(cat /run/sshd.pid 2>/dev/null)"
[[ -n $pid ]] && kill -0 "$pid" 2>/dev/null || fail "No hay ningún sshd en marcha que corresponda a /run/sshd.pid."
cargada="$(stat -c '%.9Y' /run/sshd.pid)"
nueva="$(stat -c '%.9Y' /etc/ssh/sshd_config /etc/ssh/sshd_config.d/*.conf 2>/dev/null | sort -n | tail -1)"
if awk -v a="$nueva" -v b="$cargada" 'BEGIN { exit !(a > b) }'; then
  fail "La configuración en disco es correcta, pero sshd sigue funcionando con la anterior: recárgalo con kill -HUP \"\$(cat /run/sshd.pid)\"."
fi
pass "Correcto: root no puede entrar por SSH y has anotado la huella $huella para comprobarla en la primera conexión (TOFU)."
