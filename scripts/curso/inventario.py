#!/usr/bin/env python3
"""Inventario documental del material del curso (solo lectura).

Recorre la carpeta del curso (por defecto /home/psych/projects/CETI), sin
modificar nada en ella, y genera:

  docs/curso/inventario.json   datos completos (uno por fichero)
  docs/curso/INVENTARIO.md     inventario legible por asignatura y unidad
  .cache/curso/text/<sha>.txt  texto extraído de PDF/MD/XLSX para el análisis

Detecta duplicados exactos (mismo SHA-256) y posibles versiones de un mismo
documento (mismo nombre normalizado en distinto lugar o con distinto
contenido). Solo usa la biblioteca estándar y las utilidades poppler
(pdfinfo, pdftotext).

Uso:  python3 scripts/curso/inventario.py [/ruta/al/curso]
"""
from __future__ import annotations

import hashlib
import json
import re
import subprocess
import sys
import unicodedata
import zipfile
from collections import defaultdict
from pathlib import Path
from xml.etree import ElementTree as ET

ROOT = Path(__file__).resolve().parents[2]
COURSE = Path(sys.argv[1] if len(sys.argv) > 1 else "/home/psych/projects/CETI").resolve()
OUT_DIR = ROOT / "docs" / "curso"
TEXT_DIR = ROOT / ".cache" / "curso" / "text"

# Carpeta de primer nivel -> identificador de asignatura en CyberForge.
SUBJECTS = {
    "bastionado de redes y sistemas": "network-system-hardening",
    "puesta en produccion segura": "secure-deployment",
    "hacking etico": "ethical-hacking",
    "analisis forense informatico": "digital-forensics",
    "incidentes de ciberseguridad": "cybersecurity-incidents",
    "normativa de ciberseguridad": "cybersecurity-regulations",
}
SKIP_DIRS = {".git"}


def norm(text: str) -> str:
    text = unicodedata.normalize("NFKD", text).encode("ascii", "ignore").decode()
    return re.sub(r"\s+", " ", text).strip().lower()


def sha256(path: Path) -> str:
    h = hashlib.sha256()
    with path.open("rb") as fh:
        for chunk in iter(lambda: fh.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


def run(argv: list[str], timeout: int = 120) -> str:
    try:
        return subprocess.run(argv, capture_output=True, text=True, timeout=timeout, errors="replace").stdout
    except (subprocess.TimeoutExpired, FileNotFoundError):
        return ""


def pdf_meta(path: Path) -> dict:
    info = {}
    for line in run(["pdfinfo", str(path)], 30).splitlines():
        if ":" in line:
            k, v = line.split(":", 1)
            info[k.strip()] = v.strip()
    return {"pages": int(info.get("Pages", "0") or 0), "pdfTitle": info.get("Title") or None, "producer": info.get("Producer") or None}


def xlsx_text(path: Path) -> tuple[str, dict]:
    """Texto de todas las hojas de un .xlsx (biblioteca estándar)."""
    ns = {"m": "http://schemas.openxmlformats.org/spreadsheetml/2006/main"}
    lines, sheets = [], []
    with zipfile.ZipFile(path) as z:
        shared = []
        if "xl/sharedStrings.xml" in z.namelist():
            for si in ET.fromstring(z.read("xl/sharedStrings.xml")).findall("m:si", ns):
                shared.append("".join(t.text or "" for t in si.iter(f"{{{ns['m']}}}t")))
        wb = ET.fromstring(z.read("xl/workbook.xml"))
        names = [s.get("name") for s in wb.find("m:sheets", ns)]
        sheet_files = sorted((n for n in z.namelist() if re.match(r"xl/worksheets/sheet\d+\.xml$", n)), key=lambda n: int(re.findall(r"\d+", n)[-1]))
        for name, file in zip(names, sheet_files):
            rows = ET.fromstring(z.read(file)).iter(f"{{{ns['m']}}}row")
            count = 0
            lines.append(f"## Hoja: {name}")
            for row in rows:
                cells = []
                for c in row.findall("m:c", ns):
                    v = c.find("m:v", ns)
                    is_ = c.find("m:is", ns)
                    if c.get("t") == "s" and v is not None:
                        cells.append(shared[int(v.text)])
                    elif is_ is not None:
                        cells.append("".join(t.text or "" for t in is_.iter(f"{{{ns['m']}}}t")))
                    elif v is not None:
                        cells.append(v.text or "")
                if any(x.strip() for x in cells):
                    lines.append(" | ".join(x.strip() for x in cells))
                    count += 1
            sheets.append({"name": name, "rows": count})
    return "\n".join(lines), {"sheets": sheets}


def headline(text: str) -> str | None:
    """Primeras líneas con contenido, como pista del contenido principal."""
    out = []
    for line in text.splitlines():
        line = re.sub(r"\s+", " ", line).strip(" #*-•\t")
        if len(line) < 4 or re.fullmatch(r"[\d\W]+", line):
            continue
        out.append(line)
        if len(" · ".join(out)) > 160:
            break
    return " · ".join(out)[:200] or None


def classify(rel: Path) -> tuple[str | None, str | None, str | None]:
    parts = rel.parts
    subject_dir = parts[0] if len(parts) > 1 else None
    subject = SUBJECTS.get(norm(subject_dir)) if subject_dir else None
    unit = parts[1] if len(parts) > 2 else None
    extra = "/".join(parts[2:-1]) or None
    return subject, unit, extra


def main() -> None:
    if not COURSE.is_dir():
        sys.exit(f"No existe la carpeta del curso: {COURSE}")
    TEXT_DIR.mkdir(parents=True, exist_ok=True)
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    entries = []
    for path in sorted(COURSE.rglob("*")):
        rel = path.relative_to(COURSE)
        if not path.is_file() or rel.parts[0] in SKIP_DIRS:
            continue
        ext = path.suffix.lower().lstrip(".") or "(sin extensión)"
        digest = sha256(path)
        subject, unit, extra = classify(rel)
        e = {
            "path": str(rel),
            "name": path.name,
            "format": ext,
            "bytes": path.stat().st_size,
            "sha256": digest,
            "subjectDir": rel.parts[0] if len(rel.parts) > 1 else None,
            "subject": subject,
            "unit": unit,
            "subfolder": extra,
            "complementary": bool(extra and "complementario" in norm(extra)),
        }
        text = ""
        if ext == "pdf":
            e.update(pdf_meta(path))
            cache = TEXT_DIR / f"{digest}.txt"
            if not cache.exists():
                cache.write_text(run(["pdftotext", "-layout", "-enc", "UTF-8", str(path), "-"], 300), encoding="utf-8")
            text = cache.read_text(encoding="utf-8")
            e["textChars"] = len(text.strip())
            # Un PDF con muchas páginas y casi sin texto es escaneado o de imágenes.
            e["imageOnly"] = e["pages"] > 0 and e["textChars"] / max(e["pages"], 1) < 80
        elif ext in ("md", "txt", "csv"):
            text = path.read_text(encoding="utf-8", errors="replace")
            (TEXT_DIR / f"{digest}.txt").write_text(text, encoding="utf-8")
            e["textChars"] = len(text)
        elif ext == "xlsx":
            text, meta = xlsx_text(path)
            (TEXT_DIR / f"{digest}.txt").write_text(text, encoding="utf-8")
            e.update(meta)
            e["textChars"] = len(text)
        elif ext == "zip":
            with zipfile.ZipFile(path) as z:
                e["zipEntries"] = [i.filename for i in z.infolist()][:50]
        e["headline"] = headline(text) if text else None
        e["status"] = "texto extraído" if text.strip() else ("sin texto extraíble" if ext == "pdf" else "no textual")
        entries.append(e)

    # Duplicados exactos y posibles versiones.
    by_hash, by_name = defaultdict(list), defaultdict(list)
    for e in entries:
        by_hash[e["sha256"]].append(e["path"])
        if e["name"].lower() == "readme.md":
            continue
        # Se conservan los números (BRS01 ≠ BRS02); solo se ignoran separadores,
        # sufijos de versión ("v2", "(1)") y "copia".
        stem = re.sub(r"[\s_\-]+|\(\d+\)|\bv\d+(\.\d+)*\b|copia", "", norm(Path(e["name"]).stem))
        by_name[(stem, e["format"])].append(e)
    for e in entries:
        same = [p for p in by_hash[e["sha256"]] if p != e["path"]]
        if same:
            e["duplicateOf"] = same
    versions = [
        [x["path"] for x in group]
        for group in by_name.values()
        if len(group) > 1 and len({x["sha256"] for x in group}) > 1 and group[0]["format"] in ("pdf", "md", "xlsx")
    ]

    (OUT_DIR / "inventario.json").write_text(json.dumps({"course": str(COURSE), "files": entries, "possibleVersions": versions}, ensure_ascii=False, indent=1), encoding="utf-8")
    write_markdown(entries, versions)
    print(f"{len(entries)} ficheros inventariados -> {OUT_DIR / 'INVENTARIO.md'}")


def write_markdown(entries: list[dict], versions: list[list[str]]) -> None:
    fmt_count = defaultdict(int)
    for e in entries:
        fmt_count[e["format"]] += 1
    dups = sorted({tuple(sorted([e["path"], *e["duplicateOf"]])) for e in entries if e.get("duplicateOf")})
    pages = sum(e.get("pages", 0) for e in entries)

    lines = [
        "# Inventario documental del curso",
        "",
        f"Generado por `scripts/curso/inventario.py` a partir de `{COURSE}` (solo lectura).",
        "No editar a mano: se regenera. El análisis de contenido está en `MAPA-CURRICULAR.md` y el estado del trabajo en `REGISTRO.md`.",
        "",
        f"**{len(entries)} ficheros** · {pages} páginas de PDF · formatos: " + ", ".join(f"{k} ({v})" for k, v in sorted(fmt_count.items(), key=lambda kv: -kv[1])),
        "",
    ]
    image_only = [e for e in entries if e.get("imageOnly")]
    if image_only:
        lines += ["## PDF sin capa de texto (requieren revisión visual)", ""] + [f"- `{e['path']}` ({e['pages']} págs.)" for e in image_only] + [""]
    if dups:
        lines += ["## Duplicados exactos (mismo contenido)", ""] + [f"- " + " = ".join(f"`{p}`" for p in group) for group in dups] + [""]
    if versions:
        lines += ["## Posibles versiones de un mismo documento (mismo nombre, distinto contenido)", ""] + [f"- " + " · ".join(f"`{p}`" for p in group) for group in versions] + [""]

    groups = defaultdict(list)
    for e in entries:
        groups[(e["subjectDir"] or "(raíz)", e["unit"] or "(general)")].append(e)
    current = None
    for (subject, unit), items in sorted(groups.items()):
        if subject != current:
            lines += [f"## {subject}", ""]
            current = subject
        lines += [f"### {unit}", "", "| Fichero | Formato | Págs. | Contenido (inicio del documento) | Estado |", "|:--|:--|--:|:--|:--|"]
        for e in sorted(items, key=lambda x: x["path"]):
            name = e["name"] if not e["subfolder"] else f"{e['subfolder']}/{e['name']}"
            note = " (duplicado)" if e.get("duplicateOf") else ""
            head = (e.get("headline") or "").replace("|", "/")
            lines.append(f"| `{name}`{note} | {e['format']} | {e.get('pages', '')} | {head[:140]} | {e['status']} |")
        lines.append("")
    (OUT_DIR / "INVENTARIO.md").write_text("\n".join(lines), encoding="utf-8")


if __name__ == "__main__":
    main()
