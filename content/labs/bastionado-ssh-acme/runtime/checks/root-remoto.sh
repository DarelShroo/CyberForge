#!/usr/bin/env bash
# 1. root no entra por SSH (ni con contraseña ni con clave).
source "$(dirname "$0")/_lib.sh"
require_valid_sshd
v="$(eff permitrootlogin root)"
[[ "$v" == without-password || "$v" == prohibit-password ]] && fail "PermitRootLogin es «$v»: todavía deja entrar a root con clave. El valor que lo impide del todo es «no»."
[[ "$v" == no ]] || fail "root puede iniciar sesión por SSH (PermitRootLogin efectivo: «$v»)."
grep -q . /root/.ssh/authorized_keys 2>/dev/null || fail "Has vaciado /root/.ssh/authorized_keys: la medida debe estar en la configuración de sshd, no en borrar la clave."
[[ "$(try_login root)" == denied ]] || fail "root sigue entrando por SSH con la clave del puesto."
require_admin_ok
pass "Correcto: root no puede iniciar sesión por SSH; se administra entrando como adminacme y elevando privilegios después."
