#!/usr/bin/env python3
"""Genera el escenario de la app de gastos (PPS04) con valores nuevos en cada reinicio.

  /root/app/fuente/                 proyecto Android (manifiesto y configuración de red)
  /root/app/gastos-1.4.apk          APK oficial, firmado por la empresa
  /root/app/huella-oficial.txt      huella SHA-256 del certificado de la empresa
  /root/descargas/gastos-1.4-mod.apk  el «mismo» APK descargado de una tienda no oficial
  /root/copia-dispositivo/          copia de los datos de la app sacada de un móvil
  /opt/lab/gastos/                  API de la empresa, compras.py y base de datos
  /opt/lab/tienda/clave-verificacion  clave con la que se verifican los recibos de la tienda

Los APK son ZIP con la estructura real de un APK y firma v1 (META-INF). El
manifiesto y los recursos van ya decodificados, como los deja apktool; el
classes.dex es un binario de prácticas que contiene las cadenas del código.
"""
import base64
import hashlib
import json
import os
import random
import secrets
import sqlite3
import string
import subprocess
import tempfile
import zipfile
from pathlib import Path

ROOT = Path("/root")
APP = ROOT / "app"
GASTOS = Path("/opt/lab/gastos")
TIENDA = Path("/opt/lab/tienda")
PAQUETE = "com.empresa.gastos"

alfa = string.ascii_letters + string.digits
maps_key = "AIzaSy" + "".join(secrets.choice(alfa + "_-") for _ in range(33))
token_admin = "gst_live_" + secrets.token_hex(16)
debug_password = "Debug-" + secrets.token_hex(4)
password_ana = "Gastos-" + "".join(secrets.choice(alfa) for _ in range(10))
iban = "ES" + "".join(secrets.choice(string.digits) for _ in range(22))

MANIFIESTO = f"""<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android"
    package="{PAQUETE}"
    android:versionCode="14"
    android:versionName="1.4">

    <uses-permission android:name="android.permission.INTERNET" />
    <uses-permission android:name="android.permission.CAMERA" />
    <uses-permission android:name="android.permission.READ_CONTACTS" />
    <uses-permission android:name="android.permission.READ_SMS" />
    <uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
    <uses-permission android:name="android.permission.RECORD_AUDIO" />

    <application
        android:label="@string/app_name"
        android:icon="@mipmap/ic_launcher"
        android:allowBackup="true"
        android:debuggable="true"
        android:usesCleartextTraffic="true"
        android:networkSecurityConfig="@xml/network_security_config">

        <activity android:name=".MainActivity" android:exported="true">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <activity android:name=".TicketActivity" android:exported="false" />

        <!-- Pantalla interna de soporte: aprobar gastos de cualquier empleado -->
        <activity android:name=".AdminActivity" android:exported="true" />

    </application>
</manifest>
"""

RED = """<?xml version="1.0" encoding="utf-8"?>
<network-security-config>
    <base-config cleartextTrafficPermitted="true">
        <trust-anchors>
            <certificates src="system" />
        </trust-anchors>
    </base-config>
</network-security-config>
"""

STRINGS = f"""<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">Gastos Empresa</string>
    <string name="api_base">http://api.gastos.example:8081</string>
    <string name="maps_api_key">{maps_key}</string>
    <string name="boton_foto">Fotografiar ticket</string>
</resources>
"""

CONFIG = json.dumps({
    "api_base": "http://api.gastos.example:8081",
    "sync_https": "https://api.gastos.example:8443",
    "debug": {"usuario": "soporte", "password": debug_password},
    "reintentos": 3,
}, indent=2) + "\n"


def dex(cadenas):
    """Binario de prácticas con cabecera DEX y las cadenas entre bytes aleatorios."""
    rnd = random.Random(secrets.randbits(64))
    partes = [b"dex\n035\x00" + bytes(rnd.getrandbits(8) for _ in range(104))]
    for c in cadenas:
        partes.append(bytes(rnd.getrandbits(8) & 0x1F for _ in range(rnd.randint(40, 160))))
        partes.append(c.encode() + b"\x00")
    partes.append(bytes(rnd.getrandbits(8) for _ in range(2048)))
    return b"".join(partes)


CODIGO = [
    "Lcom/empresa/gastos/MainActivity;", "Lcom/empresa/gastos/ApiClient;",
    "Lcom/empresa/gastos/AdminActivity;", "onCreate", "sincronizar",
    "Authorization", "Bearer " + token_admin, "/v1/gastos/aprobar",
    "http://api.gastos.example:8081/login", "SharedPreferences", "sesion",
]


def firmar_v1(entradas, clave, cert):
    """Añade META-INF (MANIFEST.MF, CERT.SF, CERT.RSA) como jarsigner (esquema v1)."""
    d = lambda b: base64.b64encode(hashlib.sha256(b).digest()).decode()
    bloques = {n: f"Name: {n}\r\nSHA-256-Digest: {d(c)}\r\n\r\n" for n, c in entradas.items()}
    cab = "Manifest-Version: 1.0\r\nCreated-By: 1.0 (Android)\r\n\r\n"
    mf = (cab + "".join(bloques.values())).encode()
    sf = ("Signature-Version: 1.0\r\nCreated-By: 1.0 (Android)\r\n"
          f"SHA-256-Digest-Manifest: {d(mf)}\r\n\r\n"
          + "".join(f"Name: {n}\r\nSHA-256-Digest: {d(b.encode())}\r\n\r\n" for n, b in bloques.items())).encode()
    with tempfile.TemporaryDirectory() as t:
        Path(t, "CERT.SF").write_bytes(sf)
        subprocess.run(["openssl", "smime", "-sign", "-binary", "-noattr", "-outform", "DER",
                        "-signer", cert, "-inkey", clave, "-in", f"{t}/CERT.SF", "-out", f"{t}/CERT.RSA"],
                       check=True, capture_output=True)
        rsa = Path(t, "CERT.RSA").read_bytes()
    return {"META-INF/MANIFEST.MF": mf, "META-INF/CERT.SF": sf, "META-INF/CERT.RSA": rsa}


def certificado(directorio, cn):
    clave, cert = f"{directorio}/{cn}.key", f"{directorio}/{cn}.pem"
    subprocess.run(["openssl", "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "3650",
                    "-subj", f"/CN={cn}/O=Gastos Empresa/C=ES", "-keyout", clave, "-out", cert],
                   check=True, capture_output=True)
    return clave, cert


def apk(ruta, entradas, clave, cert):
    with zipfile.ZipFile(ruta, "w", zipfile.ZIP_DEFLATED) as z:
        for n, c in {**entradas, **firmar_v1(entradas, clave, cert)}.items():
            z.writestr(n, c)


def main():
    for d in (APP / "fuente/app/src/main/res/xml", ROOT / "descargas", ROOT / "informe", GASTOS, TIENDA):
        d.mkdir(parents=True, exist_ok=True)
    fuente = APP / "fuente/app/src/main"
    (fuente / "AndroidManifest.xml").write_text(MANIFIESTO)
    (fuente / "res/xml/network_security_config.xml").write_text(RED)

    entradas = {
        "AndroidManifest.xml": MANIFIESTO.encode(),
        "classes.dex": dex(CODIGO),
        "res/values/strings.xml": STRINGS.encode(),
        "res/xml/network_security_config.xml": RED.encode(),
        "assets/config.json": CONFIG.encode(),
        "res/drawable/logo.png": b"\x89PNG\r\n\x1a\n" + secrets.token_bytes(600),
    }
    with tempfile.TemporaryDirectory() as t:
        clave, cert = certificado(t, "Gastos Empresa SL")
        apk(APP / "gastos-1.4.apk", entradas, clave, cert)
        huella = subprocess.run(["openssl", "x509", "-in", cert, "-noout", "-fingerprint", "-sha256"],
                                check=True, capture_output=True, text=True).stdout.split("=", 1)[1].strip()
        (APP / "huella-oficial.txt").write_text(f"Certificado de firma de Gastos Empresa SL (SHA-256):\n{huella}\n")
        # Versión «de una tienda alternativa»: una entrada cambiada y firmada por otro.
        mod = dict(entradas)
        cambio = random.choice(["classes.dex", "assets/config.json", "res/values/strings.xml"])
        if cambio == "classes.dex":
            mod[cambio] = dex(CODIGO + ["Lcom/sync/Helper;", "http://203.0.113.77/c2/upload", "READ_SMS"])
        elif cambio == "assets/config.json":
            mod[cambio] = CONFIG.replace("api.gastos.example", "api-gastos.example.net").encode()
        else:
            mod[cambio] = STRINGS.replace("http://api.gastos.example:8081", "http://203.0.113.77:8081").encode()
        clave2, cert2 = certificado(t, "Gastos Empresa")
        apk(ROOT / "descargas/gastos-1.4-mod.apk", mod, clave2, cert2)

    # Copia de los datos de la app sacada de un móvil (allowBackup="true").
    datos = ROOT / "copia-dispositivo/data/data" / PAQUETE
    (datos / "shared_prefs").mkdir(parents=True, exist_ok=True)
    (datos / "databases").mkdir(parents=True, exist_ok=True)
    (datos / "shared_prefs/sesion.xml").write_text(
        "<?xml version='1.0' encoding='utf-8' standalone='yes' ?>\n<map>\n"
        '    <string name="usuario">ana</string>\n'
        f'    <string name="password">{password_ana}</string>\n'
        f'    <string name="token">{secrets.token_urlsafe(24)}</string>\n'
        '    <boolean name="recordar" value="true" />\n</map>\n')
    (datos / "shared_prefs/ajustes.xml").write_text(
        "<?xml version='1.0' encoding='utf-8' standalone='yes' ?>\n<map>\n"
        '    <string name="tema">oscuro</string>\n    <int name="version" value="14" />\n</map>\n')
    con = sqlite3.connect(datos / "databases/gastos.db")
    con.executescript("""
        CREATE TABLE gastos (id INTEGER PRIMARY KEY, fecha TEXT, concepto TEXT, importe REAL);
        CREATE TABLE cuenta (titular TEXT, iban TEXT);""")
    con.executemany("INSERT INTO gastos (fecha, concepto, importe) VALUES (?, ?, ?)",
                    [("2026-11-03", "Taxi aeropuerto", 32.5), ("2026-11-03", "Hotel Valencia", 118.0),
                     ("2026-11-04", "Comida con cliente", 64.2)])
    con.execute("INSERT INTO cuenta VALUES ('Ana Ruiz', ?)", (iban,))
    con.commit()
    con.close()

    # Servidor de la empresa.
    (GASTOS / "cliente.json").write_text(json.dumps({"usuario": "ana", "password": password_ana}) + "\n")
    os.chmod(GASTOS / "cliente.json", 0o600)
    (TIENDA / "clave-verificacion").write_text(secrets.token_hex(32) + "\n")
    os.chmod(TIENDA / "clave-verificacion", 0o600)
    con = sqlite3.connect(GASTOS / "gastos.db")
    con.executescript("""
        CREATE TABLE usuarios (usuario TEXT PRIMARY KEY, password TEXT NOT NULL, premium INTEGER NOT NULL DEFAULT 0);
        CREATE TABLE tokens (token TEXT PRIMARY KEY, usuario TEXT NOT NULL);
        CREATE TABLE gastos (id INTEGER PRIMARY KEY, usuario TEXT, concepto TEXT, importe REAL);
        CREATE TABLE canjes (id INTEGER PRIMARY KEY, pedido TEXT, usuario TEXT, producto TEXT, fecha INTEGER);""")
    def kdf(p):
        sal = os.urandom(16)
        return f"scrypt$16384$8$1${sal.hex()}${hashlib.scrypt(p.encode(), salt=sal, n=16384, r=8, p=1).hex()}"
    con.executemany("INSERT INTO usuarios (usuario, password) VALUES (?, ?)",
                    [("ana", kdf(password_ana)), ("luis", kdf(secrets.token_urlsafe(12)))])
    con.commit()
    con.close()


if __name__ == "__main__":
    main()
