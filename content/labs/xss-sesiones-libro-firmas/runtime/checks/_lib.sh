# Utilidades de las comprobaciones del laboratorio «XSS, sesiones y contraseñas en el libro de firmas» (PPS03).
source /labs/_common/base.sh
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"

# Ejecuta la verificación de una actividad: muestra el detalle y termina con
# el mensaje de la última línea (pass si sale con 0, fail si no).
verificar() {
  local out rc
  out="$(python3 -B "$HERE/verificar.py" "$1" 2>&1)" && rc=0 || rc=$?
  sed '$d' <<<"$out"
  [[ $rc -eq 0 ]] && pass "$(tail -1 <<<"$out")" || fail "$(tail -1 <<<"$out")"
}
