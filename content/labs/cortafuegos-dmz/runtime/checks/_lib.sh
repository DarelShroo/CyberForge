# Utilidades de las comprobaciones del laboratorio «Cortafuegos de la DMZ» (BRS06).
source /labs/_common/base.sh
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Ejecuta un grupo de la matriz de flujos sobre el ruleset activo (o el JSON
# indicado). Muestra el detalle y falla con el mensaje del primer error.
check_flows() {
  local group="$1"; shift
  local out rc
  out="$(python3 "$HERE/flujos.py" "$group" "$@" 2>&1)" && rc=0 || rc=$?
  sed '$d' <<<"$out"
  [[ $rc -eq 0 ]] || fail "$(tail -1 <<<"$out")"
}

# Envía un datagrama UDP de verdad: «bloqueado» si el cortafuegos local lo
# descarta en la salida (el núcleo devuelve EPERM), «enviado» si sale.
udp_probe() {
  python3 - "$1" "$2" <<'PY'
import socket, sys
s = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
try:
    s.sendto(b"cyberforge", (sys.argv[1], int(sys.argv[2]))); print("enviado")
except PermissionError:
    print("bloqueado")
except OSError as e:
    print(f"error:{e.errno}")
PY
}

# Comprueba con tráfico real que el núcleo coincide con lo esperado.
expect_udp() {
  local host="$1" port="$2" want="$3" got
  got="$(udp_probe "$host" "$port")"
  echo "tráfico real: udp $host:$port → $got"
  [[ "$got" == "$want" ]] || fail "Con tráfico real, udp $host:$port sale «$got» y debería salir «$want»: revisa la cadena de salida."
}
