#!/usr/bin/env bash
# Cuenta nominal con sudo y contraseña propia.
source /labs/_common/base.sh
getent passwd operador >/dev/null || fail "No existe la cuenta operador. Créala con useradd -m -s /bin/bash."
shell=$(getent passwd operador | cut -d: -f7)
[[ $shell == /bin/bash ]] || fail "La shell de operador es «$shell»: usa /bin/bash (-s /bin/bash)."
[[ -d /home/operador ]] || fail "operador no tiene directorio personal: crea la cuenta con -m."
id -nG operador | tr ' ' '\n' | grep -qx sudo || fail "operador no está en el grupo sudo: no podrá administrar sin usar root (usermod -aG sudo operador)."
estado=$(passwd -S operador | awk '{print $2}')
[[ $estado == P ]] || fail "operador no tiene una contraseña utilizable (estado $estado): asígnale una con passwd operador."
pass "Correcto: operador es una cuenta nominal con sudo; cada acción administrativa quedará asociada a una persona."
