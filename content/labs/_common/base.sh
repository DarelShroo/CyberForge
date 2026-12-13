# Utilidades comunes de los laboratorios de CyberForge (se cargan con
#   source /labs/_common/base.sh
# desde runtime/setup.sh y desde las comprobaciones).
#
# cf_reset_base devuelve el contenedor a un estado neutro conocido, sea cual
# sea el laboratorio que se usara antes y lo que hiciera el alumno:
#   1. termina todos los procesos salvo init, el agente y el propio script;
#   2. devuelve el cortafuegos al ruleset de arranque (solo las reglas NAT
#      del DNS del laboratorio; ver lab-env/entrypoint.sh) y quita las rutas
#      añadidas por los escenarios;
#   3. restaura /etc y /root completos desde la copia de la imagen;
#   4. borra los datos de trabajo (/home, /srv, /var/www, /opt/lab, /tmp...).
# Después, cada setup.sh solo tiene que crear su escenario.

cf_kill_leftovers() {
  local me="$$" agent="$PPID" pids sig
  for sig in TERM KILL; do
    pids="$(ps -eo pid=,pgid= | awk -v me="$me" -v agent="$agent" '$1 != 1 && $1 != agent && $2 != me { print $1 }')"
    [[ -n "$pids" ]] || break
    kill -s "$sig" $pids 2>/dev/null || true
    sleep 0.5
  done
}

cf_reset_firewall() {
  nft flush ruleset 2>/dev/null || true
  [[ -s /run/cyberforge/baseline.nft ]] && nft -f /run/cyberforge/baseline.nft
  return 0
}

# Las rutas que añaden los escenarios se crean con "proto static" y se
# eliminan aquí; las de la propia red (proto kernel) no se tocan.
cf_reset_routes() {
  ip route flush proto static 2>/dev/null || true
}

cf_reset_base() {
  cf_kill_leftovers
  cf_reset_firewall
  cf_reset_routes
  # hostname, hosts y resolv.conf los escribe lab-env/entrypoint.sh al arrancar: no se tocan.
  rsync -a --delete \
    --exclude=/hostname --exclude=/hosts --exclude=/resolv.conf \
    /opt/cyberforge/baseline/etc/ /etc/
  rsync -a --delete /opt/cyberforge/baseline/root/ /root/
  rm -rf /home/* /srv/* /var/www/* /opt/lab /tmp/* /tmp/.[!.]* /var/tmp/* \
         /usr/local/bin/* /usr/local/sbin/* /var/spool/cron/crontabs/* /evidencias 2>/dev/null || true
  rm -f /run/sshd.pid /run/nginx.pid
  find /var/log -maxdepth 1 -name 'lab-*' -exec rm -rf {} + 2>/dev/null || true
}

# Arranca sshd con la configuración actual (sin systemd).
cf_start_sshd() {
  install -d -m 755 /run/sshd
  /usr/sbin/sshd
}

# Espera (hasta ~5 s) a que algo escuche en el puerto TCP indicado.
cf_wait_port() {
  local port="$1" _
  for _ in $(seq 1 25); do
    ss -tlnH "sport = :$port" | grep -q . && return 0
    sleep 0.2
  done
  return 1
}

# Convenciones de las comprobaciones: la última línea es el mensaje para el
# alumno; código 0 = superada, 1 = no superada.
pass() { echo "$1"; exit 0; }
fail() { echo "$1"; exit 1; }
