#!/usr/bin/env bash
# operador necesita clave pública Y código TOTP: con una sola cosa no entra.
source "$(dirname "$0")/_lib.sh"
require_valid_sshd
mapfile -t keys < <(root_keys)
(( ${#keys[@]} )) || fail "Primero crea tu clave y autorízala para operador (actividad anterior)."
key=""
for k in "${keys[@]}"; do r="$(key_login operador "$k")"; [[ "$r" != denied ]] && { key="$k"; break; }; done
[[ -n "$key" ]] || fail "operador no puede autenticarse con tu clave: completa primero la actividad de clave pública."
[[ "$r" == ok ]] && fail "operador entra solo con la clave: falta exigir el segundo factor (AuthenticationMethods publickey,keyboard-interactive)."
[[ -f /etc/users.oath ]] || fail "No existe /etc/users.oath con la semilla TOTP del operador."
[[ "$(stat -c '%a %U' /etc/users.oath)" =~ ^(600|400)\ root$ ]] || fail "/etc/users.oath debe pertenecer a root con modo 600: contiene las semillas de los segundos factores."
mfa_login operador "$key" "echo 000000" && fail "¡Se ha aceptado el código 000000! El servidor no está comprobando el TOTP."
echo "Clave + código incorrecto: rechazado"
# pam_oath no acepta dos veces el mismo código (protección contra reutilización):
# si el código actual ya se usó, se espera al siguiente intervalo de 30 s.
if ! mfa_login operador "$key" "oathtool --totp $SECRET"; then
  echo "El código actual no se acepta (¿ya se usó en este intervalo?); se prueba con el siguiente."
  sleep $(( 31 - $(date +%s) % 30 ))
  mfa_login operador "$key" "oathtool --totp $SECRET" \
    || fail "Con la clave y el código TOTP correcto el acceso falla: $(tail -1 <<<"$LOGIN_OUT"). Revisa la línea de pam_oath en /etc/pam.d/sshd y la semilla de /etc/users.oath."
fi
grep -q 'uid=.*(operador)' <<<"$LOGIN_OUT" || fail "El acceso no se ha completado como operador: $LOGIN_OUT"
echo "Clave + código TOTP válido: acceso concedido ($LOGIN_OUT)"
pass "Correcto: operador necesita clave pública y código TOTP."
