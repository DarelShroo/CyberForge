#!/usr/bin/env python3
"""Qué preguntas de los modelos de examen de CETI están en CyberForge (solo lectura).

Extrae los enunciados de «Pregunta N» de cada examen y busca en los temas de la
unidad (ejercicios, subpreguntas de casos y evaluación) un enunciado con al menos
el 60 % de las palabras significativas en común. Escribe
docs/auditoria/datos/cobertura-examenes.json.
"""
import json, re, unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
INV = json.loads((ROOT / "docs/curso/inventario.json").read_text())
CACHE = ROOT / ".cache/curso/text"
EST = json.loads((ROOT / "docs/auditoria/datos/estado-contenidos.json").read_text())
STOP = set("el la los las un una unos unas de del al a en y o u que es son se por para con como su sus lo le les mas más no si sí ya este esta estos estas ese esa cual cuál cuales cuáles qué que verdadero falso seleccione una".split())


def norm(s):
    s = unicodedata.normalize("NFKD", s.lower())
    s = "".join(c for c in s if not unicodedata.combining(c))
    return {w for w in re.findall(r"[a-z0-9]+", s) if w not in STOP and len(w) > 2}


def preguntas_examen(t):
    t = re.sub(r"[ \t]+", " ", t)
    partes = re.split(r"\n\s*Pregunta\s+\d+\s*\n", t)
    out = []
    for p in partes[1:]:
        lineas = [l.strip() for l in p.strip().splitlines() if l.strip()]
        enunciado = []
        for l in lineas:
            if re.match(r"^[a-d]\.\s", l) or l.startswith("Seleccione") or l.startswith("Intento"):
                break
            enunciado.append(l)
        out.append(" ".join(enunciado)[:300])
    return [q for q in out if q]


def textos_tema(t):
    tj = json.loads((ROOT / "content/subjects" / t["_s"] / "topics" / t["id"] / "topic.json").read_text())
    xs = []
    for e in tj.get("exercises", []):
        xs.append(e.get("prompt", ""))
        xs += [q.get("prompt", "") for q in e.get("questions", [])]
    xs += [q.get("prompt", "") for q in tj.get("assessment", {}).get("questions", [])]
    return [norm(x) for x in xs if x]


def main():
    temas = {}
    for s in EST["asignaturas"]:
        for t in s["temas"]:
            t["_s"] = s["id"]
            temas.setdefault((s["id"], t.get("unidad")), []).append(t)
    res = {}
    for f in INV["files"]:
        if not f["name"].lower().startswith("examen"):
            continue
        m = re.match(r"(\d+)-", f.get("unit") or "")
        code = {"network-system-hardening": "brs", "secure-deployment": "pps", "ethical-hacking": "he",
                "digital-forensics": "afi", "cybersecurity-incidents": "ic", "cybersecurity-regulations": "ndc"}[f["subject"]]
        uid = f"{code}0{m.group(1)}"
        qs = preguntas_examen((CACHE / f"{f['sha256']}.txt").read_text(errors="replace"))
        cand = [x for t in temas.get((f["subject"], uid), []) for x in textos_tema(t)]
        hit = 0
        faltan = []
        for q in qs:
            w = norm(q)
            ok = bool(w) and any(len(w & c) / len(w) >= 0.6 for c in cand)
            hit += ok
            if not ok:
                faltan.append(q[:160])
        res[uid] = {"examen": f["path"], "preguntas_detectadas": len(qs), "encontradas": hit,
                    "temas": [t["id"] for t in temas.get((f["subject"], uid), [])], "no_encontradas": faltan}
    (ROOT / "docs/auditoria/datos/cobertura-examenes.json").write_text(json.dumps(dict(sorted(res.items())), ensure_ascii=False, indent=1) + "\n")
    tot = sum(r["preguntas_detectadas"] for r in res.values()); enc = sum(r["encontradas"] for r in res.values())
    for k, r in sorted(res.items()):
        print(f"{k}: {r['encontradas']}/{r['preguntas_detectadas']}  {r['temas']}")
    print(f"TOTAL {enc}/{tot}")


if __name__ == "__main__":
    main()
