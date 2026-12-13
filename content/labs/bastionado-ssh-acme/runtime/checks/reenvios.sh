#!/usr/bin/env bash
# 7. Sin reenvío de puertos ni X11.
source "$(dirname "$0")/_lib.sh"
require_valid_sshd
if [[ "$(eff disableforwarding)" != yes ]]; then
  [[ "$(eff allowtcpforwarding)" == no ]] || fail "El reenvío de puertos TCP sigue permitido (AllowTcpForwarding)."
  [[ "$(eff x11forwarding)" == no ]] || fail "El reenvío X11 sigue permitido (X11Forwarding)."
  [[ "$(eff allowstreamlocalforwarding)" == no ]] || fail "Casi: el reenvío de sockets Unix (AllowStreamLocalForwarding) también permite saltar a servicios internos. Desactívalo (o usa DisableForwarding yes, que lo cubre todo)."
fi
out="$(timeout 15 ssh "${SSH_OPTS[@]}" -i "$KEY" -W 127.0.0.1:22 adminacme@127.0.0.1 </dev/null 2>&1 | head -c 300 || true)"
grep -q 'SSH-2.0' <<<"$out" && fail "Un reenvío real (ssh -W 127.0.0.1:22) todavía funciona."
require_admin_ok
pass "Correcto: el servidor rechaza los reenvíos de puertos y X11 (probado con un reenvío real)."
