#!/usr/bin/env python3
"""Inventario de actividades originales de CETI por unidad (solo lectura).

Cuenta, a partir de la caché de texto (.cache/curso/text): preguntas de los
modelos de examen (por intento), bloques de autoevaluación y enunciados V/F de
los contenidos, apartados y puntos de rúbrica de la tarea, y casos prácticos.
Escribe docs/auditoria/datos/ceti-actividades.json.
"""
import json, re
from collections import defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
INV = json.loads((ROOT / "docs/curso/inventario.json").read_text())
CACHE = ROOT / ".cache/curso/text"
UNIT = re.compile(r"\b(BRS|PPS|PP|HE|AFI|IC|IDC|NDC|NC)0?(\d)\b")


def texto(f):
    p = CACHE / f"{f['sha256']}.txt"
    return p.read_text(errors="replace") if p.exists() else ""


def unidad(f):
    m = re.match(r"(\d+)-", f.get("unit") or "")
    return (f["subject"], int(m.group(1))) if m else None


def main():
    res = defaultdict(lambda: {"examen": {}, "autoevaluaciones": 0, "vf_material": 0, "casos_practicos": 0,
                               "tarea": {}, "ficheros": []})
    for f in INV["files"]:
        u = unidad(f)
        if not u or f["format"] != "pdf":
            continue
        key = f"{u[0]}:{u[1]}"
        r = res[key]
        r["ficheros"].append(f["path"])
        t = texto(f)
        n = f["name"].lower()
        if n.startswith("examen"):
            intentos = re.split(r"\n\s*Intento\s+\d+\.?", t)
            preg = [len(set(re.findall(r"Pregunta\s+(\d+)", b))) for b in intentos[1:]] or [len(set(re.findall(r"Pregunta\s+(\d+)", t)))]
            r["examen"] = {"fichero": f["path"], "intentos": len(preg), "preguntas_por_intento": preg, "total": sum(preg),
                           "sin_numerar_vf": len(re.findall(r"¿Verdadero o falso\?", t))}
        elif n.startswith("enunciado"):
            rub = re.findall(r"(\d+(?:,\d+)?)\s*puntos?\b", t)
            r["tarea"] = {"fichero": f["path"],
                          "titulo": (re.search(r"Título de la tarea:\s*(.+)", t) or [None, ""])[1].strip(),
                          "apartados": len(set(re.findall(r"Apartado\s+(\d+)", t))),
                          "items_rubrica": len(rub),
                          "puntos_rubrica": round(sum(float(x.replace(",", ".")) for x in rub), 2)}
        elif not f.get("complementary") and "garcia_muelas" not in n and "solucion" not in n:
            r["autoevaluaciones"] += len(re.findall(r"\bAutoevaluaci[oó]n\b", t))
            r["vf_material"] += len(re.findall(r"Verdadero\s+Falso", t))
            r["casos_practicos"] += len(re.findall(r"\bCaso práctico\b", t))
    out = dict(sorted(res.items()))
    (ROOT / "docs/auditoria/datos/ceti-actividades.json").write_text(json.dumps(out, ensure_ascii=False, indent=1) + "\n")
    for k, r in out.items():
        e = r["examen"]; ta = r["tarea"]
        print(f"{k:28} examen {e.get('preguntas_por_intento')} ={e.get('total')} | autoev {r['autoevaluaciones']} V/F {r['vf_material']} casos {r['casos_practicos']} | tarea «{ta.get('titulo','')[:45]}» apart {ta.get('apartados')} rúbrica {ta.get('items_rubrica')} ({ta.get('puntos_rubrica')})")


if __name__ == "__main__":
    main()
