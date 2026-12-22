#!/usr/bin/env python3
"""Comprobaciones del laboratorio «Evidencias del servidor de banca» (AFI01).

  python3 verificar.py <actividad>

Cada comprobación mira los ficheros que entrega el alumno en /root/caso y los
compara con las huellas guardadas al preparar el escenario
(/var/log/lab-afi01): hash de la imagen original, del binario que solo vive
en memoria y del instalador borrado. Imprime el detalle; la última línea es
el mensaje para el alumno.
"""
import hashlib
import os
import re
import stat
import subprocess
import sys
import unicodedata
from pathlib import Path

CASO = Path("/root/caso")
ESTADO = Path("/var/log/lab-afi01")
ORIGINAL = Path("/evidencias/entrada/disco-srv.img")
COPIA = CASO / "evidencias/disco-srv.dd"
SERIE = "Z9A1K7QX"


class Falla(Exception):
    pass


def huella(nombre):
    return (ESTADO / nombre).read_text().strip()


def sha256(p):
    h = hashlib.sha256()
    with open(p, "rb") as f:
        for b in iter(lambda: f.read(1 << 20), b""):
            h.update(b)
    return h.hexdigest()


def plano(t):
    """Minúsculas y sin tildes, para buscar claves sin depender de cómo se escriban."""
    return "".join(c for c in unicodedata.normalize("NFD", t.lower()) if unicodedata.category(c) != "Mn")


def leer(p, que):
    if not p.is_file() or p.stat().st_size == 0:
        raise Falla(f"No existe {p} o está vacío: {que}")
    return p.read_text(errors="replace")


def original_intacto():
    if not ORIGINAL.is_file() or sha256(ORIGINAL) != huella("original.sha256"):
        raise Falla("La imagen original /evidencias/entrada/disco-srv.img ha cambiado: una evidencia original no se modifica nunca. "
                    "Reinicia el laboratorio y trabaja siempre sobre la copia.")


def pid_malicioso():
    out = subprocess.run(["ss", "-ltnpH", "sport = :31337"], capture_output=True, text=True).stdout
    m = re.search(r"pid=(\d+)", out)
    return m.group(1) if m else None


def volatil():
    d = CASO / "volatil"
    procesos = leer(d / "procesos.txt", "guarda ahí la lista completa de procesos (ps auxww).")
    if "kworkerd" not in procesos:
        raise Falla("procesos.txt no muestra el proceso sospechoso: usa ps auxww (o ps -ef) para ver las líneas de órdenes completas.")
    if "/opt/cyberforge/agent.py" not in procesos and "agent.py" not in procesos:
        raise Falla("procesos.txt no parece la lista completa: guarda todos los procesos, no solo los que te parezcan sospechosos.")
    red = leer(d / "red.txt", "guarda ahí las conexiones y puertos abiertos con su proceso (ss -tunap).")
    if not re.search(r"[:.]31337\b", red):
        raise Falla("red.txt no muestra el puerto en escucha del proceso sospechoso: usa ss -tunap (-a para incluir los que escuchan, -p para el proceso).")
    if "users:" not in red:
        raise Falla("red.txt no indica qué proceso tiene cada puerto: añade -p a ss.")
    pid = pid_malicioso()
    if pid:
        # El PID real solo se conoce ejecutando ps y ss en el servidor: un texto escrito a mano no lo lleva.
        if not re.search(rf"^\S+\s+{pid}\s+.*kworkerd", procesos, re.M):
            raise Falla(f"procesos.txt no contiene la línea real del proceso sospechoso (PID {pid}): guarda la salida de ps auxww sin editarla.")
        if f"pid={pid}," not in red:
            raise Falla(f"red.txt no asocia el puerto 31337 al proceso real (pid={pid}): guarda la salida de ss -tunap sin editarla.")
    b = d / "kworkerd.bin"
    if not b.is_file():
        raise Falla(f"No existe {b}: el binario ya se ha borrado del disco, pero sigue en memoria. Cópialo desde /proc/<PID>/exe antes de que se apague el servidor.")
    if sha256(b) != huella("binario.sha256"):
        raise Falla("kworkerd.bin no es el ejecutable del proceso sospechoso: cópialo de /proc/<PID>/exe del proceso que escucha en el 31337.")
    print("Procesos, red y binario en memoria capturados")
    return "Correcto: datos volátiles capturados y binario recuperado de /proc antes de apagar el servidor."


def adquisicion():
    original_intacto()
    if not COPIA.is_file():
        raise Falla(f"No existe la copia forense {COPIA}: haz una copia bit a bit de la imagen (dd) en /root/caso/evidencias/.")
    if sha256(COPIA) != huella("original.sha256"):
        raise Falla("El hash de la copia no coincide con el del original: la copia no es fiel. Repite el dd completo.")
    h = leer(CASO / "evidencias/disco-srv.sha256", "guarda ahí el SHA-256 del original y de la copia (sha256sum).")
    if h.count(huella("original.sha256")) < 2:
        raise Falla("disco-srv.sha256 debe contener el SHA-256 del original y el de la copia (dos líneas de sha256sum), para demostrar que coinciden.")
    if COPIA.stat().st_mode & (stat.S_IWUSR | stat.S_IWGRP | stat.S_IWOTH):
        raise Falla("La copia sigue teniendo permiso de escritura: protégela (chmod 444) para no alterarla durante el análisis.")
    print("SHA-256 de original y copia: coinciden; copia en solo lectura")
    return "Correcto: copia forense fiel, verificada con SHA-256 y protegida contra escritura."


CAMPOS = {
    "evidencia": r"^\s*evidencia\s*:\s*(\S+)",
    "serie": r"^\s*(?:numero de serie|n\.?º? de serie|serie)\s*:\s*(\S+)",
    "sha256": r"^\s*sha-?256\s*:\s*([0-9a-f]{64})",
    "fecha": r"^\s*fecha(?: y hora)?\s*:\s*(\d{4}-\d{2}-\d{2}[ t]\d{2}:\d{2})",
    "responsable": r"^\s*(?:recogida por|responsable)\s*:\s*(\S.+)",
    "ubicacion": r"^\s*ubicacion\s*:\s*(\S.+)",
}


def custodia():
    t = plano(leer(CASO / "custodia.txt", "es la hoja de cadena de custodia."))
    v = {}
    for k, rx in CAMPOS.items():
        m = re.search(rx, t, re.M)
        if not m:
            raise Falla(f"A la hoja de custodia le falta el campo «{k}» (formato «Campo: valor», una línea por campo). "
                        "Mínimos: Evidencia, Número de serie, SHA-256, Fecha y hora, Recogida por, Ubicación.")
        v[k] = m.group(1)
    if v["evidencia"].upper() != "EV-002":
        raise Falla("El identificador de la evidencia no coincide con la etiqueta (/evidencias/entrada/etiqueta.txt).")
    if v["serie"].upper() != SERIE:
        raise Falla("El número de serie no coincide con el del disco: la identificación debe ser unívoca (marca, modelo y número de serie de la etiqueta).")
    if v["sha256"] != huella("original.sha256"):
        raise Falla("El SHA-256 de la hoja no es el de la evidencia: anota el hash calculado sobre la imagen original.")
    if not re.search(r"^\s*(traspaso|entrega|transferencia)\b.*\d{4}-\d{2}-\d{2}", t, re.M):
        raise Falla("Falta al menos un traspaso registrado (línea «Traspaso: fecha hora, de quién a quién, motivo»): cada persona que toca la evidencia es un eslabón de la cadena.")
    print("Campos de custodia completos y coherentes con la evidencia")
    return "Correcto: hoja de custodia con identificación unívoca, hash, fecha, responsable, ubicación y traspasos."


def recuperacion():
    original_intacto()
    f = CASO / "analisis/instalar.sh"
    leer(f, "es el instalador del atacante, que se borró del disco: recupéralo de la copia con fls e icat.")
    if sha256(f) != huella("instalar.sha256"):
        raise Falla("analisis/instalar.sh no es el fichero borrado íntegro: usa icat con el número de inodo que da fls -rd (sin modificar el contenido).")
    print("Instalador borrado recuperado íntegro")
    return "Correcto: fichero borrado recuperado de la copia con The Sleuth Kit."


def timeline():
    t = leer(CASO / "analisis/timeline.csv", "genera la línea temporal con fls -r -m / y mactime -d.")
    if not t.startswith("Date,Size,Type,Mode,UID,GID,Meta,File Name"):
        raise Falla("timeline.csv no tiene el formato de mactime -d (CSV con cabecera Date,Size,Type…). Genera el bodyfile con fls -r -m / y conviértelo con mactime -b … -d.")
    if "/tmp/.x/instalar.sh (deleted)" not in t:
        raise Falla("La línea temporal no incluye los ficheros borrados: fls debe recorrer todo (-r) y mactime incluye los marcados como (deleted).")
    if "2026-12-09T03:07:12" not in t:
        raise Falla("Las fechas no están en UTC e ISO 8601: usa mactime -y -z UTC para no depender de la zona horaria del equipo.")
    print("Línea temporal completa, con borrados, en UTC")
    return "Correcto: línea temporal del disco en UTC, con los ficheros borrados."


def informe():
    t = leer(CASO / "informe.txt", "es el informe final.")
    p = plano(t)
    for sec, nombre in (("resumen ejecutivo", "Resumen ejecutivo"), ("detalle tecnico", "Detalle técnico")):
        if sec not in p:
            raise Falla(f"Al informe le falta la sección «{nombre}»: un informe forense tiene una parte ejecutiva y otra técnica.")
    if "cronologia" not in p and "linea temporal" not in p:
        raise Falla("Al informe le falta la cronología (sección «Cronología» o «Línea temporal»): es lo que hila los hechos.")

    def campo(k):
        m = re.search(rf"^\s*{k}\s*:\s*(.+)$", t, re.M | re.I)
        if not m:
            raise Falla(f"Falta la línea «{k}: …» en el informe.")
        return m.group(1).strip()

    if campo("IP_ATACANTE") != "198.51.100.23":
        raise Falla("IP_ATACANTE no es correcta: en auth.log busca la IP que, tras muchos intentos fallidos, consigue «Accepted password».")
    if campo("USUARIO").lower() != "soporte":
        raise Falla("USUARIO no es la cuenta comprometida: mira con qué usuario se aceptó la contraseña.")
    if not re.match(r"2026-12-09[ T]03:05:41", campo("ACCESO")):
        raise Falla("ACCESO debe ser la fecha y hora del acceso con éxito, en formato AAAA-MM-DD HH:MM:SS (UTC).")
    if campo("PERSISTENCIA") != "/etc/cron.d/kworkerd":
        raise Falla("PERSISTENCIA debe ser la ruta del mecanismo que relanza el malware tras un reinicio.")
    if campo("C2") != "203.0.113.47":
        raise Falla("C2 no es correcto: la dirección del servidor de mando y control solo aparece en el instalador borrado.")
    if campo("PUERTO") != "31337":
        raise Falla("PUERTO debe ser el puerto en el que escucha el malware.")
    print("Secciones y hallazgos del informe correctos")
    return "Correcto: informe con resumen ejecutivo, detalle técnico, cronología y los hallazgos clave."


ACTIVIDADES = {f.__name__: f for f in (volatil, adquisicion, custodia, recuperacion, timeline, informe)}

if __name__ == "__main__":
    try:
        msg = ACTIVIDADES[sys.argv[1]]()
    except Falla as e:
        print(e)
        sys.exit(1)
    print(msg)
