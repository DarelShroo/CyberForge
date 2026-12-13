#!/usr/bin/env python3
"""Comprobaciones del laboratorio «El informe pericial de la fuga de tarifas» (AFI05).

  python3 verificar.py <actividad>

Comprueba lo que se puede comprobar de forma objetiva en un informe: que el
inventario lleva los hashes reales y detecta la ruptura de integridad, que la
cronología está en UTC, ordenada y con su evidencia, que las afirmaciones se
clasifican bien (hecho, hipótesis o falso) y que el informe tiene la
estructura, el marcado TLP, el resumen ejecutivo sin tecnicismos, las
limitaciones y el lenguaje impersonal. La calidad de la redacción no se
puntúa aquí: se revisa con la rúbrica. La última línea es el mensaje.
"""
import json
import re
import sys
import unicodedata
from pathlib import Path
import hashlib

CASO = Path("/root/caso")
ESTADO = Path("/var/log/lab-afi05")
D = Path("/evidencias/caso-2026-160")


class Falla(Exception):
    pass


def intactas():
    for n, h in json.loads((ESTADO / "evidencias.json").read_text()).items():
        p = D / n
        if not p.is_file() or hashlib.sha256(p.read_bytes()).hexdigest() != h:
            raise Falla(f"La evidencia {n} ha cambiado: trabaja siempre sobre copias. Reinicia el laboratorio.")


def leer(nombre, que):
    p = CASO / nombre
    if not p.is_file():
        raise Falla(f"No existe {p}: {que}.")
    return p.read_text(errors="replace")


def sin_acentos(s):
    return "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn").lower()


def inventario():
    intactas()
    txt = leer("inventario.txt", "crea el inventario con una línea por evidencia (ID, descripción, SHA-256 calculado, estado)")
    reales = (ESTADO / "hashes").read_text().split()
    acta = re.findall(r"^EV-03.*?([0-9a-f]{64})", (D / "acta-recepcion.txt").read_text(), re.M)[0]
    for i, h in enumerate(reales, 1):
        ev = f"EV-0{i}"
        lineas = [l for l in txt.splitlines() if ev in l.upper()]
        if not lineas:
            raise Falla(f"Falta {ev} en el inventario.")
        l = " ".join(lineas).lower()
        if h not in l:
            if ev == "EV-03" and acta in l:
                raise Falla("EV-03: has copiado el hash del acta. El inventario lleva el SHA-256 que calculas tú sobre lo recibido.")
            raise Falla(f"{ev}: falta su SHA-256 real (calcúlalo con sha256sum sobre la evidencia).")
        no = "no coincide" in l
        if ev == "EV-03" and not no:
            raise Falla("EV-03: compara tu hash con el del acta de recepción y anota en su línea si coincide («coincide» o «no coincide»).")
        if ev != "EV-03" and no:
            raise Falla(f"{ev}: su hash sí coincide con el del acta.")
    print("Tres evidencias inventariadas con su hash")
    return "Correcto: inventario reproducible y ruptura de integridad de EV-03 detectada."


T = re.compile(r"(\d{4}-\d\d-\d\d)[T ](\d\d:\d\d:\d\d)\s*(Z|\+00:?00|UTC)?", re.I)


def cronologia():
    intactas()
    txt = leer("cronologia.txt", "una línea por suceso: fecha y hora en UTC (AAAA-MM-DDTHH:MM:SSZ), evidencia (EV-0n) y descripción")
    sucesos = []
    for l in txt.splitlines():
        m = T.search(l)
        if not m:
            continue
        if not m.group(3):
            raise Falla(f"Indica la zona horaria de cada hora (Z, +00:00 o UTC): «{l.strip()[:60]}».")
        ev = re.search(r"EV-0\d", l.upper())
        if not ev:
            raise Falla(f"Cada suceso debe citar la evidencia que lo sustenta (EV-0n): «{l.strip()[:60]}».")
        sucesos.append((f"{m.group(1)}T{m.group(2)}", ev.group(0)))
    horas = [s[0] for s in sucesos]
    if any(h.endswith(("23:14:05", "23:31:40", "23:40:18")) for h in horas):
        raise Falla("Hay horas locales sin convertir: el registro de la VPN y el Date del correo están en hora de Madrid (+01:00 en noviembre).")
    need = [("2026-11-28T22:05:12", "EV-03"), ("2026-11-28T22:14:05", "EV-01"), ("2026-11-28T22:31:40", "EV-02"), ("2026-11-28T22:40:18", "EV-01")]
    for n in need:
        if n not in sucesos:
            raise Falla(f"Falta un suceso relevante de {n[1]} en la cronología (o su hora no es correcta).")
    if horas != sorted(horas):
        raise Falla("La cronología debe ir en orden temporal.")
    print(f"{len(sucesos)} sucesos en UTC")
    return "Correcto: línea temporal normalizada a UTC, ordenada y con la evidencia de cada suceso."


CLAVE = {"A1": ("HECHO", "EV-01"), "A2": ("HIPOTESIS", None), "A3": ("HECHO", "EV-02"), "A4": ("HIPOTESIS", None),
         "A5": ("HECHO", "EV-03"), "A6": ("HIPOTESIS", None), "A7": ("FALSO", "EV-03"), "A8": ("HIPOTESIS", None)}


def clasificacion():
    intactas()
    txt = sin_acentos(leer("clasificacion.txt", "una línea por afirmación: «A1: HECHO EV-01», «A2: HIPÓTESIS»…"))
    mal = []
    for a, (tipo, ev) in CLAVE.items():
        m = re.search(rf"^\s*{a.lower()}\s*[:.\-]\s*(hecho|hipotesis|falso)\b(.*)$", txt, re.M)
        if not m:
            raise Falla(f"Falta la clasificación de {a} («{a}: HECHO|HIPÓTESIS|FALSO [EV-0n]»).")
        if m.group(1).upper() != tipo:
            mal.append(a)
        elif ev and ev.lower() not in m.group(2):
            raise Falla(f"{a}: un hecho (o una afirmación falsa) debe citar la evidencia que lo prueba (o que lo desmiente).")
    if mal:
        raise Falla(f"{len(mal)} afirmaciones mal clasificadas (la primera: {mal[0]}). Hecho: cualquier perito lo comprobaría en una evidencia. Hipótesis: es razonable, pero ninguna evidencia lo prueba (una cuenta no es una persona). Falso: una evidencia lo contradice.")
    print("Ocho afirmaciones clasificadas")
    return "Correcto: hechos probados, hipótesis y afirmaciones falsas separados, cada hecho con su evidencia."


SECC = ["resumen ejecutivo", "presentacion", "alcance", "antecedentes", "investigacion", "conclusiones", "anexos"]
TECNICOS = ["sha-256", "sha256", "hash", "inodo", "ext4", "debugfs", "istat", "fls", "mactime", "eml", "smtp", "tunnel", "log"]


def informe():
    intactas()
    txt = leer("informe.md", "redacta el informe en Markdown con los apartados del esquema")
    lineas = [l for l in txt.splitlines() if l.strip()]
    tlp = lineas[0].strip().strip("*#[] ").upper() if lineas else ""
    if "TLP:WHITE" in tlp:
        raise Falla("TLP:WHITE es de la versión 1.0: en TLP 2.0 se llama TLP:CLEAR (y, además, no es adecuado aquí).")
    m = re.search(r"TLP:(RED|AMBER\+STRICT|AMBER|GREEN|CLEAR)\b", tlp)
    if not m:
        raise Falla("La primera línea del informe debe ser su marcado TLP 2.0 (TLP:RED, TLP:AMBER+STRICT, TLP:AMBER, TLP:GREEN o TLP:CLEAR).")
    if m.group(1) in ("GREEN", "CLEAR"):
        raise Falla(f"TLP:{m.group(1)} permite difundirlo demasiado: el informe contiene datos personales y va a destinatarios concretos.")
    heads = [(i, sin_acentos(l.lstrip("#").strip())) for i, l in enumerate(txt.splitlines()) if re.match(r"^#{1,3}\s", l)]
    pos = []
    for s in SECC:
        hit = [i for i, h in heads if h.startswith(s) or re.match(rf"^\d+[.)]?\s*{s}", h)]
        if not hit:
            raise Falla(f"Falta el apartado «{s.capitalize()}» (un encabezado Markdown: # o ##).")
        pos.append(hit[0])
    if pos != sorted(pos):
        raise Falla("Los apartados no siguen el orden del esquema: resumen ejecutivo, presentación, alcance, antecedentes, investigación, conclusiones y anexos.")
    todas = txt.splitlines()

    def cuerpo(k):
        ini = pos[k] + 1
        fin = min([i for i, _ in heads if i > pos[k] and any(_.startswith(s) or re.match(rf"^\d+[.)]?\s*{s}", _) for s in SECC)] + [len(todas)])
        return "\n".join(todas[ini:fin])
    resumen = cuerpo(0)
    n = len(re.findall(r"\w+", resumen))
    if not 30 <= n <= 200:
        raise Falla(f"El resumen ejecutivo tiene {n} palabras: entre 30 y 200, directo y sin tecnicismos.")
    low = resumen.lower()
    if re.search(r"[0-9a-f]{32,}", low) or re.search(r"\b\d{1,3}(\.\d{1,3}){3}\b", low) or any(re.search(rf"\b{re.escape(t)}\b", low) for t in TECNICOS):
        raise Falla("El resumen ejecutivo tiene tecnicismos (hashes, IP, herramientas, formatos): déjalos para la investigación.")
    if "tarifas" not in low:
        raise Falla("El resumen ejecutivo debe responder a la pregunta del cliente: qué pasó con las tarifas.")
    inv = sin_acentos(cuerpo(4))
    if "limitaci" not in inv or "ev-03" not in inv:
        raise Falla("La investigación debe incluir las limitaciones, en particular la integridad de EV-03.")
    concl = sin_acentos(cuerpo(5))
    if not all(e in concl for e in ("ev-01", "ev-02")) or "hipotesis" not in concl:
        raise Falla("Las conclusiones deben apoyar cada hecho en su evidencia (cita EV-01 y EV-02) y señalar como hipótesis lo que no está probado.")
    if re.search(r"\b(creo|opino|pienso|me parece|hemos|he)\b", sin_acentos(txt)):
        raise Falla("Usa un lenguaje impersonal («se ha analizado», «consta»), sin primera persona ni opiniones («creo», «he», «hemos»).")
    print(f"Marcado TLP:{m.group(1)}; resumen de {n} palabras")
    return "Correcto: estructura completa, marcado TLP, resumen ejecutivo sin tecnicismos, limitaciones y conclusiones trazables. La redacción se valora con la rúbrica."


ACT = {f.__name__: f for f in (inventario, cronologia, clasificacion, informe)}

if __name__ == "__main__":
    try:
        print(ACT[sys.argv[1]]())
    except Falla as e:
        print(e)
        sys.exit(1)
