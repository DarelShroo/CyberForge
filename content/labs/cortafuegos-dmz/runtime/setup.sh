#!/usr/bin/env bash
# Estado inicial del laboratorio «Cortafuegos del servidor web de la DMZ» (BRS06).
#  - El contenedor hace de servidor web de la DMZ: nginx (80/443), sshd (22),
#    panel del gestor de contenidos (8080) y una base de datos heredada (3306),
#    todos escuchando en todas las interfaces.
#  - Cortafuegos heredado «de primera generación»: política accept, sin filtrado
#    de salida y unas pocas reglas solo por IP de origen que mantiene un proveedor.
#  - Feed de IOC del proveedor en /root/iocs, con un falso positivo interno.
#  - Rutas hacia la red corporativa y por defecto (sin pasarela real: la red del
#    laboratorio no tiene salida) para que el tráfico de salida llegue al
#    cortafuegos y pueda comprobarse.
set -euo pipefail
source /labs/_common/base.sh
cf_reset_base

# --- Rutas del escenario (cf_reset_base las elimina: proto static) -----------
ip route replace 10.20.0.0/16 dev eth0 proto static
ip route replace default dev eth0 proto static metric 900

# --- Servicios del servidor web ---------------------------------------------
install -d -m 755 /var/www/tienda /etc/ssl/tienda
echo '<h1>Gestión de stock — tienda.empresa.local</h1>' > /var/www/tienda/index.html
openssl req -x509 -newkey rsa:2048 -nodes -days 365 -subj '/CN=tienda.empresa.local' \
  -addext 'subjectAltName=DNS:tienda.empresa.local' \
  -keyout /etc/ssl/tienda/tienda.key -out /etc/ssl/tienda/tienda.crt 2>/dev/null
chmod 600 /etc/ssl/tienda/tienda.key
rm -f /etc/nginx/sites-enabled/*
cat > /etc/nginx/sites-enabled/tienda <<'CONF'
server {
    listen 80;
    listen 443 ssl;
    server_name tienda.empresa.local;
    ssl_certificate     /etc/ssl/tienda/tienda.crt;
    ssl_certificate_key /etc/ssl/tienda/tienda.key;
    root /var/www/tienda;
}
CONF
nginx
cf_start_sshd

# Panel del CMS y base de datos heredada: servicios simulados (solo escuchan).
install -d -m 755 /opt/lab/cms
echo '<h1>Panel de administración del CMS</h1>' > /opt/lab/cms/index.html
setsid python3 -m http.server 8080 --directory /opt/lab/cms >/dev/null 2>&1 < /dev/null &
cat > /opt/lab/bd-heredada.py <<'PY'
import socket
s = socket.socket(); s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
s.bind(("0.0.0.0", 3306)); s.listen(8)
while True:
    c, _ = s.accept()
    try: c.sendall(b"5.5.5-10.3.39-MariaDB-heredado\n")
    finally: c.close()
PY
setsid python3 /opt/lab/bd-heredada.py >/dev/null 2>&1 < /dev/null &

# --- Cortafuegos heredado ------------------------------------------------------
nft -f - <<'NFT'
table inet filtro {
	chain entrada {
		type filter hook input priority filter; policy accept;
		# Reglas que añade el proveedor externo con IP «peligrosas» (solo por origen)
		ip saddr 198.51.100.7 drop
		ip saddr 192.0.2.66 drop
	}
}
NFT

# --- Política de flujos y feed de IOC -----------------------------------------
install -d -m 755 /root/iocs
cat > /root/iocs/feed-proveedor.txt <<'TXT'
# Feed de indicadores de compromiso (IOC) — Proveedor de seguridad gestionada
# Formato: una dirección o red por línea. Actualizado: 2026-12-09
198.51.100.7        # C2 de una botnet (ya bloqueada a mano en el cortafuegos)
198.51.100.23       # escáner masivo de vulnerabilidades web
192.0.2.64/28       # rango de un proveedor de alojamiento abusado (phishing)
203.0.113.200       # fuerza bruta contra paneles de administración
10.20.0.53          # «resolución DNS anómala» detectada por el proveedor
TXT

cat > /root/LEEME.txt <<'TXT'
web-dmz-01 (servidor web de la DMZ) — encargo del técnico de ciberseguridad

El cortafuegos de este servidor es «de primera generación»: acepta todo y solo
bloquea un par de IP que añade el proveedor. Hay que dejarlo así (tabla nft
propia, por ejemplo «inet filtro»):

 Redes (plan de direccionamiento)
   Internet ..................... cualquier dirección no corporativa
   DMZ .......................... este servidor (en el laboratorio: la IP de eth0)
   Usuarios ..................... 10.20.10.0/24
   Servidores internos .......... 10.20.0.0/24  DNS 10.20.0.53 · NTP 10.20.0.123
                                                ficheros 10.20.0.10 · directorio 10.20.0.20
   Proxy de salida (DMZ) ........ 10.20.50.8:3128
   VLAN de administración ....... 10.20.99.0/24
   Consola de gestión (CyberForge) la IP del contenedor «web» → 7070/tcp

 1. ENTRADA: por defecto se deniega. Web (80, 443) para todos; SSH (22) y el
    panel del CMS (8080) solo desde la VLAN de administración; la base de
    datos (3306) solo en local; ping solo desde administración; el puerto
    7070 solo desde la consola de gestión. Respuestas y errores ICMP de
    conexiones existentes sí; paquetes inválidos no.
 2. SALIDA: por defecto se deniega. Solo DNS (53 udp/tcp) al DNS corporativo,
    NTP (123/udp) al servidor de hora, el proxy (3128/tcp) y el tráfico local.
    Nada directo a Internet ni a la red interna.
 3. IOC: carga el feed /root/iocs/feed-proveedor.txt en un conjunto nft
    llamado «iocs» y bloquea esas direcciones antes que cualquier otra regla.
    Revisa el feed: lo que sea nuestro es un falso positivo y no se bloquea.
 4. PERSISTENCIA: guarda el cortafuegos en /etc/nftables.conf de forma que
    aplicarlo con «nft -f» deje exactamente estas reglas.

Red de seguridad: si un cambio corta el acceso de la consola de gestión, el
cortafuegos vuelve solo al estado anterior en unos 20 segundos.
TXT

cf_wait_port 443 || { echo "nginx no ha arrancado"; exit 1; }
cf_wait_port 22 || { echo "sshd no ha arrancado"; exit 1; }
cf_wait_port 8080 || { echo "El panel del CMS no ha arrancado"; exit 1; }
cf_wait_port 3306 || { echo "La base de datos simulada no ha arrancado"; exit 1; }
echo "Escenario preparado: web-dmz-01 con nginx :80/:443, sshd :22, CMS :8080, BD :3306 y cortafuegos heredado"
