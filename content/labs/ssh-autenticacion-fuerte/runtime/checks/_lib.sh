# Utilidades de las comprobaciones de este laboratorio.
source /labs/_common/base.sh
SECRET=3132333435363738393031323334353637383930
SSH_OPTS=(-o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o LogLevel=ERROR -o ConnectTimeout=5)

require_valid_sshd() {
  local err
  err="$(sshd -t 2>&1)" || fail "La configuración de SSH tiene errores (sshd -t): ${err}"
  ss -tlnH 'sport = :22' | grep -q . || fail "sshd no escucha en el puerto 22: el servidor ha quedado inaccesible."
  local pid; pid="$(cat /run/sshd.pid 2>/dev/null)"
  [[ -n "$pid" ]] && kill -0 "$pid" 2>/dev/null || fail "No hay ningún sshd en marcha que corresponda a /run/sshd.pid."
  local loaded newest
  loaded="$(stat -c '%.9Y' /run/sshd.pid)"
  newest="$(stat -c '%.9Y' /etc/ssh/sshd_config /etc/ssh/sshd_config.d/*.conf /etc/pam.d/sshd 2>/dev/null | sort -n | tail -1)"
  if awk -v a="$newest" -v b="$loaded" 'BEGIN { exit !(a > b) }'; then
    fail "Has cambiado la configuración, pero sshd sigue con la anterior: valida con 'sshd -t' y recarga con 'kill -HUP \$(cat /run/sshd.pid)'."
  fi
}

# Métodos de autenticación que el servidor ofrece a un usuario cuando falla
# (lo que aparece entre paréntesis en "Permission denied (...)").
offered_methods() {
  local user="$1" out
  out="$(ssh "${SSH_OPTS[@]}" -o BatchMode=yes -o PubkeyAuthentication=no -o PreferredAuthentications=none "$user@127.0.0.1" true 2>&1 || true)"
  sed -n 's/.*Permission denied (\(.*\)).*/\1/p' <<<"$out" | tail -1
}

# Claves privadas del administrador en /root/.ssh.
root_keys() {
  local f
  for f in /root/.ssh/id_*; do
    [[ -f "$f" && "$f" != *.pub ]] && echo "$f"
  done
}

# Intenta entrar con una clave. Devuelve: ok | partial (clave aceptada, falta otro
# método) | denied, y deja la salida en $LOGIN_OUT.
key_login() {
  local user="$1" key="$2"
  if LOGIN_OUT="$(ssh "${SSH_OPTS[@]}" -o BatchMode=yes -o IdentitiesOnly=yes -i "$key" "$user@127.0.0.1" id 2>&1)"; then
    echo ok
  elif grep -q 'Permission denied (keyboard-interactive)' <<<"$LOGIN_OUT"; then
    echo partial
  else
    echo denied
  fi
}

# Acceso con clave + código TOTP entregado por SSH_ASKPASS (consola no interactiva).
mfa_login() {
  local user="$1" key="$2" code_cmd="$3" askpass
  askpass="$(mktemp)"; printf '#!/bin/sh\n%s\n' "$code_cmd" > "$askpass"; chmod 700 "$askpass"
  LOGIN_OUT="$(SSH_ASKPASS="$askpass" SSH_ASKPASS_REQUIRE=force DISPLAY=: timeout 15 setsid -w \
    ssh "${SSH_OPTS[@]}" -o IdentitiesOnly=yes -o NumberOfPasswordPrompts=1 -i "$key" "$user@127.0.0.1" id </dev/null 2>&1)"
  local rc=$?; rm -f "$askpass"; return $rc
}
