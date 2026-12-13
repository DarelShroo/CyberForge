/**
 * Persistence across browser reloads (API sin estado propio), container restarts and
 * a full `docker compose down` / `up`, plus recovery of the lab environment.
 */
const test = require('node:test');
const assert = require('node:assert/strict');
const { get, post, sh, compose, waitFor, webUp, destroyAll, LAB } = require('./helpers');

const T = '/subjects/network-system-hardening/topics/linux-service-hardening';
let snapshot;

test('se registra actividad real antes de reiniciar', async () => {
  await post(`${T}/sections/introduccion/read`);
  await post(`${T}/exercises/uid-zero`, { answer: 2 });
  const { data } = await get('/progress');
  snapshot = data;
  // Con muchos temas publicados, una sección y un ejercicio redondean el global a 0 %:
  // se comprueba la actividad registrada, no el porcentaje global.
  assert.ok(data.totals.topicsStarted >= 1);
  assert.ok(data.totals.exercisesSolved >= 1);
});

test('recargar (nuevas peticiones) devuelve exactamente lo mismo', async () => {
  const { data } = await get('/progress');
  assert.deepEqual(data.totals, snapshot.totals);
});

test('docker compose restart conserva el progreso', async () => {
  compose('restart', 'api');
  await webUp();
  const { data } = await get('/progress');
  assert.deepEqual(data.totals, snapshot.totals);
  assert.deepEqual(data.profile, snapshot.profile);
});

test('docker compose down + up (sin -v) conserva el progreso y el laboratorio abierto', async () => {
  assert.equal((await post(`/labs/${LAB}/start`)).status, 200);
  await sh('echo conservado > /root/marca');
  compose('down');
  compose('up', '-d', '--wait', '--wait-timeout', '180');
  await webUp();
  const { data } = await get('/progress');
  assert.equal(data.totals.exercisesSolved, snapshot.totals.exercisesSolved);
  // Las máquinas no dependen de la plataforma: recrearla no las toca.
  assert.equal((await sh('cat /root/marca')).out, 'conservado');
});

test('si la máquina desaparece, las comprobaciones antiguas no cuentan y hay que reiniciar el laboratorio', async () => {
  await destroyAll();
  const lab = await get(`/labs/${LAB}`);
  assert.equal(lab.data.environmentStatus.ready, false);
  assert.equal(lab.data.progress.checksPassed, 0);
  assert.equal((await post(`/labs/${LAB}/exec`, { command: 'id' })).status, 409);
  assert.equal((await post(`/labs/${LAB}/start`)).status, 200);
  assert.equal((await sh('id -un')).out, 'root');
});

test('si el alumno detiene el agente, el entorno se recupera solo', async () => {
  await post(`/labs/${LAB}/exec`, { command: 'kill $(pgrep -f /opt/cyberforge/agent.py)' }).catch(() => {});
  await waitFor(async () => {
    const env = (await get('/environment')).data;
    return env.online && env.loadedLab === null;
  }, { timeout: 120000, interval: 2000 });
  const lab = await get(`/labs/${LAB}`);
  assert.equal(lab.data.environmentStatus.ready, false);
  assert.equal((await post(`/labs/${LAB}/start`)).status, 200);
});
