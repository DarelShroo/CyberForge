#!/usr/bin/env bash
# Reto 6b: par de claves Ed25519 y su huella.
source "$(dirname "$0")/_lib.sh"
K=/root/.ssh/clave_prueba
[[ -f $K && -f $K.pub ]] || fail "No encuentro $K y $K.pub. Genera el par con ssh-keygen -t ed25519 -f $K."
tipo=$(ssh-keygen -lf "$K.pub" 2>/dev/null | awk '{print $NF}')
[[ $tipo == "(ED25519)" ]] || fail "La clave es de tipo $tipo: debe ser Ed25519 (-t ed25519)."
perm=$(stat -c %a "$K")
[[ $perm == 600 || $perm == 400 ]] || fail "La clave privada tiene permisos $perm: solo su dueño debe poder leerla (chmod 600)."
huella=$(ssh-keygen -lf "$K.pub" | awk '{print $2}')
[[ -s $R/huella.txt ]] || fail "Falta $R/huella.txt con la huella de la clave pública (ssh-keygen -lf)."
grep -qF "$huella" $R/huella.txt || fail "La huella de $R/huella.txt no es la de $K.pub."
grep -q 'PRIVATE KEY' $R/huella.txt && fail "¡$R/huella.txt contiene la clave privada! Solo debe contener la huella."
pass "Correcto: par Ed25519 con la privada protegida (permisos $perm) y huella $huella."
