#!/usr/bin/env bash
# Reto 5: identificar la descarga íntegra comparando con la huella oficial.
source "$(dirname "$0")/_lib.sh"
F=$R/reto5.txt
[[ -s $F ]] || fail "No encuentro $F. Escribe en él la ruta del fichero cuya huella coincide con SHA256SUMS."
oficial=$(awk '{print $1}' /root/descargas/SHA256SUMS 2>/dev/null)
[[ ${#oficial} == 64 ]] || fail "SHA256SUMS ha cambiado o no existe: reinicia el laboratorio. La huella oficial es la referencia."
grep -q 'espejo-b' "$F" && fail "La copia del espejo B no coincide con la huella oficial: tiene al menos un byte distinto. No se debe importar."
grep -q 'espejo-a' "$F" || fail "Indica la ruta del fichero válido (por ejemplo, la de su carpeta de espejo)."
real=$(sha256sum /root/descargas/espejo-a/kali-linux-demo-virtualbox-amd64.7z | cut -d' ' -f1)
[[ $real == "$oficial" ]] || fail "El fichero del espejo A se ha modificado durante la práctica: reinicia el laboratorio."
pass "Correcto: solo la copia del espejo A coincide con la huella oficial (${oficial:0:12}…). La del espejo B difiere en un solo byte."
