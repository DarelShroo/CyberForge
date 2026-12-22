#!/usr/bin/env bash
# Servicios publicados en Internet que no deberían estarlo.
source "$(dirname "$0")/_lib.sh"
F=$D/hallazgos.txt
[[ -s $F ]] || fail "No encuentro $F. Anota en él los servicios expuestos a Internet que suponen un riesgo."
t=$(tr 'A-Z' 'a-z' < "$F")
rdp=0; ftp=0
# Cada hallazgo lleva su puerto (lo pide el enunciado): una sigla suelta no basta.
grep -qE '3389' <<<"$t" && rdp=1
grep -qE '(^|[^0-9])21([^0-9]|$)' <<<"$t" && ftp=1
[[ $rdp == 0 ]] && fail "Falta un servicio de administración remota expuesto a Internet, con su puerto: es una de las vías de entrada más explotadas."
[[ $ftp == 0 ]] && fail "Falta un servicio que transmite credenciales y ficheros sin cifrar y está abierto a Internet (con su puerto)."
# El portal de clientes (443) debe seguir publicado: listarlo como hallazgo es un error.
# Se admite mencionarlo si la línea lo da por legítimo.
while IFS= read -r linea; do
  grep -qE '443|https|portal' <<<"$linea" || continue
  grep -qE '(^|[^[:alpha:]])(no|sin|salvo|excepto)([^[:alpha:]]|$)|leg[ií]tim|necesari|correct' <<<"$linea" && continue
  fail "El portal de clientes (HTTPS, 443) debe estar accesible: no es un hallazgo. Quítalo de la lista (o aclara que es legítimo)."
done <<<"$t"
pass "Correcto: RDP (3389) y FTP (21) expuestos a Internet son la vía de entrada habitual del ransomware y de robo de credenciales; el teletrabajo debe ir por VPN con MFA y la subida de ficheros, por el portal HTTPS."
