#!/usr/bin/env bash
# Estado inicial del laboratorio «aceleraCOIN: de prototipo a release segura» (PPS).
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source /labs/_common/base.sh
cf_reset_base

# Cuentas: laura desarrolla; git es la cuenta del servidor de repositorios, que
# el administrador anterior dejó con la contraseña «git» y una shell completa.
id laura >/dev/null 2>&1 || useradd -m -s /bin/bash -c "Laura (desarrolladora)" laura
id git >/dev/null 2>&1 || useradd -r -m -d /srv/git -s /bin/bash -c "Servidor Git" git
echo 'git:git' | chpasswd
git config --system safe.directory '*'
git config --system init.defaultBranch main

install -d -m 700 -o laura -g laura /home/laura/.ssh
su laura -c "ssh-keygen -q -t ed25519 -N '' -C 'laura@aceleracoin.example' -f /home/laura/.ssh/id_ed25519"
su laura -c "git config --global user.name 'Laura' && git config --global user.email 'laura@aceleracoin.example'"

# Pool simulado: el token del prototipo es una credencial activa.
token="aclc_live_$(od -An -N16 -tx1 /dev/urandom | tr -d ' \n')"
install -d -m 755 /srv/pool
install -d -m 1777 /srv/pool/entrada
printf '[{"huella": "%s", "estado": "activa", "emitida": "2026-11-30T09:12:00Z"}]\n' \
  "$(printf '%s' "$token" | sha256sum | cut -c1-64)" > /srv/pool/tokens.json
chmod 600 /srv/pool/tokens.json
install -m 755 "$HERE/files/pool-admin" /usr/local/bin/pool-admin

# Historial del prototipo (fechas fijas): el token entra en el segundo commit.
P=/home/laura/aceleracoin
install -d -o laura -g laura "$P"
commit() {
  su laura -c "cd $P && git add -A && GIT_AUTHOR_DATE='$1' GIT_COMMITTER_DATE='$1' git commit -qm '$2'"
}
su laura -c "cd $P && git init -q"
install -m 644 -o laura -g laura "$HERE/files/prototipo/README.md" "$P/README.md"
sed -n '1,8p' "$HERE/files/prototipo/README.md" > "$P/README.md"
commit '2026-11-28T10:00:00+01:00' 'Proyecto del minero de aceleraCOIN'
install -m 755 -o laura -g laura "$HERE/files/prototipo/minero.py" "$P/minero.py"
sed -i "s/__TOKEN__/$token/" "$P/minero.py"
commit '2026-11-30T09:15:00+01:00' 'Minero con envío al pool'
install -m 644 -o laura -g laura "$HERE/files/prototipo/README.md" "$P/README.md"
commit '2026-12-01T17:40:00+01:00' 'Estado del prototipo en el README'

# Copia de referencia del historial original, para las comprobaciones.
install -d -m 700 /opt/lab
git clone -q --bare "$P" /opt/lab/prototipo-original.git

install -d -m 755 /srv/releases /root/informe
: > /var/log/lab-aceleracoin.log
chmod 666 /var/log/lab-aceleracoin.log

cat > /root/LEEME.txt <<'TXT'
aceleraCOIN: de prototipo a release segura

Tú eres el responsable de seguridad (root). Laura es la desarrolladora:
actúa como ella con  su - laura  (o  su - laura -c '...').

Proyecto de Laura      /home/laura/aceleracoin   (repositorio Git con el prototipo 0.9)
Clave SSH de Laura     /home/laura/.ssh/id_ed25519(.pub)
Cuenta del servidor    git (home /srv/git; contraseña «git» y shell completa: hay que corregirlo)
Repositorio central    /srv/git/aceleracoin.git  (aún no existe: lo creas tú)
Pool simulado          pool-admin estado | pool-admin rotar   (solo root)
Releases               /srv/releases/
Tus informes           /root/informe/
Datos de prueba        -b 4 -a 0004a5f290f1615860d909642c4209c13709b7bdaed080f33a822f4aab7e05c0
                       -t 'Elena->Ana:2;Bruno->David:1;' -n alumno -d ACLC-DEMO-ALUMNO
Herramientas           git, ssh, python3, bandit, sha256sum
TXT

cf_start_sshd
cf_wait_port 22 || { echo "sshd no ha arrancado" >&2; exit 1; }
echo "Escenario preparado: prototipo en $P y sshd en :22"
