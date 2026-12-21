#!/usr/bin/env bash
# Análisis de /var/log/auth.log.
source /labs/_common/base.sh
F=/root/memoria/accesos.txt
[[ -s $F ]] || fail "No encuentro $F. Escribe IP_ATAQUE, INTENTOS_ATAQUE y ACCESO, una por línea."
t=$(tr 'A-Z' 'a-z' < "$F")
ip=$(grep -oE 'ip_ataque\s*[=:]\s*[0-9.]+' <<<"$t" | grep -oE '[0-9.]+$' || true)
n=$(grep -oE 'intentos_ataque\s*[=:]\s*[0-9]+' <<<"$t" | grep -oE '[0-9]+$' || true)
acc=$(grep -oE 'acceso\s*[=:]\s*[a-z0-9_.-]+@[0-9.]+' <<<"$t" | sed -E 's/.*[=:]\s*//' || true)
[[ -n $ip && -n $n && -n $acc ]] || fail "Usa el formato IP_ATAQUE=<ip>, INTENTOS_ATAQUE=<número> y ACCESO=<usuario>@<ip>."
[[ $ip == 203.0.113.45 ]] || fail "$ip no es la IP que prueba usuarios inexistentes uno tras otro."
[[ $n == 6 ]] || fail "INTENTOS_ATAQUE=$n no es correcto: cuenta las líneas «Failed password» de esa IP."
[[ $acc == operador@192.168.20.15 ]] || fail "$acc no es el acceso que terminó con «Accepted password»."
pass "Correcto: 203.0.113.45 probó 6 usuarios típicos (fuerza bruta) y operador entró desde 192.168.20.15 tras dos fallos: con autenticación por contraseña, cada intento es una oportunidad para el atacante."
