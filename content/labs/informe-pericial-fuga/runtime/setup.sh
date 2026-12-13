#!/usr/bin/env bash
# Estado inicial del laboratorio «El informe pericial de la fuga de tarifas» (AFI05).
#
# El análisis ya está hecho: en /evidencias/caso-2026-160 están las tres
# evidencias del caso (registro de la VPN en hora local, correo exportado y
# copia del pendrive en una imagen ext4 construida aquí con fechas fijas) y
# el acta de recepción con los hashes que se anotaron al recibirlas. El de
# EV-03 no coincide: la empresa montó el pendrive antes de entregarlo.
# En /root/caso/afirmaciones.txt hay ocho afirmaciones para clasificar.
# Todo es ficticio. Huellas para las comprobaciones: /var/log/lab-afi05.
set -euo pipefail
source /labs/_common/base.sh
cf_reset_base

ESTADO=/var/log/lab-afi05
D=/evidencias/caso-2026-160
install -d -m 700 "$ESTADO"
install -d -m 755 "$D"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

cat > "$D/EV-01_vpn.log" <<'X'
# Concentrador VPN de Distribuciones Sella · exportación del 2026-11-30
# zona horaria del equipo: Europe/Madrid (hora local)
2026-11-28 18:02:41 auth ok user=pgarcia src=88.12.40.7 tunnel=10.8.0.21
2026-11-28 19:47:10 logout user=pgarcia duration=6269s
2026-11-28 23:13:52 auth fail user=lmartin src=81.44.12.9 reason=otp
2026-11-28 23:14:05 auth ok user=lmartin src=81.44.12.9 tunnel=10.8.0.34
2026-11-28 23:40:18 logout user=lmartin duration=1573s
2026-11-29 09:05:33 auth ok user=jruiz src=79.150.3.88 tunnel=10.8.0.12
X
cat > "$D/EV-02_correo.eml" <<'X'
Return-Path: <l.martin@sella-distribuciones.example>
Received: from mail.sella-distribuciones.example (mail.sella-distribuciones.example [10.0.0.25])
	by mx.correo-externo.example with ESMTPS id 4Hx9Q2kL7p
	for <ofertas.norte@correo-externo.example>; Sat, 28 Nov 2026 22:31:44 +0000
Received: from [10.8.0.34] (vpn-10-8-0-34.sella.local [10.8.0.34])
	by mail.sella-distribuciones.example with ESMTPSA id 7c1e0b
	for <ofertas.norte@correo-externo.example>; Sat, 28 Nov 2026 23:31:41 +0100
Date: Sat, 28 Nov 2026 23:31:40 +0100
From: Laura Martín <l.martin@sella-distribuciones.example>
To: ofertas.norte@correo-externo.example
Subject: lo que hablamos
Message-ID: <20261128223140.5512@sella-distribuciones.example>
MIME-Version: 1.0
Content-Type: multipart/mixed; boundary="sep"

--sep
Content-Type: text/plain; charset=utf-8

Te adjunto lo que hablamos.

--sep
Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet; name="tarifas-2027.xlsx"
Content-Disposition: attachment; filename="tarifas-2027.xlsx"
Content-Transfer-Encoding: base64

UEsDBBQAAAAIAAAAIQBUYXJpZmFzIDIwMjcgKGZpY3RpY2lhcyk=
--sep--
X
install -d "$TMP/usb/Documentos"
printf 'PK\003\004Tarifas 2027 (ficticias) - Distribuciones Sella\n' > "$TMP/usb/Documentos/tarifas-2027.xlsx"
printf 'Lista de la compra\n' > "$TMP/usb/notas.txt"
mke2fs -q -t ext4 -L USB-LM -U 9b2e4c1a-7d3f-4a5b-8c6d-1e2f3a4b5c6d -E root_owner=0:0 -d "$TMP/usb" "$D/EV-03_pendrive.img" 4M >/dev/null
{
  for p in / /lost+found /Documentos /notas.txt; do for f in atime mtime ctime crtime; do echo "sif $p $f 20261015180000"; done; done
  for f in crtime mtime ctime atime; do echo "sif /Documentos/tarifas-2027.xlsx $f 20261128220512"; done
  for f in mtime ctime; do echo "sif /Documentos $f 20261128220512"; done
} > "$TMP/cmds"
TZ=UTC debugfs -w -f "$TMP/cmds" "$D/EV-03_pendrive.img" >/dev/null 2>&1

H1="$(sha256sum < "$D/EV-01_vpn.log" | cut -d' ' -f1)"
H2="$(sha256sum < "$D/EV-02_correo.eml" | cut -d' ' -f1)"
H3="$(sha256sum < "$D/EV-03_pendrive.img" | cut -d' ' -f1)"
HACTA="$(printf 'EV-03 antes de montarse' | sha256sum | cut -d' ' -f1)"
cat > "$D/acta-recepcion.txt" <<X
ACTA DE RECEPCIÓN DE EVIDENCIAS · Caso 2026-160
Recibido por el perito el 2026-11-30 a las 10:20 (Europe/Madrid), en mano, de
la responsable de sistemas de Distribuciones Sella.

ID     Descripción                                   SHA-256 anotado en la recepción
EV-01  Exportación del registro del concentrador VPN ${H1}
EV-02  Correo enviado exportado del servidor (.eml)  ${H2}
EV-03  Imagen del pendrive USB-LM (marca Kingtron, nº serie KT16-0048213)  ${HACTA}

Observaciones: la empresa indica que, antes de la entrega, «se abrió el
pendrive en un equipo de sistemas para ver qué tenía».
X
printf '%s\n' "$H1" "$H2" "$H3" > "$ESTADO/hashes"
python3 - "$ESTADO" "$D" <<'PY'
import hashlib, json, sys
from pathlib import Path
st, d = Path(sys.argv[1]), Path(sys.argv[2])
(st / "evidencias.json").write_text(json.dumps({f.name: hashlib.sha256(f.read_bytes()).hexdigest() for f in sorted(d.iterdir())}))
PY
chmod 444 "$D"/*
chmod 555 "$D"

install -d -m 700 /root/caso
cat > /root/caso/afirmaciones.txt <<'X'
A1. La cuenta lmartin inició sesión en la VPN el 28 de noviembre de 2026 a las 22:14:05 UTC desde 81.44.12.9.
A2. Laura Martín estaba conectada a la VPN esa noche.
A3. Desde la cuenta de correo l.martin se envió un mensaje con el adjunto tarifas-2027.xlsx a una dirección externa a las 22:31:40 UTC.
A4. La autora del envío pretendía vender las tarifas a la competencia.
A5. En el pendrive hay un fichero tarifas-2027.xlsx modificado por última vez el 28 de noviembre de 2026 a las 22:05:12 UTC.
A6. El pendrive se conectó al portátil corporativo de Laura Martín esa noche.
A7. La imagen del pendrive entregada coincide con el hash anotado en el acta de recepción.
A8. La dirección 81.44.12.9 corresponde al domicilio de Laura Martín.
X
cat > /root/LEEME.txt <<'X'
CASO 2026-160 · Distribuciones Sella · posible fuga de las tarifas de 2027

Ya has analizado las evidencias; ahora toca documentarlo. Tienes:

  /evidencias/caso-2026-160/EV-01_vpn.log          registro del concentrador VPN (hora local)
  /evidencias/caso-2026-160/EV-02_correo.eml       correo enviado, exportado del servidor
  /evidencias/caso-2026-160/EV-03_pendrive.img     imagen del pendrive (ext4)
  /evidencias/caso-2026-160/acta-recepcion.txt     acta con los hashes anotados al recibirlas
  /root/caso/afirmaciones.txt                      afirmaciones que alguien quiere poner en el informe

Preguntas del cliente: ¿se enviaron las tarifas fuera de la empresa?,
¿desde qué cuenta y cuándo?, ¿por qué vía salieron?

Entregables en /root/caso: inventario.txt, cronologia.txt, clasificacion.txt
e informe.md (las instrucciones están en cada actividad).
X
