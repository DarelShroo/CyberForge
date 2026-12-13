#!/usr/bin/env bash
# Estado inicial del laboratorio «Inyección SQL: probar, entender y corregir» (PPS02).
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source /labs/_common/base.sh
cf_reset_base

APP=/opt/lab/directorio
install -d -m 755 "$APP" /etc/directorio /var/log/directorio /root/informe
install -m 644 "$HERE/files/consultas.py" "$HERE/files/imposible.py" "$APP/"
install -m 755 "$HERE/files/servidor.py" "$APP/"
install -m 755 "$HERE/files/directorio-nivel" "$HERE/files/directorio-reiniciar" /usr/local/bin/
rm -f "$APP/directorio.db" /var/log/directorio/accesos.log
python3 "$HERE/files/crear_bd.py" "$APP/directorio.db"
chmod 644 "$APP/directorio.db"
echo bajo > /etc/directorio/nivel
: > /var/log/directorio/accesos.log

cat > /root/LEEME.txt <<'TXT'
Directorio de empleados de la empresa de Julián: http://127.0.0.1:8000
  /usuario?id=N        buscar por identificador
  /buscar?apellido=T   buscar empleados en activo por apellido
  /codigo              código del nivel activo
Nivel de seguridad: directorio-nivel [bajo|imposible]
Código: /opt/lab/directorio (consultas.py = nivel bajo; imposible.py)
Peticiones registradas: /var/log/directorio/accesos.log
Tus respuestas van en /root/informe/
Ejemplo: curl -G http://127.0.0.1:8000/usuario --data-urlencode "id=1"
Si el servidor se detiene: directorio-reiniciar
TXT

setsid python3 "$APP/servidor.py" >/dev/null 2>&1 < /dev/null &
cf_wait_port 8000 || { echo "El directorio no arrancó" >&2; exit 1; }
echo "Escenario preparado: directorio de empleados en http://127.0.0.1:8000"
