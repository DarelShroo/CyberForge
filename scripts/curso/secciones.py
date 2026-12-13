#!/usr/bin/env python3
"""Localiza la página de cada apartado numerado en los PDF de contenidos de unidad.

Lee el texto extraído por inventario.py (.cache/curso/text) y escribe
docs/curso/secciones.json: {ruta_pdf: [{"n": "2.1", "title": ..., "page": 7}, ...]}.
Solo lectura sobre el material del curso.
"""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
inv = json.loads((ROOT / "docs/curso/inventario.json").read_text())
UNIT_PDF = re.compile(r"^(BRS|PPS|HE|AFI|IDC|NDC)\d\d_.*\.pdf$")
# Los contenidos (eXeLearning) titulan los apartados como "2.- Título" o "2.1.- Título".
HEAD = re.compile(r"^\s{0,12}(\d{1,2}(?:\.\d{1,2}){0,2})\.-\s*([A-ZÁÉÍÓÚÑ¿“\"(][^\n]{2,110}?)\s*\.?\s*$")
out = {}
for f in inv["files"]:
    if not UNIT_PDF.match(f["name"]):
        continue
    pages = (ROOT / ".cache/curso/text" / f"{f['sha256']}.txt").read_text().split("\f")
    seen, items = set(), []
    for i, page in enumerate(pages, 1):
        lines = page.splitlines()
        for j, line in enumerate(lines):
            m = HEAD.match(line)
            if not m or m.group(1) in seen or "..." in line or re.search(r"\.{4,}|\s\d+$", m.group(2)):
                continue
            # Debe ser continuación lógica (evita listas numeradas internas).
            n = m.group(1)
            if items and n.split(".")[0] < items[-1]["n"].split(".")[0] and len(n.split(".")[0]) == len(items[-1]["n"].split(".")[0]):
                continue
            seen.add(n)
            title = re.sub(r"\s+", " ", m.group(2)).strip()
            # Títulos partidos en dos líneas: "Reducción del número de servicios," + "Telnet, RSSH...".
            nxt = next((l.strip() for l in lines[j + 1:j + 3] if l.strip()), "")
            if nxt and len(nxt) < 90 and not HEAD.match(nxt) and (title.endswith((",", " de", " del", " y", " en", " la", " los", " las", " a")) or nxt[0].islower()):
                title = f"{title} {re.sub(r'\s+', ' ', nxt)}"
            items.append({"n": n, "title": title.rstrip(" ."), "page": i})
    out[f["path"]] = items
(ROOT / "docs/curso/secciones.json").write_text(json.dumps(out, ensure_ascii=False, indent=1))
for p, items in out.items():
    print("\n#", p.split("/")[-1])
    for it in items:
        print(f"  p{it['page']:>3}  {it['n']:<7} {it['title'][:80]}")
