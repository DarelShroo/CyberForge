#!/usr/bin/env bash
# Nadie puede autenticarse con contraseña: ni con "password" ni con un
# keyboard-interactive que acabe pidiendo la contraseña a través de PAM.
source "$(dirname "$0")/_lib.sh"
require_valid_sshd
for u in root becario; do
  m="$(offered_methods "$u")"
  echo "Métodos ofrecidos a $u: ${m:-ninguno}"
  [[ ",$m," == *",password,"* ]] && fail "El servidor sigue ofreciendo autenticación por contraseña a '$u' (PasswordAuthentication)."
  [[ ",$m," == *",keyboard-interactive,"* ]] && fail "El servidor ofrece keyboard-interactive a '$u': con PAM eso vuelve a pedir la contraseña. Actívalo solo para el grupo operadores."
done
pass "Correcto: el servidor ya no acepta contraseñas."
