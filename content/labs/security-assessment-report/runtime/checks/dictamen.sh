#!/usr/bin/env bash
# El dictamen completo, con sus apartados obligatorios.
source "$(dirname "$0")/_lib.sh"
F=$D/dictamen.md
[[ -s $F ]] || fail "No encuentro $F. Redacta el dictamen en Markdown con los apartados indicados."
python3 - "$F" <<'PY'
import re, sys, unicodedata
raw = open(sys.argv[1], encoding='utf-8', errors='replace').read()
t = unicodedata.normalize('NFKD', raw).encode('ascii', 'ignore').decode().lower()
heads = [h.strip() for h in re.findall(r'^#{1,3}\s+(.+)$', t, re.M)]
need = {r'activos': 'Activos', r'amenaza': 'Amenazas', r'vulnerabilidad': 'Vulnerabilidades',
        r'\bcia\b|triada|confidencialidad': 'Análisis CIA', r'medida': 'Medidas', r'arquitectura': 'Arquitectura',
        r'resiliencia': 'Resiliencia', r'conclusion': 'Conclusiones'}
missing = [name for key, name in need.items() if not any(re.search(key, h) for h in heads)]
if missing:
    print('Faltan apartados (encabezados de Markdown): ' + ', '.join(missing) + '.'); sys.exit(1)
words = len(re.findall(r'\w+', t))
if words < 250:
    print(f'El dictamen tiene {words} palabras: desarrolla cada apartado (al menos 250 en total).'); sys.exit(1)
for k, msg in (('preventiv', 'medidas preventivas'), ('detectiv', 'medidas detectivas'), ('correctiv', 'medidas correctivas'),
               ('3389', 'el hallazgo de RDP expuesto (3389)'), ('rpo', 'el RPO'), ('rto', 'el RTO'), ('3-2-1-1-0', 'la regla 3-2-1-1-0')):
    if k not in t:
        print(f'El dictamen no trata {msg}.'); sys.exit(1)
# Cada apartado debe tener cuerpo propio: ocho encabezados sobre un solo párrafo de relleno no son un dictamen.
partes = re.split(r'^#{1,3}\s+', t, flags=re.M)[1:]
for key, name in need.items():
    cuerpos = [p.split('\n', 1)[1] if '\n' in p else '' for p in partes if re.search(key, p.split('\n', 1)[0])]
    if not any(len(re.findall(r'\w+', c)) >= 12 for c in cuerpos):
        print(f'El apartado «{name}» está vacío o es demasiado breve: desarrolla al menos una frase completa (12 palabras).'); sys.exit(1)
print(f'Correcto: dictamen con los ocho apartados, medidas de las tres familias y {words} palabras. Revisa que cada medida responda a un hallazgo concreto.')
PY
