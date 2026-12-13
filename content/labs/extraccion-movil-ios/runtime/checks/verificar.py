#!/usr/bin/env python3
"""Comprobaciones del laboratorio «El iPhone del empleado» (AFI02).

  python3 verificar.py <actividad>

Compara lo que entrega el alumno en /root/caso con las huellas guardadas al
preparar el escenario (/var/log/lab-afi02) y comprueba que la extracción
original sigue intacta. La última línea es el mensaje para el alumno.
"""
import hashlib
import json
import re
import sys
from pathlib import Path

CASO = Path("/root/caso")
ESTADO = Path("/var/log/lab-afi02")
INFORME = CASO / "informe.txt"


class Falla(Exception):
    pass


def sha256(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def intacta():
    for p, h in json.loads((ESTADO / "hashes.json").read_text()).items():
        if not Path(p).is_file() or sha256(p) != h:
            raise Falla(f"La extracción original ha cambiado ({p}): abrir una base SQLite en modo escritura puede modificarla. "
                        "Reinicia el laboratorio y usa sqlite3 -readonly o trabaja sobre una copia.")


def campo(k, que):
    if not INFORME.is_file():
        raise Falla(f"No existe {INFORME}: escribe ahí tus hallazgos, una línea «CLAVE: valor» por hallazgo.")
    m = re.search(rf"^\s*{k}\s*:\s*(.+?)\s*$", INFORME.read_text(errors="replace"), re.M | re.I)
    if not m:
        raise Falla(f"Falta la línea «{k}: …» en el informe ({que}).")
    return m.group(1)


def tel(v):
    return re.sub(r"[\s.\-()]", "", v)


def integridad():
    intacta()
    f = CASO / "hashes.sha256"
    if not f.is_file():
        raise Falla(f"No existe {f}: calcula el SHA-256 de todos los ficheros de la extracción (find … -type f -exec sha256sum {{}} +).")
    texto = f.read_text()
    esperados = json.loads((ESTADO / "hashes.json").read_text())
    vistos = {}
    for linea in texto.splitlines():
        m = re.match(r"^([0-9a-f]{64})\s+\*?(.+)$", linea.strip())
        if m:
            vistos[m.group(2)] = m.group(1)
    for p, h in esperados.items():
        cand = [v for k, v in vistos.items() if k == p or (not k.startswith("/") and p.endswith("/" + k.lstrip("./")))]
        if not cand:
            raise Falla(f"Al fichero de huellas le falta {p.split('/movil/')[1]}: deben estar todos los ficheros de la extracción.")
        if cand[0] != h:
            raise Falla(f"La huella de {p.split('/movil/')[1]} no es la del fichero original.")
    print(f"{len(esperados)} ficheros con su SHA-256")
    return "Correcto: huellas SHA-256 de toda la extracción, que sigue intacta."


def dispositivo():
    intacta()
    if tel(campo("TELEFONO", "número de la línea del iPhone")) not in ("+34612345678", "612345678", "0034612345678"):
        raise Falla("TELEFONO no es el número del iPhone: búscalo en Info.plist de la copia («Phone Number»).")
    if campo("IMEI", "identificador del terminal") != "356938035643809":
        raise Falla("IMEI no es correcto: también está en Info.plist.")
    if not re.search(r"iphone\s*11|iphone12,1", campo("MODELO", "modelo del terminal"), re.I):
        raise Falla("MODELO no es correcto: «Product Type» es el identificador interno y «Product Name» el comercial.")
    print("Identificación del terminal correcta")
    return "Correcto: terminal identificado (número, IMEI y modelo)."


def mensajes():
    intacta()
    if tel(campo("CONTACTO", "número al que se enviaron los planos")) not in ("+34699001122", "699001122", "0034699001122"):
        raise Falla("CONTACTO no es el número que recibió los planos: cruza message (is_from_me = 1) con handle, y el adjunto con message_attachment_join.")
    if not re.search(r"javier\s+soto|rivalia", campo("NOMBRE", "a quién pertenece ese número"), re.I):
        raise Falla("NOMBRE no corresponde a ese número: búscalo en AddressBook.sqlitedb (ABMultiValue.value → ABPerson).")
    if not re.match(r"2026-12-03[ T]21:14:09", campo("ENVIO", "fecha y hora UTC del envío de los planos")):
        raise Falla("ENVIO no es correcto: message.date está en nanosegundos desde 2001-01-01. Prueba datetime(date/1000000000 + 978307200, 'unixepoch').")
    if campo("ADJUNTO", "nombre del fichero enviado") != "planos-v3.zip":
        raise Falla("ADJUNTO no es correcto: mira la tabla attachment (transfer_name).")
    print("Mensaje de la fuga, destinatario, hora y adjunto correctos")
    return "Correcto: envío de los planos localizado, con destinatario, hora UTC y adjunto."


def borrado():
    intacta()
    v = campo("BORRADO", "texto del mensaje eliminado")
    if "3000" not in v or "viernes" not in v.lower():
        raise Falla("BORRADO no recoge el mensaje eliminado: no está en la tabla message, pero su texto sigue en las páginas libres de sms.db (strings, o .recover de sqlite3 sobre una copia).")
    print("Mensaje borrado recuperado")
    return "Correcto: mensaje borrado recuperado del espacio libre de la base SQLite."


def permisos():
    intacta()
    f = CASO / "permisos.csv"
    if not f.is_file():
        raise Falla(f"No existe {f}: lista los permisos CONCEDIDOS (auth_value = 2) de TCC.db como «servicio,app», uno por línea.")
    filas = sorted({l.strip().replace(" ", "").replace('"', "") for l in f.read_text().splitlines() if l.strip() and not l.lower().startswith("service")})
    esperado = json.loads((ESTADO / "permisos.json").read_text())
    if any(",".join(x.split(",")[:2]) not in esperado for x in filas):
        raise Falla("permisos.csv incluye permisos denegados o inexistentes: solo los de auth_value = 2 (0 es denegado).")
    if len({",".join(x.split(",")[:2]) for x in filas}) != len(esperado):
        raise Falla(f"permisos.csv no tiene todos los permisos concedidos (hay {len(esperado)}).")
    if campo("APP_SOSPECHOSA", "app con permisos desproporcionados") != "com.linternapro.flashlight":
        raise Falla("APP_SOSPECHOSA no es correcta: ¿qué app tiene acceso a recursos que nada tienen que ver con su función?")
    print("Permisos concedidos y app sospechosa correctos")
    return "Correcto: permisos de las apps listados y app con permisos desproporcionados identificada."


ACTIVIDADES = {f.__name__: f for f in (integridad, dispositivo, mensajes, borrado, permisos)}

if __name__ == "__main__":
    try:
        msg = ACTIVIDADES[sys.argv[1]]()
    except Falla as e:
        print(e)
        sys.exit(1)
    print(msg)
