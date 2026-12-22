#!/usr/bin/env bash
# Script de auditoría inicial, informe y huellas SHA-256 de la línea base.
source /labs/_common/base.sh
S=/root/auditoria_inicial.sh; I=/root/informe_inicial.txt; H=/root/informe_inicial.sha256
[[ -x $S ]] || fail "Falta $S o no es ejecutable (chmod +x)."
[[ -s $I ]] || fail "Falta $I: ejecuta tu script para generarlo."
# El informe lo genera el script: debe contener las órdenes, no limitarse a imitar su salida.
for k in 'df +-i|df -i /' 'lsblk|lsblk -f' 'free|free -h' 'ss +-|ss -tulpn' 'passwd|las cuentas con shell (/etc/passwd)'; do
  grep -qE "${k%%|*}" "$S" || fail "El script $S no incluye la orden de ${k#*|}: el informe debe generarlo el script, no escribirse a mano."
done
for k in 'Inodes|df -i /' 'Type|df -hT /' 'FSTYPE|lsblk -f' 'Mem:|free -h' 'LISTEN|ss -tulpn' 'root:x:0:0:|las cuentas con shell (/etc/passwd)'; do
  grep -qF "${k%%|*}" "$I" || fail "El informe no incluye la salida de ${k#*|}."
done
grep -q 'sshd' "$I" || fail "El informe no recoge los procesos que escuchan (ss -tulpn con -p muestra sshd): vuelve a ejecutar el script."
[[ -s $H ]] || fail "Falta $H con las huellas SHA-256."
for f in informe_inicial.txt /etc/passwd /etc/ssh/sshd_config; do
  grep -q "$f" "$H" || fail "$H no incluye la huella de $f."
done
(cd /root && sha256sum --quiet -c "$H" >/dev/null 2>&1) || fail "sha256sum -c $H no da todo OK: algún fichero ha cambiado después de calcular su huella."
pass "Correcto: línea base documentada y sellada con SHA-256. Cualquier cambio futuro en esos ficheros se detectará con sha256sum -c."
