"""Servicio de nóminas (127.0.0.1:8090).

  GET /version        versión desplegada
  GET /salud          comprobación de salud (200 si la configuración es válida)
  GET /neto?bruto=&irpf=
"""
import json
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, urlsplit

from calculo import neto

AQUI = Path(__file__).resolve().parent


def configuracion():
    cfg = json.loads((AQUI / "config.json").read_text())
    for clave in ("empresa", "seguridad_social"):
        if clave not in cfg:
            raise KeyError(clave)
    return cfg


class Manejador(BaseHTTPRequestHandler):
    def log_message(self, *args):
        pass

    def responder(self, codigo, texto):
        cuerpo = (texto + "\n").encode()
        self.send_response(codigo)
        self.send_header("Content-Type", "text/plain; charset=utf-8")
        self.send_header("Content-Length", str(len(cuerpo)))
        self.end_headers()
        self.wfile.write(cuerpo)

    def do_GET(self):
        url = urlsplit(self.path)
        if url.path == "/version":
            return self.responder(200, (AQUI / "VERSION").read_text().strip())
        if url.path == "/salud":
            try:
                configuracion()
            except Exception as e:  # noqa: BLE001
                return self.responder(500, f"configuración no válida: {e}")
            return self.responder(200, "ok")
        if url.path == "/neto":
            q = {k: v[0] for k, v in parse_qs(url.query).items()}
            try:
                cfg = configuracion()
                return self.responder(200, str(neto(float(q["bruto"]), float(q["irpf"]), cfg["seguridad_social"])))
            except (KeyError, ValueError) as e:
                return self.responder(400, f"petición no válida: {e}")
        self.responder(404, "no existe")


if __name__ == "__main__":
    ThreadingHTTPServer(("127.0.0.1", 8090), Manejador).serve_forever()
