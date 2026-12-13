#!/usr/bin/env bash
source "$(dirname "$0")/_lib.sh"
require_valid_sshd_config
empty="$(sshd_value permitemptypasswords)"
tries="$(sshd_value maxauthtries)"
x11="$(sshd_value x11forwarding)"
echo "PermitEmptyPasswords=$empty MaxAuthTries=$tries X11Forwarding=$x11"
problems=()
[[ "$empty" == "no" ]] || problems+=("PermitEmptyPasswords sigue en '$empty'")
[[ "$tries" =~ ^[0-9]+$ && "$tries" -le 4 ]] || problems+=("MaxAuthTries es $tries (máximo recomendado: 4)")
[[ "$x11" == "no" ]] || problems+=("X11Forwarding sigue en '$x11'")
(( ${#problems[@]} == 0 )) || fail "Pendiente: $(printf "%s. " "${problems[@]}")"
require_sshd_reloaded
require_sshd_listening
pass "Correcto: sin contraseñas vacías, intentos limitados y sin reenvío X11."
