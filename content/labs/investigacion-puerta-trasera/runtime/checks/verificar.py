#!/usr/bin/env python3
"""Comprobaciones del laboratorio «La versión mejorada de putty» (IC03).

  python3 verificar.py <actividad>

Compara lo recogido y los hallazgos de /root/caso con el estado real del
sistema y con las huellas del escenario (/var/log/lab-ic03). La última
línea es el mensaje para el alumno.
"""
import hashlib
import json
import os
import re
import subprocess
import sys
from pathlib import Path

CASO = Path("/root/caso")
ESTADO = Path("/var/log/lab-ic03")
INFORME = CASO / "informe.txt"
REF = json.loads((ESTADO / "estado.json").read_text())


class Falla(Exception):
    pass


def sh(c):
    return subprocess.run(c, shell=True, capture_output=True, text=True).stdout


def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def intactos():
    if subprocess.run(["sha256sum", "--quiet", "-c", str(ESTADO / "originales.sha256")], capture_output=True).returncode:
        raise Falla("Alguna evidencia original (pen, catálogo o correo) ha cambiado: trabaja sobre copias. Reinicia el laboratorio.")


def campo(k, que):
    if not INFORME.is_file():
        raise Falla(f"No existe {INFORME}: escribe ahí los hallazgos, una línea «CLAVE: valor».")
    m = re.search(rf"^\s*{k}\s*:\s*(.+?)\s*$", INFORME.read_text(errors="replace"), re.M | re.I)
    if not m:
        raise Falla(f"Falta la línea «{k}: …» en el informe ({que}).")
    return m.group(1)


def puerta_viva():
    for p in Path("/proc").iterdir():
        if p.name.isdigit():
            try:
                if os.readlink(p / "exe").startswith("/usr/local/lib/.update-helper"):
                    return True
            except OSError:
                pass
    return False


def pid_puerta():
    for p in Path("/proc").iterdir():
        if p.name.isdigit():
            try:
                if os.readlink(p / "exe").startswith("/usr/local/lib/.update-helper"):
                    return p.name
            except OSError:
                pass
    return None


def recoleccion():
    intactos()
    pr, rd = CASO / "volatil" / "procesos.txt", CASO / "volatil" / "red.txt"
    for f in (pr, rd):
        if not f.is_file():
            raise Falla(f"Falta {f}: guarda ahí la salida de las órdenes, antes de tocar nada.")
    if not re.search(r"update.helper", pr.read_text(errors="replace")):
        raise Falla("procesos.txt no muestra el proceso sospechoso: guarda la lista completa de procesos con sus argumentos (ps auxww).")
    red = rd.read_text(errors="replace")
    if not re.search(r":6666\b", red) or "users:" not in red:
        raise Falla("red.txt debe mostrar los puertos en escucha con el proceso que los abre (ss -tulpn).")
    pid = pid_puerta()
    if pid:
        # El PID real solo se conoce ejecutando ps y ss en el servidor: un texto escrito a mano no lo lleva.
        if not re.search(rf"^\S+\s+{pid}\s+.*update.helper", pr.read_text(errors="replace"), re.M):
            raise Falla(f"procesos.txt no contiene la línea real del proceso sospechoso (PID {pid}): guarda la salida de ps auxww sin editarla.")
        if f"pid={pid}," not in red:
            raise Falla(f"red.txt no asocia el puerto 6666 al proceso real (pid={pid}): guarda la salida de ss -tulpn sin editarla.")
    print("Datos volátiles recogidos")
    return "Correcto: procesos y conexiones recogidos antes de intervenir, por orden de volatilidad."


def integridad():
    intactos()
    if campo("DESCARGA_SHA256", "SHA-256 del fichero descargado").lower() != REF["descarga"]:
        raise Falla("DESCARGA_SHA256 no es correcto: calcula el SHA-256 de lo que descargó el usuario.")
    if campo("COINCIDE_OFICIAL", "si coincide con el hash publicado").lower() not in ("no",):
        raise Falla("COINCIDE_OFICIAL no es correcto: compáralo con /root/caso/hashes-oficiales.txt.")
    if campo("PEN_INTEGRO", "si la imagen del pen coincide con su .sha1").lower() not in ("sí", "si"):
        raise Falla("PEN_INTEGRO no es correcto: comprueba la imagen con sha1sum -c.")
    print("Integridad comprobada")
    return "Correcto: el «putty mejorado» no es el oficial (que funcione no prueba nada) y la imagen del pen es íntegra."


def persistencia():
    intactos()
    if campo("BINARIO", "ruta del programa que escucha").rstrip() != "/usr/local/lib/.update-helper":
        raise Falla("BINARIO no es correcto: la ruta real del ejecutable está en /proc/<pid>/exe.")
    if campo("SERVICIO", "unidad systemd que lo arranca").removesuffix(".service") != "update-helper":
        raise Falla("SERVICIO no es correcto: busca unidades recientes en /etc/systemd/system y sus enlaces en *.wants.")
    if campo("CRON", "fichero de cron con la persistencia") != "/etc/cron.d/update-helper":
        raise Falla("CRON no es correcto: revisa /etc/cron.d, /etc/crontab y los crontab de usuario (@reboot).")
    if "6666" not in campo("FIREWALL", "regla que abre la puerta"):
        raise Falla("FIREWALL no es correcto: revisa /etc/nftables.conf.")
    if campo("EJECUTADO_POR", "usuario que lanzó el instalador").lower() != "worker":
        raise Falla("EJECUTADO_POR no es correcto: /var/log/auth.log registra quién usó sudo y con qué orden.")
    print("Persistencia localizada")
    return "Correcto: binario oculto, servicio, cron y regla de cortafuegos localizados, y el origen en auth.log."


def pen():
    intactos()
    p = "/" + campo("FICHERO_ROBADO", "ruta del documento dentro de la imagen").lstrip("/")
    if p != "/.cache/IMG_2041.jpg":
        raise Falla("FICHERO_ROBADO no es correcto: busca el fichero cuyo SHA-256 coincide con el del catálogo, aunque el nombre y la extensión mientan (fls -r -p, icat, file).")
    if campo("SHA256_ROBADO", "su SHA-256").lower() != REF["doc"]:
        raise Falla("SHA256_ROBADO no es correcto: extrae el fichero con icat y calcula su SHA-256.")
    if not re.search(r"docx|word|ooxml|office", campo("TIPO_REAL", "tipo real del fichero").lower()):
        raise Falla("TIPO_REAL no es correcto: la extensión miente; pregúntale a file por el contenido.")
    print("Documento robado localizado")
    return "Correcto: el documento sustraído está en el pen, renombrado como foto y escondido."


def valores(x):
    if isinstance(x, dict):
        for v in x.values():
            yield from valores(v)
    elif isinstance(x, list):
        for v in x:
            yield from valores(v)
    else:
        yield str(x).strip().lower()


def ioc():
    intactos()
    f = CASO / "ioc.json"
    if not f.is_file():
        raise Falla("No existe /root/caso/ioc.json con los indicadores de compromiso para compartir.")
    try:
        datos = json.loads(f.read_text())
    except json.JSONDecodeError as e:
        raise Falla(f"ioc.json no es JSON válido ({e.msg}, línea {e.lineno}).")
    v = set(valores(datos))
    falta = [n for n, x in (("el SHA-256 del instalador", REF["descarga"]), ("la IP del atacante", "10.0.2.7"), ("el dominio del correo", "putty-updates.example"), ("el puerto", "6666")) if x not in v]
    if falta:
        raise Falla("A ioc.json le falta: " + ", ".join(falta) + ". (El hash de .update-helper es el de python3: no sirve como indicador.)")
    if REF["binario"] in v:
        raise Falla("ioc.json incluye el hash de .update-helper, que es una copia de python3: daría falsos positivos en todos los equipos.")
    print("Indicadores listos para compartir")
    return "Correcto: IoC (hash, IP, dominio y puerto) listos para compartir con el CSIRT y los proveedores."


def contencion():
    intactos()
    if not (CASO / "volatil" / "procesos.txt").is_file():
        raise Falla("Has contenido sin recoger antes la evidencia volátil: guarda procesos y conexiones primero (primera actividad).")
    q = CASO / "cuarentena"
    copia = [p for p in q.glob("*") if p.is_file() and sha(p) == REF["descarga"]] if q.is_dir() else []
    if not copia:
        raise Falla("Conserva el instalador en /root/caso/cuarentena (es evidencia y la muestra para el análisis), con su hash intacto.")
    if any(os.stat(p).st_mode & 0o111 for p in copia):
        raise Falla("La copia en cuarentena no debe ser ejecutable (chmod a-x).")
    if puerta_viva() or re.search(r":6666\b", sh("ss -ltn")):
        raise Falla("La puerta trasera sigue en ejecución o el 6666 sigue en escucha.")
    if Path("/etc/systemd/system/multi-user.target.wants/update-helper.service").exists():
        raise Falla("El servicio sigue habilitado (enlace en multi-user.target.wants).")
    cron = Path("/etc/cron.d/update-helper")
    if cron.exists() and re.search(r"^\s*@reboot", cron.read_text(), re.M):
        raise Falla("La entrada @reboot de cron sigue activa.")
    if re.search(r"^\s*[^#\n]*dport\s+6666\s+accept", Path("/etc/nftables.conf").read_text(), re.M):
        raise Falla("La regla que abre el 6666 sigue en /etc/nftables.conf.")
    b = Path("/usr/local/lib/.update-helper")
    if b.exists() and os.stat(b).st_mode & 0o111:
        raise Falla("El binario oculto sigue siendo ejecutable: elimínalo o quítale el permiso de ejecución.")
    print("Puerta trasera contenida")
    return "Correcto: proceso detenido, persistencia y regla eliminadas, y la muestra conservada en cuarentena."


ACT = {f.__name__: f for f in (recoleccion, integridad, persistencia, pen, ioc, contencion)}

if __name__ == "__main__":
    try:
        print(ACT[sys.argv[1]]())
    except Falla as e:
        print(e)
        sys.exit(1)
