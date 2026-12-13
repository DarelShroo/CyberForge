#!/usr/bin/env python3
"""Copia las unidades del curso (docs/curso/unidades.json) al campo "units" de
cada content/subjects/<id>/subject.json.

Por unidad se guardan: id, código, número, título, resultados de aprendizaje
(copiados del enunciado oficial) y fuentes (ruta dentro de la carpeta del
curso y páginas). CyberForge no publica los PDF: las fuentes son referencias.

Si una unidad ya existe en subject.json, se conservan los campos añadidos a
mano (p. ej. "summary") y solo se actualizan los derivados del material.
"""
import json
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
units = json.loads((ROOT / "docs/curso/unidades.json").read_text())
LABEL = {
    "contenidos": "Contenidos de la unidad",
    "enunciado": "Tarea de la unidad (enunciado)",
    "examen": "Modelo de examen",
    "complementario": "Material complementario",
    "solucion-tutor": "Solución del tutor",
    "mapa-conceptual": "Mapa conceptual",
}
# Las tareas resueltas por el autor de la recopilación no se citan como fuente
# (contienen datos personales y no son material docente).
EXCLUDE = {"tarea-alumno"}
DERIVED = ("code", "number", "title", "ra", "sources", "courseFolder")

by_subject = {}
for u in units:
    by_subject.setdefault(u["subject"], []).append(u)

for subject_id, items in by_subject.items():
    path = ROOT / "content/subjects" / subject_id / "subject.json"
    data = json.loads(path.read_text())
    existing = {x["id"]: x for x in data.get("units", [])}
    out = []
    for u in sorted(items, key=lambda x: x["number"]):
        uid = u["code"].lower()
        entry = dict(existing.get(uid, {}))
        entry.update({
            "id": uid,
            "code": u["code"],
            "number": u["number"],
            "title": u["title"],
            "courseFolder": f"{u['docs'][0]['path'].split('/')[0]}/{u['folder']}" if u["docs"] else None,
            "ra": u["ra"],
            "sources": [
                {"type": d["type"], "label": LABEL[d["type"]], "file": d["path"], **({"pages": d["pages"]} if d.get("pages") else {})}
                for d in sorted(u["docs"], key=lambda d: list(LABEL).index(d["type"]) if d["type"] in LABEL else 99)
                if d["type"] not in EXCLUDE
            ],
        })
        # Orden de claves estable: primero los derivados, luego los manuales.
        out.append({**{k: entry[k] for k in ("id", *DERIVED) if k in entry}, **{k: v for k, v in entry.items() if k not in DERIVED and k != "id"}})
    data["units"] = out
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n")
    print(f"{subject_id}: {len(out)} unidades")
