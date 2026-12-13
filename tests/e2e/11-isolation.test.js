/**
 * Cada alumno (perfil) recibe su PROPIA máquina de laboratorio: nada de lo que hace
 * un alumno lo ve otro. Las máquinas se crean de cero en cada inicio y se
 * destruyen al reiniciar el progreso y tras un tiempo sin uso.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { client, waitFor, machines, vmms, namespaces, restartRunner, destroyAll, LAB } = require('./helpers');

const a = client();
const b = client();

async function sh(c, command) {
  const { status, data } = await c.post(`/labs/${LAB}/exec`, { command });
  assert.equal(status, 200, data.message);
  return `${data.stdout}${data.stderr}`.trim();
}

test.before(destroyAll);

test('cada alumno tiene su propio perfil y su sesión', async () => {
  await a.get('/environment');
  await b.get('/environment');
  assert.match(a.jar.auth, /^[a-f0-9]{64}$/);
  assert.match(b.jar.auth, /^[a-f0-9]{64}$/);
  assert.notEqual(a.jar.auth, b.jar.auth);
  const [sa, sb] = [await a.get('/auth/status'), await b.get('/auth/status')];
  assert.equal(sa.data.authenticated, true);
  assert.notEqual(sa.data.profile.id, sb.data.profile.id);
});

test('sin sesión no se puede leer ni reiniciar ningún progreso', async () => {
  const anon = client();
  for (const [method, route] of [['GET', '/progress'], ['POST', '/progress/reset'], ['GET', '/subjects'], ['POST', `/labs/${LAB}/start`]]) {
    const r = await anon.raw(method, route, method === 'POST' ? { scope: 'all' } : undefined);
    assert.equal(r.status, 401, `${method} ${route}`);
  }
});

test('el progreso de un perfil no lo ve ni lo borra otro', async () => {
  const subj = 'network-system-hardening';
  const topic = 'linux-service-hardening';
  const sections = (await a.get(`/subjects/${subj}/topics/${topic}`)).data.sections;
  assert.equal((await a.post(`/subjects/${subj}/topics/${topic}/sections/${sections[0].id}/read`)).status, 200);
  const readBy = async (c) => (await c.get(`/subjects/${subj}/topics/${topic}`)).data.progress.sectionsRead;
  assert.equal(await readBy(a), 1);
  assert.equal(await readBy(b), 0, 'b no ve las lecturas de a');
  assert.equal((await b.post('/progress/reset', { scope: 'all' })).status, 200);
  assert.equal(await readBy(a), 1, 'el reinicio de b no toca el progreso de a');
});

test('las credenciales incorrectas se rechazan y el usuario es único', async () => {
  const bad = await a.raw('POST', '/auth/login', { username: a.jar.username, password: 'otra-clave-cualquiera' });
  assert.equal(bad.status, 401);
  const dup = await client().raw('POST', '/auth/register', { username: a.jar.username, password: 'clave-larga-distinta' });
  assert.equal(dup.status, 409);
});

test('dos navegadores con el mismo laboratorio tienen máquinas distintas', async () => {
  const before = machines().length;
  assert.equal((await a.post(`/labs/${LAB}/start`)).status, 200);
  assert.equal((await b.post(`/labs/${LAB}/start`)).status, 200);
  assert.equal(machines().length, before + 2);
  assert.notEqual(await sh(a, 'hostname -I'), await sh(b, 'hostname -I'));
});

test('los cambios de uno no los ve el otro', async () => {
  await sh(a, 'echo de-a > /root/marca && useradd intruso-a && rm -f /etc/motd');
  assert.equal(await sh(b, 'cat /root/marca 2>/dev/null || echo NO'), 'NO');
  assert.equal(await sh(b, 'id intruso-a >/dev/null 2>&1 && echo SI || echo NO'), 'NO');
  assert.equal(await sh(a, 'cat /root/marca'), 'de-a');
});

test('cada máquina está en su propia red: no ve la de otro navegador', async () => {
  const ipB = (await sh(b, 'hostname -I')).split(/\s+/)[0];
  const probe = await sh(a, `python3 -c "import socket;s=socket.socket();s.settimeout(2);print(s.connect_ex(('${ipB}',7070)))"`);
  assert.notEqual(probe, '0', 'el agente de otra máquina no es accesible');
});

test('iniciar de nuevo crea una máquina nueva: lo anterior desaparece', async () => {
  const before = machines();
  assert.equal((await a.post(`/labs/${LAB}/reset`)).status, 200);
  assert.equal(await sh(a, 'cat /root/marca 2>/dev/null || echo NO'), 'NO');
  assert.equal(await sh(a, 'id intruso-a >/dev/null 2>&1 && echo SI || echo NO'), 'NO');
  assert.equal(machines().length, before.length, 'la máquina anterior se destruye, no se acumula');
});

test('reiniciar el progreso del laboratorio destruye la máquina de ese navegador', async () => {
  const before = machines().length;
  const r = await b.post('/progress/reset', { scope: 'lab', id: LAB });
  assert.equal(r.data.environmentRestored, true);
  assert.equal(machines().length, before - 1);
  assert.equal((await b.post(`/labs/${LAB}/exec`, { command: 'id' })).status, 409);
  assert.equal((await a.get(`/labs/${LAB}`)).data.environmentStatus.ready, true, 'la del otro navegador sigue');
});

test('limpieza: las máquinas sin uso se destruyen solas, con su proceso y su red', async () => {
  assert.equal(machines().length, 1);
  restartRunner({ LAB_IDLE_MINUTES: '0.05' });
  try {
    await waitFor(() => machines().length === 0, { timeout: 120000, interval: 2000 });
    assert.deepEqual(vmms(), []);
    assert.deepEqual(namespaces(), []);
    assert.equal((await a.get(`/labs/${LAB}`)).data.environmentStatus.ready, false);
  } finally {
    restartRunner();
  }
});
