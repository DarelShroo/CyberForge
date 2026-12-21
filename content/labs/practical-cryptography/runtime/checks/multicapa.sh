#!/usr/bin/env bash
# Reto 3: Base64 -> hexadecimal -> texto, y SHA-256 del texto sin salto de línea.
source "$(dirname "$0")/_lib.sh"
F=$R/reto3.txt
[[ -s $F ]] || fail "No encuentro $F. Escribe en él flag{…} con el SHA-256 del mensaje decodificado."
secreto=IntegridadNoEsConfidencialidad
bueno=$(printf '%s' "$secreto" | sha256sum | cut -d' ' -f1)
consalto=$(printf '%s\n' "$secreto" | sha256sum | cut -d' ' -f1)
texto=$(tr 'A-F' 'a-f' < "$F")
grep -q "flag{$bueno}" <<<"$texto" && pass "Correcto: el mensaje era «$secreto». Base64 y hexadecimal son codificaciones: cualquiera las deshace sin clave."
grep -q "$consalto" <<<"$texto" && fail "Ese hash incluye un salto de línea al final del mensaje: calcula el SHA-256 con printf '%s' o echo -n."
grep -q "$bueno" <<<"$texto" && fail "El hash es correcto, pero falta el formato flag{…}."
fail "El hash no corresponde al mensaje decodificado. Decodifica primero Base64 (base64 -d) y después hexadecimal (xxd -r -p)."
