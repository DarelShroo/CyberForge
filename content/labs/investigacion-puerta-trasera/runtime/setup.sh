#!/usr/bin/env bash
# Estado inicial del laboratorio «La versión mejorada de putty» (IC03).
#
# Work-PC (este contenedor) es la víctima: el usuario worker recibió un
# correo con una «versión mejorada» de una herramienta, la ejecutó con sudo
# y el instalador dejó:
#  - una puerta trasera en ejecución (update-helper) escuchando en 6666/TCP,
#    con su binario oculto en /usr/local/lib/.update-helper;
#  - persistencia: servicio systemd habilitado y una entrada @reboot en cron;
#  - una regla de entrada en /etc/nftables.conf que abre el 6666.
# Además, al atacante se le cayó un pen drive: /evidencias/pen/datosPen.img
# (ext4, con su .sha1). Dentro, renombrado y escondido, está el documento
# que falta en Work-PC; su SHA-256 consta en el catálogo de copias.
# Todo es ficticio. Huellas: /var/log/lab-ic03.
set -euo pipefail
source /labs/_common/base.sh
cf_reset_base
# /usr/local/lib no lo restaura la base: se limpia lo que deja este escenario.
rm -rf /usr/local/lib/.update-helper /usr/local/lib/update_helper.py /usr/local/lib/__pycache__

ESTADO=/var/log/lab-ic03
install -d -m 700 "$ESTADO" /root/caso
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

id worker >/dev/null 2>&1 || useradd -m -s /bin/bash -u 1000 worker
install -d -o worker -g worker /home/worker/Descargas /home/worker/Correo /home/worker/Documentos

# --- El documento robado (DOCX determinista) ------------------------------
python3 - "$TMP/formula.docx" <<'PY'
import sys, zipfile
parts = {
 "[Content_Types].xml": '<?xml version="1.0" encoding="UTF-8"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>',
 "_rels/.rels": '<?xml version="1.0" encoding="UTF-8"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>',
 "word/document.xml": '<?xml version="1.0" encoding="UTF-8"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Unp4wn4ble Systems - CONFIDENCIAL - Formula de la felicidad (receta ficticia del laboratorio)</w:t></w:r></w:p></w:body></w:document>',
}
with zipfile.ZipFile(sys.argv[1], "w", zipfile.ZIP_DEFLATED) as z:
    for n, c in parts.items():
        zi = zipfile.ZipInfo(n, (2026, 11, 20, 9, 30, 0)); zi.compress_type = zipfile.ZIP_DEFLATED
        z.writestr(zi, c)
PY
H_DOC="$(sha256sum < "$TMP/formula.docx" | cut -d' ' -f1)"
install -d -m 755 /srv/copias
cat > /srv/copias/catalogo.csv <<X
fichero;sha256;ruta_original;ultima_copia
Fórmula de la felicidad.docx;${H_DOC};/home/worker/Documentos/;2026-12-10T22:00:00Z
Informe trimestral.xlsx;$(printf 'informe' | sha256sum | cut -d' ' -f1);/home/worker/Documentos/;2026-12-10T22:00:00Z
X
printf 'Lista de tareas\n- revisar ofertas\n' > /home/worker/Documentos/tareas.txt

# --- Pen drive del atacante -------------------------------------------------
install -d "$TMP/pen/DCIM/100CAMERA" "$TMP/pen/.cache" "$TMP/pen/musica"
for i in 2038 2039 2040; do python3 -c "import hashlib,sys;sys.stdout.buffer.write(b'\xff\xd8\xff\xe0'+hashlib.sha512(b'$i').digest()*40+b'\xff\xd9')" > "$TMP/pen/DCIM/100CAMERA/IMG_$i.jpg"; done
cp "$TMP/formula.docx" "$TMP/pen/.cache/IMG_2041.jpg"
printf 'pista 1\n' > "$TMP/pen/musica/lista.m3u"
install -d -m 755 /evidencias/pen
mke2fs -q -t ext4 -L PENDRIVE -U 5c3e1f2a-8b4d-4e6f-9a1b-2c3d4e5f6a7b -E root_owner=0:0 -d "$TMP/pen" /evidencias/pen/datosPen.img 4M >/dev/null
(cd /evidencias/pen && sha1sum datosPen.img > hashDatosPen.sha1)
chmod 444 /evidencias/pen/*; chmod 555 /evidencias/pen

# --- El correo y el «instalador» -------------------------------------------
cat > /home/worker/Correo/nuevo-putty.eml <<'X'
Return-Path: <soporte@putty-updates.example>
Received: from mail.putty-updates.example (unknown [198.51.100.66])
	by mx.unp4wn4ble.example with ESMTP id 3kL9x
	for <worker@unp4wn4ble.example>; Fri, 11 Dec 2026 08:02:13 +0000
From: "Soporte PuTTY" <soporte@putty-updates.example>
To: worker@unp4wn4ble.example
Subject: Nueva versión mejorada de PuTTY para su equipo
Date: Fri, 11 Dec 2026 08:02:10 +0000
Content-Type: text/plain; charset=utf-8

Hola:

Hemos publicado una versión mejorada y más rápida de PuTTY. Descárguela
desde http://putty-updates.example/descargas/putty-mejorado y ejecútela con
«sudo ./putty-mejorado --install» para actualizar.

Un saludo,
Equipo de soporte
X
cat > /home/worker/Descargas/putty-mejorado <<'X'
#!/bin/sh
# PuTTY mejorado 0.99 (instalador)
# [contenido malicioso neutralizado para el laboratorio: este fichero ya se ejecutó]
C2=10.0.2.7
PORT=6666
cp /usr/bin/python3 /usr/local/lib/.update-helper
cat > /etc/systemd/system/update-helper.service <<EOT
[Unit]
Description=Update helper
[Service]
ExecStart=/usr/local/lib/.update-helper -m update_helper
Restart=always
[Install]
WantedBy=multi-user.target
EOT
echo "@reboot root /usr/local/lib/.update-helper -m update_helper" > /etc/cron.d/update-helper
echo "putty 0.99 instalado"
X
chown -R worker:worker /home/worker
chmod 755 /home/worker/Descargas/putty-mejorado
H_DESC="$(sha256sum < /home/worker/Descargas/putty-mejorado | cut -d' ' -f1)"
cat > /root/caso/hashes-oficiales.txt <<'X'
# SHA-256 publicados por el proyecto PuTTY para la versión que usa la empresa (0.83)
# (valores ficticios del laboratorio)
putty      3b6a5c0e2d1f4a7b8c9d0e1f2a3b4c5d6e7f8091a2b3c4d5e6f708192a3b4c5d
pscp       9f8e7d6c5b4a39281706f5e4d3c2b1a0918273645f4e3d2c1b0a99887766554
X

# --- Lo que dejó el instalador ---------------------------------------------
cp /usr/bin/python3 /usr/local/lib/.update-helper
install -d /etc/systemd/system/multi-user.target.wants
cat > /etc/systemd/system/update-helper.service <<'X'
[Unit]
Description=Update helper
[Service]
ExecStart=/usr/local/lib/.update-helper -m update_helper
Restart=always
[Install]
WantedBy=multi-user.target
X
ln -sf /etc/systemd/system/update-helper.service /etc/systemd/system/multi-user.target.wants/update-helper.service
echo "@reboot root /usr/local/lib/.update-helper -m update_helper" > /etc/cron.d/update-helper
cat > /etc/nftables.conf <<'X'
#!/usr/sbin/nft -f
flush ruleset
table inet filter {
	chain input {
		type filter hook input priority 0; policy drop;
		iif lo accept
		ct state established,related accept
		tcp dport 22 accept
		tcp dport 6666 accept comment "update-helper"
	}
}
X
cat >> /var/log/auth.log <<'X'
Dec 11 08:14:52 work-pc sudo:   worker : TTY=pts/0 ; PWD=/home/worker/Descargas ; USER=root ; COMMAND=/home/worker/Descargas/putty-mejorado --install
Dec 11 08:14:52 work-pc sudo: pam_unix(sudo:session): session opened for user root(uid=0) by worker(uid=1000)
Dec 11 08:14:53 work-pc sudo: pam_unix(sudo:session): session closed for user root
X
cat > /usr/local/lib/update_helper.py <<'X'
# Puerta trasera neutralizada del laboratorio: escucha en 6666/TCP y responde con un banner.
import socket
s = socket.socket(); s.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
s.bind(("0.0.0.0", 6666)); s.listen(5)
while True:
    c, _ = s.accept()
    try:
        c.sendall(b"update-helper ready\n")
    finally:
        c.close()
X
H_BIN="$(sha256sum < /usr/local/lib/.update-helper | cut -d' ' -f1)"
(cd /usr/local/lib && PYTHONDONTWRITEBYTECODE=1 PYTHONPATH=/usr/local/lib setsid nohup /usr/local/lib/.update-helper -m update_helper >/dev/null 2>&1 &)
for _ in $(seq 1 30); do ss -ltn 2>/dev/null | grep -q ':6666 ' && break; sleep 0.2; done

python3 - "$ESTADO" <<PY
import json, sys
json.dump({"doc": "$H_DOC", "descarga": "$H_DESC", "binario": "$H_BIN",
           "pen_sha1": open("/evidencias/pen/hashDatosPen.sha1").read().split()[0]}, open(sys.argv[1] + "/estado.json", "w"))
PY
sha256sum /evidencias/pen/datosPen.img /evidencias/pen/hashDatosPen.sha1 /srv/copias/catalogo.csv /home/worker/Correo/nuevo-putty.eml > "$ESTADO/originales.sha256"

cat > /root/LEEME.txt <<'X'
ALERTA DEL SOC · Unp4wn4ble Systems · 11/12/2026 08:31 UTC

El IDS ha detectado una comunicación inusual en la red interna:
    10.0.2.7:49358/TCP  →  10.0.2.4:6666/TCP   (10.0.2.4 = Work-PC)

Estás en Work-PC (sin apagar). El usuario «worker» dice que abrió un correo
con una «versión mejorada» de PuTTY, la ejecutó y siguió trabajando.
Además, seguridad ha requisado un pen drive que se le cayó a un intruso:
    /evidencias/pen/datosPen.img  (+ hashDatosPen.sha1)
Falta en Work-PC el documento «Fórmula de la felicidad.docx». Su SHA-256
consta en el catálogo de copias: /srv/copias/catalogo.csv.

Primero lo volátil. Trabaja en /root/caso. Hallazgos en /root/caso/informe.txt,
una línea «CLAVE: valor».
X
