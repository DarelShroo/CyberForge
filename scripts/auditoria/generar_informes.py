#!/usr/bin/env python3
"""Genera los documentos tabulares de la auditoría a partir de docs/auditoria/datos.

  D-cobertura-curricular.md   matriz RA/CE por módulo
  H-laboratorios.md           inventario de laboratorios
  C-trazabilidad-ceti.md      unidad CETI → documentos → temas, examen, tarea, laboratorio
  F-ejercicios.md             actividades originales frente a las incorporadas

Ejecutar después de los scripts que producen los datos (ver docs/auditoria/README.md).
"""
import json
from collections import Counter, defaultdict
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
D = ROOT / "docs/auditoria/datos"
OUT = ROOT / "docs/auditoria"
RD = json.loads((ROOT / "docs/auditoria/curriculo-rd479.json").read_text())
MATRIZ = json.loads((D / "matriz-curricular.json").read_text())
LABS = json.loads((D / "laboratorios.json").read_text())
EST = json.loads((D / "estado-contenidos.json").read_text())
ACT = json.loads((D / "ceti-actividades.json").read_text())
EXA = json.loads((D / "cobertura-examenes.json").read_text())
ICON = {"cubierto": "✅ cubierto", "parcial": "🟡 parcial", "teorico": "🟠 teórico", "no-cubierto": "❌ no cubierto"}
CAB = "> Generado por `scripts/auditoria/generar_informes.py` a partir de `docs/auditoria/datos/`. No editar a mano.\n"
SUBJ = {"5021": "cybersecurity-incidents", "5022": "network-system-hardening", "5023": "secure-deployment",
        "5024": "digital-forensics", "5025": "ethical-hacking", "5026": "cybersecurity-regulations"}
PREF = {"network-system-hardening": "brs", "secure-deployment": "pps", "ethical-hacking": "he",
        "digital-forensics": "afi", "cybersecurity-incidents": "ic", "cybersecurity-regulations": "ndc"}


def esc(s):
    return str(s).replace("|", "\\|").replace("\n", " ")


def cobertura():
    L = ["# D. Matriz de cobertura curricular (RD 479/2020)\n", CAB,
         "Fuente oficial: Real Decreto 479/2020, anexo I (texto consolidado del BOE, sin cambios en RA/CE tras el RD 497/2024). "
         "Datos completos (contenidos básicos por RA, ejercicios necesarios y método de evaluación de cada CE) en "
         "`datos/matriz-curricular.json` y `datos/matriz-curricular.csv`.\n",
         "Estados: **cubierto** (teoría, ejercicios/evaluación y práctica verificable si el CE la exige) · **parcial** (falta una parte) · "
         "**teórico** (el CE exige práctica y solo hay teoría) · **no cubierto**.\n",
         "## Resumen\n", "| Módulo | RA | CE | Cubiertos | Parciales | Teóricos | No cubiertos | % cubierto |", "|:--|--:|--:|--:|--:|--:|--:|--:|"]
    tot = Counter()
    for m in RD["modulos"]:
        f = [r for r in MATRIZ if r["modulo"] == m["codigo"]]
        c = Counter(r["estado"] for r in f)
        tot.update(c)
        L.append(f"| {m['codigo']} {m['nombre']} | {len(m['ra'])} | {len(f)} | {c['cubierto']} | {c['parcial']} | {c['teorico']} | {c['no-cubierto']} | {round(100 * c['cubierto'] / len(f))} % |")
    n = len(MATRIZ)
    L.append(f"| **Total** | **{sum(len(m['ra']) for m in RD['modulos'])}** | **{n}** | **{tot['cubierto']}** | **{tot['parcial']}** | **{tot['teorico']}** | **{tot['no-cubierto']}** | **{round(100 * tot['cubierto'] / n)} %** |\n")
    for m in RD["modulos"]:
        L.append(f"## {m['codigo']} — {m['nombre']} ({m['horas']} h, {m['ects']} ECTS)\n")
        for ra in m["ra"]:
            f = [r for r in MATRIZ if r["modulo"] == m["codigo"] and r["ra"] == ra["id"]]
            L.append(f"### {ra['id']}. {ra['texto']}\n")
            L.append(f"Unidades de CETI: {', '.join(f[0]['unidades_ceti'])}. Contenidos básicos del RD: {esc('; '.join(f[0]['contenidos_rd']))}\n")
            L.append(f"Evaluación verificable propuesta: {f[0]['evaluacion']}\n")
            L.append("| CE | Criterio | Práctica | Estado | Temas CyberForge | Laboratorios | Qué falta | Laboratorio propuesto | Ejercicios necesarios |")
            L.append("|:--|:--|:--|:--|:--|:--|:--|:--|:--|")
            for r in f:
                L.append(f"| {r['ce']} | {esc(r['ce_texto'])} | {'sí' if r['requiere_practica'] else 'no'} | {ICON[r['estado']]} | "
                         f"{', '.join(r['temas_cf']) or '—'} | {', '.join(r['labs_cf']) or '—'} | {esc(r['falta']) or '—'} | "
                         f"{', '.join(r['laboratorio_propuesto']) or '—'} | {esc(r['ejercicios_necesarios']) or '—'} |")
            L.append("")
    (OUT / "D-cobertura-curricular.md").write_text("\n".join(L) + "\n")


def laboratorios():
    L = ["# H. Inventario de laboratorios\n", CAB,
         "Estados: `validated` = práctica completa ejecutada desde estado limpio (API y terminal interactiva), errores típicos rechazados y reinicio comprobado; "
         "`proposed` = diseño de esta auditoría, sin implementar. No hay laboratorios en estado intermedio.\n",
         "## Existentes\n", "| Laboratorio | Módulo | Actividades | CE que trabaja | Estado | Evidencia |", "|:--|:--|--:|:--|:--|:--|"]
    for l in [x for x in LABS if x["estado"] != "proposed"]:
        L.append(f"| `{l['id']}` — {esc(l['titulo'])} | {l['asignatura']} | {l['actividades']} | {', '.join(l['ce'])} | {l['estado']} | {esc(l['evidencia'])} |")
    L.append("\n## Propuestos (por prioridad)\n")
    orden = {"alta": 0, "media": 1, "baja": 2}
    L.append("| Prioridad | Laboratorio | Módulo | CE | Complejidad | Herramientas |")
    L.append("|:--|:--|:--|:--|:--|:--|")
    prop = sorted([x for x in LABS if x["estado"] == "proposed"], key=lambda x: (orden[x["prioridad"]], x["asignatura"], x["id"]))
    for l in prop:
        L.append(f"| {l['prioridad']} | `{l['id']}` — {esc(l['titulo'])} | {l['asignatura']} | {len(l['ce'])}: {', '.join(l['ce'])} | {l['complejidad']} | {esc(l['herramientas'])} |")
    L.append("\n## Fichas de los laboratorios propuestos\n")
    for l in prop:
        L.append(f"### `{l['id']}` — {l['titulo']}\n")
        L += [f"- **Módulo**: {l['asignatura']} · **prioridad** {l['prioridad']} · **complejidad** {l['complejidad']}",
              f"- **Objetivos**: {l['objetivos']}", f"- **CE**: {', '.join(l['ce'])}", f"- **Herramientas**: {l['herramientas']}",
              f"- **Arquitectura**: {l['arquitectura']}", f"- **Dependencias**: {l['dependencias']}", f"- **Riesgos técnicos**: {l['riesgos']}",
              f"- **Validación**: {l['validacion']}", ""]
    (OUT / "H-laboratorios.md").write_text("\n".join(L) + "\n")


def trazabilidad():
    temas = {(s["id"], t.get("unidad")): [] for s in EST["asignaturas"] for t in s["temas"]}
    for s in EST["asignaturas"]:
        for t in s["temas"]:
            temas[(s["id"], t.get("unidad"))].append(t)
    L = ["# C. Matriz de trazabilidad CETI → CyberForge\n", CAB,
         "Por unidad: documentos de CETI, temas y laboratorios de CyberForge que los usan, preguntas del modelo de examen localizadas en los temas "
         "(coincidencia ≥ 60 % de palabras significativas; subestima las preguntas reformuladas) y tarea. El detalle página a página de cada tema está en el campo "
         "`sources` de su `topic.json` (no se muestra en la web por decisión del usuario).\n",
         "| Unidad | Documentos CETI (PDF) | Temas CyberForge | Labs | Examen: localizadas / detectadas | Autoevaluaciones en el material | Tarea | Estado |",
         "|:--|--:|:--|:--|:--|--:|:--|:--|"]
    for s in EST["asignaturas"]:
        for u in s["unidades"]:
            uid = u["id"]
            num = int(uid[-2:])
            a = ACT.get(f"{s['id']}:{num}", {})
            e = EXA.get(uid, {})
            ts = temas.get((s["id"], uid), [])
            labs = sorted({l for t in ts for l in t["labs"]})
            origenes = Counter(o for t in ts for o, n in t["ejercicios_origen"].items() for _ in range(n))
            if not ts:
                estado = "sin integrar"
            elif "examen" in Counter(o for t in ts for o in t["evaluacion_origen"]) :
                estado = "integrada (examen, autoevaluaciones y tarea con origen)"
            else:
                estado = "integrada sin preguntas originales del examen ni etiquetas de origen"
            L.append(f"| {u['codigo']} {esc(u['titulo'])} | {len(a.get('ficheros', []))} | {', '.join(t['id'] for t in ts) or '—'} | {', '.join(labs) or '—'} | "
                     f"{e.get('encontradas', 0)} / {e.get('preguntas_detectadas', 0)} | {a.get('autoevaluaciones', 0)} | {esc(a.get('tarea', {}).get('titulo', ''))} | {estado} |")
    (OUT / "C-trazabilidad-ceti.md").write_text("\n".join(L) + "\n")


def ejercicios():
    L = ["# F. Inventario de ejercicios\n", CAB]
    tot_t = Counter(); tot_o = Counter(); tot_q = Counter()
    for s in EST["asignaturas"]:
        for t in s["temas"]:
            tot_t.update(t["ejercicios_tipo"]); tot_o.update(t["ejercicios_origen"]); tot_q.update(t["evaluacion_origen"])
    L.append("## Ejercicios en CyberForge\n")
    L.append(f"- Ejercicios: {sum(tot_t.values())} · por tipo: " + ", ".join(f"{k} {v}" for k, v in tot_t.most_common()))
    L.append("- Por origen: " + ", ".join(f"{k} {v}" for k, v in tot_o.most_common()))
    L.append(f"- Preguntas de evaluación: {sum(tot_q.values())} · por origen: " + ", ".join(f"{k} {v}" for k, v in tot_q.most_common()) + "\n")
    L.append("## Actividades originales de CETI por unidad\n")
    L.append("| Unidad | Examen (intentos → preguntas) | Autoevaluaciones | Tarea | Apartados | Ítems de rúbrica | En CyberForge |")
    L.append("|:--|:--|--:|:--|--:|--:|:--|")
    sumq = 0
    for s in EST["asignaturas"]:
        for u in s["unidades"]:
            num = int(u["id"][-2:]); a = ACT.get(f"{s['id']}:{num}", {}); e = a.get("examen", {}); ta = a.get("tarea", {})
            sumq += e.get("total", 0)
            ts = [t for t in s["temas"] if t.get("unidad") == u["id"]]
            ori = Counter()
            for t in ts:
                ori.update(t["ejercicios_origen"]); ori.update({f"eval-{k}": v for k, v in t["evaluacion_origen"].items()})
            L.append(f"| {u['codigo']} | {e.get('preguntas_por_intento')} → {e.get('total', 0)} | {a.get('autoevaluaciones', 0)} | {esc(ta.get('titulo', ''))} | "
                     f"{ta.get('apartados', '')} | {ta.get('items_rubrica', '')} | {', '.join(f'{k} {v}' for k, v in sorted(ori.items())) or '—'} |")
    L.append(f"\nPreguntas de examen en CETI (conteo automático por «Pregunta N» e intento; algunas sin numerar no se cuentan): **{sumq}**.\n")
    (OUT / "F-ejercicios-datos.md").write_text("\n".join(L) + "\n")


def contenidos():
    inv = json.loads((ROOT / "docs/curso/inventario.json").read_text())
    pags = defaultdict(int)
    for f in inv["files"]:
        if f["format"] == "pdf" and not f.get("complementary") and f.get("unit") and f["name"][:3].upper() in ("BRS", "PPS", "AFI", "NDC") or \
           (f["format"] == "pdf" and not f.get("complementary") and f.get("unit") and (f["name"].startswith("HE0") or f["name"].startswith("IC0") or f["name"].startswith("IDC"))):
            if f["name"].lower().startswith(("examen", "enunciado", "garcia")):
                continue
            num = int(f["unit"].split("-")[0])
            pags[f"{PREF[f['subject']]}0{num}"] += f.get("pages") or 0
    L = ["# E. Inventario de contenidos\n", CAB,
         "Páginas = PDF de contenidos de la unidad (sin enunciados, exámenes ni complementarios). Palabras = texto de las secciones de CyberForge. "
         "La proporción orienta sobre la profundidad; no sustituye la revisión cualitativa de `E-contenidos-analisis.md`.\n",
         "| Unidad | Págs. CETI | Temas | Secciones | Palabras | Ejercicios | Preguntas de evaluación | Labs | Estado |",
         "|:--|--:|:--|--:|--:|--:|--:|--:|:--|"]
    for s in EST["asignaturas"]:
        for u in s["unidades"]:
            ts = [t for t in s["temas"] if t.get("unidad") == u["id"]]
            pal = sum(t["palabras"] for t in ts)
            estado = "sin integrar" if not ts else ("integrada" if any("examen" in t["evaluacion_origen"] for t in ts) else "integrada (1.ª versión, revisar)")
            L.append(f"| {u['codigo']} {esc(u['titulo'])} | {pags.get(u['id'], 0)} | {', '.join(t['id'] for t in ts) or '—'} | "
                     f"{sum(len(t['secciones']) for t in ts)} | {pal} | {sum(t['ejercicios'] for t in ts)} | {sum(t['evaluacion'] for t in ts)} | "
                     f"{len({l for t in ts for l in t['labs']})} | {estado} |")
    (OUT / "E-contenidos-datos.md").write_text("\n".join(L) + "\n")


if __name__ == "__main__":
    cobertura(); laboratorios(); trazabilidad(); ejercicios(); contenidos()
    print("ok")
