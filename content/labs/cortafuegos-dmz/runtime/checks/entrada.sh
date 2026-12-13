#!/usr/bin/env bash
# Filtrado de entrada: denegación por defecto y solo los flujos de la matriz.
source "$(dirname "$0")/_lib.sh"
check_flows entrada
pass "Correcto: la entrada deniega por defecto; web para todos, gestión solo desde administración y la consola, BD solo local."
