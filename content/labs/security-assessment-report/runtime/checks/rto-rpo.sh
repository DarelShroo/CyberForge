#!/usr/bin/env bash
# RPO y RTO actuales frente a los objetivos de la dirección.
source "$(dirname "$0")/_lib.sh"
F=$D/rto-rpo.txt
[[ -s $F ]] || fail "No encuentro $F. Escribe RPO_ACTUAL, RTO_ACTUAL, CUMPLE_RPO y CUMPLE_RTO, una por línea."
python3 - "$F" <<'PY'
import re, sys, unicodedata
raw = open(sys.argv[1], encoding='utf-8', errors='replace').read()
t = unicodedata.normalize('NFKD', raw).encode('ascii', 'ignore').decode().lower()
def num(key):
    m = re.search(key + r'\s*[=:]\s*(\d+)', t); return int(m.group(1)) if m else None
def yes(key):
    m = re.search(key + r'\s*[=:]\s*(si|no)\b', t); return m.group(1) if m else None
rpo, rto, crpo, crto = num('rpo_actual'), num('rto_actual'), yes('cumple_rpo'), yes('cumple_rto')
if None in (rpo, rto, crpo, crto):
    print('Usa el formato RPO_ACTUAL=<horas>, RTO_ACTUAL=<horas>, CUMPLE_RPO=si|no y CUMPLE_RTO=si|no.'); sys.exit(1)
if rpo != 24:
    print(f'RPO_ACTUAL={rpo} h no es correcto: con una copia cada noche, ¿cuántas horas de trabajo se pueden perder como máximo si el fallo ocurre justo antes de la copia siguiente?'); sys.exit(1)
if crpo != 'no':
    print('Con 24 h de RPO actual no se cumple el objetivo de 4 h.'); sys.exit(1)
if rto != 6:
    print(f'RTO_ACTUAL={rto} h no es el dato del ensayo de 2025 que aparece en las evidencias.'); sys.exit(1)
if crto != 'si':
    print('6 h está por debajo del objetivo de 8 h: el RTO sí se cumple (aunque es un dato de un único ensayo de hace un año).'); sys.exit(1)
print('Correcto: RPO actual de 24 h frente a 4 h de objetivo (no cumple) y RTO de 6 h frente a 8 h (cumple, pero hay que volver a medirlo).')
PY
