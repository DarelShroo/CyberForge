#!/usr/bin/env bash
source "$(dirname "$0")/_lib.sh"
mapfile -t empty < <(awk -F: '$2 == "" { print $1 }' /etc/shadow)
echo "Cuentas sin contraseña: ${empty[*]:-ninguna}"
(( ${#empty[@]} == 0 )) || fail "Hay cuentas que permiten entrar sin contraseña: ${empty[*]}."
id admin >/dev/null 2>&1 || fail "La cuenta admin ha desaparecido: es la cuenta legítima de administración."
pass "Correcto: ninguna cuenta tiene la contraseña vacía."
