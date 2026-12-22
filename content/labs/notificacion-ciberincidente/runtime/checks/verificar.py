#!/usr/bin/env python3
"""Comprobaciones del laboratorio «Notificar un ciberincidente» (IC05).

  python3 verificar.py <actividad>

Compara las entregas de /root/notificacion con los valores que se derivan de
los registros de este intento (/var/log/lab-ic05/esperado.json) y con las
tablas de la Guía nacional de notificación y gestión de ciberincidentes.
La última línea es el mensaje para el alumno.
"""
import json
import re
import sys
import unicodedata
from datetime import datetime
from pathlib import Path

N = Path("/root/notificacion")
EXP = json.loads(Path("/var/log/lab-ic05/esperado.json").read_text())
NIVELES = ["sin impacto", "bajo", "medio", "alto", "muy alto", "critico"]


class Falla(Exception):
    pass


def norm(s):
    s = unicodedata.normalize("NFD", s.strip().lower())
    return "".join(c for c in s if unicodedata.category(c) != "Mn").replace("_", " ")


def leer(nombre):
    p = N / nombre
    if not p.is_file():
        raise Falla(f"No existe {p}.")
    return p.read_text(errors="replace")


def campo(txt, k, fich):
    m = re.search(rf"^\s*{k}\s*:\s*(.+?)\s*$", txt, re.M | re.I)
    if not m:
        raise Falla(f"Falta la línea «{k}: …» en {fich}.")
    return m.group(1)


def nivel(v, que):
    n = norm(v)
    if n not in NIVELES:
        raise Falla(f"{que}: «{v}» no es un nivel de la Guía (bajo, medio, alto, muy alto, crítico).")
    return n


def si(v):
    return norm(v) in ("si", "s", "yes")


def fecha(v):
    v = v.strip().replace("T", " ")
    for f in ("%Y-%m-%d %H:%M", "%Y-%m-%d %H:%M:%S", "%d/%m/%Y %H:%M"):
        try:
            return datetime.strptime(v[:19] if f.endswith("%S") else v[:16], f).strftime("%Y-%m-%d %H:%M")
        except ValueError:
            pass
    return None


# --- 1. Valoración -------------------------------------------------------------
def valoracion():
    t = leer("valoracion.txt")
    p = nivel(campo(t, "PELIGROSIDAD", "valoracion.txt"), "PELIGROSIDAD")
    if p != norm(EXP["peligrosidad"]):
        raise Falla("PELIGROSIDAD no es correcta. Clasifica cada hecho con la Tabla 3 (phishing, cuenta con privilegios, "
                    "acceso a información, cifrado por ransomware…), mira su nivel en la Tabla 4 y quédate con el mayor.")
    i = nivel(campo(t, "IMPACTO", "valoracion.txt"), "IMPACTO")
    if i != norm(EXP["impacto"]):
        raise Falla("IMPACTO no es correcto. Calcula cada criterio de la Tabla 5 (porcentaje de sistemas afectados, horas de "
                    "interrupción y usuarios, jornadas-persona) y quédate con el nivel más alto que se alcance.")
    n = nivel(campo(t, "NIVEL_NOTIFICACION", "valoracion.txt"), "NIVEL_NOTIFICACION")
    if n != norm(EXP["nivel"]):
        raise Falla("NIVEL_NOTIFICACION no es correcto: las tablas de reporte se consultan con el mayor entre peligrosidad e impacto.")
    if not si(campo(t, "OBLIGATORIA", "valoracion.txt")):
        raise Falla("OBLIGATORIA no es correcto: la ATD está sujeta al ENS y el nivel es alto o superior.")
    return (f"Valoración correcta: peligrosidad {EXP['peligrosidad']}, impacto {EXP['impacto']} "
            f"({EXP['pct']:.1f} % de sistemas, {EXP['horas']} h de interrupción, {EXP['jp']:.1f} jornadas-persona); notificación obligatoria.")


# --- 2. Destinatarios -------------------------------------------------------------
def destinatarios():
    t = leer("destinatarios.txt")
    c = norm(campo(t, "CSIRT", "destinatarios.txt"))
    if "ccn" not in c:
        raise Falla("CSIRT no es correcto: la ATD es un organismo público; su CSIRT de referencia no es el de empresas y ciudadanos.")
    if "incibe" in c:
        raise Falla("CSIRT: se notifica a un único CSIRT de referencia, que actúa como ventanilla única.")
    org = norm(campo(t, "ORGANISMOS", "destinatarios.txt"))
    if "aepd" not in org:
        raise Falla("ORGANISMOS: falta la autoridad a la que la ventanilla única traslada una brecha de datos personales.")
    for k, porque in (("cnpic", "no es una infraestructura crítica"), ("esp-def", "no afecta a la Defensa Nacional"), ("esp def", "no afecta a la Defensa Nacional")):
        if k in org:
            raise Falla(f"ORGANISMOS: sobra {k.upper()}: la ATD {porque}.")
    i = norm(campo(t, "INTERNO", "destinatarios.txt"))
    if "responsable de seguridad" not in i:
        raise Falla("INTERNO: falta el Responsable de Seguridad del ENS, que decide y coordina la notificación.")
    if "dpd" not in i and "delegado de proteccion de datos" not in i:
        raise Falla("INTERNO: falta el Delegado de Protección de Datos: hay datos personales.")
    if not si(campo(t, "AFECTADOS", "destinatarios.txt")):
        raise Falla("AFECTADOS: la salida de DNI, domicilios y expedientes supone un alto riesgo para los ciudadanos (art. 34 del RGPD).")
    return "Destinatarios correctos: CCN-CERT como ventanilla única, que traslada a la AEPD; Responsable de Seguridad y DPD; comunicación a los afectados."


# --- 3. Plazos ----------------------------------------------------------------------
def plazos():
    t = leer("plazos.txt")
    ini = campo(t, "INICIAL", "plazos.txt")
    if fecha(ini) != EXP["inicial"]:
        raise Falla("INICIAL: usa la fecha y hora en que se envió la notificación inicial (caso.txt), AAAA-MM-DD HH:MM.")
    for k in ("INTERMEDIA", "FINAL"):
        v = campo(t, k, "plazos.txt")
        if EXP[k.lower()] is None:
            if fecha(v) or "no" not in norm(v):
                raise Falla(f"{k}: con este nivel la Tabla 7 no exige notificación {k.lower()} (escribe «no requerida»).")
        elif fecha(v) != EXP[k.lower()]:
            raise Falla(f"{k} no es correcta: la Tabla 7 da el plazo para este nivel y cuenta desde la notificación INICIAL (AAAA-MM-DD HH:MM).")
    d = campo(t, "CIERRE_SIN_RESPUESTA_DIAS", "plazos.txt")
    if not d.strip().isdigit() or int(d) != EXP["cierre_dias"]:
        raise Falla("CIERRE_SIN_RESPUESTA_DIAS no es correcto: consulta la Tabla 9 con el nivel de notificación.")
    a = campo(t, "ASUNTO_SEGUIMIENTO", "plazos.txt")
    if EXP["ticket"] not in a:
        raise Falla("ASUNTO_SEGUIMIENTO debe llevar el identificador que asignó el CSIRT, exactamente como aparece en su correo.")
    return "Plazos correctos según las Tablas 7 y 9, y el identificador del CSIRT se mantiene en el asunto."


# --- 4. Formulario --------------------------------------------------------------------
CAMPOS = ["asunto", "ose_psd", "sector", "fecha_incidente", "fecha_deteccion", "descripcion", "recursos_afectados",
          "origen", "taxonomia", "peligrosidad", "impacto", "impacto_transfronterizo", "plan_accion", "afectacion",
          "medios_resolucion", "impacto_economico", "extension_geografica", "danos_reputacionales", "adjuntos",
          "regulacion_afectada", "requerimiento_fcse"]


def texto(v):
    return " ".join(map(str, v)) if isinstance(v, list) else str(v)


def formulario():
    try:
        d = json.loads(leer("formulario.json"))
    except ValueError as e:
        raise Falla(f"formulario.json no es JSON válido: {e}")
    if not isinstance(d, dict):
        raise Falla("formulario.json debe ser un objeto con un campo por dato de la Tabla 6.")
    faltan = [c for c in CAMPOS if c not in d]
    if faltan:
        raise Falla(f"Faltan campos de la Tabla 6: {', '.join(faltan)}.")
    if EXP["ticket"] not in texto(d["asunto"]):
        raise Falla("asunto: incluye el identificador del CSIRT tal cual (el formulario completo se envía ya con el incidente abierto).")
    if fecha(texto(d["fecha_incidente"])) not in EXP["fecha_incidente"]:
        raise Falla("fecha_incidente: es el inicio del incidente según los eventos (el engaño o el primer acceso del atacante), no la detección.")
    if fecha(texto(d["fecha_deteccion"])) != EXP["fecha_deteccion"]:
        raise Falla("fecha_deteccion: es la primera alerta que vio el SOC («alerta»: true).")
    rec = texto(d["recursos_afectados"]).upper()
    faltan = [h for h in EXP["afectados"] if not re.search(rf"\b{re.escape(h)}\b", rec)]
    if faltan:
        raise Falla(f"recursos_afectados: faltan {len(faltan)} equipos afectados según el EDR (p. ej. {faltan[0]}).")
    if EXP["atacante"] not in texto(d["origen"]):
        raise Falla("origen: incluye la dirección IP desde la que entró el atacante.")
    tx = norm(texto(d["taxonomia"]))
    for k, nombre in (("modificacion no autorizada", "el cifrado por ransomware"), ("acceso no autorizado", "la salida de la base de expedientes")):
        if k not in tx:
            raise Falla(f"taxonomia: falta el tipo de la Tabla 3 que corresponde a {nombre}.")
    if norm(texto(d["peligrosidad"])) != norm(EXP["peligrosidad"]) or norm(texto(d["impacto"])) != norm(EXP["impacto"]):
        raise Falla("peligrosidad e impacto del formulario deben coincidir con tu valoración correcta.")
    if norm(texto(d["impacto_transfronterizo"])) not in ("no", "false"):
        raise Falla("impacto_transfronterizo: el ámbito de la ATD es una comunidad autónoma; que el atacante esté fuera no lo hace transfronterizo.")
    reg = norm(texto(d["regulacion_afectada"]))
    if not (re.search(r"\bens\b", reg) or "esquema nacional" in reg) or "rgpd" not in reg:
        raise Falla("regulacion_afectada: incluye el ENS (organismo público) y el RGPD (datos personales).")
    vacios = [c for c in CAMPOS if len(texto(d[c]).strip()) < 2]
    if vacios:
        raise Falla(f"Campos de la Tabla 6 vacíos: {', '.join(vacios)}. Cada dato se rellena con su contenido real.")
    for c, n in (("descripcion", 5), ("plan_accion", 3)):
        if len(re.findall(r"\w+", texto(d[c]))) < n:
            raise Falla(f"{c}: descríbelo con al menos {n} palabras (qué ha pasado / qué se hace), no con una etiqueta.")
    return "Formulario completo y coherente con los registros (Tabla 6 de la Guía)."


# --- 5. Comunicado a los afectados ---------------------------------------------------------
def comunicado():
    t = leer("comunicado-afectados.md")
    low = norm(t)
    req = [("dpd@atd.example", "los datos de contacto del Delegado de Protección de Datos (dpd@atd.example)"),
           ("naturaleza|que ha ocurrido|que ha pasado", "qué ha ocurrido (naturaleza de la violación)"),
           ("consecuencia", "las consecuencias probables"),
           ("medida", "las medidas adoptadas y las recomendadas a los afectados")]
    for pat, que in req:
        if not re.search(pat, low):
            raise Falla(f"El comunicado debe incluir {que} (art. 34 del RGPD).")
    if not re.search(r"\bdni\b|documento de identidad", low):
        raise Falla("Di qué datos se han visto afectados (DNI, nombre, domicilio, expediente): el afectado necesita saberlo para protegerse.")
    fugas = []
    if re.search(r"\b(srv|pc)-[a-z]+-\d+", low):
        fugas.append("nombres de equipos")
    if EXP["atacante"] in t or re.search(r"\b(10|172\.(1[6-9]|2\d|3[01])|192\.168)\.\d+\.\d+", t):
        fugas.append("direcciones IP")
    if "adm.sistemas" in low:
        fugas.append("cuentas internas")
    if fugas:
        raise Falla(f"El comunicado va a la ciudadanía y revela {', '.join(fugas)}: lenguaje claro y nada que ayude a un atacante.")
    if len(t.split()) < 80:
        raise Falla("El comunicado es demasiado breve: explica con claridad lo ocurrido, sus riesgos y qué hacer.")
    if len(set(re.findall(r"\w+", low))) < 50:
        raise Falla("El comunicado repite las mismas palabras: redáctalo con frases propias, claras y completas para el ciudadano.")
    return "Comunicado correcto: contenido del art. 34 del RGPD, lenguaje claro y sin detalles técnicos internos."


ACT = {"valoracion": valoracion, "destinatarios": destinatarios, "plazos": plazos, "formulario": formulario, "comunicado": comunicado}


def main():
    act = sys.argv[1] if len(sys.argv) > 1 else ""
    if act not in ACT:
        print(f"Actividad desconocida: {act}")
        sys.exit(2)
    try:
        print(ACT[act]())
    except Falla as e:
        print(str(e))
        sys.exit(1)


if __name__ == "__main__":
    main()
