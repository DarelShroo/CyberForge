#!/usr/bin/env bash
# Fase 2: localizar la manipulación en la copia recibida.
source "$(dirname "$0")/_lib.sh"
F=$A/auditoria.txt
[[ -s $F ]] || fail "No encuentro $F. Indica en él qué bloque se manipuló (manipulado: N) y cuál es el primero cuyo enlace está roto (roto: N)."
cmp -s <(sed -n 3p $A/cadena-recibida.txt) <(echo '2|0007f31b71968fcf09ac00efaf0364b5a70ae3de16388b2bd2ee761f025e5048|Bruno->Carla:2;Carla->David:9;|Bruno|ACLC-DEMO-BRUNO|3776') \
  || fail "La copia recibida ha cambiado: reinicia el laboratorio. Es la evidencia que se audita."
man=$(grep -iE 'manipulad' "$F" | grep -oE '[0-9]+' | head -1 || true)
rot=$(grep -iE 'roto' "$F" | grep -oE '[0-9]+' | head -1 || true)
[[ -n $man && -n $rot ]] || fail "Escribe dos líneas: «manipulado: N» y «roto: N»."
[[ $man == 2 ]] || fail "El bloque $man no es el manipulado. Compara cada línea de cadena-recibida.txt con la de tu cadena.txt."
[[ $rot == 3 ]] || { [[ $rot == 2 ]] && fail "El bloque 2 alterado se volvió a minar: su hash empieza por 000 y su enlace con el 1 es correcto. ¿Qué bloque guarda todavía el hash ANTIGUO del 2?"; fail "El bloque $rot no es el primero con el enlace roto. Recalcula el hash de cada bloque y compáralo con el HASH_ANTERIOR del siguiente."; }
pass "Correcto: el bloque 2 se alteró (Carla->David:1 pasó a 9) y se volvió a minar, pero el bloque 3 sigue apuntando a su hash antiguo: el enlace roto delata la manipulación."
