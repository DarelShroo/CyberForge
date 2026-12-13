#!/usr/bin/env bash
# El servidor solo debe ofrecer SSH. Se revisan TODOS los sockets en escucha
# (TCP y UDP), no solo el puerto 8080: mover el servicio a otro puerto no vale.
# Se excluyen dos elementos de la plataforma, que no forman parte del escenario:
#   - el agente de CyberForge (/opt/cyberforge/agent.py, puerto 7070);
#   - el DNS interno del laboratorio (127.0.0.11).
source "$(dirname "$0")/_lib.sh"

unexpected=()
while read -r proto local proc; do
  port="${local##*:}"
  [[ "$local" == 127.0.0.11:* ]] && continue
  if [[ "$port" == 7070 && "$proc" =~ pid=([0-9]+), ]] \
     && tr '\0' ' ' < "/proc/${BASH_REMATCH[1]}/cmdline" | grep -q '/opt/cyberforge/agent.py'; then
    continue
  fi
  [[ "$proto" == tcp && "$port" == 22 && "$proc" == *'"sshd"'* ]] && continue
  name="$(grep -o '"[^"]*"' <<<"$proc" | head -1 | tr -d '"')"
  unexpected+=("${proto}/${port} (${name:-desconocido})")
done < <(ss -tulnpH | awk '{ print $1, $5, $7 }')

echo "Servicios expuestos además de SSH: ${unexpected[*]:-ninguno}"
if [[ " ${unexpected[*]} " == *"(python3)"* ]] && pgrep -f 'http[.]server' >/dev/null; then
  fail "Sigue en marcha el servidor HTTP que publica ficheros (${unexpected[*]}). El objetivo es detenerlo, no cambiarlo de puerto."
fi
(( ${#unexpected[@]} == 0 )) || fail "Este servidor solo debe ofrecer SSH, pero hay otros servicios en escucha: ${unexpected[*]}."
require_sshd_listening
pass "Correcto: solo SSH queda expuesto en la red y sigue disponible."
