#!/usr/bin/env bash
source "$(dirname "$0")/_lib.sh"
read -r mode owner group < <(stat -c '%a %U %G' /etc/shadow)
echo "/etc/shadow: modo $mode, propietario $owner, grupo $group"
[[ "$owner" == "root" ]] || fail "/etc/shadow debe pertenecer a root (ahora: $owner)."
[[ "$group" == "root" || "$group" == "shadow" ]] || fail "El grupo de /etc/shadow debe ser root o shadow (ahora: $group)."
others=$(( 8#$mode & 8#007 ))
(( others == 0 )) || fail "Cualquier usuario puede leer los hashes de contraseñas: /etc/shadow tiene modo $mode."
(( (8#$mode & 8#022) == 0 )) || fail "/etc/shadow no debe ser escribible por el grupo (modo $mode)."
[[ "$(stat -c '%a' /etc/passwd)" == "644" ]] || fail "No rompas /etc/passwd: debe seguir con modo 644 para que el sistema funcione."
pass "Correcto: solo root (y, como mucho, el grupo shadow) puede leer /etc/shadow."
