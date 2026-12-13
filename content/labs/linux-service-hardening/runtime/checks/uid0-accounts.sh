#!/usr/bin/env bash
source "$(dirname "$0")/_lib.sh"
mapfile -t uid0 < <(awk -F: '$3 == 0 { print $1 }' /etc/passwd)
echo "Cuentas con UID 0: ${uid0[*]:-ninguna}"
[[ " ${uid0[*]} " == *" root "* ]] || fail "La cuenta root ha desaparecido o ya no tiene UID 0: eso rompe el sistema."
extra=()
for u in "${uid0[@]}"; do [[ "$u" == "root" ]] || extra+=("$u"); done
(( ${#extra[@]} == 0 )) || fail "Siguen existiendo cuentas con privilegios de root encubiertos: ${extra[*]}."
# Una cuenta que conserve el grupo principal root (GID 0) sigue teniendo acceso
# a los ficheros del grupo root: tampoco es aceptable.
mapfile -t gid0 < <(awk -F: '$4 == 0 && $1 != "root" { print $1 }' /etc/passwd)
(( ${#gid0[@]} == 0 )) || fail "Ya no hay UID 0 duplicados, pero ${gid0[*]} conserva el grupo principal root (GID 0). Elimina la cuenta."
pass "Correcto: root es la única cuenta con UID 0."
