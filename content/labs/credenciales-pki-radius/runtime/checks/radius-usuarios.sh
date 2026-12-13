#!/usr/bin/env bash
# Cuentas RADIUS personales con contraseña en hash; sin cuenta compartida.
source "$(dirname "$0")/_lib.sh"
require_radius
S="$(nas_secret)"; [[ -n "$S" ]] || fail "No hay ningún cliente RADIUS para 127.0.0.1: el punto de acceso de pruebas no puede consultar al servidor."
A="$R/mods-config/files/authorize"
for u in ana:Ana.Radius-2024 luis:Luis.Radius-2024; do
  r="$(radius_auth "${u%%:*}" "${u#*:}" "$S")"; echo "${u%%:*} → $r"
  [[ "$r" == accept ]] || fail "La cuenta ${u%%:*} no se autentica con la contraseña de su alta (resultado: $r)."
done
[[ "$(radius_auth ana 'Clave-equivocada' "$S")" == reject ]] || fail "ana entra con una contraseña equivocada: revisa su entrada en authorize."
r="$(radius_auth wifi wifi "$S")"; echo "wifi → $r"
[[ "$r" == reject ]] || fail "La cuenta compartida 'wifi' sigue funcionando: elimínala (impide saber quién se conecta)."
clear="$(grep -vE '^\s*#' "$A" | grep -iE 'Cleartext-Password|User-Password' | awk '{print $1}' | tr '\n' ' ')"
[[ -z "$clear" ]] || fail "Siguen guardadas contraseñas en claro (Cleartext-Password) para: $clear— usa Crypt-Password con un hash SHA-512 (openssl passwd -6)."
for u in ana luis; do
  grep -E "^\s*$u\s" "$A" | grep -qE 'Crypt-Password\s*:=\s*"\$(6|y|2[aby])\$' \
    || fail "La entrada de $u no usa un hash robusto (\$6\$ SHA-512, yescrypt o bcrypt)."
done
pass "Correcto: cuentas personales con contraseña en hash; la cuenta compartida ya no existe."
