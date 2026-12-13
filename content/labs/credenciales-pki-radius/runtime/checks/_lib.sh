# Utilidades de las comprobaciones del laboratorio de credenciales (BRS04).
source /labs/_common/base.sh
HOST=intranet.empresa.local
R=/etc/freeradius/3.0

# Certificado que nginx sirve realmente para el nombre de la intranet (PEM).
served_cert() {
  echo | timeout 5 openssl s_client -connect 127.0.0.1:443 -servername "$HOST" 2>/dev/null \
    | openssl x509 2>/dev/null
}

# Clientes RADIUS definidos en clients.conf: "nombre<TAB>dirección<TAB>secreto<TAB>require_ma".
radius_clients() {
  python3 - "$R/clients.conf" <<'PY'
import re, sys
text = re.sub(r'#.*', '', open(sys.argv[1]).read())
for m in re.finditer(r'client\s+(\S+)\s*\{', text):
    depth, i = 1, m.end()
    while depth and i < len(text):
        depth += {'{': 1, '}': -1}.get(text[i], 0); i += 1
    body = text[m.end():i]
    body = re.sub(r'\{[^{}]*\}', '', body)          # descarta subbloques (limit {...})
    kv = dict((k.lower(), v.strip().strip('"')) for k, v in re.findall(r'^\s*(\w+)\s*=\s*(.+?)\s*$', body, re.M))
    addr = kv.get('ipaddr') or kv.get('ipv4addr') or kv.get('ipv6addr') or m.group(1)
    print('\t'.join([m.group(1), addr, kv.get('secret', ''), kv.get('require_message_authenticator', 'no')]))
PY
}

# Secreto del cliente 127.0.0.1 (el punto de acceso de pruebas).
nas_secret() { radius_clients | awk -F'\t' '$2=="127.0.0.1" || $2=="127.0.0.1/32" {print $3; exit}'; }

# FreeRADIUS en marcha, con la configuración válida y cargada.
require_radius() {
  local err pid
  err="$(freeradius -XC 2>&1 | tail -3)" || fail "La configuración de FreeRADIUS tiene errores (freeradius -XC): ${err}"
  pid="$(cat /run/freeradius/freeradius.pid 2>/dev/null)"
  [[ -n "$pid" ]] && kill -0 "$pid" 2>/dev/null || fail "FreeRADIUS no está en marcha: arráncalo con 'freeradius'."
  local loaded newest
  loaded="$(stat -c '%.9Y' /run/freeradius/freeradius.pid)"
  newest="$(stat -c '%.9Y' "$R/clients.conf" "$R/mods-config/files/authorize" | sort -n | tail -1)"
  if awk -v a="$newest" -v b="$loaded" 'BEGIN { exit !(a > b) }'; then
    fail "Has cambiado la configuración, pero FreeRADIUS sigue con la anterior: reinícialo (kill \$(cat /run/freeradius/freeradius.pid); freeradius)."
  fi
}

# Resultado de una autenticación PAP: accept | reject | noreply
radius_auth() {
  local user="$1" pass="$2" secret="$3" out
  out="$(timeout 10 radtest -t pap "$user" "$pass" 127.0.0.1 0 "$secret" 0 127.0.0.1 2>&1)"
  if grep -q 'Received Access-Accept' <<<"$out"; then echo accept
  elif grep -q 'Received Access-Reject' <<<"$out"; then echo reject
  else echo noreply; fi
}
