#!/usr/bin/env python3
"""Comprobaciones del laboratorio «La cuenta de AWS comprometida» (AFI03).

  python3 verificar.py <actividad>

Compara los hallazgos de /root/caso con lo que contienen de verdad los
registros generados al preparar el escenario (/var/log/lab-afi03) y
comprueba que la copia de los registros sigue intacta. La última línea es el
mensaje para el alumno.
"""
import hashlib
import json
import re
import sys
from pathlib import Path

CASO = Path("/root/caso")
ESTADO = Path("/var/log/lab-afi03")
INFORME = CASO / "informe.txt"


class Falla(Exception):
    pass


def intacta():
    for p, h in json.loads((ESTADO / "hashes.json").read_text()).items():
        if not Path(p).is_file() or hashlib.sha256(Path(p).read_bytes()).hexdigest() != h:
            raise Falla(f"La copia de los registros ha cambiado ({Path(p).name}): trabaja siempre sobre copias. Reinicia el laboratorio.")


def campo(k, que):
    if not INFORME.is_file():
        raise Falla(f"No existe {INFORME}: escribe ahí los hallazgos, una línea «CLAVE: valor» por hallazgo.")
    m = re.search(rf"^\s*{k}\s*:\s*(.+?)\s*$", INFORME.read_text(errors="replace"), re.M | re.I)
    if not m:
        raise Falla(f"Falta la línea «{k}: …» en el informe ({que}).")
    return m.group(1)


def integridad():
    intacta()
    v = Path(campo("FICHERO_MANIPULADO", "fichero de registro cuyo SHA-256 no coincide con el resumen")).name
    if v != (ESTADO / "manipulado").read_text().strip():
        raise Falla("FICHERO_MANIPULADO no es correcto: calcula el SHA-256 de cada .json.gz y compáralo con hashValue de logFiles en el fichero CloudTrail-Digest.")
    print("Fichero manipulado identificado")
    return "Correcto: integridad verificada contra el resumen de CloudTrail y fichero manipulado localizado."


def acceso():
    intacta()
    if campo("USUARIO_COMPROMETIDO", "cuenta usada para entrar").lower() != "dev.marcos":
        raise Falla("USUARIO_COMPROMETIDO no es correcto: busca los ConsoleLogin desde una IP que no es la de la oficina.")
    if campo("IP_ORIGEN", "IP del atacante") != "185.220.101.47":
        raise Falla("IP_ORIGEN no es correcta: ojo, en un fichero la IP se ha cambiado por la de la oficina; fíate de los ficheros íntegros.")
    if not re.match(r"2026-12-06T23:41:12Z?$", campo("ACCESO", "hora del inicio de sesión con éxito")):
        raise Falla("ACCESO debe ser el eventTime del ConsoleLogin con «Success», no el de los intentos fallidos.")
    if campo("MFA", "si se usó doble factor").lower() not in ("no", "false"):
        raise Falla("MFA no es correcto: míralo en additionalEventData.MFAUsed del inicio de sesión.")
    print("Acceso inicial reconstruido")
    return "Correcto: cuenta, IP, hora del acceso y ausencia de MFA identificadas."


def persistencia():
    intacta()
    if campo("USUARIO_CREADO", "usuario IAM creado por el atacante") != "svc-backup-sync":
        raise Falla("USUARIO_CREADO no es correcto: busca el evento CreateUser (requestParameters.userName).")
    if not re.search(r"AdministratorAccess", campo("POLITICA", "política que se le asignó")):
        raise Falla("POLITICA no es correcta: mira AttachUserPolicy (requestParameters.policyArn).")
    if campo("CLAVE_ACCESO", "identificador de la clave creada") != "AKIA4QWX7ZK2EXAMPLE9":
        raise Falla("CLAVE_ACCESO no es correcta: está en responseElements de CreateAccessKey y se repite en las descargas.")
    print("Persistencia identificada")
    return "Correcto: usuario de puerta trasera, política y clave de acceso identificados."


def exfiltracion():
    intacta()
    if campo("BUCKET", "bucket del que se descargaron datos") != "acme-rrhh-nominas":
        raise Falla("BUCKET no es correcto: filtra los GetObject del usuario creado por el atacante.")
    f = CASO / "objetos.txt"
    if not f.is_file():
        raise Falla(f"No existe {f}: lista ahí las claves (key) de los objetos descargados por el atacante, una por línea.")
    vistos = {l.strip() for l in f.read_text().splitlines() if l.strip()}
    esperados = set(json.loads((ESTADO / "objetos.json").read_text()))
    if vistos - esperados:
        raise Falla(f"objetos.txt incluye objetos que no descargó el atacante (por ejemplo {sorted(vistos - esperados)[0]}): filtra por su usuario o su IP.")
    if esperados - vistos:
        raise Falla(f"A objetos.txt le faltan {len(esperados - vistos)} objetos descargados por el atacante.")
    if campo("DATOS_PERSONALES", "si los datos son personales").lower() not in ("si", "sí", "yes"):
        raise Falla("DATOS_PERSONALES: unas nóminas son datos personales. Eso activa el RGPD (notificación de la brecha en 72 horas).")
    print(f"{len(esperados)} objetos exfiltrados identificados")
    return "Correcto: alcance de la exfiltración (bucket, objetos y datos personales) determinado."


def antiforense():
    intacta()
    if not re.match(r"2026-12-07T00:31:44Z?$", campo("STOPLOGGING", "hora en que se detuvo el registro")):
        raise Falla("STOPLOGGING debe ser el eventTime del evento StopLogging.")
    if campo("TRAIL", "nombre del registro detenido") != "acme-trail-principal":
        raise Falla("TRAIL no es correcto: está al final del ARN en requestParameters.name.")
    print("Acciones antiforenses identificadas")
    return "Correcto: detención del registro localizada (y antes, la manipulación del fichero)."


ACTIVIDADES = {f.__name__: f for f in (integridad, acceso, persistencia, exfiltracion, antiforense)}

if __name__ == "__main__":
    try:
        msg = ACTIVIDADES[sys.argv[1]]()
    except Falla as e:
        print(e)
        sys.exit(1)
    print(msg)
