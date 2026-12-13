#!/usr/bin/env bash
# Estado inicial del laboratorio «Notificar un ciberincidente» (IC05).
#
# Agencia de Trámites Digitales (ATD), organismo público ficticio sujeto al
# ENS: phishing a una cuenta de administración, acceso por VPN, robo de la
# base de expedientes y cifrado de equipos. gen.py crea los registros, el
# inventario, los partes de horas y la respuesta del CSIRT. Las magnitudes
# que fijan el nivel de impacto cambian en cada reinicio. Huellas en
# /var/log/lab-ic05 (solo root). No hay nada que atacar ni servicios en
# marcha: es un trabajo de análisis y documentación.
set -euo pipefail
source /labs/_common/base.sh
cf_reset_base
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
python3 "$HERE/gen.py"
chmod 700 /root/notificacion
cat > /root/LEEME.txt <<'TXT'
ATD — Notificación del ciberincidente del 9-10 de diciembre de 2026

Eres la persona de la Oficina de Seguridad encargada de la notificación.
Lee /root/notificacion/caso.txt y deja tus entregas en /root/notificacion:
  valoracion.txt, destinatarios.txt, plazos.txt, formulario.json y
  comunicado-afectados.md (formato en cada actividad).
Herramientas útiles: jq, grep, awk, cut, sort, wc, date.
TXT
echo "Escenario preparado."
