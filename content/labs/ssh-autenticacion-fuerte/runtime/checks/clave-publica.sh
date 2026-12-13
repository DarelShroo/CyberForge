#!/usr/bin/env bash
# El administrador (root de este equipo) entra como operador con su clave pública.
source "$(dirname "$0")/_lib.sh"
require_valid_sshd
mapfile -t keys < <(root_keys)
(( ${#keys[@]} )) || fail "No hay ninguna clave privada en /root/.ssh (genera una con ssh-keygen)."
for k in "${keys[@]}"; do
  perm="$(stat -c '%a' "$k")"
  [[ "$perm" == 600 || "$perm" == 400 ]] || fail "La clave privada $k tiene modo $perm: debe ser 600 (solo su dueño)."
done
for k in "${keys[@]}"; do
  r="$(key_login operador "$k")"
  if [[ "$r" == ok || "$r" == partial ]]; then
    echo "Clave aceptada para operador: $k ($( [[ $r == partial ]] && echo 'el servidor pide además el segundo factor' || echo 'acceso concedido'))"
    pass "Correcto: operador puede autenticarse con tu clave pública."
  fi
done
echo "Respuesta del servidor: $(tail -1 <<<"$LOGIN_OUT")"
perm="$(stat -c '%a %U' /home/operador/.ssh/authorized_keys 2>/dev/null || echo 'no existe')"
fail "sshd no acepta tu clave para operador. Revisa /home/operador/.ssh/authorized_keys (estado: $perm): debe contener tu clave PÚBLICA (.pub), ser de operador y no ser escribible por otros."
