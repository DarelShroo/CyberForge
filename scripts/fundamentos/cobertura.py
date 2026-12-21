#!/usr/bin/env python3
"""Inventario y auditoría de cobertura del módulo «foundations».

Lee el programa del módulo (docs/curso/classes/2026-12-15-fundamentals-module.md),
lo divide en elementos (los términos separados por comas, puntos y comas,
dos puntos o paréntesis de cada apartado 3.1 … 6.16 y P1 … P5) y busca cada
elemento en el contenido publicado del módulo: las secciones de los temas de
foundations y los laboratorios que esos temas enlazan.

Un elemento se da por localizado si aparece literalmente en una sección o
laboratorio, o si todas sus palabras significativas aparecen en el mismo
documento (con una reducción simple de plurales). Los que no se localizan así
se resuelven en equivalencias.json: otra forma de buscarlos, o una
clasificación explícita (indicación de formato, actividad externa o
pendiente) con su motivo. Las correcciones al material original también se
declaran ahí y el script comprueba que su bloque :::precision existe.

Escribe docs/curso/fundamentos/inventario.md y COBERTURA.md. Con --check no
escribe nada. Sale con 1 si el contenido o equivalencias.json citan algo que
no existe, o si queda algún elemento sin localizar ni clasificar.

Uso (desde cualquier directorio): python3 scripts/fundamentos/cobertura.py [--check]
"""
import json
import re
import sys
import unicodedata
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
PROGRAMA = ROOT / "docs/curso/classes/2026-12-15-fundamentals-module.md"
TOPICS = ROOT / "content/subjects/foundations/topics"
LABS = ROOT / "content/labs"
CONCEPTS = ROOT / "content/concepts"
EQUIV = Path(__file__).with_name("equivalencias.json")
OUT = ROOT / "docs/curso/fundamentos"

STOP = set("""
de del la las el los un una unos unas y o u e a en con sin por para frente al se su sus que cada como entre
tras desde hasta sobre lo mediante segun
comprender disenar aplicar definir crear comprobar verificar identificar clasificar calcular comparar generar
examinar experimentar analizar validar configurar resolver diferenciar
""".split())

WORD = re.compile(r"[a-z0-9][a-z0-9.+/_-]*[a-z0-9]|[a-z0-9]")


def norm(s: str) -> str:
    s = unicodedata.normalize("NFKD", s.lower())
    s = "".join(c for c in s if not unicodedata.combining(c))
    s = re.sub(r"[`*_\\]", "", s)
    return re.sub(r"\s+", " ", s).strip()


def stem(w: str) -> str:
    if len(w) > 4 and w.endswith("es") and w[-3] not in "aeiou":
        return w[:-2]
    if len(w) > 3 and w.endswith("s"):
        return w[:-1]
    return w


def words(s: str) -> list[str]:
    return [stem(w) for w in WORD.findall(norm(s)) if w not in STOP]


def apartados() -> list[tuple[str, str, list[str]]]:
    src = PROGRAMA.read_text(encoding="utf-8")
    out = []
    for ap, title, body in re.findall(r"^### ((?:\d\.\d+|P\d))\. (.+?)\n(.*?)(?=^### |^## |\Z)", src, re.S | re.M):
        body = re.sub(r"\s+", " ", body)
        terms = [t.strip(" .") for t in re.split(r"[;,:()]|\. | y (?=[A-Z])", body)]
        # Fuera los números de las listas «(1)», «(2)»… y la «y» que queda al cortar.
        terms = [re.sub(r"^(y|e) ", "", t) for t in terms]
        out.append((ap, title.strip(), [t for t in terms if re.search(r"[^\W\d]", t)]))
    return out


def corpus():
    """Documentos en los que se busca: secciones del módulo y sus laboratorios."""
    docs, precisions, topics, labs = {}, {}, {}, []
    for tj in sorted(TOPICS.glob("*/topic.json")):
        t = json.loads(tj.read_text(encoding="utf-8"))
        tid = tj.parent.name
        topics[tid] = t
        for s in t["sections"]:
            text = (tj.parent / s["file"]).read_text(encoding="utf-8")
            key = f"{tid}#{s['id']}"
            docs[key] = text
            precisions[key] = re.findall(r"^:::precision\s*(.*)$", text, re.M)
        labs += [l for l in t.get("labs", []) if l not in labs]
    for lab in labs:
        d = LABS / lab
        text = "\n".join((d / f).read_text(encoding="utf-8") for f in ("lab.json", "scenario.md", "conclusion.md"))
        docs[f"lab:{lab}"] = text
    return docs, precisions, topics, labs


def main() -> int:
    check_only = "--check" in sys.argv[1:]
    equiv = json.loads(EQUIV.read_text(encoding="utf-8"))
    docs, precisions, topics, labs = corpus()
    ndocs = {k: norm(v) for k, v in docs.items()}
    wdocs = {k: {stem(w) for w in WORD.findall(v)} for k, v in ndocs.items()}
    errors = []

    def locate(term: str) -> list[str]:
        n = norm(term)
        hits = [k for k, v in ndocs.items() if n and n in v]
        if not hits:
            ws = words(term)
            hits = [k for k, d in wdocs.items() if ws and all(w in d for w in ws)]
        return hits

    concepts = []
    for f in sorted(CONCEPTS.glob("*.json")):
        concepts += json.loads(f.read_text(encoding="utf-8")).get("concepts", [])

    rows, summary = [], []
    for ap, title, terms in apartados():
        eq = equiv["elementos"].get(ap, {})
        found_in, elems = set(), []
        for i, term in enumerate(terms, 1):
            e = eq.get(term)
            kind, where, note = "localizado", [], ""
            if isinstance(e, dict) and "buscar" in e:
                for alt in e["buscar"]:
                    hits = locate(alt)
                    if not hits:
                        errors.append(f"{ap}: la equivalencia «{alt}» de «{term}» no aparece en el contenido")
                    where += [h for h in hits if h not in where]
                note = "; ".join(e["buscar"])
            elif isinstance(e, dict):
                kind = next(k for k in ("formato", "externo", "pendiente") if k in e)
                note = e[kind]
            else:
                where = locate(term)
                if not where:
                    kind = "sin localizar"
                    errors.append(f"{ap}: «{term}» no aparece en el contenido ni en equivalencias.json")
            found_in.update(where)
            elems.append((f"{ap}-{i:02d}", term, kind, where, note))
        unused = set(eq) - set(terms)
        errors += [f"{ap}: equivalencia para un elemento que no existe: «{u}»" for u in sorted(unused)]

        corr = equiv["correcciones"].get(ap, [])
        for c in corr:
            if c["titulo"] not in precisions.get(c["seccion"], []):
                errors.append(f"{ap}: no existe «:::precision {c['titulo']}» en {c['seccion']}")
        src_topics = sorted(tid for tid, t in topics.items()
                            for s in t.get("sources", []) if s.get("pages") == ap and "2026-12-15" in s.get("file", ""))
        n_conc = sum(1 for c in concepts if ap in c.get("origin", []))
        ampliado = any(re.search(r"^:::(ampliacion|avanzado)", docs[k], re.M) for k in found_in if not k.startswith("lab:"))
        pend = [e for e in elems if e[2] in ("pendiente", "sin localizar")]
        if not src_topics and not ap.startswith("P"):
            errors.append(f"{ap}: ningún tema cita este apartado en sus fuentes")
        if pend:
            estado = "PENDIENTE"
        elif corr:
            estado = "CORREGIDO Y DOCUMENTADO"
        elif ampliado:
            estado = "INCORPORADO Y AMPLIADO"
        else:
            estado = "INCORPORADO"
        ap_labs = equiv["practicas"].get(ap, {}).get("labs", [])
        for l in ap_labs:
            if l not in labs:
                errors.append(f"{ap}: el laboratorio {l} no existe o ningún tema del módulo lo enlaza")
        summary.append((ap, title, estado, src_topics, n_conc, ap_labs, elems, corr))
        rows += elems

    def loc(where):
        shown = [f"`{w}`" for w in where[:3]]
        return ", ".join(shown) + (f" (+{len(where) - 3})" if len(where) > 3 else "")

    inv = [
        "# Inventario del programa del módulo «foundations»",
        "",
        "Generado por `scripts/fundamentos/cobertura.py` a partir de",
        "`docs/curso/classes/2026-12-15-fundamentals-module.md`. No se edita a mano:",
        "se cambia el contenido o `scripts/fundamentos/equivalencias.json` y se vuelve a generar.",
        "",
        "Cada elemento es un término del apartado. **Ubicación**: sección (`tema#sección`) o",
        "laboratorio (`lab:id`) donde aparece; se muestran las tres primeras. **Tipo**:",
        "`localizado` (encontrado en el contenido), `formato` (indicación de cómo presentar,",
        "no un contenido), `externo` (actividad fuera de la plataforma) o `pendiente`.",
        "",
    ]
    for ap, title, estado, *_ , elems, _c in summary:
        inv += [f"## {ap}. {title}", "", "| Id | Elemento | Tipo | Ubicación / nota |", "|:--|:--|:--|:--|"]
        for eid, term, kind, where, note in elems:
            cell = loc(where) if where else ""
            if note:
                cell = f"{cell} — {note}" if cell else note
            esc = (term.replace("|", r"\|"), cell.replace("|", r"\|"))
            inv.append(f"| {eid} | {esc[0]} | {kind} | {esc[1]} |")
        inv.append("")

    count = {}
    for s in summary:
        count[s[2]] = count.get(s[2], 0) + 1
    kinds = {}
    for r in rows:
        kinds[r[2]] = kinds.get(r[2], 0) + 1
    cob = [
        "# Auditoría de cobertura del módulo «foundations»",
        "",
        "Generada por `scripts/fundamentos/cobertura.py` (ver su cabecera para el método).",
        "El detalle de cada elemento está en [`inventario.md`](inventario.md).",
        "",
        "## Criterio de estado",
        "",
        "- **PENDIENTE**: algún elemento del apartado está sin localizar o declarado pendiente.",
        "- **CORREGIDO Y DOCUMENTADO**: todo localizado y el material original contenía un error",
        "  o una imprecisión, corregido en un bloque `:::precision` que conserva la afirmación original.",
        "- **INCORPORADO Y AMPLIADO**: todo localizado y alguna de sus secciones añade contenido",
        "  `:::ampliacion` o `:::avanzado`.",
        "- **INCORPORADO**: todo localizado, sin ampliación.",
        "",
        "## Limitaciones del método",
        "",
        "- Localizar un elemento significa que el término aparece en una sección o laboratorio",
        "  (literalmente, o todas sus palabras en el mismo documento). Demuestra presencia, no",
        "  calidad ni profundidad: eso se revisó a mano al redactar cada tema.",
        "- Los términos muy generales («interfaces», «servicios») aparecen en muchos sitios; la",
        "  ubicación mostrada es la primera por orden alfabético, no necesariamente la principal.",
        "- Las equivalencias y clasificaciones de `equivalencias.json` son decisiones manuales.",
        "",
        "## Resumen",
        "",
        f"- Apartados y prácticas: **{len(summary)}** — "
        + ", ".join(f"{k}: {v}" for k, v in sorted(count.items())) + ".",
        f"- Elementos: **{len(rows)}** — " + ", ".join(f"{k}: {v}" for k, v in sorted(kinds.items())) + ".",
        f"- Secciones y laboratorios consultados: {len(docs)} ({len(labs)} laboratorios).",
        "",
        "## Por apartado",
        "",
        "**Conceptos**: los de la biblioteca cuyo `origin` cita el apartado (los conceptos que ya",
        "existían por la clase del 2026-12-10 conservan su origen y no se cuentan aquí).",
        "",
        "| Apartado | Estado | Temas | Conceptos | Laboratorios | Elementos |",
        "|:--|:--|:--|--:|:--|--:|",
    ]
    for ap, title, estado, src_topics, n_conc, ap_labs, elems, _c in summary:
        cob.append(f"| {ap}. {title} | {estado} | {', '.join(f'`{t}`' for t in src_topics) or '—'} | {n_conc} | "
                   f"{', '.join(f'`{l}`' for l in ap_labs) or '—'} | {len(elems)} |")
    cob += ["", "## Correcciones al material original", ""]
    for ap, *_, corr in summary:
        for c in corr:
            cob.append(f"- **{ap}** · `{c['seccion']}` · «{c['titulo']}»: {c['detalle']}")
    cob += ["", "## Prácticas", ""]
    for ap, info in equiv["practicas"].items():
        cob.append(f"- **{ap}** → {', '.join(f'`{l}`' for l in info['labs'])}. {info['nota']}")
    cob += ["", "## Elementos no incorporados a la plataforma", ""]
    others = [(r[0], r[1], r[2], r[4]) for r in rows if r[2] in ("externo", "pendiente", "sin localizar")]
    cob += [f"- {eid} «{term}» ({kind}): {note}" for eid, term, kind, note in others] or ["Ninguno."]
    cob.append("")

    if errors:
        print("\n".join(errors), file=sys.stderr)
    if not check_only:
        (OUT / "inventario.md").write_text("\n".join(inv), encoding="utf-8")
        (OUT / "COBERTURA.md").write_text("\n".join(cob), encoding="utf-8")
    print(f"{len(summary)} apartados, {len(rows)} elementos; " + ", ".join(f"{k}: {v}" for k, v in sorted(count.items())))
    return 1 if errors else 0


if __name__ == "__main__":
    sys.exit(main())
