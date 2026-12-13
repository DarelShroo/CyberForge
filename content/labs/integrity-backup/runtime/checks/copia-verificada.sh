#!/usr/bin/env bash
# Actividad 4: copia nueva en dos destinos, con suma SHA-256 y restauración de prueba.
source "$(dirname "$0")/_lib.sh"
NAME=compartido-2026-12-10
for dir in /srv/copias /srv/externo; do
  [[ -f $dir/$NAME.tar.gz ]] || fail "Falta $dir/$NAME.tar.gz: la copia nueva debe estar en los dos destinos (dos soportes)."
  [[ -f $dir/$NAME.sha256 ]] || fail "Falta $dir/$NAME.sha256: sin suma de verificación no puedes demostrar que la copia está íntegra."
  (cd $dir && sha256sum --quiet -c $NAME.sha256 >/dev/null 2>&1) || fail "$dir/$NAME.sha256 no verifica la copia (sha256sum -c falla). Genera la suma desde el propio directorio: cd $dir && sha256sum $NAME.tar.gz > $NAME.sha256"
  grep -q "$NAME.tar.gz" $dir/$NAME.sha256 || fail "$dir/$NAME.sha256 no contiene la suma de $NAME.tar.gz."
done
cmp -s /srv/copias/$NAME.tar.gz /srv/externo/$NAME.tar.gz || fail "Las copias de /srv/copias y /srv/externo no son idénticas."
tar -tzf /srv/copias/$NAME.tar.gz >/dev/null 2>&1 || fail "$NAME.tar.gz no es un tar.gz válido."
tar -tzf /srv/copias/$NAME.tar.gz | grep -q '\.cifrado$' && fail "La copia nueva contiene ficheros .cifrado: copia la carpeta ya restaurada."
P=/srv/prueba-restauracion
problem="$(same_as_good_copy $P/compartido)" || fail "Restaura la copia nueva en $P (tar -xzf … -C $P) y comprueba que está completa: $problem. Una copia que no se ha restaurado es una suposición (el «0» de 3-2-1-1-0)."
pass "Correcto: copia en dos soportes, con suma SHA-256 verificada y restauración de prueba idéntica a los datos buenos."
