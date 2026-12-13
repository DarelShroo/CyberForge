#!/usr/bin/env python3
"""Comprobaciones del laboratorio «Del registro al tablero» (IC07).

  python3 verificar.py <actividad>

Compara el patrón grok (con líneas de prueba ocultas), el índice, los
contadores, el histograma y la correlación con lo esperado (esperado.json,
generado con los mismos eventos que el registro). La última línea es el
mensaje para el alumno.
"""
import json
import re
import subprocess
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import grok  # noqa: E402

ESTADO = Path("/var/log/lab-ic07")
SIEM = Path("/root/siem")
REF = json.loads((ESTADO / "esperado.json").read_text())
CAMPOS = ["fecha", "maquina", "sid", "mensaje", "protocolo", "ip_origen", "puerto_origen", "ip_destino", "puerto_destino"]


class Falla(Exception):
    pass


def intactos():
    if subprocess.run(["sha256sum", "--quiet", "-c", str(ESTADO / "originales.sha256")], capture_output=True).returncode:
        raise Falla("El registro central /var/log/central/snort.log ha cambiado: es la fuente, no se modifica. Reinicia el laboratorio.")


def norm(v):
    if v is None or v == "":
        return None
    return str(v).strip()


def campo(f, k):
    m = re.search(rf"^\s*{k}\s*:\s*(.+?)\s*$", f.read_text(errors="replace"), re.M | re.I) if f.is_file() else None
    if not m:
        raise Falla(f"Falta la línea «{k}: …» en {f}.")
    return m.group(1).strip()


def grok_():
    intactos()
    f = SIEM / "snort.grok"
    if not f.is_file():
        raise Falla(f"No existe {f}: escribe ahí el patrón grok, en una sola línea.")
    try:
        patron = grok.leer_patron(f)
        res = grok.capturar(patron, [p["linea"] for p in REF["pruebas"]])
    except grok.ErrorGrok as e:
        raise Falla(f"El patrón no es válido: {e}")
    for p, r in zip(REF["pruebas"], res):
        if r.get("_grokparsefailure"):
            pista = ""
            if "%{WORD:maquina}" in patron.replace(" ", ""):
                pista = " (¿WORD para la máquina? No admite guiones ni puntos: usa HOSTNAME o NOTSPACE.)"
            elif "{ICMP}" in p["linea"]:
                pista = " (las alertas ICMP no llevan puertos: hazlos opcionales con (?::%{INT:puerto_origen})?)"
            raise Falla(f"El patrón no encaja con: {p['linea']}{pista}")
        for k in CAMPOS:
            if norm(r.get(k)) != norm(p["campos"][k]):
                extra = " (las alertas ICMP no llevan puertos: hazlos opcionales con (?::%{INT:puerto_origen})?)" if p["campos"]["protocolo"] == "ICMP" else ""
                raise Falla(f"Campo «{k}» incorrecto en «{p['linea']}»: sale {r.get(k)!r}, debería ser {p['campos'][k]!r}.{extra}")
    print("Patrón validado con líneas de otras sondas")
    return "Correcto: el patrón extrae los nueve campos en alertas TCP e ICMP de cualquier sonda."


def tupla(d, con_ts=True):
    return tuple(norm(d.get(k)) for k in CAMPOS + (["@timestamp"] if con_ts else []))


def indice():
    intactos()
    f = SIEM / "indice.ndjson"
    if not f.is_file():
        raise Falla(f"No existe {f}: un documento JSON por línea, uno por alerta.")
    docs = []
    for n, l in enumerate(f.read_text(errors="replace").splitlines(), 1):
        if l.strip():
            try:
                docs.append(json.loads(l))
            except json.JSONDecodeError:
                raise Falla(f"La línea {n} de indice.ndjson no es JSON válido.")
    if any(d.get("_grokparsefailure") for d in docs) or len(docs) == REF["lineas"]:
        raise Falla("El índice incluye las líneas que no son alertas (_grokparsefailure): Logstash las descartaría o etiquetaría; aquí, fuera.")
    if len(docs) != len(REF["docs"]):
        raise Falla(f"El índice tiene {len(docs)} documentos y el registro tiene {len(REF['docs'])} alertas.")
    if any("@timestamp" not in d for d in docs):
        raise Falla("Falta @timestamp en los documentos: conviértelo desde «fecha» con el año (2026), en formato ISO 8601 (AAAA-MM-DDTHH:MM:SS), como el filtro date de Logstash.")
    ts = [str(d["@timestamp"]) for d in docs]
    if any(not re.match(r"2026-\d\d-\d\dT\d\d:\d\d:\d\d", t) for t in ts):
        raise Falla("@timestamp debe ser ISO 8601 con el año 2026, por ejemplo 2026-12-12T10:21:05.")
    for d in docs:
        d["@timestamp"] = str(d["@timestamp"])[:19]
    esperado = sorted(tupla(d) for d in REF["docs"])
    if sorted(tupla(d) for d in docs) != esperado:
        if sorted(tupla(d, False) for d in docs) == sorted(tupla(d, False) for d in REF["docs"]):
            raise Falla("Los campos están bien, pero algún @timestamp no corresponde a su «fecha».")
        raise Falla("Algún documento no coincide con su alerta: revisa los campos (nombres exactos de la actividad 1) y que no falte ni sobre ninguna.")
    print(f"{len(docs)} documentos indexados")
    return "Correcto: índice con una alerta por documento, campos normalizados y @timestamp ISO."


def contadores():
    intactos()
    f = SIEM / "tablero.txt"
    for k, v in REF["contadores"].items():
        if campo(f, k) != str(v):
            pistas = {"PING_INTERNA": "pings cuyo origen es 10.10.0.0/16 o 172.16.10.0/24",
                      "PING_EXTERNA": "pings cuyo origen es cualquier otra red",
                      "SSH_TOTAL": "alertas de intento SSH de las tres sondas",
                      "PHPMYADMIN_TOTAL": "alertas de acceso a phpMyAdmin"}
            raise Falla(f"{k} no es correcto: cuenta las {pistas[k]}.")
    print("Contadores del tablero correctos")
    return "Correcto: los cuatro contadores del tablero multipunto."


def histograma():
    intactos()
    f = SIEM / "ssh-histograma.csv"
    if not f.is_file():
        raise Falla(f"No existe {f}: líneas «HH:MM,intentos» por intervalos de 10 minutos.")
    hist = {}
    for l in f.read_text(errors="replace").splitlines():
        l = l.strip()
        if not l or l.lower().startswith("intervalo"):
            continue
        m = re.fullmatch(r"(\d\d:\d\d)\s*[,;]\s*(\d+)", l)
        if not m:
            raise Falla(f"Línea con formato incorrecto en el histograma: «{l}» (esperado HH:MM,N).")
        if int(m.group(2)):
            hist[m.group(1)] = int(m.group(2))
    if hist != REF["histograma"]:
        if sum(hist.values()) != sum(REF["histograma"].values()):
            raise Falla(f"El histograma suma {sum(hist.values())} intentos y hay {sum(REF['histograma'].values())} alertas SSH.")
        raise Falla("Los intervalos no son correctos: cada alerta va al intervalo de 10 minutos que la contiene (10:21:05 → 10:20).")
    print("Histograma correcto")
    return "Correcto: intentos SSH por intervalos de 10 minutos, como el histograma de fechas de Kibana."


def correlacion():
    intactos()
    f = SIEM / "correlacion.txt"
    ips = {x.strip() for x in campo(f, "ALERTA_CORRELADA").split(",") if x.strip()}
    if ips != set(REF["correlacion"]):
        if "203.0.113.99" in ips:
            raise Falla("203.0.113.99 hace una ráfaga SSH, pero no accede después a phpMyAdmin: la regla exige las dos cosas.")
        if "198.51.100.9" in ips:
            raise Falla("198.51.100.9 accede a phpMyAdmin, pero sus intentos SSH están espaciados: nunca llega a 10 en 5 minutos.")
        raise Falla("ALERTA_CORRELADA no es correcta: busca el origen con 10 o más intentos SSH en 5 minutos y, después, un acceso a phpMyAdmin.")
    sondas = {x.strip() for x in campo(f, "SONDAS").split(",") if x.strip()}
    if sondas != set(REF["sondas"]):
        raise Falla("SONDAS no es correcto: ¿qué sondas registran alguna alerta de ese origen? Es la ventaja de centralizar.")
    if campo(f, "MAX_SSH_5MIN") != str(REF["max5"]):
        raise Falla("MAX_SSH_5MIN no es correcto: el mayor número de intentos SSH de ese origen dentro de una ventana de 5 minutos.")
    print("Correlación multipunto correcta")
    return "Correcto: la fuerza bruta en la DMZ, seguida de phpMyAdmin y vista también en la VPN, solo aparece al correlacionar las sondas."


ACT = {"grok": grok_, "indice": indice, "contadores": contadores, "histograma": histograma, "correlacion": correlacion}

if __name__ == "__main__":
    try:
        print(ACT[sys.argv[1]]())
    except Falla as e:
        print(e)
        sys.exit(1)
