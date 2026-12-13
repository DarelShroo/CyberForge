#!/usr/bin/env bash
# 2. La sesión inactiva 5 minutos se cierra.
source "$(dirname "$0")/_lib.sh"
require_valid_sshd
to_secs() { # 5m, 300, 300s, 1h…
  local v="$1"; [[ "$v" =~ ^([0-9]+)([smhSMH]?)$ ]] || { echo -1; return; }
  local n="${BASH_REMATCH[1]}" u="${BASH_REMATCH[2],,}"
  case "$u" in m) echo $((n * 60));; h) echo $((n * 3600));; *) echo "$n";; esac
}
ok=""
ct="$(eff channeltimeout)"
if [[ "$ct" =~ session=([0-9]+[smhSMH]?) ]]; then
  s="$(to_secs "${BASH_REMATCH[1]}")"
  (( s > 0 && s <= 300 )) && ok="ChannelTimeout session=${BASH_REMATCH[1]}"
  (( s > 300 )) && fail "ChannelTimeout cierra la sesión a los ${s} s: la política pide 5 minutos como máximo."
fi
if [[ -z "$ok" ]]; then
  t="$(su - adminacme -c 'echo "${TMOUT:-0} $(readonly -p 2>/dev/null | grep -c " TMOUT=")"' 2>/dev/null | tail -1)"
  read -r tm ro <<<"$t"
  if [[ "$tm" =~ ^[0-9]+$ ]] && (( tm > 0 )); then
    (( tm <= 300 )) || fail "TMOUT vale ${tm} s: la política pide 5 minutos como máximo."
    (( ro > 0 )) || fail "TMOUT=${tm} está definido, pero el usuario podría quitárselo: decláralo readonly."
    ok="TMOUT=${tm} (readonly)"
  fi
fi
if [[ -z "$ok" ]]; then
  ci="$(eff clientaliveinterval)"
  [[ "$ci" != 0 ]] && fail "ClientAliveInterval ($ci) no cierra las sesiones inactivas: solo detecta clientes que han dejado de responder (el cliente contesta a esos mensajes aunque nadie teclee). Usa ChannelTimeout session=5m (OpenSSH ≥ 9.2) o TMOUT=300 readonly."
  fail "Ninguna medida cierra una sesión inactiva: ni ChannelTimeout para las sesiones ni TMOUT en el perfil de los usuarios."
fi
require_admin_ok
pass "Correcto: las sesiones sin actividad se cierran a los 5 minutos ($ok)."
