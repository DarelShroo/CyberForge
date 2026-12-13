#!/usr/bin/env bash
# Estado inicial del laboratorio «Reglas de IDS para la DMZ» (IC06).
#
# Este contenedor hace de sonda IDS de la DMZ. No hay tráfico en vivo: las
# reglas se prueban con capturas (pcap) que genera pcapgen.py, como hace
# un analista al validar reglas antes de desplegarlas. El motor es Suricata
# 7, que entiende la sintaxis de reglas de Snort (Snort no está en Debian
# 12). Huellas y la captura de comprobación oculta: /var/log/lab-ic06.
set -euo pipefail
source /labs/_common/base.sh
cf_reset_base
rm -rf /var/log/suricata/* /var/lib/suricata/rules 2>/dev/null || true

ESTADO=/var/log/lab-ic06
install -d -m 700 "$ESTADO"
install -d /root/ids /root/capturas
python3 /labs/reglas-ids-dmz/runtime/pcapgen.py /root/capturas "$ESTADO"
chmod 444 /root/capturas/*.pcap
: > /etc/suricata/rules/local.rules
(cd / && sha256sum root/capturas/*.pcap | sed 's|  |  /|') > "$ESTADO/originales.sha256"

cat > /root/LEEME.txt <<'TXT'
Sonda IDS de la DMZ (laboratorio IC06)

  DMZ 172.16.10.0/24 ── WebServer 172.16.10.10 (SSH, HTTP, phpMyAdmin)
                     └─ DBServer  172.16.10.20 (SSH, MySQL)
  Red externa 192.168.1.0/24 (SOC 192.168.1.50) e Internet

Motor: Suricata 7 (sintaxis de reglas de Snort).
  Configuración:  /etc/suricata/suricata.yaml
  Tus reglas:     /etc/suricata/rules/local.rules (sid 1000000 o mayor)
  Capturas:       /root/capturas/pruebas.pcap y captura-incidente.pcap

Probar las reglas con una captura (el resultado queda en fast.log):
  mkdir -p /tmp/ids && suricata -c /etc/suricata/suricata.yaml -k none \
      -r /root/capturas/pruebas.pcap -l /tmp/ids && cat /tmp/ids/fast.log
Comprobar configuración y reglas:
  suricata -T -c /etc/suricata/suricata.yaml -S /etc/suricata/rules/local.rules
(suricata.rules, la lista oficial, no está descargada: sin -S, -T falla.)
TXT
