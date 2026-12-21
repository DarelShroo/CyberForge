#!/usr/bin/env bash
# Evaluación de la política de copias con la regla 3-2-1-1-0.
source "$(dirname "$0")/_lib.sh"
F=$D/regla.txt
[[ -s $F ]] || fail "No encuentro $F. Escribe cinco líneas: 3=si|no, 2=si|no, 1-fuera=si|no, 1-offline=si|no y 0=si|no."
python3 - "$F" <<'PY'
import re, sys
t = open(sys.argv[1], encoding='utf-8', errors='replace').read().lower()
want = {'3': 'si', '2': 'si', '1-fuera': 'no', '1-offline': 'no', '0': 'no'}
why = {'3': 'Hay tres copias de los datos: el servidor, el NAS y el disco USB.',
       '2': 'Hay al menos dos soportes distintos: el NAS y el disco USB.',
       '1-fuera': 'Ninguna copia sale de la oficina: el NAS y el USB están junto al servidor.',
       '1-offline': 'El USB está siempre conectado y el NAS se puede escribir desde todos los portátiles: un ransomware los cifraría.',
       '0': 'Nunca se ha restaurado una copia para comprobarla: no se sabe si funcionan.'}
got = {}
for k in want:
    m = re.search(r'^\s*' + re.escape(k) + r'\s*[=:]\s*(si|sí|no)\b', t, re.M)
    if m: got[k] = m.group(1).replace('sí', 'si')
missing = [k for k in want if k not in got]
if missing:
    print('Faltan líneas para: ' + ', '.join(missing) + '. Formato: 3=si, 2=si, 1-fuera=no…'); sys.exit(1)
for k in want:
    if got[k] != want[k]:
        print(f'«{k}={got[k]}» no es correcto. {why[k]}'); sys.exit(1)
print('Correcto: cumple 3 y 2, pero no hay copia fuera de la oficina, ninguna está desconectada o es inmutable y ninguna restauración se ha verificado.')
PY
