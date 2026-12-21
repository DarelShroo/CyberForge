#!/usr/bin/env bash
# Servicios publicados en Internet que no deberían estarlo.
source "$(dirname "$0")/_lib.sh"
F=$D/hallazgos.txt
[[ -s $F ]] || fail "No encuentro $F. Anota en él los servicios expuestos a Internet que suponen un riesgo."
t=$(tr 'A-Z' 'a-z' < "$F")
rdp=0; ftp=0
grep -qE '3389|rdp|escritorio remoto|terminal services' <<<"$t" && rdp=1
grep -qE '(^|[^0-9])21([^0-9]|$)|ftp' <<<"$t" && ftp=1
[[ $rdp == 1 && $ftp == 1 ]] && pass "Correcto: RDP (3389) y FTP (21) expuestos a Internet son la vía de entrada habitual del ransomware y de robo de credenciales; el teletrabajo debe ir por VPN con MFA y la subida de ficheros, por el portal HTTPS."
[[ $rdp == 0 ]] && fail "Falta un servicio de administración remota expuesto a Internet: es una de las vías de entrada más explotadas."
fail "Falta un servicio que transmite credenciales y ficheros sin cifrar y está abierto a Internet."
