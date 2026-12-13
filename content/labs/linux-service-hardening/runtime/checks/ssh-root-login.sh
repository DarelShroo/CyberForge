#!/usr/bin/env bash
source "$(dirname "$0")/_lib.sh"
require_valid_sshd_config
value="$(sshd_value permitrootlogin)"
echo "PermitRootLogin en la configuración: ${value:-desconocido}"
case "$value" in
  no) ;;
  prohibit-password|without-password)
    fail "PermitRootLogin está en 'prohibit-password' (sshd -T lo muestra como 'without-password'): root aún puede entrar con clave pública. En este servidor nadie necesita entrar como root: usa 'no'." ;;
  *) fail "root todavía puede iniciar sesión por SSH (PermitRootLogin $value)." ;;
esac
require_sshd_reloaded
require_sshd_listening
pass "Correcto: root ya no puede iniciar sesión por SSH y sshd sigue en servicio."
