#!/usr/bin/env python3
"""Comprobaciones del laboratorio «La primera semana del analista» (IC02).

  python3 verificar.py <actividad>

Compara la clasificación, los hallazgos y los cálculos de /root/caso con lo
que contienen de verdad los ficheros generados al preparar el escenario
(/var/log/lab-ic02) y comprueba que los originales siguen intactos. La
última línea es el mensaje para el alumno.
"""
import csv
import json
import re
import subprocess
import sys
import unicodedata
from pathlib import Path

CASO = Path("/root/caso")
ESTADO = Path("/var/log/lab-ic02")
INFORME = CASO / "informe.txt"


class Falla(Exception):
    pass


def norm(s):
    s = "".join(c for c in unicodedata.normalize("NFD", s) if unicodedata.category(c) != "Mn")
    return re.sub(r"\s+", " ", s.lower().replace("&", "&")).strip(" .")


def intactos():
    r = subprocess.run(["sha256sum", "--quiet", "-c", str(ESTADO / "originales.sha256")], capture_output=True, text=True)
    if r.returncode:
        raise Falla("Algún fichero original del escenario ha cambiado: trabaja sobre copias. Reinicia el laboratorio.")


def campo(k, que):
    if not INFORME.is_file():
        raise Falla(f"No existe {INFORME}: escribe ahí los hallazgos, una línea «CLAVE: valor».")
    m = re.search(rf"^\s*{k}\s*:\s*(.+?)\s*$", INFORME.read_text(errors="replace"), re.M | re.I)
    if not m:
        raise Falla(f"Falta la línea «{k}: …» en el informe ({que}).")
    return m.group(1)


CLAVE = {
    "E01": ("contenido abusivo", "spam"),
    "E02": ("contenido danino", "servidor c&c"),
    "E03": ("intrusion", "compromiso de cuenta sin privilegios"),
    "E04": ("intento de intrusion", "intento de acceso con vulneracion de credenciales"),
    "E05": ("compromiso de la informacion", "modificacion no autorizada de informacion"),
    "E06": ("disponibilidad", "ddos"),
    "E07": ("fraude", "phishing"),
    "E08": ("intrusion", "robo"),
    "E09": ("vulnerabilidad", "servicios con acceso potencial no deseado"),
    "E10": ("contenido danino", "distribucion de malware"),
}


def taxonomia():
    intactos()
    f = CASO / "clasificacion.csv"
    if not f.is_file():
        raise Falla("No existe /root/caso/clasificacion.csv: una línea por evento «E01;Clasificación;Tipo de incidente».")
    vistos, mal_c, mal_t = {}, [], []
    for fila in csv.reader(f.read_text(errors="replace").splitlines(), delimiter=";"):
        if len(fila) >= 3 and re.fullmatch(r"E\d\d", fila[0].strip().upper()):
            vistos[fila[0].strip().upper()] = (norm(fila[1]), norm(fila[2]))
    for e, (c, t) in CLAVE.items():
        if e not in vistos:
            raise Falla(f"Falta {e} en clasificacion.csv (formato «{e};Clasificación;Tipo»).")
        vc, vt = vistos[e]
        if vc != c:
            mal_c.append(e)
        elif vt != t:
            mal_t.append(e)
    if mal_c:
        raise Falla(f"Clasificación incorrecta en {len(mal_c)} eventos (el primero: {mal_c[0]}). Usa los nombres de /root/taxonomia.txt: ¿el incidente ya ha comprometido algo, solo lo intenta, o es una debilidad?")
    if mal_t:
        raise Falla(f"La clasificación es correcta pero el tipo no en {len(mal_t)} eventos (el primero: {mal_t[0]}). Copia el tipo tal como aparece en /root/taxonomia.txt.")
    print("Diez eventos clasificados")
    return "Correcto: eventos clasificados con la taxonomía de referencia (clasificación y tipo)."


def escaneo():
    intactos()
    ref = json.loads((ESTADO / "escaneo.json").read_text())
    if campo("IP_ESCANER", "origen del escaneo") != ref["ip"]:
        raise Falla("IP_ESCANER no es correcta: busca la dirección con cientos de peticiones a rutas que no existen (404) en poco tiempo. Googlebot es un rastreador legítimo.")
    if "nikto" not in campo("HERRAMIENTA", "herramienta usada").lower():
        raise Falla("HERRAMIENTA no es correcta: el User-Agent la delata.")
    try:
        n = int(campo("PETICIONES", "peticiones de esa IP"))
    except ValueError:
        raise Falla("PETICIONES debe ser un número.")
    if n != ref["peticiones"]:
        raise Falla("PETICIONES no es correcto: cuenta las líneas del registro con esa IP (grep -c).")
    if norm(campo("TIPO_INDICIO", "precursor o indicador")) != "precursor":
        raise Falla("TIPO_INDICIO no es correcto: un escaneo anuncia un posible ataque futuro; ¿es precursor o indicador?")
    if norm(campo("CATEGORIA", "clasificación en la taxonomía")) != "obtencion de informacion":
        raise Falla("CATEGORIA no es correcta: busca el escaneo de redes en la taxonomía.")
    print(f"{n} peticiones del escáner")
    return "Correcto: escaneo de vulnerabilidades detectado y clasificado como precursor."


def metadatos():
    intactos()
    nombres = norm(campo("NOMBRES", "nombres de empleados en los metadatos"))
    if not ("marta ibanez" in nombres and "javier garcia" in nombres):
        raise Falla("NOMBRES no es correcto: hay dos nombres de empleados en los metadatos (Author en los PDF; creator y lastModifiedBy en el DOCX).")
    if campo("USUARIO_INTERNO", "nombre de usuario del dominio").lower() != "jgarcia":
        raise Falla("USUARIO_INTERNO no es correcto: un DOCX guarda en docProps/core.xml quién lo creó.")
    if campo("SERVIDOR_INTERNO", "servidor de la red interna").upper().strip("\\") != "SRV-FICH01":
        raise Falla("SERVIDOR_INTERNO no es correcto: uno de los títulos es una ruta UNC (\\\\servidor\\recurso\\…).")
    sw = campo("SOFTWARE_SIN_SOPORTE", "versiones sin soporte del fabricante")
    if not ("2013" in sw and "6.4" in sw):
        raise Falla("SOFTWARE_SIN_SOPORTE no es correcto: hay dos versiones de software ofimático que ya no reciben parches (Creator y Producer).")
    print("Metadatos revisados")
    return "Correcto: la web publica nombres, un usuario y un servidor internos y versiones sin soporte: hay que limpiar los metadatos antes de publicar."


def num(v):
    return float(str(v).replace(",", "."))


def riesgos():
    intactos()
    filas = list(csv.DictReader((CASO / "activos.csv").read_text().splitlines(), delimiter=";"))
    calc = {(r["activo"], r["amenaza"]): (num(r["valor"]) * num(r["degradacion"]) / 100, num(r["valor"]) * num(r["degradacion"]) / 100 * num(r["frecuencia"])) for r in filas}
    f = CASO / "riesgos.csv"
    if not f.is_file():
        raise Falla("No existe /root/caso/riesgos.csv: «activo;amenaza;impacto;riesgo», una fila por cada fila de activos.csv.")
    vistos = {}
    for fila in csv.reader(f.read_text(errors="replace").splitlines(), delimiter=";"):
        if len(fila) >= 4:
            try:
                vistos[(fila[0].strip(), fila[1].strip())] = (num(fila[2]), num(fila[3]))
            except ValueError:
                continue
    for k, (imp, rie) in calc.items():
        if k not in vistos:
            raise Falla(f"Falta en riesgos.csv la fila de «{k[0]} / {k[1]}» (copia activo y amenaza tal cual).")
        if abs(vistos[k][0] - imp) > 0.01:
            raise Falla(f"Impacto incorrecto en «{k[0]} / {k[1]}»: impacto = valor × degradación / 100.")
        if abs(vistos[k][1] - rie) > 0.01:
            raise Falla(f"Riesgo incorrecto en «{k[0]} / {k[1]}»: riesgo = impacto × frecuencia.")
    top = max(calc, key=lambda k: calc[k][1])
    if norm(campo("RIESGO_MAX_ACTIVO", "activo con el mayor riesgo")) != norm(top[0]) or norm(campo("RIESGO_MAX_AMENAZA", "amenaza de ese riesgo")) != norm(top[1]):
        raise Falla("RIESGO_MAX_ACTIVO / RIESGO_MAX_AMENAZA no son correctos: ordena riesgos.csv por la columna de riesgo.")
    if abs(num(campo("RIESGO_MAX", "valor del mayor riesgo")) - calc[top][1]) > 0.01:
        raise Falla("RIESGO_MAX no es correcto.")
    s = {(r["activo"], r["amenaza"]): r for r in csv.DictReader((CASO / "salvaguardas.csv").read_text().splitlines(), delimiter=";")}[top]
    v = num(next(r["valor"] for r in filas if (r["activo"], r["amenaza"]) == top))
    resid = v * num(s["nueva_degradacion"]) / 100 * num(s["nueva_frecuencia"])
    if abs(num(campo("RIESGO_RESIDUAL", "riesgo del mayor tras su salvaguarda")) - resid) > 0.01:
        raise Falla("RIESGO_RESIDUAL no es correcto: repite el cálculo con la degradación y la frecuencia que deja la salvaguarda.")
    print(f"Mayor riesgo {calc[top][1]:.2f}; residual {resid:.2f}")
    return "Correcto: riesgos calculados, priorizados y reducidos con salvaguardas."


ACT = {f.__name__: f for f in (taxonomia, escaneo, metadatos, riesgos)}

if __name__ == "__main__":
    try:
        print(ACT[sys.argv[1]]())
    except Falla as e:
        print(e)
        sys.exit(1)
