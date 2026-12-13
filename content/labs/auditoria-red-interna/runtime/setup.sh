#!/usr/bin/env bash
# Estado inicial del laboratorio «Auditoría interna: alcance, escaneo y CVSS» (HE01).
#
# Recambios del Norte (empresa ficticia). El contenedor hace de puesto del
# auditor en la red de oficinas; la red de servidores 10.20.0.0/24 se simula
# con un puente sin puertos (lab0) que tiene una dirección por servidor, de modo
# que nmap y ncat trabajan con paquetes reales sin salir del contenedor.
# banners.py emula los servicios: solo devuelve los saludos de cada versión,
# no hay software vulnerable en marcha. Un contador de nftables registra
# cualquier paquete dirigido a las máquinas fuera de alcance (el ERP excluido
# y una impresora fuera del rango). gen.py fija direcciones, versiones y tipo
# de encargo en cada reinicio. Huellas en /var/log/lab-he01 (solo root).
set -euo pipefail
source /labs/_common/base.sh
cf_reset_base
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
LOG=/var/log/lab-he01
install -d -m 700 "$LOG"
python3 "$HERE/gen.py"

ip link del lab0 2>/dev/null || true
# Puente y no «dummy»: el núcleo de las microVM de Kata no trae ese tipo.
ip link add lab0 type bridge
ip link set lab0 up
# Cada dirección (el puesto del auditor y cada servidor) se asigna como /32,
# sin ruta de subred. Así las direcciones vivas responden al instante y las
# libres fallan de inmediato («sin ruta»), sin esperar a un ARP que en una
# interfaz sin nadie al otro lado nunca llegaría: el escaneo del rango tarda un instante en
# lugar de minutos. La ruta blackhole de la /24 absorbe el resto del rango
# (las /32 son más específicas y tienen prioridad) para que el descubrimiento
# del alcance no dependa de direcciones sueltas. El puesto del auditor es la
# primera dirección: es el origen de los paquetes.
ip addr add 10.20.0.250/32 dev lab0
for a in $(jq -r '[.[].ip] | unique | .[]' "$LOG/servicios.json"); do
  ip addr add "$a/32" dev lab0
done
ip route add blackhole 10.20.0.0/24 2>/dev/null || true

# Contador de paquetes hacia lo que queda fuera de alcance y, después, cierre
# del puerto 7070 (el agente de la plataforma, que escucha en 0.0.0.0 y si no
# aparecería abierto en cada dirección del escenario). El agente sigue siendo
# accesible por la interfaz real del contenedor; esto solo afecta a la red
# simulada 10.20.0.0/24, que es donde el alumno escanea. El contador va antes
# del reset para que un paquete a una máquina vigilada cuente igualmente.
vig="$(jq -r '.vigilados | join(", ")' "$LOG/esperado.json")"
nft -f - <<NFT
table inet cf_he01 {
  chain entrada {
    type filter hook input priority -5; policy accept;
    ip daddr { $vig } counter
    ip daddr 10.20.0.0/24 tcp dport 7070 reject with tcp reset
  }
}
NFT

setsid -f python3 "$HERE/banners.py" "$LOG/servicios.json" >/dev/null 2>&1 < /dev/null
for p in $(jq -r '[.[].port] | unique | .[]' "$LOG/servicios.json"); do cf_wait_port "$p"; done

chmod 700 /root/auditoria
cat > /root/LEEME.txt <<'TXT'
Recambios del Norte — Auditoría interna AUD-2026-014

Eres el auditor. Tu puesto (este equipo) tiene la dirección 10.20.0.250.
1. Lee la propuesta aceptada: /root/auditoria/propuesta.txt
   (y diagrama.txt si te lo entregan). RESPETA EL ALCANCE: cualquier
   paquete a una máquina excluida o fuera del rango queda registrado.
2. Deja tus entregas en /root/auditoria: alcance.txt, hosts.txt,
   servicios.csv, hallazgos.csv e informe.md (formato en cada actividad).
3. Catálogo de avisos de seguridad (sin Internet):
   /root/auditoria/catalogo-vulnerabilidades.json
Herramientas: nmap, ncat, curl, jq, python3.
TXT
echo "Escenario preparado."
