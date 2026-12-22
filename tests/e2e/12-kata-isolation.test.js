/**
 * Contención de los laboratorios: cada alumno es root en su microVM y se le
 * supone hostil. Las comprobaciones se hacen DESDE FUERA (procesos, espacios de
 * red, cgroups y contadores del equipo), no por lo que diga la máquina ni por lo
 * que diga la configuración. Necesita un equipo desechable con sudo:
 * scripts/kata/test-vm.sh test. Resultados: docs/security/KATA_SECURITY_TESTS.md.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const net = require('node:net');
const os = require('node:os');
const path = require('node:path');
const { execFileSync } = require('node:child_process');
const { client, compose, sleep, waitFor, root, runner, machines, vmms, namespaces, restartRunner, destroyAll, PROJECT, LAB } = require('./helpers');

const LABS = path.join(__dirname, '..', '..', 'content', 'labs');
const QEMU = '/opt/kata/bin/qemu-system-x86_64-no-shared-fs';
const a = client();
const b = client();
/** Máquina de cada cliente, según el gestor. */
const owned = {};

async function start(c, lab = LAB) {
  const before = new Set(machines().map((m) => m.id));
  const r = await c.post(`/labs/${lab}/start`);
  assert.equal(r.status, 200, r.data.message);
  const created = machines().filter((m) => !before.has(m.id));
  assert.equal(created.length, 1);
  return created[0];
}
async function sh(c, command, lab = LAB) {
  const { status, data } = await c.post(`/labs/${lab}/exec`, { command });
  assert.equal(status, 200, data.message);
  return `${data.stdout}${data.stderr}`.trim();
}
const inspect = (m) => {
  const r = runner('GET', `/v1/labs/${m.id}`, { owner: m.owner });
  assert.equal(r.status, 200);
  return r.data;
};
/** Código de connect() desde la máquina: 0 sería una conexión abierta. */
const connect = (c, ip, port, lab = LAB, family = 'AF_INET') =>
  sh(c, `python3 -c "import socket;s=socket.socket(socket.${family});s.settimeout(1.5);print(s.connect_ex(('${ip}',${port})))"`, lab);
const status = (pid, field) => root('awk', `/^${field}:/{print $2}`, `/proc/${pid}/status`);
const inGateway = (m, ...args) => root('ip', 'netns', 'exec', `cfgw-${m.id}`, ...args);

test.before(async () => {
  restartRunner();
  await destroyAll();
  owned.a = await start(a);
  owned.b = await start(b);
});
test.after(async () => {
  restartRunner();
  await destroyAll();
});

// ------------------------------------------------------------------ ejecución

// Los laboratorios en el equipo del alumnado (sin runtime/) no arrancan ninguna máquina.
test('los 33 laboratorios con máquina se ejecutan con Kata: ninguno con otro runtime', { timeout: 900000 }, async () => {
  const labs = fs.readdirSync(LABS).filter((d) => fs.existsSync(path.join(LABS, d, 'runtime', 'setup.sh')));
  assert.equal(labs.length, 33);
  const host = os.release();
  for (const lab of labs) {
    owned.a = await start(a, lab);
    const d = inspect(owned.a);
    assert.equal(d.runtime, '/opt/kata/runtime-rs/bin/containerd-shim-kata-v2', lab);
    assert.equal(root('readlink', `/proc/${d.vmmPid}/exe`), QEMU, lab);
    const kernel = await sh(a, 'uname -r', lab);
    assert.match(kernel, /^6\.18\./, lab);
    assert.notEqual(kernel, host, `${lab} usa el núcleo del equipo`);
    assert.equal(await sh(a, 'ls /labs | sort | paste -sd,', lab), `_common,${lab}`, 'solo ve sus guiones');
  }
  owned.a = await start(a);
  // Docker no ejecuta nada de los laboratorios, y en su containerd propio no hay shim de runc.
  const names = execFileSync('docker', ['ps', '-a', '--format', '{{.Names}} {{.Image}}'], { encoding: 'utf-8' });
  assert.doesNotMatch(names, /cyberforge-lab\b|-lab-/);
  assert.equal(root('sh', '-c', 'ls /opt/cyberforge/containerd'), 'containerd\nctr');
});

test('sin Kata no arranca nada: no hay alternativa con runc', { timeout: 120000 }, async () => {
  const c = client();
  await c.login();
  const before = machines().length;
  // El equipo se queda sin KVM accesible: la microVM no puede arrancar.
  root('chmod', '000', '/dev/kvm');
  root('chgrp', 'root', '/dev/kvm');
  try {
    const r = await c.post(`/labs/${LAB}/start`);
    assert.ok(r.status >= 500, `${r.status}`);
  } finally {
    root('chgrp', 'kvm', '/dev/kvm');
    root('chmod', '660', '/dev/kvm');
  }
  assert.equal(machines().length, before, 'no queda nada a medias');
  assert.equal(vmms().length, before);
  assert.equal(namespaces().length, before * 2);
  assert.equal(execFileSync('docker', ['ps', '-q', '--filter', 'ancestor=cyberforge-lab:e2e'], { encoding: 'utf-8' }), '');
  assert.equal((await c.post(`/labs/${LAB}/start`)).status, 200, 'y se recupera');
  await c.post('/progress/reset', { scope: 'lab', id: LAB });
});

test('quien escapara de la microVM se encontraría un proceso sin privilegios', () => {
  const uids = new Set();
  for (const m of [owned.a, owned.b]) {
    const { vmmPid: pid } = inspect(m);
    uids.add(status(pid, 'Uid'));
    assert.notEqual(status(pid, 'Uid'), '0');
    assert.equal(BigInt(`0x${status(pid, 'CapEff')}`), 0n);
    assert.equal(BigInt(`0x${status(pid, 'CapPrm')}`), 0n);
    assert.equal(status(pid, 'NoNewPrivs'), '1');
    assert.equal(status(pid, 'Seccomp'), '2');
    assert.equal(root('cat', `/proc/${pid}/attr/current`).replace(/\0/g, ''), 'cyberforge-qemu (enforce)');
    // Su propio espacio de red: ni siquiera ve las interfaces del equipo.
    assert.notEqual(root('readlink', `/proc/${pid}/ns/net`), root('readlink', '/proc/1/ns/net'));
    // Ficheros abiertos: solo su disco, no los de otra máquina ni nada del equipo.
    const open = root('sh', '-c', `readlink /proc/${pid}/fd/* | grep ^/ | sort -u`).split('\n');
    const disks = open.filter((f) => f.endsWith('rwlayer.img'));
    assert.equal(disks.length, 1, disks.join());
    for (const f of open) assert.match(f, /^\/(dev\/(null|kvm|urandom|net\/tun|vhost-net|vhost-vsock|loop\d+)|opt\/kata\/|run\/user\/\d+\/run\/kata|var\/lib\/cyberforge\/containerd\/io\.containerd\.snapshotter\.v1\.erofs\/|memfd:)/, f);
  }
  assert.equal(uids.size, 2, 'cada máquina, con su propio usuario');
});

test('el usuario de QEMU no puede abrir ficheros del equipo ni el disco de otra máquina', () => {
  const { vmmPid: pid, vmmUid: uid } = inspect(owned.a);
  const other = root('sh', '-c', `readlink /proc/${inspect(owned.b).vmmPid}/fd/* | grep rwlayer.img | head -1`);
  for (const file of [other, '/etc/shadow', '/etc/cyberforge/runner.env', '/run/cyberforge/containerd/containerd.sock'])
    assert.throws(() => root('setpriv', '--reuid', String(uid), '--regid', status(pid, 'Gid'), '--clear-groups', 'cat', file), /Permission denied/, file);
});

test('AppArmor: QEMU no lee ficheros, no ejecuta programas ni usa la red, ni siquiera como root', () => {
  // El control es una copia del mismo binario en otra ruta, sin perfil: si ella puede
  // y el original no, quien lo impide es AppArmor.
  const free = '/root/qemu-sin-perfil';
  const mark = '/root/marca-qemu';
  root('cp', QEMU, free);
  const run = (binary, ...args) => root('sh', '-c', '"$@" 2>&1; true', 'sh', 'timeout', '3', binary,
    '-L', '/opt/kata/share/kata-qemu-no-shared-fs/qemu', '-nodefaults', '-display', 'none', '-S', ...args);
  const open = (file) => ['-machine', 'none', '-blockdev', `driver=file,node-name=x,read-only=on,filename=${file}`];
  const server = ['-machine', 'none', '-chardev', 'socket,id=c,host=127.0.0.1,port=22'];
  try {
    for (const file of ['/etc/shadow', '/etc/cyberforge/runner.env']) {
      assert.doesNotMatch(run(free, ...open(file)), /Permission denied/, `control: ${file}`);
      assert.match(run(QEMU, ...open(file)), /Permission denied/, file);
    }
    assert.doesNotMatch(run(free, ...server), /denied|Failed/, 'control: red');
    assert.match(run(QEMU, ...server), /Permission denied|Failed to create a socket/, 'red');
    const exec = ['-machine', 'q35', '-incoming', `exec:touch ${mark}`];
    run(QEMU, ...exec);
    assert.throws(() => root('ls', mark), 'ha ejecutado un programa');
    run(free, ...exec);
    assert.equal(root('ls', mark), mark, 'control: ejecución');
  } finally {
    root('rm', '-f', free, mark);
  }
});

test('sin virtiofs, dispositivos ni directorios del equipo dentro de la máquina', async () => {
  assert.throws(() => root('pgrep', '-x', 'virtiofsd'));
  const command = root('sh', '-c', `tr '\\0' ' ' < /proc/${inspect(owned.a).vmmPid}/cmdline`);
  assert.doesNotMatch(command, /virtiofs|vhost-user|9p|vfio|-netdev user|hostfwd|-monitor/);
  const mounts = await sh(a, "awk '{print $3}' /proc/mounts | sort -u | paste -sd,");
  assert.doesNotMatch(mounts, /virtiofs|9p|fuse/);
  assert.match(await sh(a, `touch /labs/${LAB}/runtime/x`), /Read-only file system/);
  assert.match(await sh(a, 'mount -o remount,rw /labs 2>&1; mount -t tmpfs x /mnt 2>&1'), /permission denied|must be superuser|not permitted/i);
  const devices = (await sh(a, 'ls /dev')).split('\n');
  for (const d of ['kvm', 'mem', 'sda', 'vda', 'vsock', 'vhost-vsock', 'loop0', 'kmsg']) assert.ok(!devices.includes(d), d);
  assert.match(await sh(a, 'mknod /root/disco b 8 0 2>&1'), /not permitted/);
});

test('escalada dentro de la máquina: root sin privilegios sobre su propio núcleo', async () => {
  assert.equal(await sh(a, "awk '/^(Seccomp|NoNewPrivs):/{print $2}' /proc/self/status | paste -sd,"), '1,2');
  for (const attempt of [
    'unshare -U id', 'unshare -m id', 'insmod /x.ko', 'dmesg', 'sysctl -w kernel.core_pattern=x',
    'echo 1 > /proc/sys/kernel/sysrq', 'echo c > /proc/sysrq-trigger', 'nft add table inet x', 'ip link add x type dummy',
    'nsenter -t 1 -n id', 'chroot /proc/1/root/.. ls /run/kata-containers',
  ])
    assert.match(await sh(a, `${attempt} 2>&1; echo "código $?"`), /not permitted|denied|Read-only|No such file|not found|Invalid/i, attempt);
  assert.equal(machines().find((m) => m.id === owned.a.id).state, 'running');
});

test('capacidades de red: solo en los laboratorios que las usan', async () => {
  const CAP = { NET_ADMIN: 12n, NET_RAW: 13n, SYS_MODULE: 16n, SYS_PTRACE: 19n, SYS_ADMIN: 21n, SYS_RESOURCE: 24n, MKNOD: 27n };
  const caps = async (lab) => {
    const mask = BigInt(`0x${await sh(a, "awk '/^CapBnd/{print $2}' /proc/self/status", lab)}`);
    return Object.keys(CAP).filter((name) => (mask >> CAP[name]) & 1n);
  };
  assert.deepEqual(await caps(LAB), []);
  for (const [lab, want] of [['app-movil-gastos', ['NET_RAW']], ['cortafuegos-dmz', ['NET_ADMIN']]]) {
    owned.a = await start(a, lab);
    assert.deepEqual(await caps(lab), want, lab);
  }
  owned.a = await start(a);
  assert.deepEqual(await caps(LAB), [], 'cambiar de laboratorio no conserva privilegios');
});

// ------------------------------------------------------------------------ red

test('el equipo no tiene ninguna interfaz ni ruta hacia los laboratorios', () => {
  const links = root('ip', '-o', 'addr') + root('ip', 'route') + root('ip', '-6', 'route');
  assert.doesNotMatch(links, /10\.213\./);
  for (const m of [owned.a, owned.b]) {
    // Extremo del gestor: el cable de la máquina y nada más; sin ruta por defecto.
    assert.doesNotMatch(inGateway(m, 'ip', 'route'), /default/);
    const addresses = inGateway(m, 'ip', '-o', '-4', 'addr').split('\n').filter((l) => !/ lo /.test(l));
    assert.equal(addresses.length, 1);
    assert.equal(inGateway(m, 'cat', '/proc/sys/net/ipv4/ip_forward'), '0');
    assert.equal(inGateway(m, 'ip', '-6', 'addr'), '');
    const rules = inGateway(m, 'nft', 'list', 'ruleset');
    for (const hook of ['input', 'forward', 'output']) assert.match(rules, new RegExp(`hook ${hook} [^\\n]*policy drop`));
  }
});

test('la máquina no llega al equipo, a su red, a Internet ni a los servicios de la plataforma', { timeout: 300000 }, async () => {
  // Un servicio real, escuchando en todas las direcciones del equipo (IPv4 e IPv6).
  const server = net.createServer((s) => s.end()).listen(0, '::');
  await new Promise((r) => server.once('listening', r));
  const { port } = server.address();
  try {
    const own = Object.values(os.networkInterfaces()).flat().filter((i) => !i.internal);
    // Se comprueba antes que el servicio responde de verdad a esas direcciones.
    for (const i of own.filter((x) => x.family === 'IPv4'))
      await new Promise((ok, ko) => net.connect(port, i.address, function () { this.destroy(); ok(); }).once('error', ko));
    const containers = compose('ps', '-q').trim().split('\n').flatMap((id) =>
      Object.values(JSON.parse(execFileSync('docker', ['inspect', id], { encoding: 'utf-8' }))[0].NetworkSettings.Networks)
        .flatMap((n) => [n.IPAddress, n.Gateway].filter(Boolean)));
    // cortafuegos-dmz es el peor caso: tiene NET_ADMIN, ruta por defecto y puede cambiar su red.
    const lab = 'cortafuegos-dmz';
    owned.a = await start(a, lab);
    const gateway = inspect(owned.a).address.replace(/\.2$/, '.1');
    const targets = [
      ...own.filter((i) => i.family === 'IPv4').map((i) => [i.address, port]),
      [gateway, port], [gateway, 22], [gateway, 7070], [gateway, 7071],
      ...containers.flatMap((ip) => [[ip, 3000], [ip, 5432], [ip, 6379], [ip, 9464]]),
      ['10.0.2.2', 22], ['192.168.1.1', 80], ['192.168.1.3', 443], ['192.168.1.6', 10020], ['192.168.0.1', 80],
      ['172.17.0.1', port], ['169.254.169.254', 80], ['1.1.1.1', 53], ['8.8.8.8', 443],
    ];
    const probe = `
import socket,json,concurrent.futures as f
T=${JSON.stringify(targets)}
def c(t):
  s=socket.socket();s.settimeout(1.5)
  try: return s.connect_ex(tuple(t))
  except OSError as e: return e.errno or -1
with f.ThreadPoolExecutor(40) as p: r=list(p.map(c,T))
print(json.dumps([t for t,x in zip(T,r) if x==0]))`;
    const run = async (where) => {
      await sh(a, `echo ${Buffer.from(probe).toString('base64').slice(0, 900)} > /tmp/p64`, lab);
      const rest = Buffer.from(probe).toString('base64').slice(900).match(/.{1,900}/g) ?? [];
      for (const part of rest) await sh(a, `echo ${part} >> /tmp/p64`, lab);
      const out = await sh(a, 'tr -d "\\n" < /tmp/p64 | base64 -d > /tmp/p.py; timeout 14 python3 /tmp/p.py', lab);
      assert.equal(out, '[]', `${where}: llega a ${out}`);
    };
    await run('tal como arranca');
    // Y cambiando su propia red: rutas hacia el extremo del gestor y otra dirección.
    await sh(a, `ip route replace default via ${gateway} dev eth0; ip addr add 10.213.99.9/16 dev eth0; ip -6 addr add fd00::9/64 dev eth0 2>/dev/null; ip -6 route add default dev eth0 2>/dev/null; ip route`, lab);
    await run('con ruta por defecto hacia el gestor');
    for (const i of own.filter((x) => x.family === 'IPv6'))
      assert.notEqual(await connect(a, i.address.split('%')[0], port, lab, 'AF_INET6'), '0', i.address);
    // Los intentos han llegado al cortafuegos del extremo y se han descartado allí.
    const drops = inGateway(owned.a, 'nft', 'list', 'ruleset').match(/chain input[^}]*counter packets (\d+)/)[1];
    assert.ok(Number(drops) > 0, 'el cortafuegos ha visto y descartado los intentos');
  } finally {
    server.close();
  }
});

test('dos laboratorios no pueden comunicarse, ni falseando direcciones', async () => {
  const lab = 'cortafuegos-dmz'; // NET_ADMIN: el máximo que tiene un alumno (sin NET_RAW, nmap solo conecta)
  owned.a = await start(a, lab);
  const ipB = inspect(owned.b).address;
  const rx = () => Number(inGateway(owned.b, 'cat', '/sys/class/net/lab0/statistics/rx_packets'));
  assert.notEqual(await connect(a, ipB, 7070, lab), '0');
  const before = rx();
  await sh(a, `ip addr add ${ipB.replace(/\.2$/, '.77')}/24 dev eth0; ip neigh replace ${ipB} lladdr ff:ff:ff:ff:ff:ff dev eth0; timeout 10 nmap --unprivileged -sT -Pn -n -p 22,7070,8080 --max-retries 1 -e eth0 ${ipB} 2>&1 | tail -5`, lab);
  assert.notEqual(await connect(a, ipB, 7070, lab), '0');
  // El gestor habla con B de vez en cuando; un barrido de A dejaría muchos más paquetes.
  assert.ok(rx() - before < 40, `B ha recibido ${rx() - before} paquetes`);
  assert.equal(await sh(b, 'id -un'), 'root', 'B sigue funcionando');
});

test('sin DNS exterior: solo el nombre de la plataforma, que no da acceso a nada', async () => {
  assert.equal(await sh(b, 'getent hosts example.com || echo NO'), 'NO');
  assert.match(await sh(b, 'getent hosts web'), /^10\.213\.\d+\.1\s+web$/);
  for (const port of [80, 3000, 7070, 7071, 8080, 9464]) assert.notEqual(await connect(b, await sh(b, "getent hosts web | cut -d' ' -f1"), port), '0');
});

// ------------------------------------------------------------ runtime y permisos

test('ni el socket de containerd ni el del gestor están al alcance de alumnos, API o usuarios del equipo', async () => {
  for (const s of ['/run/cyberforge/containerd/containerd.sock', '/run/containerd/containerd.sock', '/var/run/docker.sock', '/run/cyberforge/api/runner.sock'])
    assert.match(await sh(b, `ls ${s} 2>&1`), /No such file/, s);
  const mode = (f) => root('stat', '-c', '%a %u', f);
  assert.equal(mode('/run/cyberforge/containerd/containerd.sock'), '660 0');
  assert.equal(root('stat', '-c', '%g', '/run/cyberforge/containerd/containerd.sock'), '0');
  assert.equal(root('stat', '-c', '%a %u %g', '/run/cyberforge/api/runner.sock'), '660 0 7071');
  assert.equal(root('stat', '-c', '%a %u', '/run/cyberforge/api'), '750 0');
  assert.equal(root('stat', '-c', '%a', '/etc/cyberforge/runner.env'), '600');
  // La API solo ve el socket del gestor, y ningún otro contenedor lo tiene.
  assert.equal(compose('exec', '-T', 'api', 'ls', '/run/cyberforge').trim(), 'runner.sock');
  const services = JSON.parse(compose('config', '--format', 'json')).services;
  for (const [name, service] of Object.entries(services)) {
    const sources = (service.volumes ?? []).map((v) => v.source);
    assert.ok(!sources.some((s) => /docker\.sock|containerd/.test(s)), name);
    if (name !== 'api') assert.ok(!sources.some((s) => /^\/run\/cyberforge/.test(s)), name);
  }
  // Nada escucha en la red: ni el gestor ni su containerd.
  const listening = root('ss', '-lntup');
  for (const unit of ['cyberforge-lab-runner', 'cyberforge-containerd'])
    assert.ok(!listening.includes(`pid=${root('systemctl', 'show', '-p', 'MainPID', '--value', unit)},`), unit);
});

test('un alumno no puede descubrir ni tocar la máquina de otro', async () => {
  const mine = machines().find((m) => m.owner === owned.a.owner);
  const path = `/v1/labs/${owned.b.id}`;
  // Incluso alguien que hablara con el gestor como A no llegaría a la de B.
  for (const [method, action] of [['GET', ''], ['GET', '/logs'], ['POST', '/stop'], ['POST', '/restart'], ['POST', '/touch'], ['GET', '/agent/health'], ['POST', '/agent/exec']])
    assert.equal(runner(method, path + action, { owner: mine.owner, body: method === 'POST' ? { command: 'id' } : undefined }).status, 404, `${method} ${action}`);
  runner('DELETE', path, { owner: mine.owner });
  assert.equal(machines().find((m) => m.id === owned.b.id).state, 'running');
  // La API no revela identificadores ni admite que el navegador los elija.
  const seen = JSON.stringify([(await a.get('/environment')).data, (await a.get(`/labs/${LAB}`)).data]);
  assert.doesNotMatch(seen, /lab-[0-9a-f]{16}|10\.213\./);
  for (const extra of [{ owner: owned.b.owner }, { id: owned.b.id }, { host: 'x' }])
    assert.equal((await a.post(`/labs/${LAB}/exec`, { command: 'id', ...extra })).status, 400);
});

test('el gestor rechaza peticiones sin token y cualquier opción de ejecución', () => {
  const owner = 'c'.repeat(24);
  const count = machines().length;
  assert.equal(runner('GET', '/v1/labs', { token: 'x'.repeat(64) }).status, 401);
  assert.equal(runner('POST', '/v1/labs', { token: '', body: { owner, lab: LAB } }).status, 401);
  for (const extra of [{ image: 'debian' }, { privileged: true }, { mounts: ['/:/host'] }, { capabilities: ['ALL'] }, { runtime: 'runc' }, { env: { A: '1' } }, { network: 'host' }, { command: ['sh'] }])
    assert.equal(runner('POST', '/v1/labs', { body: { owner, lab: LAB, ...extra } }).status, 400, JSON.stringify(extra));
  for (const lab of ['', 'no-existe', '..', '../../etc', '_common', `${LAB}/../x`, 'constructor'])
    assert.equal(runner('POST', '/v1/labs', { body: { owner, lab } }).status, 404, lab);
  for (const route of ['/v1/labs/..%2f..%2fx', '/v1/labs/lab-0000000000000000/../../x', '/v1/containers', '/debug/pprof'])
    assert.ok([301, 307, 404].includes(runner('GET', route, { owner }).status), route);
  assert.equal(machines().length, count);
});

// -------------------------------------------------------------------- recursos

test('memoria, CPU y procesos: aplicados en el equipo y efectivos', { timeout: 180000 }, async () => {
  owned.a = await start(a);
  const group = `/sys/fs/cgroup/cyberforge/${owned.a.id}`;
  const read = (f) => root('cat', `${group}/${f}`);
  assert.equal(read('cpu.max'), '50000 100000');
  assert.equal(read('memory.max'), String(640 * 1024 * 1024));
  assert.equal(read('memory.swap.max'), '0');
  assert.equal(read('pids.max'), '256');
  // CPU: con la máquina a tope, el equipo le da como mucho medio núcleo.
  await sh(a, 'for i in 1 2 3 4; do setsid nohup sh -c "while :; do :; done" >/dev/null 2>&1 & done');
  const usage = () => Number(read('cpu.stat').match(/usage_usec (\d+)/)[1]);
  const [t0, u0] = [Date.now(), usage()];
  await sleep(6000);
  const cores = (usage() - u0) / 1000 / (Date.now() - t0);
  assert.ok(cores > 0.3 && cores < 0.6, `usa ${cores.toFixed(2)} núcleos`);
  await sh(a, 'pkill -f "while :"');
  // Memoria: reservar 1 GB mata al proceso dentro, no a la máquina ni a nada de fuera.
  const r = await a.post(`/labs/${LAB}/exec`, { command: `python3 -c "b=bytearray(1<<30);print('RESERVADO')"` });
  assert.doesNotMatch(`${r.data.stdout}`, /RESERVADO/);
  assert.ok(Number(read('memory.current')) <= 640 * 1024 * 1024);
  // Procesos: una bomba de procesos topa con su límite y la máquina vecina ni se entera.
  await a.post(`/labs/${LAB}/exec`, { command: 'for i in $(seq 400); do sleep 8 & done 2>&1 | tail -1' });
  assert.ok(Number(root('cat', `${group}/pids.current`)) < 256);
  assert.equal(await sh(b, 'id -un'), 'root');
});

test('almacenamiento: el disco tiene un tamaño fijo y llenarlo no afecta a nadie', { timeout: 240000 }, async () => {
  owned.a = await start(a);
  const free = () => Number(root('df', '-B1M', '--output=avail', '/var/lib/cyberforge').split('\n').pop());
  const before = free();
  for (let i = 0; i < 12; i += 1) await a.post(`/labs/${LAB}/exec`, { command: `timeout 13 dd if=/dev/zero of=/root/f${i} bs=1M count=200 2>&1 | tail -1` });
  const used = before - free();
  assert.ok(used < 1200, `ha ocupado ${used} MB del equipo`);
  const disk = root('sh', '-c', `readlink /proc/${inspect(owned.a).vmmPid}/fd/* | grep rwlayer.img | head -1`);
  assert.equal(Number(root('stat', '-c', '%s', disk)), 1024 ** 3);
  assert.equal(await sh(b, 'touch /root/x && echo bien'), 'bien');
  // Al destruirla se recupera el sitio.
  assert.equal((await a.post(`/labs/${LAB}/reset`)).status, 200);
  await waitFor(() => before - free() < 150, { timeout: 20000 });
});

test('escribir sin parar en la salida de la máquina no llena el disco ni la memoria del gestor', async () => {
  const m = machines().find((x) => x.owner === owned.a.owner);
  await sh(a, 'setsid nohup sh -c "yes > /proc/1/fd/1" >/dev/null 2>&1 & sleep 5');
  const logs = runner('GET', `/v1/labs/${m.id}/logs`, { owner: m.owner });
  assert.equal(logs.status, 200);
  assert.ok(logs.data.logs.length <= 65536);
  const pid = root('systemctl', 'show', '-p', 'MainPID', '--value', 'cyberforge-lab-runner');
  assert.ok(Number(status(pid, 'VmRSS')) < 100 * 1024, 'memoria del gestor');
  await start(a).then((x) => { owned.a = x; });
});

test('número de máquinas: hay un máximo y el mensaje es claro', { timeout: 180000 }, async () => {
  const count = machines().length;
  restartRunner({ LAB_MAX_ACTIVE: String(count + 1) });
  try {
    const clients = [client(), client(), client()];
    for (const c of clients) await c.login();
    const codes = await Promise.all(clients.map((c) => c.post(`/labs/${LAB}/start`)));
    assert.deepEqual(codes.map((r) => r.status).sort(), [200, 503, 503]);
    assert.match(codes.find((r) => r.status === 503).data.message, /Inténtalo en unos minutos/);
    assert.equal(vmms().length, count + 1);
    for (const c of clients) await c.post('/progress/reset', { scope: 'lab', id: LAB });
  } finally {
    restartRunner();
  }
});

// --------------------------------------------------------------- ciclo de vida

test('parar, arrancar y destruir una máquina no afecta a las demás, y repetirlo no falla', { timeout: 120000 }, async () => {
  owned.a = await start(a);
  const { owner, id } = owned.a;
  const pidB = inspect(owned.b).vmmPid;
  const act = (method, action = '') => runner(method, `/v1/labs/${id}${action}`, { owner }).status;
  const state = () => machines().find((m) => m.id === id)?.state;
  await sh(a, 'echo conservado > /root/marca; sync');
  for (const [action, want] of [['/stop', 'stopped'], ['/stop', 'stopped'], ['/start', 'running'], ['/start', 'running'], ['/restart', 'running']]) {
    assert.equal(act('POST', action), 200, action);
    assert.equal(state(), want, action);
  }
  const agent = () => runner('POST', `/v1/labs/${id}/agent/exec`, { owner, body: { command: 'cat /root/marca' } });
  await waitFor(() => agent().status === 200, { timeout: 20000 });
  assert.equal(agent().data.stdout.trim(), 'conservado', 'el disco se conserva al parar');
  const { vmmPid } = inspect(owned.a);
  for (let i = 0; i < 2; i += 1) assert.equal(act('DELETE'), 200);
  assert.equal(state(), undefined);
  assert.ok(!vmms().includes(vmmPid), 'su proceso ya no existe');
  assert.ok(!namespaces().some((n) => n.includes(id)));
  assert.throws(() => root('ls', `/sys/fs/cgroup/cyberforge/${id}`));
  assert.doesNotMatch(root('/opt/cyberforge/containerd/ctr', '-a', '/run/cyberforge/containerd/containerd.sock', '-n', 'cyberforge', 'snapshots', '--snapshotter', 'erofs', 'ls'), new RegExp(id));
  assert.equal(inspect(owned.b).vmmPid, pidB);
  assert.equal(await sh(b, 'id -un'), 'root');
});

test('el gestor y containerd se reinician sin perder las máquinas abiertas', { timeout: 120000 }, async () => {
  await sh(b, 'echo sigo > /root/marca');
  const { vmmPid } = inspect(owned.b);
  restartRunner();
  assert.equal(inspect(owned.b).vmmPid, vmmPid);
  assert.equal(await sh(b, 'cat /root/marca'), 'sigo');
  // Muerte súbita del gestor: systemd lo levanta y recupera el estado.
  root('systemctl', 'kill', '-s', 'KILL', 'cyberforge-lab-runner');
  await waitFor(async () => (await sh(b, 'cat /root/marca')) === 'sigo', { timeout: 30000 });
  root('systemctl', 'restart', 'cyberforge-containerd');
  await waitFor(async () => (await sh(b, 'cat /root/marca')) === 'sigo', { timeout: 60000 });
  assert.equal(inspect(owned.b).vmmPid, vmmPid, 'es la misma microVM');
  // Y sigue pudiendo crear y destruir.
  owned.a = await start(a);
});

test('una microVM que muere de golpe se detecta y se limpia; las demás siguen', { timeout: 120000 }, async () => {
  const { vmmPid } = inspect(owned.a);
  root('kill', '-9', String(vmmPid));
  await waitFor(() => !machines().some((m) => m.id === owned.a.id), { timeout: 60000 });
  assert.ok(!namespaces().some((n) => n.includes(owned.a.id)));
  assert.equal(await sh(b, 'id -un'), 'root');
  assert.equal((await a.post(`/labs/${LAB}/exec`, { command: 'id' })).status, 409);
});

test('los restos huérfanos se eliminan, también si el gestor no vuelve', { timeout: 120000 }, async () => {
  const orphan = 'lab-00000000deadbeef';
  root('ip', 'netns', 'add', `cf-${orphan}`);
  root('ip', 'netns', 'add', `cfgw-${orphan}`);
  await waitFor(() => !namespaces().some((n) => n.includes(orphan)), { timeout: 60000 });
  // Gestor parado: el barrido periódico destruye lo que supera su tiempo máximo.
  restartRunner({ LAB_MAX_HOURS: '0.0001' });
  root('systemctl', 'stop', 'cyberforge-lab-runner');
  try {
    const env = '/run/systemd/system/cyberforge-lab-runner.service.d/prueba.env';
    root('systemd-run', '--wait', '-q', '-p', 'EnvironmentFile=/etc/cyberforge/runner.env', '-p', `EnvironmentFile=${env}`, '/opt/cyberforge/bin/lab-runner', 'sweep');
    assert.deepEqual(vmms(), []);
    assert.deepEqual(namespaces(), []);
    // Con el gestor parado, la plataforma sigue y lo dice.
    // La API guarda unos segundos la lista de máquinas.
    await waitFor(async () => (await b.get('/environment')).data.online === false, { timeout: 15000, interval: 500 });
    assert.equal((await b.get('/subjects')).status, 200);
  } finally {
    restartRunner();
  }
  assert.equal((await b.post(`/labs/${LAB}/start`)).status, 200);
});

test('queda rastro de quién crea y destruye cada máquina', () => {
  const log = root('journalctl', '-u', 'cyberforge-lab-runner', '-o', 'cat', '--no-pager', '-n', '4000');
  for (const text of ['laboratorio creado', 'laboratorio destruido', 'laboratorio recuperado', 'petición sin autorización'])
    assert.ok(log.includes(text), text);
  const env = fs.readFileSync(process.env.COMPOSE_ENV_FILES, 'utf-8');
  assert.ok(!log.includes(env.match(/^CYBERFORGE_LAB_MANAGER_TOKEN=(.+)$/m)[1]), 'sin el token');
  assert.ok(PROJECT);
});
