#!/usr/bin/env python3
"""Libro de firmas de la banca en línea (laboratorio, 127.0.0.1:8080).

  GET  /                 libro de firmas
  POST /firmar           nombre, mensaje
  GET  /entrar           formulario de inicio de sesión
  POST /entrar           usuario, password
  POST /salir            cerrar sesión
  POST /moderar/borrar   id (solo moderadores)
  GET  /static/<fichero> ficheros estáticos (/opt/lab/libro/static)
  GET  /codigo           código de libro.py

La lógica que se corrige está en /opt/lab/libro/libro.py, que se vuelve a
cargar en cada petición. Este fichero no hace falta tocarlo.
"""
import importlib.util
import json
import secrets
import sqlite3
import time
import traceback
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

APP = Path("/opt/lab/libro")
BD = APP / "libro.db"
ESTATICOS = APP / "static"
REGISTRO = Path("/var/log/libro/peticiones.log")
TIPOS = {".css": "text/css", ".js": "text/javascript", ".png": "image/png", ".svg": "image/svg+xml"}


def logica():
    spec = importlib.util.spec_from_file_location("libro", APP / "libro.py")
    modulo = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(modulo)
    return modulo


def conectar():
    con = sqlite3.connect(BD, timeout=5)
    con.row_factory = sqlite3.Row
    return con


class Manejador(BaseHTTPRequestHandler):
    server_version = "LibroFirmas/1.0"

    def log_message(self, *args):
        pass

    # ----------------------------------------------------------- utilidades
    def enviar(self, codigo, cuerpo, tipo="text/plain; charset=utf-8", extra=None, libro=None):
        cabeceras = {}
        if libro is not None:
            try:
                cabeceras = libro.cabeceras_seguridad() or {}
            except Exception:
                return self.error_logica()
        datos = cuerpo.encode() if isinstance(cuerpo, str) else cuerpo
        self.send_response(codigo)
        self.send_header("Content-Type", tipo)
        self.send_header("Content-Length", str(len(datos)))
        for nombre, valor in (extra or []):
            self.send_header(nombre, valor)
        for nombre, valor in cabeceras.items():
            self.send_header(str(nombre), str(valor))
        self.end_headers()
        if self.command != "HEAD":
            self.wfile.write(datos)

    def registrar(self, **datos):
        if self.headers.get("X-CF-Check"):
            return
        datos = {"fecha": time.strftime("%Y-%m-%dT%H:%M:%S"), "ruta": urlsplit(self.path).path, **datos}
        with REGISTRO.open("a") as f:
            f.write(json.dumps(datos, ensure_ascii=False) + "\n")

    def formulario(self):
        largo = min(int(self.headers.get("Content-Length") or 0), 100_000)
        crudo = self.rfile.read(largo).decode("utf-8", "replace")
        return {k: v[0] for k, v in parse_qs(crudo, keep_blank_values=True).items()}

    def usuario_sesion(self, con):
        for parte in (self.headers.get("Cookie") or "").split(";"):
            nombre, _, valor = parte.strip().partition("=")
            if nombre == "sesion" and valor:
                fila = con.execute(
                    "SELECT u.usuario, u.rol FROM sesiones s JOIN usuarios u ON u.usuario = s.usuario WHERE s.sid = ?",
                    (valor,),
                ).fetchone()
                return (dict(fila), valor) if fila else (None, valor)
        return None, None

    def error_logica(self):
        self.enviar(500, "Error en libro.py:\n\n" + traceback.format_exc())

    # ----------------------------------------------------------------- GET
    def do_HEAD(self):
        self.do_GET()

    def do_GET(self):
        ruta = urlsplit(self.path).path
        try:
            libro, fallo = logica(), None
        except Exception:
            libro, fallo = None, traceback.format_exc()
        # El código y los estáticos se sirven aunque libro.py tenga errores.
        if ruta == "/codigo":
            return self.enviar(200, (APP / "libro.py").read_text(), libro=libro)
        if ruta.startswith("/static/"):
            fichero = (ESTATICOS / ruta[len("/static/"):]).resolve()
            if ESTATICOS.resolve() not in fichero.parents or not fichero.is_file():
                return self.enviar(404, "No existe.\n", libro=libro)
            return self.enviar(200, fichero.read_bytes(), TIPOS.get(fichero.suffix, "application/octet-stream"), libro=libro)
        if fallo:
            return self.enviar(500, "Error en libro.py:\n\n" + fallo)
        if ruta == "/entrar":
            html = ('<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Entrar</title></head><body>'
                    '<form method="post" action="/entrar"><label>Usuario <input name="usuario"></label>'
                    '<label>Contraseña <input type="password" name="password"></label><button>Entrar</button></form></body></html>')
            return self.enviar(200, html, "text/html; charset=utf-8", libro=libro)
        if ruta != "/":
            return self.enviar(404, "No existe esa página.\n", libro=libro)
        with conectar() as con:
            usuario, _ = self.usuario_sesion(con)
            comentarios = [dict(f) for f in con.execute("SELECT id, nombre, mensaje, fecha FROM comentarios ORDER BY id")]
        try:
            html = libro.pagina_libro(comentarios, usuario)
        except Exception:
            return self.error_logica()
        self.enviar(200, html, "text/html; charset=utf-8", libro=libro)

    # ---------------------------------------------------------------- POST
    def do_POST(self):
        ruta = urlsplit(self.path).path
        datos = self.formulario()
        try:
            libro = logica()
        except Exception:
            return self.error_logica()
        try:
            with conectar() as con:
                if ruta == "/firmar":
                    return self.firmar(libro, con, datos)
                if ruta == "/entrar":
                    return self.entrar(libro, con, datos)
                if ruta == "/salir":
                    _, sid = self.usuario_sesion(con)
                    con.execute("DELETE FROM sesiones WHERE sid = ?", (sid,))
                    con.commit()
                    return self.enviar(303, "", extra=[("Location", "/"), ("Set-Cookie", "sesion=; Path=/; Max-Age=0")], libro=libro)
                if ruta == "/moderar/borrar":
                    return self.borrar(libro, con, datos)
        except Exception:
            return self.error_logica()
        self.enviar(404, "No existe esa página.\n", libro=libro)

    def firmar(self, libro, con, datos):
        nombre, mensaje = datos.get("nombre", ""), datos.get("mensaje", "")
        motivo = libro.validar_comentario(nombre, mensaje)
        self.registrar(nombre=nombre, mensaje=mensaje, aceptado=motivo is None)
        if motivo:
            return self.enviar(400, f"Comentario rechazado: {motivo}\n", libro=libro)
        con.execute("INSERT INTO comentarios (nombre, mensaje, fecha) VALUES (?, ?, datetime('now'))", (nombre, mensaje))
        con.commit()  # antes de responder: la petición siguiente ya debe verlo
        self.enviar(303, "", extra=[("Location", "/")], libro=libro)

    def entrar(self, libro, con, datos):
        usuario, password = datos.get("usuario", "").strip().lower(), datos.get("password", "")
        if libro.bloqueado(con, usuario):
            self.registrar(usuario=usuario, resultado="bloqueado")
            return self.enviar(429, "Demasiados intentos. Espera unos minutos.\n", libro=libro)
        fila = con.execute("SELECT password FROM usuarios WHERE usuario = ?", (usuario,)).fetchone()
        if not fila or not libro.verificar_password(password, fila["password"]):
            if fila:
                libro.registrar_fallo(con, usuario)
                con.commit()
            self.registrar(usuario=usuario, resultado="fallo")
            return self.enviar(401, "Usuario o contraseña incorrectos.\n", libro=libro)
        libro.limpiar_fallos(con, usuario)
        if libro.necesita_actualizar(fila["password"]):
            con.execute("UPDATE usuarios SET password = ? WHERE usuario = ?", (libro.hash_password(password), usuario))
        sid = secrets.token_urlsafe(32)
        con.execute("INSERT INTO sesiones (sid, usuario, creada) VALUES (?, ?, strftime('%s','now'))", (sid, usuario))
        con.commit()
        self.registrar(usuario=usuario, resultado="correcto")
        self.enviar(303, "", extra=[("Location", "/"), ("Set-Cookie", libro.cabecera_cookie(sid))], libro=libro)

    def borrar(self, libro, con, datos):
        usuario, _ = self.usuario_sesion(con)
        if usuario is None:
            return self.enviar(401, "Inicia sesión.\n", libro=libro)
        if not libro.puede_moderar(usuario):
            self.registrar(usuario=usuario["usuario"], accion="borrar", resultado="denegado")
            return self.enviar(403, "No tienes permiso para moderar.\n", libro=libro)
        con.execute("DELETE FROM comentarios WHERE id = ?", (datos.get("id", ""),))
        con.commit()
        self.registrar(usuario=usuario["usuario"], accion="borrar", id=datos.get("id", ""))
        self.enviar(200, "Comentario borrado.\n", libro=libro)


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 8080), Manejador).serve_forever()
