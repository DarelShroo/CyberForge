#!/usr/bin/env bash
# /etc/nftables.conf reproduce el cortafuegos completo al aplicarlo con nft -f.
source "$(dirname "$0")/_lib.sh"
F=/etc/nftables.conf
[[ -s "$F" ]] || fail "No existe $F: guarda en él tu cortafuegos."
cmp -s "$F" /opt/cyberforge/baseline/etc/nftables.conf && fail "$F sigue siendo la plantilla vacía de Debian: guarda en él tu cortafuegos."
err="$(nft -c -f "$F" 2>&1)" || fail "$F tiene errores de sintaxis (nft -c -f): $(head -2 <<<"$err" | tr '\n' ' ')"
# Se aplica el fichero un instante en un ruleset vacío, se lee y se restaura el activo.
saved="$(mktemp)"; applied="$(mktemp)"
nft -s list ruleset > "$saved"
restore() { nft flush ruleset; nft -f "$saved" || cf_reset_firewall; rm -f "$saved"; }
trap 'restore; rm -f "$applied"' EXIT
nft flush ruleset
ok=1; nft -f "$F" 2>/dev/null && nft -j list ruleset > "$applied" || ok=0
restore; trap 'rm -f "$applied"' EXIT
[[ $ok -eq 1 ]] || fail "$F no se puede aplicar sobre un sistema recién arrancado."
echo "fichero aplicado en un ruleset vacío y evaluado; el cortafuegos activo se ha restaurado"
out="$(python3 "$HERE/flujos.py" todo --ruleset "$applied" 2>&1)" && rc=0 || rc=$?
grep -c '^ok ' <<<"$out" | sed 's/^/casos correctos al arrancar: /'
[[ $rc -eq 0 ]] || fail "Al arrancar con $F: $(tail -1 <<<"$out")"
pass "Correcto: $F reproduce el cortafuegos completo (entrada, salida e IOC) al arrancar."
