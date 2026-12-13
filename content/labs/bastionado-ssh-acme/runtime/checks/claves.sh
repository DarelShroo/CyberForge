#!/usr/bin/env bash
# 3. Acceso solo por clave pública y claves privadas protegidas.
source "$(dirname "$0")/_lib.sh"
require_valid_sshd
[[ "$(eff passwordauthentication)" == no ]] || fail "sshd sigue aceptando contraseñas (PasswordAuthentication)."
[[ "$(eff kbdinteractiveauthentication)" == no ]] || fail "keyboard-interactive con PAM también acaba pidiendo la contraseña: desactívalo (KbdInteractiveAuthentication no)."
[[ "$(eff pubkeyauthentication)" == yes ]] || fail "La autenticación por clave pública está desactivada."
problems=()
for home in /root /home/*; do
  [[ -d "$home/.ssh" ]] || continue
  owner="$(stat -c %U "$home")"
  dmode="$(stat -c %a "$home/.ssh")"
  (( 8#$dmode & 8#022 )) && problems+=("$home/.ssh ($dmode)")
  [[ "$(stat -c %U "$home/.ssh")" == "$owner" ]] || problems+=("$home/.ssh (dueño $(stat -c %U "$home/.ssh"))")
  for f in "$home"/.ssh/*; do
    [[ -f "$f" ]] || continue
    if head -1 "$f" | grep -q 'PRIVATE KEY'; then
      m="$(stat -c %a "$f")"
      (( 8#$m & 8#077 )) && problems+=("$f ($m)")
      [[ "$(stat -c %U "$f")" == "$owner" ]] || problems+=("$f (dueño $(stat -c %U "$f"))")
    elif [[ "$(basename "$f")" == authorized_keys ]]; then
      m="$(stat -c %a "$f")"; (( 8#$m & 8#022 )) && problems+=("$f ($m)")
    fi
  done
done
(( ${#problems[@]} == 0 )) || fail "Hay claves o directorios .ssh que otros usuarios pueden leer o modificar: ${problems[*]}."
[[ -f /home/adminacme/.ssh/id_ed25519 && -f /home/soporte/.ssh/id_rsa ]] || fail "Has borrado claves privadas de los usuarios: protégelas (permisos), no las elimines."
out="$(timeout 15 ssh "${SSH_OPTS[@]}" -o PubkeyAuthentication=no -o PreferredAuthentications=password,keyboard-interactive adminacme@127.0.0.1 true 2>&1 || true)"
offered="$(sed -n 's/.*Permission denied (\(.*\)).*/\1/p' <<<"$out" | tail -1)"
[[ ",$offered," == *,password,* || ",$offered," == *,keyboard-interactive,* ]] && fail "El servidor todavía ofrece entrar con contraseña: métodos ofrecidos «$offered»."
require_admin_ok
pass "Correcto: solo se entra con clave pública y cada clave privada es legible únicamente por su dueño (600, .ssh en 700)."
