#!/usr/bin/env python3
"""Comprobaciones del laboratorio «Auditoría de la app móvil de gastos» (PPS04).

Uso: verificar.py <actividad>. La última línea es el mensaje para el alumno;
sale con 0 si la actividad está superada. Los valores esperados se sacan de
los propios artefactos del escenario (APK, copia del móvil, servidor), que se
generan con valores nuevos en cada reinicio.
"""
import base64
import hashlib
import hmac
import json
import re
import secrets
import sqlite3
import subprocess
import sys
import tempfile
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
import zipfile
from pathlib import Path

ROOT = Path("/root")
FUENTE = ROOT / "app/fuente/app/src/main"
APK = ROOT / "app/gastos-1.4.apk"
APK_MOD = ROOT / "descargas/gastos-1.4-mod.apk"
INFORME = ROOT / "informe"
COPIA = ROOT / "copia-dispositivo/data/data/com.empresa.gastos"
GASTOS = Path("/opt/lab/gastos")
API = "http://127.0.0.1:8081"
A = "{http://schemas.android.com/apk/res/android}"
MARCA = "CF-VERIF-"


class Fallo(Exception):
    pass


def informe(nombre):
    f = INFORME / nombre
    if not f.is_file() or not f.read_text(errors="replace").strip():
        raise Fallo(f"No encuentro tus respuestas en /root/informe/{nombre}.")
    return f.read_text(errors="replace")


def password_ana():
    return json.loads((GASTOS / "cliente.json").read_text())["password"]


# ----------------------------------------------------------------- permisos
PERMITIDOS = {"android.permission.INTERNET", "android.permission.CAMERA",
              "android.permission.ACCESS_NETWORK_STATE", "android.permission.POST_NOTIFICATIONS"}


def leer_xml(ruta):
    try:
        return ET.parse(ruta).getroot()
    except FileNotFoundError:
        raise Fallo(f"No existe {ruta}.")
    except ET.ParseError as e:
        raise Fallo(f"{ruta.name} no es XML válido ({e}): Android no compilaría la app.")


def permisos():
    m = leer_xml(FUENTE / "AndroidManifest.xml")
    pedidos = {p.get(A + "name") for p in m.findall("uses-permission")}
    for necesario in ("android.permission.INTERNET", "android.permission.CAMERA"):
        if necesario not in pedidos:
            raise Fallo(f"Has quitado {necesario.split('.')[-1]}, que la app necesita (sincronizar / fotografiar tickets).")
    sobran = sorted(p.split(".")[-1] for p in pedidos - PERMITIDOS)
    if sobran:
        raise Fallo("La app pide permisos que no necesita para fotografiar tickets y sincronizar: " + ", ".join(sobran) + ". Mínimo privilegio.")
    app = m.find("application")
    if app is None:
        raise Fallo("El manifiesto ya no tiene <application>.")
    if app.get(A + "debuggable") == "true":
        raise Fallo("La app sigue siendo depurable (android:debuggable=\"true\"): cualquiera puede conectarle un depurador por JDWP.")
    if app.get(A + "allowBackup") != "false":
        raise Fallo("Falta android:allowBackup=\"false\": por defecto es true y permite copiar los datos de la app (como en /root/copia-dispositivo).")
    if app.get(A + "usesCleartextTraffic") == "true":
        raise Fallo("La app sigue permitiendo tráfico sin cifrar (android:usesCleartextTraffic=\"true\").")
    red = leer_xml(FUENTE / "res/xml/network_security_config.xml")
    if any(e.get("cleartextTrafficPermitted") == "true" for e in red.iter()):
        raise Fallo("network_security_config.xml sigue permitiendo HTTP (cleartextTrafficPermitted=\"true\").")
    actividades = {a.get(A + "name"): a for a in app.findall("activity")}
    principal = actividades.get(".MainActivity")
    if principal is None or principal.get(A + "exported") != "true" or principal.find("intent-filter") is None:
        raise Fallo("La actividad principal (.MainActivity) debe seguir exportada y con su intent-filter LAUNCHER, o la app no se podrá abrir.")
    admin = actividades.get(".AdminActivity")
    if admin is not None and admin.get(A + "exported") != "false":
        raise Fallo("AdminActivity sigue exportada: cualquier otra app del móvil puede abrir la pantalla de aprobar gastos. Pon android:exported=\"false\".")
    return "Manifiesto con mínimo privilegio: solo los permisos necesarios, sin depuración, sin copias de seguridad, sin HTTP y sin actividades internas exportadas."


# ----------------------------------------------------------------- secretos
def entradas(ruta):
    with zipfile.ZipFile(ruta) as z:
        return {n: z.read(n) for n in z.namelist()}


def secretos_apk():
    e = entradas(APK)
    clave = re.search(rb'name="maps_api_key">([^<]+)<', e["res/values/strings.xml"]).group(1).decode()
    token = re.search(rb"Bearer (gst_live_[0-9a-f]{32})", e["classes.dex"]).group(1).decode()
    debug = json.loads(e["assets/config.json"])["debug"]["password"]
    return {"la clave de API de mapas (strings.xml)": clave, "el token del administrador (classes.dex)": token,
            "la contraseña de depuración (assets/config.json)": debug}


def secretos():
    texto = informe("secretos.txt")
    faltan = [que for que, valor in secretos_apk().items() if valor not in texto]
    if faltan:
        raise Fallo(f"Has encontrado {3 - len(faltan)} de 3 secretos del APK. Falta " + " y ".join(faltan) + ". Copia el valor exacto.")
    return "Los tres secretos incrustados en el APK localizados: clave de API, token del administrador y contraseña de depuración."


# --------------------------------------------------------------- integridad
def huella(apk):
    with tempfile.TemporaryDirectory() as t:
        Path(t, "c.rsa").write_bytes(entradas(apk)["META-INF/CERT.RSA"])
        certs = subprocess.run(["openssl", "pkcs7", "-inform", "DER", "-in", f"{t}/c.rsa", "-print_certs"],
                               capture_output=True, text=True, check=True).stdout
        fp = subprocess.run(["openssl", "x509", "-noout", "-fingerprint", "-sha256"], input=certs,
                            capture_output=True, text=True, check=True).stdout
    return fp.split("=", 1)[1].strip().replace(":", "").upper()


def integridad():
    texto = informe("integridad.txt")
    a, b = entradas(APK), entradas(APK_MOD)
    cambiadas = [n for n in a if not n.startswith("META-INF/") and a[n] != b.get(n)]
    contenido = {n for n in a if not n.startswith("META-INF/")}
    citadas = {n for n in contenido if n in texto}
    if not set(cambiadas) & citadas:
        if citadas:
            raise Fallo(f"Has señalado {', '.join(sorted(citadas))}, pero esa entrada es idéntica en los dos APK. Compara el resumen SHA-256 de cada fichero.")
        raise Fallo("No indicas qué fichero del APK ha cambiado (con su ruta dentro del APK, por ejemplo res/values/strings.xml).")
    if citadas - set(cambiadas):
        raise Fallo(f"Además del fichero modificado citas {', '.join(sorted(citadas - set(cambiadas)))}, que no ha cambiado.")
    plano = re.sub(r"[^0-9A-Fa-f]", "", texto).upper()
    mod, oficial = huella(APK_MOD), huella(APK)
    if mod not in plano:
        raise Fallo("Falta la huella SHA-256 del certificado que firma el APK modificado (extráelo de META-INF/CERT.RSA con openssl pkcs7 y calcula la huella con openssl x509).")
    return f"Integridad comprobada: {cambiadas[0]} ha cambiado y el APK lo firma otro certificado ({mod[:16]}…, no {oficial[:16]}…). No debe instalarse."


# ------------------------------------------------------------ almacenamiento
def almacenamiento():
    texto = informe("fugas.txt")
    con = sqlite3.connect(f"file:{COPIA / 'databases/gastos.db'}?mode=ro", uri=True)
    iban = con.execute("SELECT iban FROM cuenta").fetchone()[0]
    con.close()
    faltan = []
    if password_ana() not in texto:
        faltan.append("la contraseña guardada en claro (shared_prefs)")
    if iban not in texto.replace(" ", ""):
        faltan.append("el IBAN de la base de datos local (databases)")
    if faltan:
        raise Fallo("En la copia del móvil aún no has localizado " + " ni ".join(faltan) + ".")
    return "Fugas localizadas en la copia del móvil: contraseña en SharedPreferences y cuenta bancaria en SQLite, ambas sin cifrar."


# ----------------------------------------------------------------- tráfico
def trafico():
    pcap = INFORME / "captura.pcap"
    if not pcap.is_file():
        raise Fallo("No existe /root/informe/captura.pcap: captura el tráfico con tcpdump mientras ejecutas gastos-sincronizar.")
    r = subprocess.run(["tcpdump", "-nn", "-r", str(pcap), "-A"], capture_output=True, text=True, errors="replace")
    if r.returncode != 0 and not r.stdout:
        raise Fallo(f"tcpdump no puede leer tu captura: {r.stderr.strip()[:200]}")
    pw = password_ana()
    if "POST /login" not in r.stdout or pw not in r.stdout:
        raise Fallo("Tu captura no contiene el inicio de sesión de la app. Captura en la interfaz lo (-i lo) y ejecuta gastos-sincronizar mientras tcpdump escribe el fichero (-w).")
    texto = informe("trafico.txt")
    if pw not in texto:
        raise Fallo("trafico.txt no recoge la contraseña que viaja en claro (búscala en la captura con tcpdump -A).")
    if not re.search(r"\b8081\b", texto):
        raise Fallo("trafico.txt no indica el puerto que usa HTTP sin cifrar.")
    if re.search(r"\b8443\b", texto):
        raise Fallo("En trafico.txt aparece el puerto 8443, pero ese tráfico va cifrado con TLS: solo se ve el saludo, no los datos.")
    return "Tráfico analizado: la contraseña viaja en claro por HTTP (8081); la subida de gastos por HTTPS (8443) no se puede leer."


# ------------------------------------------------------------------ compras
def clave():
    return bytes.fromhex(Path("/opt/lab/tienda/clave-verificacion").read_text().strip())


def recibo(pedido, firmar=True, **cambios):
    pago = {"pedido": pedido, "paquete": "com.empresa.gastos", "producto": "premium_mensual",
            "usuario": "ana", "estado": "comprado", "fecha": int(time.time()), **cambios}
    datos = base64.urlsafe_b64encode(json.dumps(pago, separators=(",", ":")).encode()).decode().rstrip("=")
    firma = hmac.new(clave(), datos.encode(), hashlib.sha256).hexdigest() if firmar else ""
    return {"datos": datos, "firma": firma}


def canjear(token, rec):
    req = urllib.request.Request(API + "/compras/canjear", data=json.dumps({"recibo": rec}).encode(), method="POST",
                                 headers={"Authorization": f"Bearer {token}", "Content-Type": "application/json", "X-CF-Check": "1"})
    try:
        with urllib.request.urlopen(req, timeout=15) as r:
            return r.status, json.loads(r.read())
    except urllib.error.HTTPError as e:
        return e.code, json.loads(e.read() or b"{}")
    except OSError as e:
        raise Fallo(f"La API no responde en {API} ({e}). Arráncala con gastos-reiniciar.")


def compras():
    bd = sqlite3.connect(GASTOS / "gastos.db", timeout=5)
    antes = dict(bd.execute("SELECT usuario, premium FROM usuarios"))
    t_ana, t_luis = MARCA + secrets.token_hex(8), MARCA + secrets.token_hex(8)
    with bd:
        bd.executemany("INSERT INTO tokens VALUES (?, ?)", [(t_ana, "ana"), (t_luis, "luis")])
    base = f"{MARCA}{secrets.token_hex(4)}-"
    try:
        def premium():
            return bd.execute("SELECT premium FROM usuarios WHERE usuario = 'ana'").fetchone()[0]

        manipulado = recibo(base + "m")
        pago = json.loads(base64.urlsafe_b64decode(manipulado["datos"] + "=="))
        pago["producto"] = "premium_anual"
        manipulado["datos"] = base64.urlsafe_b64encode(json.dumps(pago, separators=(",", ":")).encode()).decode().rstrip("=")
        ataques = [
            ("un recibo sin firma que la propia app se inventa", recibo(base + "a", firmar=False)),
            ("un recibo con una firma inventada", {**recibo(base + "b"), "firma": "0" * 64}),
            ("un recibo firmado al que se le ha cambiado el producto", manipulado),
            ("un recibo firmado de otra app (com.otra.app)", recibo(base + "c", paquete="com.otra.app")),
            ("un recibo firmado de una compra reembolsada", recibo(base + "d", estado="reembolsado")),
            ("un recibo firmado de una compra pendiente", recibo(base + "e", estado="pendiente")),
            ("un recibo firmado de un producto que no existe", recibo(base + "f", producto="gemas_infinitas")),
            ("el recibo de luis canjeado por ana", recibo(base + "g", usuario="luis")),
        ]
        for nombre, rec in ataques:
            codigo, resp = canjear(t_ana, rec)
            if codigo == 500:
                raise Fallo("compras.py da un error: " + resp.get("detalle", "").strip().splitlines()[-1])
            if codigo != 402:
                raise Fallo(f"El servidor acepta {nombre} (respuesta {codigo}). validar_recibo debe rechazarlo.")
        bueno = recibo(base + "ok")
        codigo, resp = canjear(t_ana, bueno)
        if codigo != 200 or not premium():
            raise Fallo(f"Una compra legítima de ana ya no activa premium ({codigo}: {resp.get('error', '')}). La validación es demasiado estricta.")
        codigo, _ = canjear(t_ana, bueno)
        if codigo != 402:
            raise Fallo("El mismo recibo se puede canjear dos veces (reutilización): comprueba en la tabla canjes si el pedido ya se usó.")
        codigo, _ = canjear(t_luis, recibo(base + "luis", usuario="luis", producto="premium_anual"))
        if codigo != 200:
            raise Fallo("Una compra legítima de luis (premium_anual) no se acepta.")
    finally:
        with bd:
            bd.execute("DELETE FROM canjes WHERE pedido LIKE ?", (MARCA + "%",))
            bd.execute("DELETE FROM tokens WHERE token LIKE ?", (MARCA + "%",))
            for u, p in antes.items():
                bd.execute("UPDATE usuarios SET premium = ? WHERE usuario = ?", (p, u))
        bd.close()
    return "Compras validadas en el servidor: firma, paquete, producto, estado, usuario y un solo uso por pedido. 8 fraudes rechazados y las compras legítimas aceptadas."


ACTIVIDADES = {"permisos": permisos, "secretos": secretos, "integridad": integridad,
               "almacenamiento": almacenamiento, "trafico": trafico, "compras": compras}

if __name__ == "__main__":
    try:
        print(ACTIVIDADES[sys.argv[1]]())
        sys.exit(0)
    except Fallo as e:
        print(e)
        sys.exit(1)
