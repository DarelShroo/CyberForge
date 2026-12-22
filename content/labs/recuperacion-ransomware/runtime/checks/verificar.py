#!/usr/bin/env python3
"""Comprobaciones del laboratorio «Después del ransomware» (IC04).

  python3 verificar.py <actividad>

Compara lo que escribe el alumno en /root/caso y el estado del servidor con
las huellas del escenario (/var/log/lab-ic04). La última línea es el
mensaje para el alumno.
"""
import hashlib
import json
import os
import random
import re
import shutil
import subprocess
import sys
from pathlib import Path

CASO = Path("/root/caso")
ESTADO = Path("/var/log/lab-ic04")
INFORME = CASO / "informe.txt"
DATOS = Path("/srv/datos")
REF = json.loads((ESTADO / "estado.json").read_text())
IP = "203.0.113.77"
LEGIT = "comercial2@portatil-c2"
ATAC = "kali@kali"


class Falla(Exception):
    pass


def sh(c):
    return subprocess.run(c, shell=True, capture_output=True, text=True).stdout


def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def intactos():
    if subprocess.run(["sha256sum", "--quiet", "-c", str(ESTADO / "originales.sha256")], capture_output=True).returncode:
        raise Falla("Alguna evidencia original (copias, auth.log, ioc.txt o datos-coste.txt) ha cambiado: no se modifican. Reinicia el laboratorio.")


def campo(fich, k, que):
    if not fich.is_file():
        raise Falla(f"No existe {fich}: escribe ahí una línea «CLAVE: valor» por dato.")
    m = re.search(rf"^\s*{k}\s*:\s*(.+?)\s*$", fich.read_text(errors="replace"), re.M | re.I)
    if not m:
        raise Falla(f"Falta la línea «{k}: …» en {fich.name} ({que}).")
    return m.group(1)


def si(v):
    return v.strip().lower() in ("sí", "si", "yes", "s")


# --- 1. Causa ----------------------------------------------------------------
def causa():
    intactos()
    if campo(INFORME, "SERVICIO", "servicio por el que entró").lower() not in ("ssh", "sshd", "openssh"):
        raise Falla("SERVICIO no es correcto: mira en /var/log/auth.log qué demonio registra el acceso.")
    if campo(INFORME, "CUENTA", "cuenta usada").lower() != "comercial2":
        raise Falla("CUENTA no es correcta: busca el «Accepted» que sigue a los fallos.")
    if campo(INFORME, "IP_ATACANTE", "origen").strip() != IP:
        raise Falla("IP_ATACANTE no es correcta.")
    if not re.search(r"fuerza\s*bruta|brute|diccionario", campo(INFORME, "TECNICA", "cómo consiguió la contraseña").lower()):
        raise Falla("TECNICA no es correcta: ¿qué indican decenas de «Failed password» seguidos desde la misma IP?")
    if "2026-12-05" not in campo(INFORME, "FECHA_ACCESO", "fecha del acceso, AAAA-MM-DD"):
        raise Falla("FECHA_ACCESO no es correcta: auth.log no lleva año; el incidente es de diciembre de 2026 (AAAA-MM-DD).")
    if campo(INFORME, "EXFILTRADO", "fichero que se llevó").strip() not in ("/srv/datos/clientes.csv", "clientes.csv"):
        raise Falla("EXFILTRADO no es correcto: sftp-server registra qué ficheros se leyeron.")
    print("Causa raíz identificada")
    return "Correcto: fuerza bruta por SSH contra comercial2 (un servicio legítimo) y robo de clientes.csv."


# --- 2. Erradicación -----------------------------------------------------------
def claves():
    out = []
    for p in [Path("/root/.ssh/authorized_keys"), *Path("/home").glob("*/.ssh/authorized_keys")]:
        if p.is_file():
            out.append((p, p.read_text(errors="replace")))
    return out


def bloqueada_en_entrada(regla):
    """Regla drop/reject sobre IP en una cadena enganchada a input o forward (una cadena sin hook no recibe tráfico)."""
    enganchada = False
    for l in regla.splitlines():
        if re.match(r"\s*chain\s", l):
            enganchada = False
        elif re.search(r"\btype\s+\w+\s+hook\s+(input|forward|prerouting)\b", l):
            enganchada = True
        elif enganchada and re.search(rf"ip saddr {re.escape(IP)}\b[^\n]*\b(drop|reject)", l):
            return True
    return False


def erradicacion():
    intactos()
    vivos = [l.split(":")[0] for l in Path("/etc/passwd").read_text().splitlines() if l.split(":")[2:3] == ["0"] and not l.startswith("root:")]
    if vivos:
        raise Falla(f"Sigue habiendo cuentas con UID 0 además de root: {', '.join(vivos)}.")
    for p, t in claves():
        if ATAC in t:
            raise Falla(f"La clave del atacante sigue en {p}.")
    if not any(LEGIT in t for p, t in claves() if "comercial2" in str(p)):
        raise Falla("Has borrado también la clave legítima de comercial2 (comercial2@portatil-c2): solo sobra la del atacante.")
    if Path("/usr/local/bin/sysupdate").exists():
        raise Falla("El cifrador /usr/local/bin/sysupdate sigue en el sistema.")
    for c in Path("/etc/cron.d").glob("*"):
        if c.is_file() and re.search(r"^\s*[^#\n]*sysupdate", c.read_text(errors="replace"), re.M):
            raise Falla(f"Sigue la tarea programada que lanza sysupdate ({c}).")
    copias = Path("/etc/cron.d/copias")
    if not copias.is_file() or "copia-diaria" not in copias.read_text() or not os.access("/usr/local/sbin/copia-diaria", os.X_OK):
        raise Falla("Has eliminado la copia diaria legítima (/etc/cron.d/copias y /usr/local/sbin/copia-diaria): erradicar no es borrar a ciegas.")
    sombra = {l.split(":")[0]: l.split(":")[1] for l in Path("/etc/shadow").read_text().splitlines() if ":" in l}
    if not sombra.get("comercial2", "").startswith("!"):
        raise Falla("La contraseña de comercial2 está comprometida: bloquéala (passwd -l) hasta que la cambie con doble factor.")
    if "sudo" in sh("id -nG comercial2").split():
        raise Falla("comercial2 sigue en el grupo sudo: un comercial no necesita privilegios de administración.")
    if not bloqueada_en_entrada(sh("nft list ruleset")):
        raise Falla(f"Bloquea {IP} en el cortafuegos (nft, regla con drop o reject en una cadena de entrada: una cadena sin «hook input» no filtra nada).")
    print("Software, accesos y persistencia del atacante eliminados")
    return "Correcto: sin cuenta UID 0, sin clave del atacante, sin cifrador ni cron, cuenta bloqueada, sin sudo e IP bloqueada."


# --- 3. Restauración -------------------------------------------------------------
def actuales():
    out = {}
    for p in DATOS.rglob("*"):
        if p.is_file():
            out[str(p.relative_to(DATOS))] = sha(p)
    return out


def restauracion():
    intactos()
    if not DATOS.is_dir():
        raise Falla("No existe /srv/datos: restaura ahí la copia (tar -xzf … -C /srv).")
    act = actuales()
    if any(n.endswith(".lock") for n in act) or "LEEME-RESCATE.txt" in act:
        raise Falla("Quedan ficheros cifrados (*.lock) o la nota de rescate en /srv/datos: restaura sobre un directorio limpio.")
    if any(h == REF["muestra"] for h in act.values()):
        raise Falla("Has restaurado una copia que contiene la muestra dormida (.cache/thumbs.db): esa copia no está limpia. Busca el hash de ioc.txt dentro de cada copia.")
    if act == REF["dia3"]:
        raise Falla("Esa copia está limpia, pero hay otra más reciente también limpia: pierdes un día más de trabajo.")
    if act != REF["limpia"]:
        falta = sorted(set(REF["limpia"]) - set(act))
        sobra = sorted(set(act) - set(REF["limpia"]))
        raise Falla("/srv/datos no coincide con la última copia limpia" + (f"; faltan: {', '.join(falta[:3])}" if falta else "") + (f"; sobran: {', '.join(sobra[:3])}" if sobra else "") + ".")
    if campo(INFORME, "COPIA_RESTAURADA", "fichero de copia usado").strip().split("/")[-1] != "datos-2026-12-04.tar.gz":
        raise Falla("COPIA_RESTAURADA no coincide con lo que hay en /srv/datos.")
    if not re.fullmatch(r"2", campo(INFORME, "DIAS_PERDIDOS", "días de trabajo que hay que rehacer").strip()):
        raise Falla("DIAS_PERDIDOS no es correcto: ¿qué días de trabajo no están en la copia restaurada?")
    print("Servicio restaurado desde la última copia limpia")
    return "Correcto: restaurada la copia del día 4, la última sin la muestra dormida; se rehacen 2 días de trabajo."


# --- 4. Vigilancia en cuarentena ---------------------------------------------------
SCRIPT = Path("/usr/local/sbin/vigilar-cuarentena")


def ejecutar():
    r = subprocess.run([str(SCRIPT)], capture_output=True, text=True, timeout=60)
    return r.returncode, r.stdout + r.stderr


def vigilancia():
    intactos()
    if not SCRIPT.is_file() or not os.access(SCRIPT, os.X_OK):
        raise Falla(f"No existe {SCRIPT} o no es ejecutable.")
    cron = Path("/etc/cron.d/vigilancia-cuarentena")
    if not cron.is_file():
        raise Falla(f"No existe {cron}: programa la vigilancia.")
    linea = next((l for l in cron.read_text().splitlines() if str(SCRIPT) in l and not l.lstrip().startswith("#")), None)
    if not linea:
        raise Falla(f"{cron} no lanza {SCRIPT}.")
    m = linea.split()
    if len(m) < 7 or m[5] != "root" or not (m[0] == "*" or re.fullmatch(r"\*/(\d+)", m[0]) and int(m[0][2:]) <= 15) or m[1:5] != ["*"] * 4:
        raise Falla("La vigilancia debe ejecutarse al menos cada 15 minutos todos los días, como root (formato de /etc/cron.d: m h dom mon dow usuario orden).")
    for d in (DATOS, Path("/usr/local/bin")):
        if any(p.is_file() and sha(p) == REF["muestra"] for p in d.rglob("*")):
            raise Falla(f"La muestra sigue en {d}: erradica y restaura antes de poner el sistema en cuarentena.")
    rc, out = ejecutar()
    if rc != 0 or "ALERTA" in out:
        raise Falla(f"Con el sistema limpio, {SCRIPT.name} debe salir con 0 y sin «ALERTA» (salió con {rc}).")
    nombre = "".join(random.choice("abcdefghijklmnop") for _ in range(8))
    for dst in (DATOS / "ofertas" / f".{nombre}.tmp", Path("/usr/local/bin") / nombre):
        dst.parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(ESTADO / "muestra", dst)
        try:
            rc, out = ejecutar()
        finally:
            dst.unlink(missing_ok=True)
        if rc == 0 or "ALERTA" not in out:
            raise Falla(f"He dejado una copia de la muestra en {dst.parent} con otro nombre y {SCRIPT.name} no ha avisado: debe comparar el SHA-256 de ioc.txt, no nombres, y escribir «ALERTA» y salir con un código distinto de 0.")
    print("Vigilancia de la cuarentena programada")
    return "Correcto: la vigilancia detecta la muestra por su hash en los datos y en los binarios, cada 15 minutos o menos."


# --- 5. Escalado ---------------------------------------------------------------------
def escalado():
    intactos()
    E = CASO / "escalado.txt"
    if campo(E, "PELIGROSIDAD", "nivel según la Guía Nacional").lower().replace("_", " ") != "alto":
        raise Falla("PELIGROSIDAD no es correcta: busca en la Tabla 3 de la Guía Nacional qué tipo es el «encriptado de datos mediante ransomware» y su nivel en la Tabla 4 (ojo: «sabotaje» e «interrupciones» son físicos o por causas ajenas).")
    if not si(campo(E, "NOTIFICAR_AEPD", "brecha de datos personales")):
        raise Falla("NOTIFICAR_AEPD no es correcto: clientes.csv tiene datos personales y salió de la empresa.")
    if campo(E, "PLAZO_AEPD_HORAS", "plazo del RGPD").strip() != "72":
        raise Falla("PLAZO_AEPD_HORAS no es correcto (artículo 33 del RGPD).")
    if campo(E, "CSIRT", "CSIRT de referencia").upper().replace(" ", "") != "INCIBE-CERT":
        raise Falla("CSIRT no es correcto: la empresa es privada y no es operador de servicios esenciales del sector público.")
    av = campo(E, "AVISAR", "roles internos a los que se escala").upper()
    falta = [r for r in ("CISO", "CLO") if not re.search(rf"\b{r}\b", av)]
    if falta:
        raise Falla("A AVISAR le falta " + " y ".join(falta) + ": responsable de ciberseguridad y jurídico (por la brecha de datos y la extorsión).")
    if si(campo(E, "PAGAR_RESCATE", "decisión sobre el rescate")):
        raise Falla("PAGAR_RESCATE: hay copia limpia; pagar no garantiza nada, financia al atacante y no evita la publicación.")
    print("Flujo de escalado definido")
    return "Correcto: peligrosidad alta, AEPD en 72 horas, INCIBE-CERT, CISO y CLO avisados, sin pagar el rescate."


# --- 6. Lecciones aprendidas ---------------------------------------------------------
def seccion(t, nombre):
    m = re.search(rf"^##\s*{nombre}\b[^\n]*\n(.*?)(?=^##\s|\Z)", t, re.M | re.S | re.I)
    if not m or not m.group(1).strip():
        raise Falla(f"Falta la sección «## {nombre}» (con contenido) en lecciones.md.")
    return m.group(1)


def lecciones():
    intactos()
    f = CASO / "lecciones.md"
    if not f.is_file():
        raise Falla("No existe /root/caso/lecciones.md.")
    t = f.read_text(errors="replace")
    c = seccion(t, "Causa").lower()
    if not re.search(r"fuerza\s*bruta|ssh|contraseñ", c):
        raise Falla("La causa debe explicar cómo entró (SSH con contraseña, fuerza bruta).")
    coste = seccion(t, "Coste")
    nums = {re.sub(r"[.\s ]", "", n) for n in re.findall(r"\d[\d.\s ]*\d", coste)}
    if "16860" not in nums:
        raise Falla("El coste no es correcto o no aparece el total: suma parada, respuesta y trabajo rehecho con los datos de datos-coste.txt.")
    med = seccion(t, "Medidas")
    items = re.findall(r"^\s*(?:[-*]|\d+[.)])\s+\S", med, re.M)
    if len(items) < 3:
        raise Falla("Escribe al menos tres medidas en forma de lista.")
    ml = med.lower()
    if not re.search(r"doble factor|2fa|mfa|multifactor|segundo factor|clave pública|clave publica|publickey", ml):
        raise Falla("Falta una medida sobre la autenticación de SSH (doble factor o solo clave pública): la causa fue una contraseña adivinada.")
    if not re.search(r"inmutable|desconectad|offline|fuera de línea|fuera de linea|3-2-1|aislad", ml):
        raise Falla("Falta una medida sobre las copias (desconectadas o inmutables): dos copias contenían la muestra.")
    print("Lecciones aprendidas documentadas")
    return "Correcto: causa, coste (16 860 €) y medidas documentadas para no tropezar dos veces en la misma piedra."


ACT = {f.__name__: f for f in (causa, erradicacion, restauracion, vigilancia, escalado, lecciones)}

if __name__ == "__main__":
    try:
        print(ACT[sys.argv[1]]())
    except Falla as e:
        print(e)
        sys.exit(1)
