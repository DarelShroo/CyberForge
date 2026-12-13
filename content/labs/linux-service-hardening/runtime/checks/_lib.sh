# Utilidades compartidas por las comprobaciones. Convención: la última línea
# impresa es el mensaje para el alumno; código 0 = superada, 1 = no superada.
pass() { echo "$1"; exit 0; }
fail() { echo "$1"; exit 1; }

SSHD_PIDFILE=/run/sshd.pid

# Valor de una directiva según la configuración en disco (`sshd -T`, en minúsculas).
sshd_value() {
  sshd -T 2>/dev/null | awk -v key="$1" 'tolower($1) == key { print tolower($2); exit }'
}

require_valid_sshd_config() {
  local err
  if ! err="$(sshd -t 2>&1)"; then
    echo "sshd -t: ${err}"
    fail "La configuración de SSH tiene errores de sintaxis: sshd no podría arrancar con ella."
  fi
}

# SSH debe seguir accesible DESDE LA RED: escuchar solo en loopback no cuenta.
require_sshd_listening() {
  local addrs
  addrs="$(ss -tlnH 'sport = :22' | awk '{print $4}')"
  [[ -n "$addrs" ]] \
    || fail "sshd ya no escucha en el puerto 22. Bastionar no es apagar: el servicio debe seguir disponible."
  grep -qvE '^(127\.[0-9.]+|\[::1\]):22$' <<<"$addrs" \
    || fail "sshd solo escucha en la interfaz local ($(xargs <<<"$addrs")): los administradores ya no podrían conectarse desde la red."
}

# El sshd en ejecución debe haber cargado la configuración actual. sshd
# reescribe su fichero PID al arrancar y en cada recarga (SIGHUP), así que si
# algún fichero de configuración es más reciente, el cambio aún no se aplica.
require_sshd_reloaded() {
  local pid newest loaded
  pid="$(cat "$SSHD_PIDFILE" 2>/dev/null)"
  [[ -n "$pid" ]] && kill -0 "$pid" 2>/dev/null \
    || fail "No hay ningún sshd en marcha que corresponda a $SSHD_PIDFILE."
  loaded="$(stat -c '%.9Y' "$SSHD_PIDFILE")"
  newest="$(stat -c '%.9Y' /etc/ssh/sshd_config /etc/ssh/sshd_config.d/*.conf 2>/dev/null | sort -n | tail -1)"
  if awk -v a="$newest" -v b="$loaded" 'BEGIN { exit !(a > b) }'; then
    fail "La configuración en disco es correcta, pero sshd sigue funcionando con la anterior: valida con 'sshd -t' y recárgalo con 'kill -HUP \$(cat /run/sshd.pid)'."
  fi
}
