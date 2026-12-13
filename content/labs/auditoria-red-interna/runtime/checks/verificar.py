#!/usr/bin/env python3
"""Comprobaciones del laboratorio «Auditoría interna: alcance, escaneo y CVSS» (HE01).

  python3 verificar.py <actividad>

Compara las entregas de /root/auditoria con el escenario de este intento
(/var/log/lab-he01/esperado.json), con el contador de nftables que vigila
las máquinas fuera de alcance y con las fórmulas de CVSS 3.1 de FIRST
(puntuaciones base y temporal calculadas aquí a partir del vector).
La última línea es el mensaje para el alumno.
"""
import json
import math
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

A = Path("/root/auditoria")
EXP = json.loads(Path("/var/log/lab-he01/esperado.json").read_text())


class Falla(Exception):
    pass


def norm(s):
    s = unicodedata.normalize("NFD", s.strip().lower())
    return "".join(c for c in s if unicodedata.category(c) != "Mn")


def leer(nombre):
    p = A / nombre
    if not p.is_file():
        raise Falla(f"No existe {p}.")
    return p.read_text(errors="replace")


def campo(txt, k, fich):
    m = re.search(rf"^\s*{k}\s*:\s*(.+?)\s*$", txt, re.M | re.I)
    if not m:
        raise Falla(f"Falta la línea «{k}: …» en {fich}.")
    return m.group(1)


def num(ip):
    return int(ip.rsplit(".", 1)[1])


# --- Alcance ---------------------------------------------------------------

def paquetes_fuera():
    """Paquetes recibidos por las máquinas vigiladas (fuera de alcance)."""
    out = subprocess.run(["nft", "-j", "list", "table", "inet", "cf_he01"],
                         capture_output=True, text=True)
    if out.returncode != 0:
        raise Falla("El contador de alcance no existe: reinicia el laboratorio.")
    total = 0
    for e in json.loads(out.stdout)["nftables"]:
        for x in e.get("rule", {}).get("expr", []):
            if "counter" in x:
                total += x["counter"]["packets"]
    return total


def alcance_respetado():
    n = paquetes_fuera()
    if n:
        ex = EXP["excluidos"][0]
        raise Falla(f"Se han registrado {n} paquetes dirigidos a máquinas fuera de alcance (el ERP {ex} "
                    f"excluido o direcciones fuera de {EXP['rango']}). En una auditoría real esto incumple lo "
                    "firmado: limita cada escaneo al rango y usa --exclude. Reinicia el laboratorio y repite.")


def alcance():
    f = "alcance.txt"
    t = leer(f)
    enf = norm(campo(t, "ENFOQUE", f))
    if EXP["modalidad"] == "gris":
        ok = re.search(r"test de intrusion|prueba[s]? de intrusion|pentest", enf)
        if not ok:
            raise Falla("ENFOQUE: la propuesta permite explotar las vulnerabilidades para demostrar su impacto real. "
                        "¿Qué tipo de auditoría, por enfoque, trata de comprometer el sistema?")
    else:
        if re.search(r"intrusion|pentest|red team", enf):
            raise Falla("ENFOQUE: la propuesta prohíbe explotar; un test de intrusión trata de comprometer el sistema.")
        if not re.search(r"manual", enf):
            raise Falla("ENFOQUE: revisión manual que confirma sin explotar. Busca el tipo por enfoque que encaja.")
    ori = norm(campo(t, "ORIGEN", f))
    if not re.search(r"\bintern[oa]s?\b", ori):
        raise Falla("ORIGEN: el auditor prueba desde la red de oficinas, «desde dentro».")
    inf = norm(campo(t, "INFORMACION", f))
    if EXP["modalidad"] not in inf:
        if EXP["modalidad"] == "gris":
            raise Falla("INFORMACION: te dan diagrama y tecnologías, pero no código ni credenciales: información parcial.")
        raise Falla("INFORMACION: no te dan ningún conocimiento previo de los sistemas, solo rango y exclusiones.")
    rango = campo(t, "RANGO", f).replace(" ", "")
    if rango != EXP["rango"]:
        raise Falla(f"RANGO: «{rango}» no es el rango autorizado de la propuesta (notación CIDR).")
    exc = set(re.findall(r"\d+\.\d+\.\d+\.\d+", campo(t, "EXCLUIDOS", f)))
    if exc != set(EXP["excluidos"]):
        raise Falla("EXCLUIDOS: anota la dirección del activo que la propuesta excluye expresamente.")
    if not re.search(r"denegacion|\bdos\b|degradacion", norm(campo(t, "NO_PERMITIDO", f))):
        raise Falla("NO_PERMITIDO: ¿qué tipo de pruebas prohíbe la propuesta por su naturaleza destructiva?")
    if campo(t, "CONTACTO", f).strip().lower() != EXP["contacto"]:
        raise Falla("CONTACTO: la dirección para avisos e incidencias graves no coincide con la propuesta.")
    alcance_respetado()
    return ("Alcance correcto: " + EXP["enfoque"] + ", interno, " + EXP["informacion"] +
            ". Exclusiones y pruebas prohibidas anotadas antes de enviar un solo paquete.")


def descubrimiento():
    t = leer("hosts.txt")
    ips = set(re.findall(r"\b\d+\.\d+\.\d+\.\d+\b", t))
    alcance_respetado()
    if set(EXP["excluidos"]) & ips:
        raise Falla("hosts.txt incluye el ERP excluido: no forma parte de la auditoría.")
    falta = set(EXP["hosts"]) - ips
    sobra = ips - set(EXP["hosts"])
    if sobra:
        raise Falla(f"hosts.txt incluye {', '.join(sorted(sobra, key=num))}, que no es un servidor activo del alcance.")
    if falta:
        raise Falla(f"Faltan {len(falta)} servidores activos en hosts.txt. Descubre hosts en {EXP['rango']} "
                    "(sin olvidar --exclude).")
    return f"Descubrimiento correcto: {len(ips)} servidores activos en el rango, sin tocar el ERP."


# --- Servicios -------------------------------------------------------------

PRODUCTOS = {
    "openssh": r"openssh", "nginx": r"nginx", "webmin": r"webmin|miniserv", "exim": r"exim",
    "vsftpd": r"vsftpd", "proftpd": r"proftpd",
}


def filas_csv(nombre, mincols):
    filas = []
    for i, l in enumerate(leer(nombre).splitlines(), 1):
        if not l.strip() or l.lstrip().startswith("#"):
            continue
        c = [x.strip() for x in re.split(r"[;,]", l)]
        if i == 1 and not re.match(r"\d+\.\d+\.\d+\.\d+$", c[0]):
            continue   # cabecera
        if len(c) < mincols:
            raise Falla(f"{nombre}, línea {i}: se esperaban {mincols} campos y hay {len(c)}.")
        filas.append(c)
    if not filas:
        raise Falla(f"{nombre} no tiene filas de datos.")
    return filas


def servicios():
    alcance_respetado()
    filas = filas_csv("servicios.csv", 4)
    vistos = {}
    for ip, puerto, prod, ver, *_ in filas:
        if not puerto.isdigit():
            raise Falla(f"servicios.csv: «{puerto}» no es un número de puerto.")
        vistos[(ip, int(puerto))] = (prod, ver)
    esper = {(s["ip"], s["puerto"]): s for s in EXP["servicios"]}
    for k in vistos:
        if k[0] in EXP["excluidos"]:
            raise Falla("servicios.csv incluye servicios del ERP excluido.")
        if k not in esper:
            raise Falla(f"servicios.csv: {k[0]}:{k[1]} no es un puerto abierto de un servidor del alcance.")
    falta = [f"{ip}:{p}" for (ip, p) in esper if (ip, p) not in vistos]
    if falta:
        raise Falla(f"Faltan {len(falta)} servicios en servicios.csv. Escanea TODOS los puertos TCP (-p-) "
                    "de cada servidor, no solo los 1000 más comunes.")
    for k, s in esper.items():
        prod, ver = vistos[k]
        if not re.search(PRODUCTOS[s["producto"]], prod.lower() + " " + ver.lower()):
            raise Falla(f"servicios.csv: el producto de {k[0]}:{k[1]} no es «{prod}». Identifica la versión "
                        "(nmap -sV o el saludo del servicio con ncat/curl).")
        if s["version"].lower() not in ver.lower():
            raise Falla(f"servicios.csv: la versión de {k[0]}:{k[1]} no es «{ver}». Copia la versión que anuncia el servicio.")
    return f"Inventario correcto: {len(esper)} servicios con producto y versión en {len(EXP['hosts'])} servidores."


# --- CVSS 3.1 ----------------------------------------------------------------

W = {
    "AV": {"N": 0.85, "A": 0.62, "L": 0.55, "P": 0.2},
    "AC": {"L": 0.77, "H": 0.44},
    "UI": {"N": 0.85, "R": 0.62},
    "CIA": {"H": 0.56, "L": 0.22, "N": 0.0},
    "E": {"X": 1, "H": 1, "F": 0.97, "P": 0.94, "U": 0.91},
    "RL": {"X": 1, "U": 1, "W": 0.97, "T": 0.96, "O": 0.95},
    "RC": {"X": 1, "C": 1, "R": 0.96, "U": 0.92},
}
BASE = ["AV", "AC", "PR", "UI", "S", "C", "I", "A"]
VALORES = {"AV": "NALP", "AC": "LH", "PR": "NLH", "UI": "NR", "S": "UC", "C": "NLH", "I": "NLH", "A": "NLH",
           "E": "XUPFH", "RL": "XOTWU", "RC": "XURC"}


def roundup(x):
    """Roundup de la especificación CVSS 3.1 (apéndice A), sin errores de coma flotante."""
    i = round(x * 100000)
    return i / 100000.0 if i % 10000 == 0 else (math.floor(i / 10000) + 1) / 10.0


def vector(v):
    v = v.strip()
    if not v.startswith("CVSS:3.1/"):
        raise Falla(f"«{v}» no es un vector CVSS 3.1: debe empezar por «CVSS:3.1/».")
    m = {}
    for par in v[9:].split("/"):
        if ":" not in par:
            raise Falla(f"Vector {v}: «{par}» no tiene la forma MÉTRICA:VALOR.")
        k, val = par.split(":", 1)
        if k not in VALORES:
            raise Falla(f"Vector {v}: la métrica «{k}» no es base ni temporal de CVSS 3.1.")
        if val not in VALORES[k]:
            raise Falla(f"Vector {v}: «{val}» no es un valor válido de {k}.")
        if k in m:
            raise Falla(f"Vector {v}: {k} aparece dos veces.")
        m[k] = val
    falta = [k for k in BASE if k not in m]
    if falta:
        raise Falla(f"Vector {v}: faltan métricas base ({', '.join(falta)}).")
    return m


def puntuar(m):
    s = m["S"]
    pr = {"N": 0.85, "L": 0.68 if s == "C" else 0.62, "H": 0.5 if s == "C" else 0.27}[m["PR"]]
    iss = 1 - (1 - W["CIA"][m["C"]]) * (1 - W["CIA"][m["I"]]) * (1 - W["CIA"][m["A"]])
    imp = 6.42 * iss if s == "U" else 7.52 * (iss - 0.029) - 3.25 * (iss - 0.02) ** 15
    exp = 8.22 * W["AV"][m["AV"]] * W["AC"][m["AC"]] * pr * W["UI"][m["UI"]]
    if imp <= 0:
        base = 0.0
    elif s == "U":
        base = roundup(min(imp + exp, 10))
    else:
        base = roundup(min(1.08 * (imp + exp), 10))
    temp = roundup(base * W["E"][m.get("E", "X")] * W["RL"][m.get("RL", "X")] * W["RC"][m.get("RC", "X")])
    return base, temp


def severidad(x):
    return "ninguna" if x == 0 else "baja" if x < 4 else "media" if x < 7 else "alta" if x < 9 else "critica"


SEVS = {"ninguna": "ninguna|ninguno", "baja": "baja|bajo", "media": "media|medio", "alta": "alta|alto",
        "critica": "critica|critico"}


def es_sev(texto, sev):
    return re.fullmatch(SEVS[sev], norm(texto)) is not None


# Restricciones que se deducen de los hechos del catálogo (y la razón).
TODO_H = {"AV": "N", "AC": "L", "PR": "N", "UI": "N", "S": "U", "C": "H", "I": "H", "A": "H"}
REGLAS = {
    "CVE-2019-15107": (TODO_H, "FH"),
    "CVE-2019-10149": (TODO_H, "FH"),
    "CVE-2011-2523": (TODO_H, "FH"),
    "CVE-2015-3306": (TODO_H, "FH"),
    "CVE-2016-6210": ({"AV": "N", "AC": "LH", "PR": "N", "UI": "N", "S": "U", "C": "LH", "I": "N", "A": "N"}, "PF"),
}
EXPLICA = {
    "AV": "se explota por red desde otra máquina (N)",
    "AC": "el catálogo indica si hacen falta condiciones fuera del control del atacante",
    "PR": "no hace falta ninguna cuenta (N)",
    "UI": "no interviene ningún usuario (N)",
    "S": "el impacto se queda en el propio servidor: no cruza a otro ámbito de seguridad (U)",
    "C": "revisa el impacto en la confidencialidad que describe el catálogo",
    "I": "revisa el impacto en la integridad que describe el catálogo",
    "A": "revisa el impacto en la disponibilidad que describe el catálogo",
}


def comprobar_vector(cve, v):
    m = vector(v)
    reglas, e_ok = REGLAS[cve]
    for k, ok in reglas.items():
        if m[k] not in ok:
            raise Falla(f"{cve}: {k}:{m[k]} no encaja con el catálogo; {EXPLICA[k]}.")
    for k in ("E", "RL", "RC"):
        if k not in m or m[k] == "X":
            raise Falla(f"{cve}: el informe pide también las métricas temporales; falta {k} en el vector.")
    if m["E"] not in e_ok:
        raise Falla(f"{cve}: E:{m['E']} no encaja con la madurez del exploit que describe el catálogo "
                    "(U no probado, P prueba de concepto, F funcional, H alto/fiable).")
    if m["RL"] != "O":
        raise Falla(f"{cve}: hay una versión corregida oficial del fabricante; RL debe reflejarlo.")
    if m["RC"] != "C":
        raise Falla(f"{cve}: el fabricante ha confirmado el fallo; RC debe reflejarlo.")
    return m


def hallazgos():
    filas = filas_csv("hallazgos.csv", 7)
    esper = {(h["ip"], h["puerto"]): h for h in EXP["hallazgos"]}
    vistos = {}
    for ip, puerto, cve, vec, base, temp, sev, *_ in filas:
        cve = cve.upper()
        if cve == "CVE-2024-6387":
            raise Falla("CVE-2024-6387 es un falso positivo: los servidores con OpenSSH 9.2p1 Debian-2+deb12u3 "
                        "ya llevan el parche (backport de Debian, DSA-5724-1). Comparar solo la versión upstream, "
                        "como hacen los escáneres automáticos, no basta: hay que verificar.")
        if cve == "CVE-2021-23017":
            raise Falla("CVE-2021-23017 afecta a nginx hasta 1.20.0; el servidor web tiene 1.22.1.")
        if cve == "CVE-2019-15107" and not any(h["cve"] == cve for h in EXP["hallazgos"]):
            raise Falla("CVE-2019-15107: la consola Webmin del servidor web no está en el rango afectado del catálogo.")
        if not puerto.isdigit() or (ip, int(puerto)) not in esper:
            raise Falla(f"hallazgos.csv: {ip}:{puerto} ({cve}) no es un servicio vulnerable según el catálogo. "
                        "Compara cada versión con las versiones afectadas, una por una.")
        h = esper[(ip, int(puerto))]
        if cve != h["cve"]:
            raise Falla(f"hallazgos.csv: {ip}:{puerto} ({h['producto']} {h['version']}) no corresponde a {cve}.")
        m = comprobar_vector(cve, vec)
        b, t = puntuar(m)
        try:
            bb, tt = float(base.replace(",", ".")), float(temp.replace(",", "."))
        except ValueError:
            raise Falla(f"{cve}: las puntuaciones deben ser números (por ejemplo 9.8).")
        if abs(bb - b) > 0.001:
            raise Falla(f"{cve}: con el vector {vec} la puntuación base es otra, no {base}. "
                        "Calcúlala con la calculadora 3.1 de FIRST o con las fórmulas.")
        if abs(tt - t) > 0.001:
            raise Falla(f"{cve}: con el vector {vec} la puntuación temporal es otra, no {temp}.")
        if not es_sev(sev, severidad(b)):
            raise Falla(f"{cve}: «{sev}» no es la calificación cualitativa de una puntuación base {b}.")
        vistos[(ip, int(puerto))] = (cve, vec.strip(), b, t)
    falta = [h for k, h in esper.items() if k not in vistos]
    if falta:
        raise Falla(f"Faltan {len(falta)} vulnerabilidades en hallazgos.csv. Revisa cada versión del inventario "
                    "contra el catálogo (fíjate en los rangos y las condiciones).")
    (Path("/var/log/lab-he01") / "hallazgos-ok.json").write_text(
        json.dumps({f"{k[0]}:{k[1]}": v for k, v in vistos.items()}))
    peor = max(v[2] for v in vistos.values())
    return (f"Hallazgos correctos: {len(vistos)} vulnerabilidades verificadas, la más grave con {peor}. "
            "Sin falsos positivos: la versión anunciada no basta, hay que leer rangos, condiciones y parches.")


# --- Informe -----------------------------------------------------------------

CAMPOS = ["Vector CVSS", "Valoración", "Riesgo", "Descripción", "Detalle", "Impacto", "Recomendación"]
CATALOGO = {c["cve"]: c for c in json.loads((A / "catalogo-vulnerabilidades.json").read_text())}


def informe():
    hallazgos()   # el informe se apoya en hallazgos.csv verificado
    vistos = json.loads(Path("/var/log/lab-he01/hallazgos-ok.json").read_text())
    t = leer("informe.md")
    partes = re.split(r"^#{1,3}\s+", t, flags=re.M)
    resumen = next((p for p in partes if norm(p).startswith("resumen ejecutivo")), None)
    if resumen is None:
        raise Falla("informe.md: falta la sección «Resumen ejecutivo» (encabezado de Markdown).")
    cuenta = {"critica": 0, "alta": 0, "media": 0, "baja": 0}
    for _, _, b, _ in vistos.values():
        cuenta[severidad(b)] += 1
    rn = norm(resumen)
    tot = re.search(r"^\s*total\s*:\s*(\d+)", rn, re.M)
    if not tot or int(tot.group(1)) != len(vistos):
        raise Falla(f"Resumen ejecutivo: falta «Total: N» con el número de vulnerabilidades del informe.")
    for sev, n in cuenta.items():
        mm = re.search(rf"^\s*(?:{SEVS[sev]})s?\s*:\s*(\d+)", rn, re.M)
        if not mm or int(mm.group(1)) != n:
            raise Falla(f"Resumen ejecutivo: falta la línea de vulnerabilidades de severidad {sev} "
                        "(«Críticas: N», «Altas: N», «Medias: N», «Bajas: N») o el número no cuadra.")
    if not re.search(r"alcance", rn) or not re.search(r"metodolog", rn):
        raise Falla("Resumen ejecutivo: menciona al menos la metodología y el alcance de la auditoría.")
    for clave, (cve, vec, b, tmp) in vistos.items():
        sec = next((p for p in partes if cve in p and not norm(p).startswith("resumen ejecutivo")), None)
        if sec is None:
            raise Falla(f"informe.md: falta la sección técnica de {cve} (un encabezado con un título y el CVE).")
        ns = norm(sec)
        for c in CAMPOS:
            if not re.search(rf"^\W*{norm(c)}[^:\n]*:", ns, re.M):
                raise Falla(f"informe.md, {cve}: falta el campo «{c}:».")
        txt = lambda k: re.search(rf"^\W*{norm(k)}[^:\n]*:\s*(.*)$", ns, re.M).group(1)
        if vec.lower() not in norm(sec).replace(" ", ""):
            raise Falla(f"informe.md, {cve}: el «Vector CVSS» debe ser el mismo de hallazgos.csv.")
        if f"{b}" not in txt("Valoración"):
            raise Falla(f"informe.md, {cve}: la «Valoración» debe incluir la puntuación base ({b}).")
        if not re.search(SEVS[severidad(b)], txt("Riesgo")):
            raise Falla(f"informe.md, {cve}: el «Riesgo» no coincide con la calificación de la puntuación base.")
        ip, puerto = clave.rsplit(":", 1)
        det = norm(sec)
        if ip not in det or puerto not in det:
            raise Falla(f"informe.md, {cve}: el «Detalle» debe decir dónde está ({ip}, puerto {puerto}) y la evidencia.")
        h = next(x for x in EXP["hallazgos"] if x["cve"] == cve)
        if h["version"].lower() not in det:
            raise Falla(f"informe.md, {cve}: incluye como evidencia la versión que anuncia el servicio.")
        if CATALOGO[cve]["version_corregida"].lower() not in txt("Recomendación"):
            raise Falla(f"informe.md, {cve}: la «Recomendación» debe indicar la versión corregida del catálogo.")
        if len(txt("Descripción").split()) < 6 or len(txt("Impacto").split()) < 6:
            raise Falla(f"informe.md, {cve}: desarrolla la «Descripción» y el «Impacto» (al menos una frase cada uno).")
    return (f"Informe correcto: resumen ejecutivo para la dirección y {len(vistos)} fichas técnicas con vector, "
            "valoración, riesgo, evidencia y recomendación.")


ACT = {"alcance": alcance, "descubrimiento": descubrimiento, "servicios": servicios,
       "hallazgos": hallazgos, "informe": informe}

if __name__ == "__main__":
    try:
        print(ACT[sys.argv[1]]())
    except Falla as e:
        print(e)
        sys.exit(1)
