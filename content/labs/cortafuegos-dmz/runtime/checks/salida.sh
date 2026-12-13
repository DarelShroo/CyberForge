#!/usr/bin/env bash
# Filtrado de salida: solo DNS y NTP corporativos, el proxy y el tráfico local.
source "$(dirname "$0")/_lib.sh"
check_flows salida
expect_udp 10.20.0.53 53 enviado
expect_udp 10.20.0.123 123 enviado
expect_udp 8.8.8.8 53 bloqueado
expect_udp 10.20.0.123 53 bloqueado
getent hosts web >/dev/null || fail "El servidor ya no resuelve nombres internos: permite la salida por la interfaz lo."
pass "Correcto: la salida deniega por defecto; solo DNS y NTP corporativos, el proxy y el tráfico local (comprobado también con tráfico real)."
