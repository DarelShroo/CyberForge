#!/usr/bin/env bash
# Reto 1: los dos hashes de la frase, sin y con salto de línea.
source "$(dirname "$0")/_lib.sh"
F=$R/reto1.txt
[[ -s $F ]] || fail "No encuentro $F (o está vacío). Escribe en él los dos hashes SHA-256 de CyberForge2026."
sin=$(printf '%s' 'CyberForge2026' | sha256sum | cut -d' ' -f1)
con=$(printf '%s\n' 'CyberForge2026' | sha256sum | cut -d' ' -f1)
texto=$(tr 'A-F' 'a-f' < "$F")
tiene_sin=0; tiene_con=0
grep -q "$sin" <<<"$texto" && tiene_sin=1
grep -q "$con" <<<"$texto" && tiene_con=1
[[ $tiene_sin == 1 && $tiene_con == 1 ]] && pass "Correcto: ${sin:0:12}… (sin salto) y ${con:0:12}… (con salto). Un solo byte, el \\n, cambia el hash por completo."
[[ $tiene_sin == 0 && $tiene_con == 0 ]] && fail "Ninguno de los hashes corresponde a CyberForge2026. Revisa la frase (mayúsculas incluidas)."
[[ $tiene_sin == 0 ]] && fail "Falta el hash SIN salto de línea: usa echo -n o printf '%s'."
fail "Falta el hash CON salto de línea: el que produce echo sin -n."
