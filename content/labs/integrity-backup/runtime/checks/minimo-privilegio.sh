#!/usr/bin/env bash
# Actividad 2: nóminas solo para RR. HH., sin cuenta compartida y baja de Pedro completa.
source "$(dirname "$0")/_lib.sh"
N=$DATOS/nominas
[[ -d $N ]] || fail "No existe $N: no borres los datos, ajusta sus permisos."
for f in enero febrero marzo; do [[ -f $N/$f.txt ]] || fail "Falta $N/$f.txt: no borres los datos, ajusta sus permisos."; done
read -r dmode dgroup < <(stat -c '%a %G' $N)
echo "$N: modo $dmode, grupo $dgroup"
[[ "$dgroup" == rrhh ]] || fail "El directorio de nóminas debe pertenecer al grupo rrhh (ahora: $dgroup), para dar acceso por grupo y no a todo el mundo."
(( (8#$dmode & 8#007) == 0 )) || fail "«Otros» siguen teniendo permisos sobre $N (modo $dmode): cualquier usuario del sistema entra en la carpeta."
while read -r fmode fgroup f; do
  (( (8#$fmode & 8#007) == 0 )) || fail "$f tiene permisos para «otros» (modo $fmode)."
  [[ "$fgroup" == rrhh ]] || fail "$f debe pertenecer al grupo rrhh (ahora: $fgroup)."
done < <(stat -c '%a %G %n' $N/*)
runuser -u ana -- cat $N/enero.txt >/dev/null 2>&1 || fail "Ana (RR. HH.) ya no puede leer las nóminas: el mínimo privilegio no consiste en quitar el acceso a quien lo necesita."
runuser -u luis -- cat $N/enero.txt >/dev/null 2>&1 && fail "Luis (comercial) todavía puede leer $N/enero.txt."
runuser -u luis -- sh -c "echo x > $N/prueba.txt" 2>/dev/null && { rm -f $N/prueba.txt; fail "Luis todavía puede crear ficheros en $N."; }

locked() { local h; h="$(getent shadow "$1" | cut -d: -f2)"; [[ "$h" == '!'* || "$h" == '*'* ]]; }
expired() { local e; e="$(getent shadow "$1" | cut -d: -f8)"; [[ -n "$e" ]] && (( e <= $(date +%s) / 86400 )); }

if getent passwd oficina >/dev/null; then
  locked oficina || expired oficina || fail "La cuenta compartida «oficina» sigue activa: con ella nadie sabe quién hizo qué (trazabilidad). Bloquéala o elimínala."
fi
if getent passwd pedro >/dev/null; then
  locked pedro || expired pedro || fail "La cuenta de Pedro (baja el 30/11) sigue activa."
  id -nG pedro | tr ' ' '\n' | grep -qx rrhh && fail "Pedro sigue en el grupo rrhh: conserva el permiso sobre las nóminas."
  home="$(getent passwd pedro | cut -d: -f6)"
  if [[ -s "$home/.ssh/authorized_keys" ]] && grep -qv '^\s*\(#\|$\)' "$home/.ssh/authorized_keys"; then
    fail "La cuenta de Pedro está bloqueada, pero su clave SSH sigue en authorized_keys: bloquear la contraseña no impide entrar con la clave. Revoca todas las credenciales."
  fi
fi
pass "Correcto: nóminas solo para RR. HH. (Ana sí, Luis no), cuenta compartida fuera de uso y baja de Pedro completa (cuenta, grupo y clave SSH)."
