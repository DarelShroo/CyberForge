#!/usr/bin/env bash
# Estado inicial del laboratorio «XSS, sesiones y contraseñas en el libro de firmas» (PPS03).
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source /labs/_common/base.sh
cf_reset_base

APP=/opt/lab/libro
install -d -m 755 "$APP" "$APP/static" /var/log/libro /root/informe
install -m 644 "$HERE/files/libro.py" "$APP/"
install -m 755 "$HERE/files/servidor.py" "$APP/"
install -m 644 "$HERE/files/static/libro.css" "$APP/static/"
install -m 755 "$HERE/files/libro-reiniciar" /usr/local/bin/
rm -f "$APP/libro.db"
python3 "$HERE/files/crear_bd.py" "$APP/libro.db"
: > /var/log/libro/peticiones.log

cat > /root/LEEME.txt <<'TXT'
Libro de firmas de la banca en línea: http://127.0.0.1:8080
  GET  /                  libro (lo que ve cualquier visitante)
  POST /firmar            nombre, mensaje
  POST /entrar            usuario, password   (formulario en GET /entrar)
  POST /moderar/borrar    id                  (solo moderadores)
  GET  /codigo            código de libro.py
Código que corriges: /opt/lab/libro/libro.py (se recarga en cada petición)
Ficheros estáticos:  /opt/lab/libro/static/  (se sirven en /static/)
Base de datos:       /opt/lab/libro/libro.db (sqlite3)
Peticiones:          /var/log/libro/peticiones.log
Cuenta de pruebas:   julian / Julian.Banca1
Ejemplos:
  curl -s http://127.0.0.1:8080/
  curl -s -X POST http://127.0.0.1:8080/firmar --data-urlencode "nombre=Ana" --data-urlencode "mensaje=Hola"
  curl -s -i -c /tmp/c -X POST http://127.0.0.1:8080/entrar -d "usuario=julian&password=Julian.Banca1"
Si el servidor se detiene: libro-reiniciar
TXT

setsid python3 "$APP/servidor.py" >/dev/null 2>&1 < /dev/null &
cf_wait_port 8080 || { echo "El libro de firmas no arrancó" >&2; exit 1; }
echo "Escenario preparado: libro de firmas en http://127.0.0.1:8080"
