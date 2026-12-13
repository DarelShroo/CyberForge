#!/usr/bin/env bash
# 5. Solo desde el puesto de salto (127.0.0.1) y sin confianza tipo rhosts.
source "$(dirname "$0")/_lib.sh"
require_valid_sshd
[[ "$(eff ignorerhosts)" == yes ]] || fail "sshd sigue teniendo en cuenta .rhosts/.shosts (IgnoreRhosts)."
[[ "$(eff hostbasedauthentication)" == no ]] || fail "La autenticación basada en equipo (HostbasedAuthentication) sigue activa: la confianza se basa en filtrar por origen, no en hosts.equiv."
left=(); for f in /etc/hosts.equiv /etc/ssh/shosts.equiv /root/.rhosts /root/.shosts /home/*/.rhosts /home/*/.shosts; do [[ -e "$f" ]] && left+=("$f"); done
(( ${#left[@]} == 0 )) || fail "Quedan ficheros de confianza heredados de rsh: ${left[*]}. Elimínalos."
ip="$(eth_ip)"
[[ -n "$ip" ]] || fail "No se encuentra la dirección de red del servidor."
[[ "$(try_login adminacme "$ip" "$ip")" == denied ]] || fail "adminacme puede entrar desde $ip, que no es el puesto de salto: limita el origen (p. ej. AllowUsers adminacme@127.0.0.1)."
require_admin_ok
pass "Correcto: solo se admite el acceso desde el puesto de salto y no queda ninguna confianza tipo rhosts."
