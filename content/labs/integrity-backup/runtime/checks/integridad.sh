#!/usr/bin/env bash
# Actividad 1: el informe debe señalar exactamente los ficheros alterados.
source "$(dirname "$0")/_lib.sh"
MANIFEST=/root/integridad/manifiesto-2026-12-01.sha256
INFORME=/root/informe-integridad.txt
[[ -s "$INFORME" ]] || fail "No encuentro el informe $INFORME (o está vacío). Anota en él, uno por línea, los ficheros que no superan la verificación."
grep -q 'cartera-2026.csv' "$MANIFEST" 2>/dev/null || fail "El manifiesto de referencia ha cambiado o no existe: reinicia el laboratorio. El manifiesto es la prueba; nunca se modifica."
python3 - "$MANIFEST" "$INFORME" <<'PY'
import re, sys
manifest, informe = sys.argv[1], sys.argv[2]
known = [l.split(None, 1)[1].strip().removeprefix('./') for l in open(manifest) if l.strip()]
text = open(informe, encoding='utf-8', errors='replace').read()
cited = {p for p in known if re.search(r'(^|[\s/.:])' + re.escape(p) + r'($|[\s:])', text, re.M)}
expected = {'clientes/cartera-2026.csv', 'contratos/proteccion-datos.txt'}
ok_cited = sorted(cited - expected)
print('Ficheros citados en el informe:', ', '.join(sorted(cited)) or 'ninguno')
if ok_cited:
    print(f'{", ".join(ok_cited)} supera la verificación (OK): no está alterado y no debe figurar en el informe.')
    sys.exit(1)
if 'clientes/cartera-2026.csv' not in cited:
    print('Falta un fichero cuyo resumen ya no coincide (FAILED): su contenido ha cambiado.')
    sys.exit(1)
if 'contratos/proteccion-datos.txt' not in cited:
    print('Falta un fichero del manifiesto que ya no existe: sha256sum -c lo indica como «No such file or directory» / «FAILED open or read». Un borrado también es una pérdida de integridad.')
    sys.exit(1)
print('Correcto: el informe recoge el fichero modificado (cartera-2026.csv) y el borrado (proteccion-datos.txt), y ninguno de los que están bien.')
PY
