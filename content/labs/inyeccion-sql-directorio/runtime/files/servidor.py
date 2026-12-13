#!/usr/bin/env python3
"""Directorio de empleados: aplicación interna del laboratorio (127.0.0.1:8000).

/usuario?id=N         buscar un empleado por identificador
/buscar?apellido=T    buscar empleados en activo por apellido
/codigo               ver el código del nivel activo («View source»)
El nivel de seguridad (bajo | imposible) se cambia con: directorio-nivel
"""
import importlib.util
import json
import sqlite3
import time
import traceback
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

APP = Path("/opt/lab/directorio")
BD = APP / "directorio.db"
NIVEL = Path("/etc/directorio/nivel")
REGISTRO = Path("/var/log/directorio/accesos.log")
MODULOS = {"bajo": APP / "consultas.py", "imposible": APP / "imposible.py"}


def nivel_actual():
    try:
        valor = NIVEL.read_text().strip()
    except OSError:
        return "bajo"
    return valor if valor in MODULOS else "bajo"


def cargar(nivel):
    spec = importlib.util.spec_from_file_location(f"consultas_{nivel}", MODULOS[nivel])
    modulo = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(modulo)
    return modulo


def conectar():
    # Solo lectura: las pruebas no pueden estropear los datos.
    return sqlite3.connect(f"file:{BD}?mode=ro", uri=True)


class Manejador(BaseHTTPRequestHandler):
    server_version = "Directorio/1.0"

    def log_message(self, *args):
        pass

    def responder(self, codigo, texto):
        cuerpo = texto.encode()
        self.send_response(codigo)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("Content-Length", str(len(cuerpo)))
        self.end_headers()
        self.wfile.write(cuerpo)

    def registrar(self, **datos):
        if self.headers.get("X-CF-Check"):
            return
        datos = {"fecha": time.strftime("%Y-%m-%dT%H:%M:%S"), **datos}
        with REGISTRO.open("a") as f:
            f.write(json.dumps(datos, ensure_ascii=False) + "\n")

    def do_GET(self):
        url = urlsplit(self.path)
        params = parse_qs(url.query, keep_blank_values=True)
        nivel = nivel_actual()
        if url.path == "/":
            return self.responder(200, f"Directorio de empleados — nivel de seguridad: {nivel}\n{__doc__}")
        if url.path == "/codigo":
            return self.responder(200, MODULOS[nivel].read_text())
        if url.path not in ("/usuario", "/buscar"):
            return self.responder(404, "No existe esa página.\n")
        campo = "id" if url.path == "/usuario" else "apellido"
        if campo not in params:
            return self.responder(400, f"Falta el parámetro «{campo}».\n")
        valor = params[campo][0]
        try:
            modulo = cargar(nivel)
        except Exception:
            return self.responder(500, f"No se puede cargar {MODULOS[nivel].name}:\n{traceback.format_exc(limit=0)}")
        funcion = "buscar_por_id" if url.path == "/usuario" else "buscar_por_apellido"
        if not hasattr(modulo, funcion):
            return self.responder(501, f"La búsqueda {url.path} no existe en el nivel «{nivel}».\n")
        con = conectar()
        try:
            filas = [tuple(f) for f in getattr(modulo, funcion)(con, valor)]
        except sqlite3.Error as e:
            self.registrar(nivel=nivel, ruta=url.path, param=valor, resultado="error", error=str(e))
            if nivel == "bajo":
                return self.responder(500, f"Error de la base de datos: {e}\n")
            return self.responder(500, "Se ha producido un error.\n")
        except (ValueError, TypeError):
            self.registrar(nivel=nivel, ruta=url.path, param=valor, resultado="rechazada")
            return self.responder(400, "Entrada no válida.\n")
        finally:
            con.close()
        inactivas = 0
        if url.path == "/buscar":
            con = conectar()
            bajas = {u for (u,) in con.execute("SELECT usuario FROM usuarios WHERE activo = 0")}
            con.close()
            inactivas = sum(1 for f in filas if f and f[0] in bajas)
        self.registrar(nivel=nivel, ruta=url.path, param=valor, resultado="filas",
                       filas=len(filas), inactivas=inactivas)
        if url.path == "/usuario":
            texto = "".join(f"ID: {valor}\nNombre: {f[0]}\nApellido: {f[1] if len(f) > 1 else ''}\n\n" for f in filas)
        else:
            etiquetas = ("Usuario", "Nombre", "Apellido", "Departamento")
            texto = "".join("".join(f"{e}: {v}\n" for e, v in zip(etiquetas, f)) + "\n" for f in filas)
        self.responder(200, texto or "Sin resultados.\n")


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 8000), Manejador).serve_forever()
