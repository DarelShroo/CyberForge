#!/usr/bin/env python3
"""Instantánea del contenido real de CyberForge (solo lectura).

Escribe docs/auditoria/datos/estado-contenidos.json: asignaturas, unidades,
temas, secciones (palabras), ejercicios por tipo y origen, preguntas de
evaluación, laboratorios (actividades, comprobaciones y especificación e2e).
"""
import json, re
from collections import Counter
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
C = ROOT / "content"


def palabras(p):
    return len(re.findall(r"\w+", p.read_text())) if p.exists() else 0


def main():
    labs = {}
    for d in sorted((C / "labs").iterdir()):
        if not (d / "lab.json").exists():
            continue
        lab = json.loads((d / "lab.json").read_text())
        spec = ROOT / "tests/e2e/labs" / f"{d.name}.json"
        s = json.loads(spec.read_text()) if spec.exists() else None
        checks = sorted(p.name for p in (d / "runtime/checks").glob("*.sh")) if (d / "runtime/checks").exists() else []
        labs[d.name] = {
            "titulo": lab["title"], "nivel": lab.get("level"), "asignatura": lab.get("subjectId"), "tema": lab.get("topicId"),
            "actividades": [a["id"] for a in lab.get("activities", [])],
            "checks": checks, "setup": (d / "runtime/setup.sh").exists(),
            "spec_e2e": bool(s), "spec_negativos": len(s["negative"]) if s else 0,
            "spec_solucion": len(s["solution"]) if s else 0,
        }
    subjects = []
    for sd in sorted((C / "subjects").iterdir()):
        sj = json.loads((sd / "subject.json").read_text())
        topics = []
        for td in sorted((sd / "topics").glob("*")) if (sd / "topics").exists() else []:
            tj = td / "topic.json"
            if not tj.exists():
                topics.append({"id": td.name, "error": "sin topic.json"}); continue
            t = json.loads(tj.read_text())
            ex = t.get("exercises", [])
            qs = t.get("assessment", {}).get("questions", [])
            subq = sum(len(e.get("questions", [])) for e in ex if e["type"] == "case")
            topics.append({
                "id": td.name, "unidad": t.get("unit"), "titulo": t["title"], "nivel": t.get("level"), "orden": t.get("order"),
                "secciones": [{"id": s["id"], "palabras": palabras(td / s["file"])} for s in t.get("sections", [])],
                "palabras": sum(palabras(td / s["file"]) for s in t.get("sections", [])),
                "ejercicios": len(ex), "ejercicios_tipo": dict(Counter(e["type"] for e in ex)),
                "ejercicios_origen": dict(Counter(e.get("origin", "sin-origen") for e in ex)),
                "subpreguntas_casos": subq,
                "evaluacion": len(qs), "evaluacion_origen": dict(Counter(q.get("origin", "sin-origen") for q in qs)),
                "evaluacion_tipo": dict(Counter(q["type"] for q in qs)),
                "fuentes": [{"tipo": s.get("kind"), "fichero": s.get("file"), "paginas": s.get("pages")} for s in t.get("sources", [])],
                "labs": t.get("labs", []),
            })
        units = [{"id": u["id"], "codigo": u["code"], "titulo": u["title"], "ra": [r["id"] for r in u.get("ra", [])],
                  "temas": [t["id"] for t in topics if t.get("unidad") == u["id"]]} for u in sj.get("units", [])]
        subjects.append({"id": sd.name, "titulo": sj["title"], "unidades": units, "temas": topics})
    out = {"asignaturas": subjects, "laboratorios": labs}
    dest = ROOT / "docs/auditoria/datos/estado-contenidos.json"
    dest.write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
    for s in subjects:
        con = [u for u in s["unidades"] if u["temas"]]
        print(f"{s['id']}: {len(s['unidades'])} unidades, {len(con)} con temas, {len(s['temas'])} temas, "
              f"{sum(t.get('palabras', 0) for t in s['temas'])} palabras, {sum(t.get('ejercicios', 0) for t in s['temas'])} ejercicios, "
              f"{sum(t.get('evaluacion', 0) for t in s['temas'])} preguntas")
    print(f"labs: {len(labs)}; con spec e2e: {sum(l['spec_e2e'] for l in labs.values())}")


if __name__ == "__main__":
    main()
