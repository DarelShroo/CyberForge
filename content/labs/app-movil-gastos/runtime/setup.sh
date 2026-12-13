#!/usr/bin/env bash
# Estado inicial del laboratorio «Auditoría de la app móvil de gastos» (PPS04).
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source /labs/_common/base.sh
cf_reset_base

G=/opt/lab/gastos
install -d -m 755 "$G" "$G/tls" /opt/lab/tienda /var/log/gastos
install -m 755 "$HERE/files/api.py" "$G/"
install -m 644 "$HERE/files/compras.py" "$G/"
install -m 755 "$HERE/files/gastos-sincronizar" "$HERE/files/tienda-recibo" "$HERE/files/gastos-reiniciar" /usr/local/bin/
: > /var/log/gastos/api.log
openssl req -x509 -newkey rsa:2048 -nodes -days 3650 -subj "/CN=api.gastos.example" \
  -addext "subjectAltName=DNS:api.gastos.example,IP:127.0.0.1" \
  -keyout "$G/tls/api.key" -out "$G/tls/api.pem" 2>/dev/null
chmod 600 "$G/tls/api.key"
python3 "$HERE/files/crear_escenario.py"

cat > /root/LEEME.txt <<'TXT'
App «Gastos Empresa» (com.empresa.gastos) para los móviles de los empleados.
Lo que debe hacer la app: fotografiar tickets y sincronizarlos con el servidor.

/root/app/fuente/app/src/main/   proyecto Android: AndroidManifest.xml y res/xml/
/root/app/gastos-1.4.apk         APK oficial (firmado por la empresa)
/root/app/huella-oficial.txt     huella SHA-256 del certificado de firma de la empresa
/root/descargas/gastos-1.4-mod.apk  APK que circula por una tienda no oficial
/root/copia-dispositivo/         datos de la app copiados de un móvil (allowBackup)
/opt/lab/gastos/compras.py       validación de compras del servidor (se recarga sola)
/root/informe/                   tus respuestas

Un APK es un ZIP:  python3 -m zipfile -l fichero.apk   (listar)
                   python3 -m zipfile -e fichero.apk destino/   (extraer)
El manifiesto y los recursos ya están decodificados (como los deja apktool).

gastos-sincronizar   hace lo que la app: iniciar sesión y subir gastos
tienda-recibo        emite un recibo de compra firmado por la tienda (--help)
gastos-reiniciar     vuelve a arrancar la API (127.0.0.1:8081 HTTP y :8443 HTTPS)
TXT

setsid python3 "$G/api.py" >/var/log/gastos/salida.log 2>&1 < /dev/null &
cf_wait_port 8081 || { echo "La API de gastos no arrancó" >&2; exit 1; }
cf_wait_port 8443 || { echo "La API de gastos (HTTPS) no arrancó" >&2; exit 1; }
echo "Escenario preparado: app de gastos y API en 127.0.0.1:8081/8443"
