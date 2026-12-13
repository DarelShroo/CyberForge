#!/usr/bin/env bash
# Estado inicial del laboratorio «Integración y despliegue continuos seguros» (PPS05).
set -euo pipefail
HERE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
source /labs/_common/base.sh
cf_reset_base

# Equipo: ana integra en main, luis desarrolla, el becario solo consulta.
groupadd -f desarrolladores
groupadd -f integradores
id ana >/dev/null 2>&1 || useradd -m -s /bin/bash -G desarrolladores,integradores -c "Ana (integradora)" ana
id luis >/dev/null 2>&1 || useradd -m -s /bin/bash -G desarrolladores -c "Luis (desarrollador)" luis
id becario >/dev/null 2>&1 || useradd -m -s /bin/bash -c "Becario (solo lectura)" becario
id nomina >/dev/null 2>&1 || useradd -r -M -d /nonexistent -s /usr/sbin/nologin nomina
for u in ana luis becario; do
  su "$u" -c "git config --global user.name '${u^}' && git config --global user.email '$u@empresa.example' && git config --global init.defaultBranch main"
done
git config --system safe.directory '*'
git config --system init.defaultBranch main
git config --global user.name "Julián" && git config --global user.email "julian@empresa.example"

# Repositorio central (sin proteger: cualquiera puede escribir).
install -d -m 755 /srv/git
git init -q --bare /srv/git/nomina.git
tmp="$(mktemp -d)"
cp -a "$HERE/files/proyecto/." "$tmp/"
( cd "$tmp" && git init -q && git add -A && git commit -qm "Servicio de nóminas 1.4.0" \
  && git remote add origin /srv/git/nomina.git && git push -q origin HEAD:refs/heads/main )
rm -rf "$tmp"
rm -f /srv/git/nomina.git/hooks/*.sample
chmod -R a+rwX /srv/git/nomina.git

# Integración y despliegue continuos.
install -d -m 2775 -g desarrolladores /srv/ci /srv/ci/estado /srv/ci/logs /srv/ci/cola
: > /srv/ci/despliegues.log
install -d -m 755 /srv/app /srv/app/releases /srv/copias /var/log/nomina /root/informe
chown nomina /var/log/nomina
install -m 755 "$HERE/files/ci-ejecutar" "$HERE/files/app-reiniciar" "$HERE/files/agente-cd" "$HERE/files/cd-reiniciar" /usr/local/bin/

# Versión inicial en producción.
sha="$(git --git-dir=/srv/git/nomina.git rev-parse main)"
install -d -m 755 "/srv/app/releases/$sha"
git --git-dir=/srv/git/nomina.git archive "$sha" | tar -x -C "/srv/app/releases/$sha"
ln -sfn "/srv/app/releases/$sha" /srv/app/actual

cat > /root/LEEME.txt <<'TXT'
Proyecto «nóminas»: repositorio, integración continua y despliegue.

Repositorio central   /srv/git/nomina.git (rama main = producción)
Equipo                ana (grupos integradores y desarrolladores), luis (desarrolladores), becario
                      Actúa como ellos con: su - ana   /   su - luis   /   su - becario
Integración continua  ci-ejecutar <commit>  →  /srv/ci/estado/<commit> (ok|fallo) y /srv/ci/logs/
Despliegue            el agente-cd (root) ejecuta /srv/ci/desplegar.sh <commit> por cada
                      fichero que aparezca en /srv/ci/cola/ (nombre = commit completo)
                      registro: /srv/ci/despliegues.log
Producción            /srv/app/releases/<commit>/ y el enlace /srv/app/actual
                      servicio en http://127.0.0.1:8090 (/version, /salud, /neto?bruto=&irpf=)
                      app-reiniciar vuelve a arrancarlo con la versión de /srv/app/actual
Copias                /srv/copias/
Tus respuestas        /root/informe/
Si el agente se detiene: cd-reiniciar
TXT

app-reiniciar
setsid /usr/local/bin/agente-cd >>/var/log/nomina/agente-cd.log 2>&1 < /dev/null &
cf_wait_port 8090 || { echo "El servicio de nóminas no arrancó" >&2; exit 1; }
echo "Escenario preparado: repositorio /srv/git/nomina.git y servicio en 127.0.0.1:8090"
