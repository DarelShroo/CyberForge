#!/bin/sh
# Copia nocturna de los datos de la oficina (cron de las 02:30).
set -e
DESTINO=/srv/copias
FECHA=$(date +%Y%m%d)
tar -czf "$DESTINO/datos-$FECHA.tar.gz" -C /srv datos
find "$DESTINO" -name 'datos-*.tar.gz' -mtime +14 -delete
