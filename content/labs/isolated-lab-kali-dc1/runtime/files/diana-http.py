#!/usr/bin/env python3
"""Servidor web emulado de la diana DC-1 (solo cabeceras y una página fija).

No hay ningún Apache vulnerable: solo se imita la cabecera Server que
devolvía la diana de la práctica, para que el alumno la identifique.
"""
import sys
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

PAGE = b"<html><body><h1>It works!</h1></body></html>\n"


class Diana(BaseHTTPRequestHandler):
    timeout = 3
    protocol_version = "HTTP/1.1"

    def version_string(self):
        return "Apache/2.2.22 (Debian)"

    def _headers(self):
        self.send_response(200)
        self.send_header("Content-Type", "text/html")
        self.send_header("Content-Length", str(len(PAGE)))
        self.end_headers()

    def do_HEAD(self):
        self._headers()

    def do_GET(self):
        self._headers()
        self.wfile.write(PAGE)

    def log_message(self, *args):
        pass


ThreadingHTTPServer((sys.argv[1], 80), Diana).serve_forever()
