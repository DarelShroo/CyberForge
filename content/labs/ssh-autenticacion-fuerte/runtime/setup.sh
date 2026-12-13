#!/usr/bin/env bash
# Estado inicial del laboratorio "Autenticación fuerte en SSH" (BRS03).
# Servidor que acepta contraseñas para todo el mundo, sin segundo factor y
# sin restricción de quién puede entrar por SSH.
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source /labs/_common/base.sh
cf_reset_base

# Cuentas: operador (administración remota) y becario (no debe usar SSH).
groupadd operadores
useradd -m -s /bin/bash -G operadores -c "Operador de sistemas" operador
useradd -m -s /bin/bash -c "Becario de recepción" becario
echo 'operador:Operador2024' | chpasswd
echo 'becario:Becario2024' | chpasswd

# Al becario le copiaron una clave SSH "para que pudiera revisar algo".
install -d -m 700 /root/claves
ssh-keygen -q -t ed25519 -N '' -C 'becario@portatil' -f /root/claves/becario
install -d -m 700 -o becario -g becario /home/becario/.ssh
install -m 600 -o becario -g becario /root/claves/becario.pub /home/becario/.ssh/authorized_keys

# Semilla TOTP asignada al operador en el alta (la que registraría en su app).
cat > /root/totp-operador.txt <<'TXT'
Alta de doble factor — cuenta: operador
Tipo: TOTP (RFC 6238), 6 dígitos, periodo 30 s
Secreto (hexadecimal): 3132333435363738393031323334353637383930
Código actual:  oathtool --totp 3132333435363738393031323334353637383930
TXT
chmod 600 /root/totp-operador.txt

install -m 644 "$HERE/files/sshd_config" /etc/ssh/sshd_config
cf_start_sshd

cat > /root/LEEME.txt <<'TXT'
srv-intranet-01 — política de acceso remoto aprobada por dirección:
  1. El personal de sistemas (grupo "operadores") entra con CLAVE PÚBLICA.
  2. Nadie entra por SSH con contraseña.
  3. Los operadores usan además un SEGUNDO FACTOR (TOTP): ver totp-operador.txt
  4. Solo el grupo "operadores" puede usar SSH.
Trabaja desde la cuenta root de este servidor como si fuera tu equipo de
administración: tu clave debe estar en /root/.ssh/ y las pruebas de acceso se
hacen con: ssh operador@127.0.0.1
TXT

cf_wait_port 22 || { echo "sshd no ha arrancado"; exit 1; }
echo "Escenario preparado: sshd en :22 aceptando contraseñas"
