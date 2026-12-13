#!/usr/bin/env bash
# Veredicto de cada certificado del proveedor, contrastado con la validación real de OpenSSL.
source "$(dirname "$0")/_lib.sh"
D=/root/recibidos; INF=/root/informe-certificados.txt
[[ -s "$INF" ]] || fail "Falta el informe /root/informe-certificados.txt (una línea por certificado: 'fichero: veredicto')."
verdict_of() {  # veredicto real según OpenSSL: primero cadena, fechas y nombre; después revocación
  local out
  out="$(openssl verify -CAfile "$D/ca-proveedor.crt" -verify_hostname pagos.proveedor.local "$1" 2>&1)"
  if [[ "$out" == *": OK"* ]]; then
    out="$(openssl verify -CAfile "$D/ca-proveedor.crt" -CRLfile "$D/crl-proveedor.pem" -crl_check "$1" 2>&1)"
  fi
  case "$out" in
    *": OK"*) echo valido ;;
    *"has expired"*) echo caducado ;;
    *"revoked"*) echo revocado ;;
    *"self-signed"*|*"self signed"*) echo autofirmado ;;
    *"hostname mismatch"*) echo nombre ;;
    *) echo otro ;;
  esac
}
normalize() {  # palabra clave del veredicto escrito por el alumno
  python3 - "$1" <<'PY'
import sys, unicodedata
v = unicodedata.normalize('NFKD', sys.argv[1].lower()).encode('ascii', 'ignore').decode()
rules = [('revoc', 'revocado'), ('caduc', 'caducado'), ('expir', 'caducado'), ('vencid', 'caducado'),
         ('autofirm', 'autofirmado'), ('self', 'autofirmado'), ('nombre', 'nombre'), ('host', 'nombre'),
         ('dominio', 'nombre'), ('invalid', 'otro'), ('no valid', 'otro'), ('valid', 'valido'),
         ('correct', 'valido'), ('ok', 'valido')]
print(next((r for k, r in rules if k in v), 'desconocido'))
PY
}
bad=(); total=0
for f in "$D"/pasarela-*.pem; do
  n="$(basename "$f")"; total=$((total+1))
  line="$(grep -E "^\s*${n//./\\.}\s*:" "$INF" | tail -1)"
  [[ -n "$line" ]] || { bad+=("$n: sin veredicto en el informe"); continue; }
  got="$(normalize "${line#*:}")"; want="$(verdict_of "$f")"
  echo "$n → informe: $got"
  [[ "$got" == "$want" ]] || bad+=("$n: el veredicto «${line#*:}» no coincide con lo que muestra la validación")
done
((${#bad[@]} == 0)) || fail "$(printf '%s; ' "${bad[@]}")Comprueba cada uno con openssl verify -CAfile ca-proveedor.crt -verify_hostname pagos.proveedor.local y, si pasa, añade -CRLfile crl-proveedor.pem -crl_check."
pass "Correcto: los $total veredictos coinciden con la validación (cadena, fechas, nombre y revocación)."
