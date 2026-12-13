# Utilidades de las comprobaciones del laboratorio «El informe pericial de la fuga de tarifas» (AFI05).
source /labs/_common/base.sh
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Ejecuta la verificación de una actividad: muestra el detalle y termina con
# el mensaje de la última línea (pass si sale con 0, fail si no).
verificar() {
  local out rc
  out="$(python3 "$HERE/verificar.py" "$1" 2>&1)" && rc=0 || rc=$?
  sed '$d' <<<"$out"
  [[ $rc -eq 0 ]] && pass "$(tail -1 <<<"$out")" || fail "$(tail -1 <<<"$out")"
}
