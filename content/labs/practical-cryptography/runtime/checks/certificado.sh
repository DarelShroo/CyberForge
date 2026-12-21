#!/usr/bin/env bash
# Reto 6a: datos esenciales del certificado X.509 del servidor de la intranet.
source "$(dirname "$0")/_lib.sh"
F=$R/certificado.txt
C=/root/certs/servidor.crt
[[ -s $F ]] || fail "No encuentro $F. Anota en él los SAN, el emisor, la clave pública y la fecha de caducidad."
[[ -s $C ]] || fail "No encuentro $C: reinicia el laboratorio."
python3 - "$F" "$C" <<'PY'
import re, subprocess, sys, datetime
texto = open(sys.argv[1], encoding='utf-8', errors='replace').read()
low = texto.lower()
fin = subprocess.run(['openssl', 'x509', '-in', sys.argv[2], '-noout', '-enddate'], capture_output=True, text=True).stdout.strip().split('=', 1)[1]
d = datetime.datetime.strptime(fin, '%b %d %H:%M:%S %Y %Z')
fechas = {d.strftime('%Y-%m-%d'), d.strftime('%d/%m/%Y'), d.strftime('%d-%m-%Y'), ' '.join(fin.split()[:2]) + ' ' + fin.split()[3]}
faltan = []
for san in ('intranet.lab.test', 'www.lab.test'):
    if san not in low: faltan.append(f'el SAN {san}')
if 'ca de laboratorio cyberforge' not in low: faltan.append('el emisor (CN de la CA)')
if not (re.search(r'p-?256|prime256v1|secp256r1', low) or (re.search(r'\bec(dsa)?\b', low) and '256' in low)):
    faltan.append('el tipo y tamaño de la clave pública (curva elíptica de 256 bits)')
if not any(f.lower() in low for f in fechas) and ' '.join(fin.split()) .lower() not in ' '.join(low.split()):
    faltan.append(f'la fecha de caducidad (notAfter, {d:%Y-%m-%d})')
if faltan:
    print('Falta en el informe: ' + '; '.join(faltan) + '.')
    sys.exit(1)
print('Correcto: certificado para intranet.lab.test y www.lab.test (SAN), emitido por la CA de laboratorio, con clave EC P-256 y caducidad registrada.')
PY
