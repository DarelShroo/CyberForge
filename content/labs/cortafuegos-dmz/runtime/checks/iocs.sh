#!/usr/bin/env bash
# Conjunto «iocs» con el feed del proveedor (sin el falso positivo), aplicado antes que el resto.
source "$(dirname "$0")/_lib.sh"
out="$(python3 - <<'PY'
import ipaddress, json, subprocess, sys
sys.path.insert(0, "/labs/_common")
from nftsim import Ctx, load_ruleset
from flujos import feed_entries, show
rs = load_ruleset()
found = [k for k in rs.sets if k[2] == "iocs" and k[0] in ("ip", "inet")]
if not found:
    print("No existe ningún conjunto nft llamado «iocs» (por ejemplo: nft add set inet filtro iocs '{ type ipv4_addr; flags interval; }')."); sys.exit(1)
fam, table, _ = found[0]
rs.current_table = (fam, table)
ctx = Ctx(rs)
ext, internas = feed_entries()
print(f"conjunto: {fam} {table} iocs con {len(rs.set_elems('iocs'))} elemento(s)")
for net in ext:
    for a in (net.network_address, net.broadcast_address):
        if not ctx.contains("@iocs", a, "ip"):
            print(f"Al conjunto «iocs» le falta {show(net)} del feed" + (" (es una red: el conjunto necesita «flags interval»)." if net.prefixlen < 32 else ".")); sys.exit(1)
for net in internas:
    if ctx.contains("@iocs", net.network_address, "ip"):
        print(f"El conjunto «iocs» incluye {show(net)}, que es nuestro DNS corporativo: es un falso positivo del feed y no debe bloquearse."); sys.exit(1)
used = any("@iocs" in json.dumps(expr) for key, rules in rs.rules.items() if key[:2] == (fam, table) for expr in rules)
if not used:
    print("El conjunto «iocs» existe pero ninguna regla lo usa (ip saddr @iocs drop)."); sys.exit(1)
print("OK")
PY
)" || fail "$(tail -1 <<<"$out")"
sed '$d' <<<"$out"
check_flows iocs
pass "Correcto: el feed está cargado en el conjunto «iocs» (sin el falso positivo) y se bloquea antes de aceptar la web."
