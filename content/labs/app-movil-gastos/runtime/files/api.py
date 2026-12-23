#!/usr/bin/env python3
"""API de la app de gastos (laboratorio). Escucha en 127.0.0.1:8081 (HTTP) y
127.0.0.1:8443 (HTTPS, certificado en /opt/lab/gastos/tls).

  POST /login             {"usuario", "password"} -> {"token"}
  GET  /yo                Authorization: Bearer <token> -> {"usuario", "premium"}
  POST /gastos            Authorization: Bearer <token>, {"concepto", "importe"}
  POST /compras/canjear   Authorization: Bearer <token>, {"recibo": {"datos", "firma"}}

La validación de las compras está en /opt/lab/gastos/compras.py, que se vuelve
a cargar en cada petición. Este fichero no hace falta tocarlo.
"""
import base64
import hashlib
import hmac
import importlib.util
import json
import secrets
import sqlite3
import ssl
import threading
import time
import traceback
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path

GASTOS = Path("/opt/lab/gastos")
BD = GASTOS / "gastos.db"
REGISTRO = Path("/var/log/gastos/api.log")


def compras():
    spec = importlib.util.spec_from_file_location("compras", GASTOS / "compras.py")
    modulo = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(modulo)
    return modulo


def verificar_password(password, guardado):
    _, n, r, p, sal, h = guardado.split("$")
    calc = hashlib.scrypt(password.encode(), salt=bytes.fromhex(sal), n=int(n), r=int(r), p=int(p))
    return hmac.compare_digest(calc.hex(), h)


class Manejador(BaseHTTPRequestHandler):
    server_version = "GastosAPI/1.4"

    def log_message(self, *args):
        pass

    def responder(self, codigo, datos):
        cuerpo = json.dumps(datos, ensure_ascii=False).encode()
        self.send_response(codigo)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(cuerpo)))
        self.end_headers()
        self.wfile.write(cuerpo)
        if not self.headers.get("X-CF-Check"):
            with REGISTRO.open("a") as f:
                f.write(json.dumps({"fecha": time.strftime("%Y-%m-%dT%H:%M:%S"), "puerto": self.server.server_port,
                                    "ruta": self.path, "codigo": codigo}) + "\n")

    def cuerpo(self):
        largo = min(int(self.headers.get("Content-Length") or 0), 100_000)
        try:
            return json.loads(self.rfile.read(largo) or b"{}")
        except ValueError:
            return None

    def usuario(self, con):
        auth = self.headers.get("Authorization", "")
        if not auth.startswith("Bearer "):
            return None
        fila = con.execute("SELECT usuario FROM tokens WHERE token = ?", (auth[7:].strip(),)).fetchone()
        return fila[0] if fila else None

    def do_GET(self):
        with sqlite3.connect(BD, timeout=5) as con:
            if self.path == "/yo":
                u = self.usuario(con)
                if not u:
                    return self.responder(401, {"error": "token no válido"})
                premium = con.execute("SELECT premium FROM usuarios WHERE usuario = ?", (u,)).fetchone()[0]
                return self.responder(200, {"usuario": u, "premium": bool(premium)})
        self.responder(404, {"error": "no existe"})

    def do_POST(self):
        datos = self.cuerpo()
        if datos is None:
            return self.responder(400, {"error": "JSON no válido"})
        with sqlite3.connect(BD, timeout=5) as con:
            if self.path == "/login":
                fila = con.execute("SELECT password FROM usuarios WHERE usuario = ?", (str(datos.get("usuario")),)).fetchone()
                if not fila or not verificar_password(str(datos.get("password", "")), fila[0]):
                    return self.responder(401, {"error": "usuario o contraseña incorrectos"})
                token = secrets.token_urlsafe(24)
                con.execute("INSERT INTO tokens VALUES (?, ?)", (token, datos["usuario"]))
                con.commit()  # antes de responder: quien recibe el 200 ya puede usarlo
                return self.responder(200, {"token": token})
            u = self.usuario(con)
            if not u:
                return self.responder(401, {"error": "token no válido"})
            if self.path == "/gastos":
                con.execute("INSERT INTO gastos (usuario, concepto, importe) VALUES (?, ?, ?)",
                            (u, str(datos.get("concepto", "")), float(datos.get("importe") or 0)))
                con.commit()
                return self.responder(201, {"ok": True})
            if self.path == "/compras/canjear":
                return self.canjear(con, u, datos.get("recibo"))
        self.responder(404, {"error": "no existe"})

    def canjear(self, con, usuario, recibo):
        if not isinstance(recibo, dict) or not isinstance(recibo.get("datos"), str):
            return self.responder(400, {"error": "falta el recibo"})
        try:
            pago = json.loads(base64.urlsafe_b64decode(recibo["datos"] + "=" * (-len(recibo["datos"]) % 4)))
        except ValueError:
            return self.responder(400, {"error": "recibo ilegible"})
        try:
            motivo = compras().validar_recibo(recibo, usuario, con)
        except Exception:
            return self.responder(500, {"error": "fallo en compras.py", "detalle": traceback.format_exc()})
        if motivo:
            return self.responder(402, {"error": f"compra no válida: {motivo}"})
        con.execute("INSERT INTO canjes (pedido, usuario, producto, fecha) VALUES (?, ?, ?, ?)",
                    (str(pago.get("pedido")), usuario, str(pago.get("producto")), int(time.time())))
        con.execute("UPDATE usuarios SET premium = 1 WHERE usuario = ?", (usuario,))
        con.commit()
        self.responder(200, {"premium": True, "producto": pago.get("producto")})


def servir(puerto, tls=False):
    srv = ThreadingHTTPServer(("127.0.0.1", puerto), Manejador)
    if tls:
        ctx = ssl.SSLContext(ssl.PROTOCOL_TLS_SERVER)
        ctx.load_cert_chain(GASTOS / "tls/api.pem", GASTOS / "tls/api.key")
        srv.socket = ctx.wrap_socket(srv.socket, server_side=True)
    srv.serve_forever()


if __name__ == "__main__":
    threading.Thread(target=servir, args=(8443, True), daemon=True).start()
    servir(8081)
