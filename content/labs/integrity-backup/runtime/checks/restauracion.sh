#!/usr/bin/env bash
# Actividad 3: carpeta compartida restaurada desde la última copia limpia (día 8).
source "$(dirname "$0")/_lib.sh"
[[ -d $COMPARTIDO ]] || fail "No existe $COMPARTIDO: restaura la carpeta en su ubicación original."
n="$(find $COMPARTIDO -name '*.cifrado' | wc -l)"
(( n == 0 )) || fail "Quedan $n ficheros .cifrado en $COMPARTIDO: la copia restaurada no está limpia (¿la del día 9, hecha después del cifrado?)."
[[ -e $COMPARTIDO/LEEME-RESCATE.txt ]] && fail "La nota de rescate sigue en $COMPARTIDO: restaura sobre una carpeta limpia."
[[ -f $COMPARTIDO/presupuestos/presupuestos-diciembre.txt ]] || fail "Falta presupuestos/presupuestos-diciembre.txt, creado el 8 de diciembre: has restaurado una copia más antigua de lo necesario y pierdes trabajo (RPO). Usa la última copia limpia."
for d in 07 08 09; do
  [[ -f /srv/copias/compartido-2026-12-$d.tar.gz ]] || fail "Falta /srv/copias/compartido-2026-12-$d.tar.gz: nunca borres las copias durante una restauración (también son evidencias)."
done
problem="$(same_as_good_copy $COMPARTIDO)" || fail "La carpeta restaurada no coincide con la copia del día 8: $problem."
pass "Correcto: $COMPARTIDO coincide fichero a fichero (SHA-256) con la última copia limpia, la del 8 de diciembre."
