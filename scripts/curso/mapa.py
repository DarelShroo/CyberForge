#!/usr/bin/env python3
"""Genera docs/curso/unidades.json: una entrada por unidad del curso con sus
resultados de aprendizaje (del enunciado oficial de la tarea), el índice de
apartados con la página del PDF de contenidos donde empieza cada uno y los
documentos asociados clasificados por tipo. Solo lectura sobre el material."""
import json, re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
inv = json.loads((ROOT / "docs/curso/inventario.json").read_text())
secs = json.loads((ROOT / "docs/curso/secciones.json").read_text())
TXT = ROOT / ".cache/curso/text"
CODE = {"network-system-hardening": "BRS", "secure-deployment": "PPS", "ethical-hacking": "HE",
        "digital-forensics": "AFI", "cybersecurity-incidents": "IC", "cybersecurity-regulations": "NDC"}


def kind(f):
    n = f["name"]
    if "MapaConceptual" in n: return "mapa-conceptual"
    if f["format"] != "pdf" and f["format"] != "xlsx" and f["format"] != "zip": return None
    if re.match(r"^(BRS|PPS|HE|AFI|IDC|NDC)\d\d_", n) and "Cuadernos" not in n and "Contenidos_" not in n and "Solucion" not in n:
        return "contenidos"
    if n.startswith("Enunciado_"): return "enunciado"
    if re.match(r"^Examen", n): return "examen"
    if n.startswith("garcia_muelas"): return "tarea-alumno"
    if "Solucion" in n: return "solucion-tutor"
    return "complementario"


def ras(text):
    out, cur = [], None
    for line in text.splitlines():
        s = re.sub(r"\s+", " ", line).strip()
        m = re.match(r"^(RA\s?\d+)\.\s*(.*)", s)
        if m:
            if cur: out.append(cur)
            cur = {"id": m.group(1).replace(" ", ""), "text": m.group(2)}
        elif cur is not None:
            if s.startswith(("Contenidos", "¿", "1.-", "Resultados", "Criterios")) or (not s and not cur["text"].startswith("a)") and cur["text"]):
                out.append(cur); cur = None
            elif not s:
                continue
            else:
                cur["text"] = (cur["text"] + " " + s).strip()
    if cur: out.append(cur)
    for r in out:
        r["text"] = re.sub(r"\s*\.(\s*\.)+$", ".", r["text"].strip())
        if r["text"].startswith("a)"):
            # El enunciado no transcribe el RA: solo enumera sus criterios de evaluación.
            crit = re.findall(r"([a-z])\)\s*(.+?)(?=\s+[a-z]\)\s|$)", r["text"])
            r["text"] = None
            r["criteria"] = [f"{k}) {v.strip()}" for k, v in crit]
            r["note"] = "El enunciado de la tarea no transcribe el texto de este resultado de aprendizaje; solo enumera sus criterios de evaluación."
    uniq = {}
    for r in out:
        uniq.setdefault(r["id"], r)
    return list(uniq.values())


units = {}
for f in inv["files"]:
    if not f["subject"] or not f["unit"]:
        continue
    key = (f["subject"], f["unit"])
    u = units.setdefault(key, {"subject": f["subject"], "folder": f["unit"], "docs": [], "ra": [], "sections": []})
    k = kind(f)
    if not k:
        continue
    u["docs"].append({"type": k, "path": f["path"], "pages": f.get("pages")})
    if k == "enunciado":
        u["ra"] = ras((TXT / f"{f['sha256']}.txt").read_text())
    if k == "contenidos":
        u["sections"] = secs.get(f["path"], [])
        u["contents"] = f["path"]

# Títulos de carpeta abreviados o sin tildes: se usa el título que figura en la
# primera página del PDF de contenidos de la unidad (comprobado a mano).
TITLE_FROM_PDF = {
    "BRS02": "Diseño de planes de securización",
    "BRS04": "Administración de credenciales de acceso a sistemas informáticos",
    "BRS08": "Configuración de dispositivos para la instalación de sistemas informáticos",
    "BRS09": "Configuración de los sistemas informáticos",
    "HE02": "Hacking ético en entornos inalámbricos",
    "IC06": "IDS/IPS Snort",
}

result = []
for (subject, folder), u in sorted(units.items(), key=lambda kv: (list(CODE).index(kv[0][0]), int(re.match(r"\d+", kv[0][1]).group()))):
    n = int(re.match(r"\d+", folder).group())
    u["number"] = n
    u["code"] = f"{CODE[subject]}{n:02d}"
    u["title"] = TITLE_FROM_PDF.get(u["code"]) or re.sub(r"^\d+\s*-\s*", "", folder).strip()
    result.append(u)
(ROOT / "docs/curso/unidades.json").write_text(json.dumps(result, ensure_ascii=False, indent=1))
print(len(result), "unidades")
for u in result:
    print(u["code"], "|", u["title"][:60], "| RA:", ",".join(r["id"] for r in u["ra"]) or "?", "| apartados:", len(u["sections"]), "| docs:", len(u["docs"]))

# ---- Detalle legible por unidad (generado) ----
LABEL = {"contenidos": "Contenidos de la unidad", "enunciado": "Tarea oficial (enunciado)", "examen": "Modelo de examen",
         "tarea-alumno": "Tarea resuelta por el autor de la recopilación", "solucion-tutor": "Solución del tutor",
         "complementario": "Complementario", "mapa-conceptual": "Mapa conceptual"}
SUBJ = {"network-system-hardening": "Bastionado de redes y sistemas", "secure-deployment": "Puesta en producción segura",
        "ethical-hacking": "Hacking ético", "digital-forensics": "Análisis forense informático",
        "cybersecurity-incidents": "Incidentes de ciberseguridad", "cybersecurity-regulations": "Normativa de ciberseguridad"}
md = ["# Unidades del curso: resultados de aprendizaje, apartados y fuentes", "",
      "Generado por `scripts/curso/mapa.py` (no editar a mano). Los resultados de aprendizaje (RA) se copian",
      "del enunciado oficial de la tarea de cada unidad; la página indica dónde empieza el apartado en el PDF",
      "de contenidos. El análisis y la planificación están en `MAPA-CURRICULAR.md`.", ""]
cur = None
for u in result:
    if u["subject"] != cur:
        cur = u["subject"]; md += [f"## {SUBJ[cur]}", ""]
    md += [f"### {u['code']} · {u['title']}", ""]
    for r in u["ra"]:
        md.append(f"- **{r['id']}**. {r['text']}")
    if u["sections"]:
        md += ["", f"Apartados (`{u.get('contents', '').split('/')[-1]}`):", ""]
        for s in u["sections"]:
            md.append(f"{'  ' * (s['n'].count('.'))}- {s['n']}. {s['title']} — pág. {s['page']}")
    md += ["", "Documentos:", ""]
    for d in sorted(u["docs"], key=lambda d: list(LABEL).index(d["type"])):
        pg = f" ({d['pages']} págs.)" if d.get("pages") else ""
        md.append(f"- {LABEL[d['type']]}: `{d['path'].split('/', 2)[-1]}`{pg}")
    md.append("")
(ROOT / "docs/curso/MAPA-UNIDADES.md").write_text("\n".join(md))
