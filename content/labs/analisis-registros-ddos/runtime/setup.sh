#!/usr/bin/env bash
# Estado inicial del laboratorio «Incidentes del SOC: DDoS por UDP y ataque a la web» (BRS07).
#  - /srv/incidentes/ddos: captura del DDoS (pcap real generado) y su
#    exportación en texto con tcpdump (conexiones.dat), como en la tarea.
#  - /srv/incidentes/web: access.log (Apache), auth.log (sshd) y vsftpd.log.
#  - whois-offline: consulta de sistemas autónomos simulada (sin Internet).
#  - Sin informe (/root/informe) y con el cortafuegos de arranque.
set -euo pipefail
source /labs/_common/base.sh
cf_reset_base

HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
rm -rf /srv/incidentes /root/informe
python3 "$HERE/escenario.py" generar
tcpdump -nn -tttt -r /srv/incidentes/ddos/conexiones.pcap > /srv/incidentes/ddos/conexiones.dat 2>/dev/null
chmod -R a+rX /srv/incidentes

cat > /root/LEEME.txt <<'TXT'
SOC de ACME SL — dos incidentes abiertos (8 de diciembre de 2026)

 1. DDoS por UDP contra el servidor 192.0.2.80 (ACME, AS64500, 192.0.2.0/24)
    /srv/incidentes/ddos/conexiones.pcap   captura (léela con tcpdump -nn -r)
    /srv/incidentes/ddos/conexiones.dat    la misma captura exportada en texto
    Necesitamos: el listado de IP únicas de origen del ataque y desde qué ISP
    y país llegan, para avisar a esos ISP y pedir el filtrado.

 2. Ataque a la web (y a los servicios del mismo servidor)
    /srv/incidentes/web/access.log   servidor web (formato combinado de Apache)
    /srv/incidentes/web/auth.log     SSH
    /srv/incidentes/web/vsftpd.log   FTP
    Necesitamos: herramientas ofensivas, páginas atacadas, usuarios probados
    en cada servicio y ficheros descargados.

 3. Contramedida: bloquear en el cortafuegos (nftables) todas las IP
    atacantes sin cortar a los clientes legítimos ni a la administración.

Entrega: un fichero por pregunta en /root/informe/ (ver cada actividad).
Geolocalización: «whois-offline» (base de datos SIMULADA: todas las IP y los
AS del escenario son de rangos reservados para documentación).
TXT
echo "Escenario preparado: $(wc -l < /srv/incidentes/ddos/conexiones.dat) líneas de captura y registros web en /srv/incidentes"
