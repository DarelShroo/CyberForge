#!/usr/bin/env bash
# Nombre de la diana en /etc/hosts y servicio HTTP alcanzable por nombre.
source "$(dirname "$0")/_lib.sh"
ip=$(getent hosts diana.lab.local | awk '{print $1; exit}')
[[ -n $ip ]] || fail "diana.lab.local no se resuelve. Añade a /etc/hosts una línea con la IP de la diana y sus nombres."
[[ $ip == 192.168.56.103 ]] || fail "diana.lab.local resuelve a $ip, que no es la diana. Si hay varias líneas, getent usa la primera."
getent hosts diana | grep -q '^192\.168\.56\.103\b' || fail "El nombre corto diana no resuelve a 192.168.56.103: añádelo en la misma línea."
cab=$(curl -sI --max-time 5 http://diana.lab.local/ | tr -d '\r') || fail "curl -I http://diana.lab.local no ha recibido respuesta."
grep -q '^HTTP/1\.[01] 200' <<<"$cab" || fail "La diana no ha respondido 200 a curl -I."
srv=$(sed -n 's/^Server: //p' <<<"$cab")
pass "Correcto: diana.lab.local → 192.168.56.103 responde con «$srv», una versión de 2012: justo lo que se espera de una diana vulnerable y lo que nunca debe ver la red real."
