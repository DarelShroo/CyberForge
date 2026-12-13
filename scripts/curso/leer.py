#!/usr/bin/env python3
"""Imprime el texto compacto (sin cabeceras ni pies de eXeLearning) de los
documentos del curso cuya ruta contiene todos los fragmentos indicados.

  scripts/curso/leer.py BRS01_            # contenidos de la unidad
  scripts/curso/leer.py Enunciado_BRS01   # enunciado de la tarea
  scripts/curso/leer.py --list BRS01      # solo lista las coincidencias
Solo lectura sobre el material (usa la caché .cache/curso/text).
"""
import json, re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
inv = json.loads((ROOT / "docs/curso/inventario.json").read_text())
args = sys.argv[1:]
only_list = "--list" in args
args = [a for a in args if a != "--list"]
NOISE = re.compile(r"(^http://localhost|Página \d+ de \d+|^\S.*\d{1,2}/\d{1,2}/\d{2}, \d{1,2}:\d{2}\s*$|Materiales formativos de FP Online|Ministerio de Educación)")
for f in inv["files"]:
    if not all(a.lower() in f["path"].lower() for a in args):
        continue
    print(f"=== {f['path']} ({f.get('pages')} págs.)")
    if only_list:
        continue
    p = ROOT / ".cache/curso/text" / f"{f['sha256']}.txt"
    if not p.exists():
        print("(sin texto)"); continue
    for i, page in enumerate(p.read_text().split("\f"), 1):
        lines = [re.sub(r"\s+", " ", l).strip() for l in page.splitlines()]
        lines = [l for l in lines if l and not NOISE.search(l)]
        if lines:
            print(f"--- p{i}")
            print("\n".join(lines))
