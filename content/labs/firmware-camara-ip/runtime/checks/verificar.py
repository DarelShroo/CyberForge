#!/usr/bin/env python3
"""Comprobaciones del laboratorio «La cámara IP del almacén» (AFI04).

  python3 verificar.py <actividad>

Compara los hallazgos de /root/caso con lo que contienen de verdad las
evidencias generadas al preparar el escenario (/var/log/lab-afi04) y
comprueba que los originales siguen intactos. La última línea es el mensaje
para el alumno.
"""
import collections
import hashlib
import json
import math
import re
import sys
from pathlib import Path

CASO = Path("/root/caso")
ESTADO = Path("/var/log/lab-afi04")
INFORME = CASO / "informe.txt"
FW = Path("/evidencias/firmware/vigicam-c200_v3.4.12.bin")
BOMBILLA = Path("/evidencias/firmware/bombilla-wb10_v1.2.bin")


class Falla(Exception):
    pass


def sha(p):
    return hashlib.sha256(Path(p).read_bytes()).hexdigest()


def hashes():
    return json.loads((ESTADO / "hashes.json").read_text())


def intactas():
    for p, h in hashes().items():
        if not Path(p).is_file() or sha(p) != h:
            raise Falla(f"La evidencia {Path(p).name} ha cambiado: trabaja siempre sobre copias. Reinicia el laboratorio.")


def campo(k, que):
    if not INFORME.is_file():
        raise Falla(f"No existe {INFORME}: escribe ahí los hallazgos, una línea «CLAVE: valor» por hallazgo.")
    m = re.search(rf"^\s*{k}\s*:\s*(.+?)\s*$", INFORME.read_text(errors="replace"), re.M | re.I)
    if not m:
        raise Falla(f"Falta la línea «{k}: …» en el informe ({que}).")
    return m.group(1)


def lista(v):
    return {x.strip().lower() for x in re.split(r"[,;\s]+", v) if x.strip()}


def preservacion():
    intactas()
    f = CASO / "hashes.sha256"
    if not f.is_file():
        raise Falla("No existe /root/caso/hashes.sha256: guarda ahí la salida de sha256sum de las tres evidencias.")
    txt = f.read_text(errors="replace")
    for p, h in hashes().items():
        if not re.search(rf"^{h}\s+\*?\S*{re.escape(Path(p).name)}\s*$", txt, re.M):
            raise Falla(f"Falta el SHA-256 correcto de {Path(p).name} en hashes.sha256 (formato de sha256sum: «hash  fichero»).")
    print("Hashes de las tres evidencias registrados")
    return "Correcto: evidencias identificadas y su integridad registrada antes de analizarlas."


def cabecera():
    intactas()
    if "mips" not in campo("ARQUITECTURA", "CPU para la que está compilado").lower():
        raise Falla("ARQUITECTURA no es correcta: la indica la cabecera uImage (file o binwalk sobre el firmware).")
    if "linux" not in campo("SO", "sistema operativo").lower():
        raise Falla("SO no es correcto: míralo en la cabecera uImage.")
    if not re.search(r"\b3\.10\.14\b", campo("KERNEL", "versión del núcleo")):
        raise Falla("KERNEL no es correcto: aparece en el nombre de la imagen y en la cadena «Linux version …» (strings).")
    off = campo("OFFSET_ROOTFS", "desplazamiento del sistema de ficheros raíz").lower().replace(" ", "")
    if off not in ("1048576", "0x100000", "0x00100000"):
        raise Falla("OFFSET_ROOTFS no es correcto: binwalk da el desplazamiento del sistema de ficheros en decimal y en hexadecimal.")
    if "squashfs" not in campo("FS_RAIZ", "tipo de sistema de ficheros raíz").lower():
        raise Falla("FS_RAIZ no es correcto: binwalk identifica el sistema de ficheros que empieza en ese desplazamiento.")
    print("Estructura del firmware identificada")
    return "Correcto: cabecera uImage, núcleo y sistema de ficheros raíz localizados."


def raiz():
    """Busca bajo /root/caso un sistema de ficheros extraído que coincida con el original."""
    ref = json.loads((ESTADO / "rootfs.json").read_text())
    for pw in CASO.rglob("etc/passwd"):
        base = pw.parent.parent
        try:
            if all(sha(base / f) == h for f, h in ref.items()):
                return base
        except OSError:
            continue
    raise Falla("No encuentro bajo /root/caso el sistema de ficheros extraído del firmware (etc/passwd, etc/shadow, etc/init.d/rcS…). Extráelo con binwalk -e o con dd + unsquashfs.")


def usuarios():
    intactas()
    raiz()
    if lista(campo("USUARIOS_CON_CLAVE", "cuentas con contraseña en shadow")) != {"root", "admin"}:
        raise Falla("USUARIOS_CON_CLAVE no es correcto: en etc/shadow solo cuentan las cuentas cuyo segundo campo es un hash (no «*» ni «!»).")
    if not re.search(r"md5", campo("ALGORITMO", "algoritmo de los hashes").lower()):
        raise Falla("ALGORITMO no es correcto: el prefijo del hash ($1$, $5$, $6$…) indica el algoritmo.")
    if campo("CLAVE_ADMIN", "contraseña de la cuenta admin") != "admin":
        raise Falla("CLAVE_ADMIN no es correcta: prueba contraseñas por defecto típicas con openssl passwd -1 -salt <sal> <candidata> y compara con el hash.")
    print("Cuentas y contraseña por defecto identificadas")
    return "Correcto: sistema de ficheros extraído, cuentas con contraseña y credencial por defecto localizadas."


def servicios():
    intactas()
    raiz()
    esperado = {"telnetd", "dropbear", "httpd", "rtspd", "p2pcam", "ntpd"}
    v = lista(campo("SERVICIOS", "servicios que lanza el arranque"))
    if v != esperado:
        faltan, sobran = esperado - v, v - esperado
        raise Falla("SERVICIOS no es correcto: " + (f"faltan {len(faltan)}; " if faltan else "") + (f"sobran {', '.join(sorted(sobran))}; " if sobran else "") + "son los programas que etc/init.d/rcS deja en segundo plano (&).")
    if campo("SERVIDOR_NUBE", "servidor de la nube del fabricante").lower() != "iot.vigicam-cloud.example":
        raise Falla("SERVIDOR_NUBE no es correcto: busca la configuración del agente p2pcam.")
    if campo("API_KEY", "clave escrita en claro") != "vc_live_9f2b7c41e8d05a36":
        raise Falla("API_KEY no es correcta: busca secretos en etc/config (grep -ri key).")
    print("Servicios y secreto en claro identificados")
    return "Correcto: superficie de servicios (telnet con shell sin contraseña, RTSP sin autenticación) y clave de la nube en claro."


def entropia(p):
    d = Path(p).read_bytes()
    c = collections.Counter(d)
    return -sum(n / len(d) * math.log2(n / len(d)) for n in c.values())


def bombilla():
    intactas()
    if campo("CIFRADO", "si el firmware de la bombilla está cifrado").lower() not in ("sí", "si", "yes"):
        raise Falla("CIFRADO no es correcto: binwalk no reconoce nada y la entropía es casi máxima.")
    try:
        e = float(campo("ENTROPIA", "entropía del fichero").replace(",", "."))
    except ValueError:
        raise Falla("ENTROPIA debe ser un número: en bits por byte (0–8) o normalizada como binwalk -E (0–1).")
    real = entropia(BOMBILLA)
    if not (abs(e - real) <= 0.05 or 0.95 <= e <= 1.0):
        raise Falla(f"ENTROPIA no es correcta: calcúlala sobre todo el fichero (Shannon, bits por byte) o léela de binwalk -E.")
    if not re.search(r"est[aá]tic", campo("ANALISIS", "nombre del tipo de análisis").lower()):
        raise Falla("ANALISIS no es correcto: estudiar el firmware sin ejecutarlo en el dispositivo tiene un nombre.")
    print(f"Entropía real: {real:.4f} bits/byte")
    return "Correcto: firmware cifrado detectado por su entropía; el análisis estático no puede ir más allá sin la clave."


def cronologia():
    intactas()
    norm = lambda v: re.sub(r"Z$", "", v.strip().replace(" ", "T"))
    if norm(campo("CORTE", "hora del corte de luz")) != "2026-12-05T02:09:57":
        raise Falla("CORTE no es correcto: es la última línea antes del arranque.")
    m = norm(campo("HORA_MOVIMIENTO", "hora real de la detección de MOV_0001"))
    if m.startswith("1970"):
        raise Falla("HORA_MOVIMIENTO: 1970 es la hora de un reloj sin sincronizar; corrígela con la línea de NTP.")
    if m == "2026-12-05T02:16:27":
        raise Falla("HORA_MOVIMIENTO no es correcta: el movimiento ocurrió ANTES de la sincronización; resta la diferencia, no la sumes.")
    if m != "2026-12-05T02:13:15":
        raise Falla("HORA_MOVIMIENTO no es correcta: a las 00:03:12 del reloj de la cámara eran las 02:14:40 reales; aplica esa diferencia a 00:01:47.")
    if campo("IP_RTSP", "equipo que vio el vídeo en directo") != "192.168.1.77":
        raise Falla("IP_RTSP no es correcta.")
    if norm(campo("HORA_RTSP", "hora real de la conexión RTSP")) != "2026-12-05T02:13:48":
        raise Falla("HORA_RTSP no es correcta: aplica la misma corrección que al movimiento.")
    print("Línea temporal corregida")
    return "Correcto: horas de la cámara corregidas con la sincronización NTP y conexión RTSP sin autenticación situada en el tiempo."


ACT = {f.__name__: f for f in (preservacion, cabecera, usuarios, servicios, bombilla, cronologia)}

if __name__ == "__main__":
    try:
        print(ACT[sys.argv[1]]())
    except Falla as e:
        print(e)
        sys.exit(1)
