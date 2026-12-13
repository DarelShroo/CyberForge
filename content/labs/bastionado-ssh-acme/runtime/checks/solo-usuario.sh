#!/usr/bin/env bash
# 4. Solo adminacme puede usar SSH.
source "$(dirname "$0")/_lib.sh"
require_valid_sshd
grep -qF "$(cat /root/.ssh/id_ed25519.pub 2>/dev/null)" /home/contable/.ssh/authorized_keys 2>/dev/null \
  || fail "La clave del puesto ya no está en /home/contable/.ssh/authorized_keys: la restricción debe hacerla sshd (lista de usuarios permitidos), no borrar claves cuenta a cuenta."
sshd -T 2>/dev/null | grep -Eiq '^(allowusers|allowgroups) ' \
  || fail "No hay ninguna lista de usuarios o grupos permitidos (AllowUsers / AllowGroups): una lista de denegados (DenyUsers) deja entrar a cualquier cuenta nueva."
[[ "$(try_login contable)" == denied ]] || fail "contable todavía entra por SSH."
[[ "$(try_login soporte)" == denied ]] || fail "soporte todavía entra por SSH."
require_admin_ok
pass "Correcto: sshd solo admite a adminacme; el resto de cuentas no pueden ni intentarlo, tengan o no claves autorizadas."
