#!/usr/bin/env bash
# Estado inicial del laboratorio «Del registro al tablero» (IC07).
#
# Este contenedor hace de máquina SIEM: recibe por syslog las alertas de tres
# sondas Snort (ids-dmz, ids-lan, ids-vpn) en /var/log/central/snort.log.
# El stack ELK no cabe en el entorno del laboratorio (256 MB): se trabaja el
# mismo proceso con herramientas reales y comprobables:
#   - Grok, el filtro de Logstash: grok-test expande el patrón con las
#     definiciones de logstash-patterns-core y lo evalúa jq (Oniguruma);
#   - el índice como NDJSON (lo que Logstash enviaría a Elasticsearch);
#   - contadores, histograma y correlación con jq o awk.
# Todo es ficticio. Huellas y líneas de prueba ocultas: /var/log/lab-ic07.
set -euo pipefail
source /labs/_common/base.sh
cf_reset_base

ESTADO=/var/log/lab-ic07
install -d -m 700 "$ESTADO"
install -d /var/log/central /root/siem
cat > /usr/local/bin/grok-test <<'SH'
#!/bin/sh
# grok-test FICHERO_PATRÓN < log   (ver python3 /labs/siem-correlacion-sondas/runtime/grok.py)
exec python3 /labs/siem-correlacion-sondas/runtime/grok.py probar "$@"
SH
chmod 755 /usr/local/bin/grok-test

python3 - "$ESTADO" <<'PY'
import json, sys, ipaddress
from datetime import datetime, timedelta
estado = sys.argv[1]
D = datetime(2026, 12, 12)
ev = []  # (instante, sonda, sid, mensaje, proto, src, sport, dst, dport)
def t(h, m, s=0): return D.replace(hour=h, minute=m, second=s)
def ping(ts, sonda, src, dst): ev.append((ts, sonda, 1000001, "PING detectado", "ICMP", src, None, dst, None))
def ssh(ts, sonda, src, dst, sp): ev.append((ts, sonda, 1000003, "Intento de conexion SSH", "TCP", src, sp, dst, 22))
def http(ts, sonda, src, dst, sp): ev.append((ts, sonda, 1000004, "Intento de conexion HTTP", "TCP", src, sp, dst, 80))
def php(ts, sonda, src, sp): ev.append((ts, sonda, 1000005, "Acceso a phpMyAdmin", "TCP", src, sp, "172.16.10.10", 80))
for ts, so, a, b in [(t(10,2,11),"ids-lan","10.10.0.5","172.16.10.10"),(t(10,5,40),"ids-dmz","172.16.10.10","198.51.100.20"),
                     (t(10,15,3),"ids-lan","10.10.3.14","10.10.0.1"),(t(10,33,27),"ids-dmz","172.16.10.20","192.0.2.15"),
                     (t(10,48,9),"ids-lan","10.10.0.5","172.16.10.20"),
                     (t(10,1,2),"ids-dmz","192.168.1.50","172.16.10.10"),(t(10,12,30),"ids-vpn","198.51.100.9","10.10.0.1"),
                     (t(10,19,44),"ids-dmz","203.0.113.66","172.16.10.10"),(t(10,20,1),"ids-dmz","203.0.113.66","172.16.10.20"),
                     (t(10,37,15),"ids-vpn","203.0.113.99","10.10.0.1"),(t(10,52,0),"ids-dmz","192.168.1.51","172.16.10.10"),
                     (t(10,55,31),"ids-dmz","203.0.113.66","172.16.10.10")]:
    ping(ts, so, a, b)
for i in range(14): ssh(t(10,21,5) + timedelta(seconds=15*i), "ids-dmz", "203.0.113.66", "172.16.10.10", 45001 + i)
for i in range(4): ssh(t(10,40,0) + timedelta(seconds=20*i), "ids-vpn", "203.0.113.66", "10.10.0.1", 47001 + i)
for i in range(11): ssh(t(10,36,0) + timedelta(seconds=15*i), "ids-vpn", "203.0.113.99", "10.10.0.1", 52001 + i)
for i in range(12): ssh(t(10,5,30) + timedelta(seconds=210*i), "ids-dmz", "198.51.100.9", "172.16.10.10", 33001 + i)
for i, m in enumerate((10, 30, 50)): ssh(t(10,m,12), "ids-lan", "10.10.0.5", "172.16.10.10", 50122 + i)
php(t(10,26,10), "ids-dmz", "203.0.113.66", 46001); php(t(10,26,40), "ids-dmz", "203.0.113.66", 46002)
php(t(10,47,0), "ids-dmz", "198.51.100.9", 34001); php(t(10,9,5), "ids-dmz", "192.168.1.50", 41500)
for i, (m, s) in enumerate(((3, 1), (9, 4), (26, 9), (26, 39), (31, 0), (58, 2))):
    http(t(10,m,s), "ids-dmz", ["192.168.1.50","192.168.1.50","203.0.113.66","203.0.113.66","198.51.100.23","192.168.1.51"][i], "172.16.10.10", 41400 + i)
ev.sort(key=lambda e: e[0])
def fecha(ts): return ts.strftime("%b ") + f"{ts.day:>2}" + ts.strftime(" %H:%M:%S")
def linea(e):
    ts, so, sid, msg, pr, s, sp, d, dp = e
    a = f"{s}:{sp}" if sp else s
    b = f"{d}:{dp}" if dp else d
    return f"{fecha(ts)} {so} snort: [1:{sid}:1] {msg} {{{pr}}} {a} -> {b}"
lineas = [(e[0], linea(e)) for e in ev]
ruido = [(t(10,0,0), "Dec 12 10:00:00 ids-dmz snort: Commencing packet processing (pid=812)"),
         (t(10,0,0), "Dec 12 10:00:00 siem rsyslogd: [origin software=\"rsyslogd\" swVersion=\"8.2302.0\"] start"),
         (t(10,44,0), "Dec 12 10:44:00 ids-vpn snort: Snort received signal 1, reloading rules")]
todo = sorted(lineas + ruido, key=lambda x: x[0])
open("/var/log/central/snort.log", "w").write("".join(l + "\n" for _, l in todo))
def doc(e):
    ts, so, sid, msg, pr, s, sp, d, dp = e
    return {"fecha": fecha(ts), "maquina": so, "sid": str(sid), "mensaje": msg, "protocolo": pr, "ip_origen": s,
            "puerto_origen": str(sp) if sp else None, "ip_destino": d, "puerto_destino": str(dp) if dp else None,
            "@timestamp": ts.strftime("%Y-%m-%dT%H:%M:%S")}
docs = [doc(e) for e in ev]
interna = [ipaddress.ip_network(n) for n in ("10.10.0.0/16", "172.16.10.0/24")]
es_int = lambda ip: any(ipaddress.ip_address(ip) in n for n in interna)
pings = [e for e in ev if e[2] == 1000001]
ssh_ev = [e for e in ev if e[2] == 1000003]
cont = {"PING_INTERNA": sum(es_int(e[5]) for e in pings), "PING_EXTERNA": sum(not es_int(e[5]) for e in pings),
        "SSH_TOTAL": len(ssh_ev), "PHPMYADMIN_TOTAL": sum(e[2] == 1000005 for e in ev)}
hist = {}
for e in ssh_ev:
    k = e[0].replace(minute=e[0].minute // 10 * 10, second=0).strftime("%H:%M")
    hist[k] = hist.get(k, 0) + 1
def max5(ip):
    ts = sorted(e[0] for e in ssh_ev if e[5] == ip)
    return max((sum(1 for u in ts if 0 <= (u - a).total_seconds() < 300) for a in ts), default=0)
corr = []
for ip in sorted({e[5] for e in ssh_ev}):
    ts = sorted(e[0] for e in ssh_ev if e[5] == ip)
    rafaga = [a for a in ts if sum(1 for u in ts if 0 <= (u - a).total_seconds() < 300) >= 10]
    if rafaga and any(e[2] == 1000005 and e[5] == ip and e[0] > rafaga[0] for e in ev):
        corr.append(ip)
sondas = sorted({e[1] for e in ev if e[5] in corr})
# Líneas de prueba ocultas para el patrón grok (otras sondas, día de una cifra…).
pruebas = []
for ts, so, sid, msg, pr, s, sp, d, dp in [
    (datetime(2026, 12, 5, 9, 1, 2), "ids-wifi-2", 1000001, "PING detectado", "ICMP", "10.20.4.7", None, "10.20.0.1", None),
    (datetime(2026, 12, 5, 23, 59, 59), "fw.dmz.example", 1000003, "Intento de conexion SSH", "TCP", "192.0.2.200", 61234, "172.16.10.10", 22),
    (datetime(2026, 11, 30, 7, 0, 9), "ids-dmz", 2001219, "ET SCAN Potential SSH Scan (fase 2)", "TCP", "198.51.100.250", 5, "172.16.10.20", 2222),
    (datetime(2026, 12, 12, 10, 26, 10), "ids-dmz", 1000005, "Acceso a phpMyAdmin", "TCP", "203.0.113.66", 46001, "172.16.10.10", 80)]:
    e = (ts, so, sid, msg, pr, s, sp, d, dp)
    pruebas.append({"linea": linea(e), "campos": {k: v for k, v in doc(e).items() if k != "@timestamp"}})
json.dump({"docs": docs, "contadores": cont, "histograma": hist, "correlacion": corr, "sondas": sondas,
           "max5": max5(corr[0]) if corr else 0, "pruebas": pruebas, "lineas": len(todo)},
          open(f"{estado}/esperado.json", "w"), ensure_ascii=False, indent=1)
PY
chmod 444 /var/log/central/snort.log
(cd / && sha256sum var/log/central/snort.log | sed 's|  |  /|') > "$ESTADO/originales.sha256"
cat > /root/LEEME.txt <<'TXT'
Máquina SIEM (laboratorio IC07). Tres sondas Snort envían sus alertas por
syslog a /var/log/central/snort.log:
  ids-dmz (DMZ 172.16.10.0/24), ids-lan (LAN 10.10.0.0/16), ids-vpn (acceso VPN)
Red interna = 10.10.0.0/16 y 172.16.10.0/24; cualquier otra dirección es externa.

Herramientas:
  grok-test FICHERO < log   prueba un patrón grok (una línea en el fichero);
                            las líneas que no encajan salen con _grokparsefailure
  jq, awk, sort, uniq       para el índice, los contadores y la correlación
Tu trabajo va en /root/siem.
TXT
