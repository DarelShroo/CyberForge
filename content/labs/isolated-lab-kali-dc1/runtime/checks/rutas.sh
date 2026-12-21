#!/usr/bin/env bash
# Diagnóstico de la ruta por defecto errónea de Kali.
source "$(dirname "$0")/_lib.sh"
F=/root/lab/rutas.txt
[[ -s $F ]] || fail "No encuentro $F. Escribe RUTA_GANADORA, INTERFAZ_SALIDA, PASARELA y ORDEN."
g=$(valor "$F" ruta_ganadora); i=$(valor "$F" interfaz_salida); p=$(valor "$F" pasarela)
o=$(tr 'A-Z' 'a-z' < "$F" | sed -nE 's/^[[:space:]]*orden[[:space:]]*[=:][[:space:]]*//p' | head -1 | sed -E 's/^sudo +//; s/[[:space:]]+/ /g; s/ $//')
[[ -n $g && -n $i && -n $p && -n $o ]] || fail "Faltan valores: RUTA_GANADORA=eth0|eth1, INTERFAZ_SALIDA=..., PASARELA=... y ORDEN=...."
[[ $g == eth1 ]] || fail "RUTA_GANADORA=$g: con dos rutas por defecto gana la de menor métrica. Compara 50 y 100."
[[ $i == eth0 ]] || fail "INTERFAZ_SALIDA=$i: la salida a Internet de Kali debe ser el adaptador NAT."
[[ $p == 10.0.2.2 ]] || fail "PASARELA=$p no es correcta: en NAT de VirtualBox la pasarela es la .2 de 10.0.2.0/24."
[[ $o =~ ^ip\ (route|ro|r)\ (del|delete|d)\ (default|0\.0\.0\.0/0)\ via\ 192\.168\.56\.1(\ dev\ eth1)?(\ proto\ static)?(\ metric\ 50)?$ ]] \
  || fail "ORDEN=«$o» no borra exactamente la ruta errónea. Usa ip route del con la ruta por defecto que va por 192.168.56.1, sin tocar la de eth0."
pass "Correcto: la ruta por eth1 (métrica 50) ganaba a la de NAT (100) y mandaba todo el tráfico hacia el anfitrión por la red del laboratorio. Para que no vuelva, quita también la pasarela de eth1 en la configuración de NetworkManager de Kali."
