#!/usr/bin/env bash
# La intranet presenta un certificado emitido por la CA interna, válido para su nombre.
source "$(dirname "$0")/_lib.sh"
CA=/root/pki/ca.crt
[[ -f "$CA" && -f /root/pki/ca.key ]] || fail "No existe la CA interna: crea /root/pki/ca.key y /root/pki/ca.crt."
openssl x509 -in "$CA" -noout 2>/dev/null || fail "/root/pki/ca.crt no es un certificado X.509 en formato PEM."
openssl x509 -in "$CA" -noout -ext basicConstraints 2>/dev/null | grep -q 'CA:TRUE' \
  || fail "ca.crt no está marcado como autoridad de certificación (basicConstraints=critical,CA:TRUE)."
[[ "$(stat -c '%a' /root/pki/ca.key)" =~ ^[46]00$ ]] || fail "La clave privada de la CA (/root/pki/ca.key) tiene modo $(stat -c '%a' /root/pki/ca.key): solo root debe poder leerla (chmod 600)."
cf_wait_port 443 || fail "nginx no escucha en el puerto 443: la intranet ha quedado inaccesible."
cert="$(served_cert)"; [[ -n "$cert" ]] || fail "No se obtiene ningún certificado de https://$HOST (¿nginx está en marcha?)."
subj="$(openssl x509 -noout -subject <<<"$cert")"; iss="$(openssl x509 -noout -issuer <<<"$cert")"
echo "Servido: $subj · $iss"
[[ "${subj#subject=}" != "${iss#issuer=}" ]] || fail "nginx sigue sirviendo un certificado autofirmado (emisor = sujeto). Si ya lo emitiste, ¿has recargado nginx (nginx -s reload)?"
openssl x509 -noout -ext subjectAltName <<<"$cert" 2>/dev/null | grep -q "DNS:$HOST" \
  || fail "El certificado no incluye $HOST en subjectAltName: los navegadores ignoran el CN y exigen el nombre en SAN."
out="$(openssl verify -CAfile "$CA" -verify_hostname "$HOST" <(echo "$cert") 2>&1)" \
  || fail "El certificado servido no se valida con tu CA: ${out##*: }"
openssl x509 -noout -ext basicConstraints <<<"$cert" 2>/dev/null | grep -q 'CA:TRUE' \
  && fail "Has instalado en el servidor un certificado de CA: el del servidor debe ser de entidad final (CA:FALSE)."
days=$(( ( $(date -d "$(openssl x509 -noout -enddate <<<"$cert" | cut -d= -f2)" +%s) - $(date -d "$(openssl x509 -noout -startdate <<<"$cert" | cut -d= -f2)" +%s) ) / 86400 ))
(( days <= 398 )) || fail "El certificado del servidor dura $days días: los navegadores rechazan certificados de servidor de más de 398 días."
key=/etc/ssl/intranet/intranet.key
k="$(awk '$1=="ssl_certificate_key"{gsub(";","",$2);print $2}' /etc/nginx/sites-enabled/* 2>/dev/null | head -1)"; key="${k:-$key}"
[[ "$(stat -c '%a' "$key" 2>/dev/null)" =~ ^[46][04]0$ ]] \
  || fail "La clave privada del servidor ($key) tiene modo $(stat -c '%a' "$key" 2>/dev/null): no puede ser legible por todos (chmod 600)."
curl -s -o /dev/null --cacert "$CA" --resolve "$HOST:443:127.0.0.1" "https://$HOST/" \
  || fail "curl no confía en la intranet usando tu CA."
pass "Correcto: la intranet presenta un certificado de $days días emitido por la CA interna y válido para $HOST."
