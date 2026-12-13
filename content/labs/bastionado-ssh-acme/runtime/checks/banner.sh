#!/usr/bin/env bash
# 8. Banner previo al inicio de sesión.
source "$(dirname "$0")/_lib.sh"
require_valid_sshd
b="$(eff banner)"
[[ -n "$b" && "$b" != none ]] || fail "sshd no muestra ningún banner (directiva Banner)."
[[ -s "$b" ]] || fail "El banner apunta a $b, que no existe o está vacío."
grep -qi 'normativa' "$b" || fail "El banner debe recordar la obligación de cumplir la normativa interna de ACME."
grep -Eqi 'sistema|servidor|equipo' "$b" || fail "El banner debe indicar a qué tipo de sistema se accede."
grep -Eqi 'debian|openssh|[0-9]+\.[0-9]+\.[0-9]+\.[0-9]+' "$b" && fail "El banner da pistas a un atacante (sistema operativo, versión o direcciones): quítalas."
out="$(timeout 15 ssh "${SSH_OPTS[@]}" -o LogLevel=INFO -i "$KEY" adminacme@127.0.0.1 true 2>&1 || true)"
grep -qi 'normativa' <<<"$out" || fail "El banner no aparece al conectar: ¿has recargado sshd?"
require_admin_ok
pass "Correcto: antes de autenticarse, el usuario ve a qué sistema accede y que debe cumplir la normativa interna."
