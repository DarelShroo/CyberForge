#!/usr/bin/env bash
# Solo 127.0.0.1 consulta al servidor, con un secreto robusto y Message-Authenticator obligatorio.
source "$(dirname "$0")/_lib.sh"
require_radius
clients="$(radius_clients)"; echo "$clients" | cut -f1,2,4 | sed 's/^/cliente: /'
open="$(awk -F'\t' '$2 ~ /^(0\.0\.0\.0\/0|\*|::\/0|::)$/ || $2 ~ /\/([0-9]|1[0-9])$/ {print $1}' <<<"$clients" | tr '\n' ' ')"
[[ -z "$open" ]] || fail "Hay clientes que aceptan peticiones de redes enteras: $open— cualquiera podría consultar al servidor o probar secretos."
weak="$(awk -F'\t' '$3=="testing123" || length($3) < 16 {print $1}' <<<"$clients" | tr '\n' ' ')"
[[ -z "$weak" ]] || fail "Clientes con el secreto por defecto o de menos de 16 caracteres: $weak"
S="$(nas_secret)"; [[ -n "$S" ]] || fail "No hay cliente para 127.0.0.1: el punto de acceso de pruebas ha quedado fuera."
ma="$(awk -F'\t' '$2=="127.0.0.1" || $2=="127.0.0.1/32" {print $4; exit}' <<<"$clients")"
[[ "$ma" == yes ]] || fail "El cliente 127.0.0.1 no exige Message-Authenticator (require_message_authenticator = yes, protege frente a BlastRADIUS)."
[[ "$(radius_auth wifi wifi testing123)" != accept && "$(radius_auth ana Ana.Radius-2024 testing123)" != accept ]] \
  || fail "El servidor sigue respondiendo a quien usa el secreto testing123."
r="$(printf 'User-Name=ana,User-Password=Ana.Radius-2024\n' | timeout 8 radclient -r 1 -t 3 127.0.0.1 auth "$S" 2>&1)"
grep -q 'Received Access-Accept' <<<"$r" && fail "El servidor acepta peticiones sin Message-Authenticator: ¿has reiniciado FreeRADIUS tras el cambio?"
r="$(radius_auth ana Ana.Radius-2024 "$S")"; echo "ana con el nuevo secreto → $r"
[[ "$r" != noreply ]] || fail "El punto de acceso no obtiene respuesta con su secreto: revisa el cliente 127.0.0.1."
pass "Correcto: un único cliente (127.0.0.1), con secreto robusto y Message-Authenticator obligatorio."
