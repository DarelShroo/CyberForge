#!/usr/bin/env bash
# Estado inicial del laboratorio "Taller aceleraCOIN" (práctica 3).
# Cadena didáctica con datos ficticios. Idempotente.
set -euo pipefail

source /labs/_common/base.sh
cf_reset_base

A=/root/aceleracoin
install -d -m 755 $A
cat > $A/cadena.txt <<'X'
0|0000000000000000000000000000000000000000000000000000000000000000|Génesis aceleraCOIN|Docente|ACLC-DEMO-DOCENTE|5455
1|000863013399a58dfbcd833491aa95df5f684b6c7f968a3990595147c9fa9ded|Ana->Bruno:5;|Ana|ACLC-DEMO-ANA|2536
2|0007f31b71968fcf09ac00efaf0364b5a70ae3de16388b2bd2ee761f025e5048|Bruno->Carla:2;Carla->David:1;|Bruno|ACLC-DEMO-BRUNO|6261
3|000997260563f2914ae6ec11a9786bf7560f6f9fa47c5663593725dbf95d2138|David->Ana:1;Elena->Bruno:3;|Carla|ACLC-DEMO-CARLA|15555
X
# La copia que llega de otro nodo: alguien cambió un importe del bloque 2 y lo
# volvió a minar, pero no rehízo el bloque 3.
sed '3s/.*/2|0007f31b71968fcf09ac00efaf0364b5a70ae3de16388b2bd2ee761f025e5048|Bruno->Carla:2;Carla->David:9;|Bruno|ACLC-DEMO-BRUNO|3776/' \
  $A/cadena.txt > $A/cadena-recibida.txt

cat > $A/bloque4.txt <<'X'
Datos del bloque que te toca minar (formato NUM_BLOQUE|HASH_ANTERIOR|TRANSACCIONES|NOMBRE|DIRECCION|NONCE):
  NUM_BLOQUE     4
  HASH_ANTERIOR  el hash del bloque 3 de cadena.txt
  TRANSACCIONES  Elena->Ana:2;Bruno->David:1;
  NOMBRE         alumno
  DIRECCION      ACLC-DEMO-ALUMNO
X

cat > /root/LEEME.txt <<'X'
Taller aceleraCOIN (ACLC)
=========================
/root/aceleracoin/cadena.txt           tu copia de la cadena (bloques 0 a 3), dificultad 000
/root/aceleracoin/cadena-recibida.txt  la copia que te ha llegado de otro nodo
/root/aceleracoin/bloque4.txt          datos del bloque que vas a minar
Entregas en /root/aceleracoin: auditoria.txt, bloque4-000.txt, bloque4-0000.txt
Recuerda: el hash es el SHA-256 de la línea exacta, sin salto de línea al final.
X
