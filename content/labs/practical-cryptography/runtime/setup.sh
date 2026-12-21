#!/usr/bin/env bash
# Estado inicial del laboratorio "Criptografía práctica" (práctica 2).
# Idempotente: se ejecuta al iniciar y al reiniciar la práctica.
set -euo pipefail

source /labs/_common/base.sh
cf_reset_base

R=/root/retos
install -d -m 755 $R /root/descargas/espejo-a /root/descargas/espejo-b /root/certs

# Reto 3: el secreto viaja como hexadecimal codificado en Base64 (sin cifrar).
printf '%s' 'IntegridadNoEsConfidencialidad' | xxd -p | tr -d '\n' | base64 -w0 > $R/mensaje.b64
echo >> $R/mensaje.b64

# Reto 5: una "imagen" de VM (bytes deterministas) publicada con su SHA256SUMS.
# El espejo B sirve una copia con un byte alterado.
IMG=kali-linux-demo-virtualbox-amd64.7z
python3 - /root/descargas <<'PY'
import hashlib, random, sys, pathlib
base = pathlib.Path(sys.argv[1]); name = 'kali-linux-demo-virtualbox-amd64.7z'
data = bytearray(random.Random(2026).randbytes(262144))
(base / 'espejo-a' / name).write_bytes(data)
data[131072] ^= 0x01
(base / 'espejo-b' / name).write_bytes(data)
good = hashlib.sha256((base / 'espejo-a' / name).read_bytes()).hexdigest()
(base / 'SHA256SUMS').write_text(f'{good}  {name}\n')
PY

# Reto 6: certificado de un servidor de intranet firmado por una CA de laboratorio.
T=$(mktemp -d)
openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes -days 3650 \
  -subj '/CN=CA de Laboratorio CyberForge' -keyout $T/ca.key -out /root/certs/ca.crt 2>/dev/null
openssl req -newkey ec -pkeyopt ec_paramgen_curve:P-256 -nodes \
  -subj '/CN=intranet.lab.test' -keyout $T/srv.key -out $T/srv.csr 2>/dev/null
printf 'subjectAltName=DNS:intranet.lab.test,DNS:www.lab.test\n' > $T/ext.cnf
openssl x509 -req -in $T/srv.csr -CA /root/certs/ca.crt -CAkey $T/ca.key -CAcreateserial \
  -days 90 -extfile $T/ext.cnf -out /root/certs/servidor.crt 2>/dev/null
rm -rf "$T" /root/certs/ca.srl

cat > /root/LEEME.txt <<'X'
Laboratorio de criptografía práctica
====================================
Deja tus respuestas en /root/retos:
  reto1.txt      dos hashes SHA-256 de la frase CyberForge2026 (sin y con salto de línea)
  reto3.txt      flag{SHA-256 del mensaje decodificado}
  reto5.txt      ruta de la descarga cuya huella coincide con la oficial
  certificado.txt  datos del certificado /root/certs/servidor.crt
  huella.txt     huella de tu clave SSH /root/.ssh/clave_prueba.pub
Material: /root/retos/mensaje.b64, /root/descargas, /root/certs
X
