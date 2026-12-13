#!/usr/bin/env bash
# 6, 9 y 10. Solo SSH-2, MAC SHA-2 y registro detallado para el SOC.
source "$(dirname "$0")/_lib.sh"
require_valid_sshd
macs="$(eff macs)"
bad=(); has512=""
IFS=, read -ra list <<<"$macs"
for m in "${list[@]}"; do
  case "$m" in
    hmac-sha2-512|hmac-sha2-512-etm@openssh.com) has512=1;;
    hmac-sha2-256|hmac-sha2-256-etm@openssh.com) ;;
    *) bad+=("$m");;
  esac
done
(( ${#bad[@]} == 0 )) || fail "Siguen permitidos MAC que no son SHA-2: ${bad[*]}."
[[ -n "$has512" ]] || fail "La política pide HMAC-SHA2-512 (y SHA2-256): falta SHA2-512."
weak="$(timeout 15 ssh "${SSH_OPTS[@]}" -i "$KEY" -c aes256-ctr -o MACs=hmac-sha1 adminacme@127.0.0.1 true 2>&1 || true)"
grep -qi 'no matching MAC' <<<"$weak" || fail "Un cliente todavía puede negociar hmac-sha1."
v="$(timeout 10 bash -c 'exec 3<>/dev/tcp/127.0.0.1/22; IFS= read -r -t 5 l <&3; printf %s "$l"' 2>/dev/null | tr -d '\r')"
[[ "$v" == SSH-2.0-* ]] || fail "El servidor no se anuncia como SSH-2 («$v»)."
lvl="$(eff loglevel)"
[[ "$lvl" == VERBOSE || "$lvl" == DEBUG* ]] || fail "LogLevel es $lvl: para el SOC hace falta VERBOSE, que registra además la huella de la clave usada en cada acceso."
[[ "$(eff syslogfacility)" =~ ^AUTH(PRIV)?$ ]] || fail "Los mensajes de sshd deben ir a la facilidad AUTH o AUTHPRIV (las que acaban en /var/log/auth.log)."
pgrep -f /usr/local/sbin/minisyslogd >/dev/null || fail "El servicio de registro (minisyslogd) no está en marcha: sin él no se guarda nada. Reinicia el laboratorio."
before="$(wc -l < /var/log/auth.log 2>/dev/null || echo 0)"
require_admin_ok
sleep 1
new="$(tail -n +"$((before + 1))" /var/log/auth.log 2>/dev/null)"
grep -q 'Accepted publickey for adminacme' <<<"$new" || fail "Tras un acceso correcto no aparece «Accepted publickey for adminacme» en /var/log/auth.log."
grep -Eq 'Accepted publickey for adminacme .*SHA256:' <<<"$new" || fail "El registro no incluye la huella de la clave usada."
pass "Correcto: solo SSH-2 con MAC SHA-2, y cada acceso queda en /var/log/auth.log con usuario, origen y huella de la clave."
