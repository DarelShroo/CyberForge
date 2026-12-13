# Utilidades de las comprobaciones de "Bastionado del servicio SSH de ACME".
source /labs/_common/base.sh
KEY=/root/.ssh/id_ed25519
SSH_OPTS=(-o StrictHostKeyChecking=no -o UserKnownHostsFile=/dev/null -o ConnectTimeout=5 -o BatchMode=yes -o IdentitiesOnly=yes)

# sshd válido, escuchando y con la configuración actual ya cargada.
require_valid_sshd() {
  local err
  err="$(sshd -t 2>&1)" || fail "La configuración de SSH tiene errores (sshd -t): ${err}"
  ss -tlnH 'sport = :22' | grep -q . || fail "sshd no escucha en el puerto 22: el servidor ha quedado inaccesible."
  local pid; pid="$(cat /run/sshd.pid 2>/dev/null)"
  [[ -n "$pid" ]] && kill -0 "$pid" 2>/dev/null || fail "No hay ningún sshd en marcha que corresponda a /run/sshd.pid."
  local loaded newest
  loaded="$(stat -c '%.9Y' /run/sshd.pid)"
  newest="$(stat -c '%.9Y' /etc/ssh/sshd_config /etc/ssh/sshd_config.d/*.conf 2>/dev/null | sort -n | tail -1)"
  if awk -v a="$newest" -v b="$loaded" 'BEGIN { exit !(a > b) }'; then
    fail "Has cambiado la configuración, pero sshd sigue con la anterior: valida con 'sshd -t' y recarga con 'kill -HUP \$(cat /run/sshd.pid)'."
  fi
  [[ -f "$KEY" ]] || fail "Falta la clave del puesto de administración ($KEY): sin ella no puedes administrar el servidor. Reinicia el laboratorio."
}

# Valor efectivo de una directiva para una conexión concreta (aplica Match).
eff() { # eff <directiva> [usuario] [dirección]
  sshd -T -C "user=${2:-adminacme},host=localhost,addr=${3:-127.0.0.1}" 2>/dev/null | awk -v k="$1" 'tolower($1) == k { $1 = ""; sub(/^ /, ""); print; exit }'
}

# Intenta entrar con la clave del puesto: ok | denied. Salida en $LOGIN_OUT.
# Uso: try_login <usuario> [ip_destino] [ip_origen] [opciones ssh extra...]
try_login() {
  local user="$1" dst="${2:-127.0.0.1}" src="${3:-}"; shift 3 2>/dev/null || shift $#
  local bind=(); [[ -n "$src" ]] && bind=(-b "$src")
  if LOGIN_OUT="$(timeout 20 ssh "${SSH_OPTS[@]}" "${bind[@]}" -i "$KEY" "$@" "$user@$dst" 'echo DENTRO; id -un' 2>&1)" && grep -q DENTRO <<<"$LOGIN_OUT"; then
    echo ok
  else
    echo denied
  fi
}

# Dirección de la interfaz de red del contenedor (una conexión que NO viene del puesto de salto).
eth_ip() { ip -4 -o addr show scope global | awk '{ split($4, a, "/"); print a[1]; exit }'; }

require_admin_ok() {
  [[ "$(try_login adminacme)" == ok ]] || fail "adminacme ya no puede entrar desde el puesto de salto (ssh -i $KEY adminacme@127.0.0.1): $(grep -v '^$' <<<"$LOGIN_OUT" | tail -1). Bastionar no es dejar el servicio inaccesible."
}
