#!/usr/bin/env bash
# Solo el grupo operadores puede usar SSH: la clave copiada al becario no sirve.
source "$(dirname "$0")/_lib.sh"
require_valid_sshd
r="$(key_login becario /root/claves/becario)"
echo "Acceso de becario con su clave: $r"
[[ "$r" == denied ]] || fail "becario todavía puede autenticarse por SSH con la clave que le copiaron. Restringe el acceso al grupo operadores (AllowGroups)."
allow="$(sshd -T | awk '$1=="allowgroups" || $1=="allowusers"')"
grep -qw operadores <<<"$allow" || grep -qw operador <<<"$allow" \
  || fail "becario no entra, pero no por una restricción de acceso: usa 'AllowGroups operadores' (sshd -T muestra: ${allow:-nada})."
for k in $(root_keys); do
  r="$(key_login operador "$k")"; [[ "$r" != denied ]] && pass "Correcto: solo el grupo operadores puede iniciar sesión por SSH."
done
fail "La restricción también ha dejado fuera a operador: comprueba que AllowGroups incluye 'operadores'."
