#!/usr/bin/env bash
# Estado inicial del laboratorio "Credenciales: PKI interna y RADIUS" (BRS04).
#  - nginx sirve la intranet con un certificado autofirmado y a nombre de otro host.
#  - En /root/recibidos hay cinco certificados de un proveedor, con su CA y su CRL.
#  - FreeRADIUS autentica con una cuenta compartida "wifi" y contraseñas en claro,
#    y acepta peticiones de cualquier dirección con secretos débiles.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source /labs/_common/base.sh
cf_reset_base
rm -rf /run/freeradius/* 2>/dev/null || true

# --- Intranet web con un certificado inadecuado ------------------------------
install -d -m 755 /var/www/intranet /etc/ssl/intranet
echo '<h1>Intranet de la empresa</h1>' > /var/www/intranet/index.html
openssl req -x509 -newkey rsa:2048 -nodes -days 3650 -subj '/CN=localhost' \
  -keyout /etc/ssl/intranet/intranet.key -out /etc/ssl/intranet/intranet.crt 2>/dev/null
chmod 644 /etc/ssl/intranet/intranet.key   # error de partida: clave legible por todos
cat > /etc/nginx/sites-enabled/intranet <<'CONF'
server {
    listen 443 ssl;
    server_name intranet.empresa.local;
    ssl_certificate     /etc/ssl/intranet/intranet.crt;
    ssl_certificate_key /etc/ssl/intranet/intranet.key;
    root /var/www/intranet;
}
CONF
nginx

# --- Certificados recibidos de un proveedor ---------------------------------
P=/opt/lab/proveedor; install -d -m 700 "$P/db"; touch "$P/db/index.txt"
echo 1000 > "$P/db/serial"; echo 1000 > "$P/db/crlnumber"
cat > "$P/ca.cnf" <<CNF
[ca]
default_ca = prov
[prov]
dir = $P
database = \$dir/db/index.txt
serial = \$dir/db/serial
crlnumber = \$dir/db/crlnumber
new_certs_dir = \$dir
certificate = \$dir/ca.crt
private_key = \$dir/ca.key
default_md = sha256
default_days = 365
default_crl_days = 3650
policy = pol
unique_subject = no
copy_extensions = copy
[pol]
commonName = supplied
CNF
openssl req -x509 -newkey rsa:2048 -nodes -keyout "$P/ca.key" -out "$P/ca.crt" -days 3650 \
  -subj '/O=Proveedor de Pagos SL/CN=CA Proveedor de Pagos' \
  -addext 'basicConstraints=critical,CA:TRUE' -addext 'keyUsage=critical,keyCertSign,cRLSign' 2>/dev/null
emitir() {  # emitir <nombre> <cn> [opciones de openssl ca]
  local n="$1" cn="$2"; shift 2
  openssl req -newkey rsa:2048 -nodes -keyout "$P/$n.key" -out "$P/$n.csr" -subj "/CN=$cn" \
    -addext "subjectAltName=DNS:$cn" 2>/dev/null
  openssl ca -batch -config "$P/ca.cnf" -in "$P/$n.csr" -out "$P/$n.pem" -notext "$@" 2>/dev/null
}
emitir pasarela-a www.otra-empresa.local
emitir pasarela-b pagos.proveedor.local
emitir pasarela-d pagos.proveedor.local -startdate 20230101000000Z -enddate 20240101000000Z
emitir pasarela-e pagos.proveedor.local
openssl ca -batch -config "$P/ca.cnf" -revoke "$P/pasarela-e.pem" -crl_reason keyCompromise 2>/dev/null
openssl ca -batch -config "$P/ca.cnf" -gencrl -out "$P/crl.pem" 2>/dev/null
openssl req -x509 -newkey rsa:2048 -nodes -keyout "$P/pasarela-c.key" -out "$P/pasarela-c.pem" -days 365 \
  -subj '/CN=pagos.proveedor.local' -addext 'subjectAltName=DNS:pagos.proveedor.local' 2>/dev/null
install -d -m 755 /root/recibidos
for n in a b c d e; do cp "$P/pasarela-$n.pem" /root/recibidos/; done
cp "$P/ca.crt" /root/recibidos/ca-proveedor.crt; cp "$P/crl.pem" /root/recibidos/crl-proveedor.pem
rm -f "$P"/*.key "$P"/*.csr

# --- FreeRADIUS heredado -------------------------------------------------------
R=/etc/freeradius/3.0
{ cat <<'USERS'
# Cuentas de la wifi de la oficina (heredado)
wifi	Cleartext-Password := "wifi"
ana	Cleartext-Password := "Ana.Radius-2024"

USERS
  cat "$R/mods-config/files/authorize"; } > /tmp/authorize
install -m 640 -o freerad -g freerad /tmp/authorize "$R/mods-config/files/authorize"; rm -f /tmp/authorize
cat >> "$R/clients.conf" <<'CLI'

# Punto de acceso antiguo: "para que funcione desde cualquier sitio"
client antiguo-ap {
	ipaddr = 0.0.0.0/0
	secret = wifi2019
}
CLI
freeradius

cat > /root/LEEME.txt <<'TXT'
srv-intranet-01 — encargo de la responsable de sistemas (María):

 1. INTRANET: https://intranet.empresa.local usa un certificado autofirmado a
    nombre de "localhost". Crea una CA interna en /root/pki (ca.key, ca.crt),
    emite con ella el certificado del servidor y sírvelo con nginx.
 2. PROVEEDOR: nos han enviado los certificados de su pasarela de pagos
    (pagos.proveedor.local) en /root/recibidos, con su CA y su lista de
    revocación. Analízalos y deja el veredicto en /root/informe-certificados.txt
 3. RADIUS (wifi): todo el mundo usa la cuenta compartida "wifi". Cada persona
    debe tener su cuenta y ninguna contraseña puede guardarse en claro.
    Altas aprobadas:  ana / Ana.Radius-2024    luis / Luis.Radius-2024
 4. RADIUS (clientes): solo el punto de acceso de pruebas (127.0.0.1) puede
    consultar al servidor, con un secreto robusto y Message-Authenticator.

Servicios sin systemd:
  nginx:      nginx -t && nginx -s reload
  FreeRADIUS: freeradius -XC  (valida)   ·   kill $(cat /run/freeradius/freeradius.pid); freeradius
TXT

cf_wait_port 443 || { echo "nginx no ha arrancado"; exit 1; }
for _ in $(seq 1 25); do ss -ulnH 'sport = :1812' | grep -q . && break; sleep 0.2; done
ss -ulnH 'sport = :1812' | grep -q . || { echo "FreeRADIUS no ha arrancado"; exit 1; }
echo "Escenario preparado: nginx :443 con certificado autofirmado, FreeRADIUS :1812 heredado"
