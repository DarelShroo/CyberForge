/**
 * The lab, exercised as a learner would: real commands in the real isolated
 * environment, checked by the real verification scripts.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { get, post, sh, check, LAB } = require('./helpers');

const ACTIVITIES = ['legacy-service', 'ssh-root-login', 'ssh-auth-hardening', 'uid0-accounts', 'empty-passwords', 'shadow-permissions'];
const KILL_8080 = "kill $(ss -tlnpH 'sport = :8080' | grep -o 'pid=[0-9]*' | cut -d= -f2)";
const RELOAD = 'sshd -t && kill -HUP $(cat /run/sshd.pid)';

async function reset() {
  const r = await post(`/labs/${LAB}/reset`);
  assert.equal(r.status, 200, r.data.message);
  assert.equal(r.data.environmentStatus.ready, true);
}

test('la consola y las comprobaciones exigen iniciar el laboratorio', async () => {
  const lab = await get(`/labs/${LAB}`);
  assert.equal(lab.data.environmentStatus.online, true);
  assert.equal(lab.data.environmentStatus.ready, false);
  assert.equal((await post(`/labs/${LAB}/exec`, { command: 'id' })).status, 409);
  assert.equal((await post(`/labs/${LAB}/activities/legacy-service/check`)).status, 409);
  assert.equal((await post(`/labs/${LAB}/finish`)).status, 409);
});

test('iniciar: estado inicial descrito en el escenario', async () => {
  const r = await post(`/labs/${LAB}/start`);
  assert.equal(r.status, 200);
  assert.equal(r.data.progress.status, 'in-progress');
  assert.equal(r.data.progress.checksPassed, 0);

  assert.equal((await sh('hostname')).out, 'srv-intranet-01');
  assert.equal((await sh('id -u')).out, '0');
  assert.match((await sh('cat /etc/debian_version')).out, /^12\./);
  const ports = (await sh('ss -tlnp')).out;
  assert.match(ports, /0\.0\.0\.0:22 .*sshd/);
  assert.match(ports, /0\.0\.0\.0:8080 .*python3/);
  assert.match(ports, /0\.0\.0\.0:7070 /, 'el agente aparece y el escenario lo explica');
  assert.equal((await sh('ls /srv/backups')).out, 'clientes-2025.csv\nconfig-backup.txt');
  assert.equal((await sh('sshd -T | grep -i permitrootlogin')).out, 'permitrootlogin yes');
  assert.equal((await sh("awk -F: '$3 == 0 { print $1 }' /etc/passwd")).out, 'root\nsoporte');
  assert.equal((await sh(`awk -F: '$2 == "" { print $1 }' /etc/shadow`)).out, 'invitado');
  assert.equal((await sh("stat -c '%a %U:%G' /etc/shadow")).out, '644 root:shadow');
  for (const a of ACTIVITIES) assert.equal((await check(a)).passed, false, `${a} debería fallar al inicio`);
});

test('todas las herramientas usadas en las instrucciones existen en el entorno', async () => {
  const tools = ['ss', 'ps', 'awk', 'sed', 'grep', 'stat', 'chmod', 'cp', 'kill', 'pgrep', 'passwd', 'usermod', 'userdel', 'sshd', 'ssh-keygen', 'python3', 'cat', 'ls'];
  const r = await sh(`for t in ${tools.join(' ')}; do command -v $t >/dev/null || echo FALTA $t; done`);
  assert.equal(r.out, '');
  assert.match((await sh('command -v systemctl || echo no-systemd')).out, /no-systemd/, 'la teoría avisa de que no hay systemd');
});

test('acciones incorrectas: las comprobaciones las detectan', async () => {
  // Cambiar el servicio de puerto no es detenerlo.
  await sh(`${KILL_8080}; setsid nohup python3 -m http.server 9090 --directory /srv/backups >/dev/null 2>&1 </dev/null & sleep 1`);
  assert.match((await check('legacy-service')).message, /9090/);

  // Detener sshd en lugar del servicio sobrante.
  await reset();
  await sh('kill $(cat /run/sshd.pid); sleep 1');
  assert.equal((await check('legacy-service')).passed, false);

  // Cambiar el fichero sin recargar sshd.
  await reset();
  await sh("sed -i 's/^PermitRootLogin .*/PermitRootLogin no/' /etc/ssh/sshd_config");
  assert.match((await check('ssh-root-login')).message, /sigue funcionando con la anterior/);

  // Añadir la directiva al final: sshd aplica el primer valor.
  await reset();
  await sh(`echo 'PermitRootLogin no' >> /etc/ssh/sshd_config && ${RELOAD}`);
  assert.equal((await sh('sshd -T | grep -i permitrootlogin')).out, 'permitrootlogin yes');
  assert.equal((await check('ssh-root-login')).passed, false);

  // prohibit-password no es suficiente.
  await reset();
  await sh(`sed -i 's/^PermitRootLogin .*/PermitRootLogin prohibit-password/' /etc/ssh/sshd_config && ${RELOAD}`);
  assert.match((await check('ssh-root-login')).message, /prohibit-password/);

  // SSH solo en loopback ya no está disponible para la red.
  await sh(`sed -i -e 's/^PermitRootLogin .*/PermitRootLogin no/' -e 's/^ListenAddress .*/ListenAddress 127.0.0.1/' /etc/ssh/sshd_config && ${RELOAD}; sleep 1`);
  assert.match((await check('ssh-root-login')).message, /interfaz local/);

  // Configuración inválida.
  await reset();
  await sh("echo 'MaxAuthTries cuatro' >> /etc/ssh/sshd_config");
  assert.match((await check('ssh-auth-hardening')).message, /errores de sintaxis/);

  // Romper /etc/passwd, borrar admin, cambiar el UID en vez de eliminar.
  await reset();
  await sh('chmod 600 /etc/passwd /etc/shadow');
  assert.match((await check('shadow-permissions')).message, /\/etc\/passwd/);
  await sh('userdel -r admin; passwd -l invitado');
  assert.match((await check('empty-passwords')).message, /admin/);
  const usermod = await sh('usermod -o -u 1500 soporte');
  assert.notEqual(usermod.exit_code, 0);
  assert.equal((await check('uid0-accounts')).passed, false);
});

test('procedimiento correcto completo: cada paso cambia el sistema y se verifica', async () => {
  await reset();
  await sh(KILL_8080);
  assert.doesNotMatch((await sh('ss -tlnp')).out, /:8080/);
  assert.equal((await check('legacy-service')).passed, true);

  await sh('cp /etc/ssh/sshd_config /etc/ssh/sshd_config.bak');
  await sh("sed -i 's/^PermitRootLogin .*/PermitRootLogin no/' /etc/ssh/sshd_config");
  assert.equal((await sh('sshd -t && sshd -T | grep -i permitrootlogin')).out, 'permitrootlogin no');
  await sh('kill -HUP $(cat /run/sshd.pid)');
  assert.equal((await check('ssh-root-login')).passed, true);

  await sh("sed -i -e 's/^PermitEmptyPasswords .*/PermitEmptyPasswords no/' -e 's/^MaxAuthTries .*/MaxAuthTries 3/' -e 's/^X11Forwarding .*/X11Forwarding no/' /etc/ssh/sshd_config");
  await sh(RELOAD);
  assert.equal((await sh("sshd -T | grep -Ei 'permitemptypasswords|maxauthtries|x11forwarding' | sort")).out, 'maxauthtries 3\npermitemptypasswords no\nx11forwarding no');
  assert.equal((await check('ssh-auth-hardening')).passed, true);

  const plain = await sh('userdel soporte');
  assert.notEqual(plain.exit_code, 0);
  assert.match(plain.out, /currently used by process/);
  const forced = await sh('userdel -f soporte');
  assert.equal(forced.exit_code, 0, 'userdel -f elimina la cuenta aunque muestre el aviso');
  assert.equal((await sh("awk -F: '$3 == 0 { print $1 }' /etc/passwd")).out, 'root');
  assert.equal((await check('uid0-accounts')).passed, true);

  assert.match((await sh('passwd -l invitado')).out, /password changed/);
  assert.match((await sh('grep ^invitado: /etc/shadow')).out, /^invitado:!:/);
  assert.equal((await check('empty-passwords')).passed, true);

  await sh('chmod 640 /etc/shadow');
  assert.equal((await sh("stat -c '%a %U:%G %n' /etc/shadow")).out, '640 root:shadow /etc/shadow');
  assert.equal((await check('shadow-permissions')).passed, true);

  assert.match((await sh('ss -tlnp')).out, /0\.0\.0\.0:22 .*sshd/, 'SSH sigue disponible');
});

test('finalizar: completado solo si todas las comprobaciones se superan a la vez', async () => {
  const r = await post(`/labs/${LAB}/finish`);
  assert.equal(r.data.passed, true);
  assert.equal(r.data.score, 100);
  assert.equal(r.data.progress.status, 'completed');
  const topic = await get('/subjects/network-system-hardening/topics/linux-service-hardening');
  assert.equal(topic.data.progress.blocks.find((b) => b.id === 'labs').percent, 100);
  assert.equal(topic.data.progress.completed, false, 'el resto de bloques del tema siguen pendientes');
});

test('reinicio completo: estado inicial y sin procesos de intentos anteriores', async () => {
  await sh('setsid nohup sleep 9999 >/dev/null 2>&1 </dev/null & touch /etc/ssh/sshd_config.d/x.conf; mkdir -p /home/intruso');
  await reset();
  const procs = (await sh("ps -eo stat=,args= | grep -v -e 'ps -eo' -e grep")).out;
  assert.doesNotMatch(procs, /sleep 9999/);
  assert.doesNotMatch(procs, /^Z/m, 'sin procesos zombi');
  assert.equal((await sh('ls /etc/ssh/sshd_config.d | wc -l')).out, '0');
  assert.equal((await sh('ls /home')).out, 'admin\ninvitado');
  assert.equal((await sh("awk -F: '$3 == 0 { print $1 }' /etc/passwd")).out, 'root\nsoporte');
  for (const a of ACTIVITIES) assert.equal((await check(a)).passed, false, `${a} tras reiniciar`);
  const lab = await get(`/labs/${LAB}`);
  assert.equal(lab.data.progress.checksPassed, 0);
  assert.equal(lab.data.progress.status, 'completed', 'haberlo completado antes no se pierde');
  assert.equal(lab.data.progress.resets > 0, true);
});

test('aislamiento básico, visto desde dentro (el resto, en 12-kata-isolation)', async () => {
  assert.equal((await sh('getent hosts example.com || echo NO')).out, 'NO');
  assert.match((await sh("python3 -c \"import socket;s=socket.socket();s.settimeout(3);print(s.connect_ex(('1.1.1.1',443)))\"")).out, /^(101|110|111|113|11)$/);
  for (const socket of ['docker.sock', 'containerd/containerd.sock', 'cyberforge/api/runner.sock'])
    assert.match((await sh(`ls /run/${socket} 2>&1 || true`)).out, /No such file/, socket);
  for (const host of ['postgres', 'redis', 'worker', 'api', 'lab-manager']) assert.equal((await sh(`getent hosts ${host} || echo NO`)).out, 'NO', host);
  // Solo las 10 capacidades comunes de lab-runner/internal/lab/policy.go: este laboratorio no necesita las de red.
  assert.match((await sh("grep '^CapEff' /proc/self/status")).out, /CapEff:\s*00000000200404fb/);
});

test('reiniciar el progreso del laboratorio restaura también el entorno', async () => {
  await sh(KILL_8080);
  const r = await post('/progress/reset', { scope: 'lab', id: LAB });
  assert.equal(r.data.environmentRestored, true);
  const lab = await get(`/labs/${LAB}`);
  assert.equal(lab.data.progress.status, 'not-started');
  assert.equal(lab.data.environmentStatus.ready, false, 'hay que volver a iniciarlo');
  await post(`/labs/${LAB}/start`);
  assert.match((await sh('ss -tlnp')).out, /:8080/, 'el servidor vuelve a su estado inicial');
});
