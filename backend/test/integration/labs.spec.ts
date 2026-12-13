import { afterAll, afterEach, beforeAll, describe, expect, test } from '@jest/globals';
import { startFakeLab } from '../support/fake-lab.js';
import { type Client, startApi, type TestApi } from '../support/harness.js';

const LAB = 'linux-service-hardening';
const TOKEN = 'token-del-gestor';
const TERM = 'a'.repeat(32);

let api: TestApi;
let lab: Awaited<ReturnType<typeof startFakeLab>>;
let ana: Client;
let bea: Client;
beforeAll(async () => {
  lab = await startFakeLab(TOKEN);
  api = await startApi({
    LAB_MANAGER_URL: lab.url,
    LAB_MANAGER_TOKEN: TOKEN,
    LAB_START_RATE_LIMIT: '6',
  });
  ana = await api.user('ana');
  bea = await api.user('bea');
}, 120_000);
afterAll(async () => {
  await api.close();
  await lab.stop();
});
afterEach(() => void Object.assign(lab.state, { raw: null, passed: true }));

const machineOf = async (c: Client) =>
  (await c.post(`/labs/${LAB}/exec`, { command: 'id' }).expect(200)).body.stdout as string;

describe('laboratorios', () => {
  test('sin iniciar no se ejecuta nada', async () => {
    await ana.post(`/labs/${LAB}/exec`, { command: 'id' }).expect(409);
    await ana.post(`/labs/${LAB}/finish`).expect(409);
    await ana.get(`/terminal/${TERM}/output?since=0`).expect(404);
    expect(lab.commands).toEqual([]);
  });

  test('cada alumno tiene su máquina y sus órdenes solo llegan a ella', async () => {
    const started = await ana.post(`/labs/${LAB}/start`).expect(200);
    expect(started.body).toMatchObject({
      environmentStatus: { online: true, ready: true },
      progress: { started: true },
    });
    // Nada que identifique la máquina sale de la API.
    expect(started.text).not.toMatch(/lab-[0-9a-f]{16}|"owner"|"session"/);
    await bea.post(`/labs/${LAB}/exec`, { command: 'id' }).expect(409);
    await bea.post(`/labs/${LAB}/start`).expect(200);
    const [a, b] = [await machineOf(ana), await machineOf(bea)];
    expect(a).not.toBe(b);
    // El mismo identificador de terminal, desde otra cuenta, es otra máquina.
    expect((await ana.get(`/terminal/${TERM}/output?since=0`).expect(200)).body.data).toBe(a);
    expect((await bea.get(`/terminal/${TERM}/output?since=0`).expect(200)).body.data).toBe(b);
  });

  test('las comprobaciones dan progreso y solo la evaluación final completa', async () => {
    const activities = (await ana.get(`/labs/${LAB}`).expect(200)).body.activities as { id: string }[];
    const check = await ana.post(`/labs/${LAB}/activities/${activities[0]!.id}/check`).expect(200);
    expect(check.body).toMatchObject({ passed: true, progress: { checksPassed: 1, completed: false } });

    lab.state.passed = false;
    expect((await ana.post(`/labs/${LAB}/finish`).expect(200)).body).toMatchObject({ score: 0, passed: false });
    lab.state.passed = true;
    const done = await ana.post(`/labs/${LAB}/finish`).expect(200);
    expect(done.body).toMatchObject({
      score: 100,
      passed: true,
      total: activities.length,
      progress: { completed: true },
    });
    expect((await bea.get(`/labs/${LAB}`)).body.progress).toMatchObject({ completed: false, attempts: 0 });
  });

  test('reiniciar crea otra máquina, descarta las comprobaciones y conserva lo completado', async () => {
    const before = await machineOf(ana);
    const { body } = await ana.post(`/labs/${LAB}/reset`).expect(200);
    expect(body.progress).toMatchObject({ checksPassed: 0, completed: true, resets: 1 });
    expect(await machineOf(ana)).not.toBe(before);
  });

  test('si la máquina desaparece, sus comprobaciones caducan', async () => {
    const { activities } = (await bea.get(`/labs/${LAB}`)).body;
    await bea.post(`/labs/${LAB}/activities/${activities[0].id}/check`).expect(200);
    expect((await bea.get(`/labs/${LAB}`)).body.progress.checksPassed).toBe(1);
    lab.machines.delete(await machineOf(bea));
    await new Promise((r) => setTimeout(r, 3_100)); // caducidad de la lista de máquinas
    expect((await bea.get(`/labs/${LAB}`)).body).toMatchObject({
      environmentStatus: { ready: false },
      progress: { checksPassed: 0, started: true },
    });
  });

  test('entradas fuera de lo admitido', async () => {
    for (const body of [
      {},
      { command: '' },
      { command: 'x'.repeat(1001) },
      { command: ['id'] },
      { command: 'id', host: '1.2.3.4' },
    ])
      await ana.post(`/labs/${LAB}/exec`, body).expect(400);
    await ana.post('/labs/no-existe/start').expect(404);
    await ana.post(`/labs/${LAB}/activities/no-existe/check`).expect(404);
    await ana.get('/terminal/..%2f..%2fhealth/output?since=0').expect(400);
    await ana.post(`/labs/${LAB}/terminal`, { cols: 1e9, rows: 10 }).expect(400);
  });
});

describe('una máquina manipulada (el alumno es root en ella)', () => {
  test.each([
    ['redirige a otra dirección', { status: 302, headers: { Location: 'http://127.0.0.1:1/' }, body: '' }],
    ['responde algo que no es JSON', { body: '<html>' }],
    ['responde sin fin', { body: `"${'x'.repeat(3 * 1024 * 1024)}"` }],
  ])('%s: la API contesta 503 y sigue en pie', async (_, raw) => {
    lab.state.raw = raw;
    await ana.post(`/labs/${LAB}/exec`, { command: 'id' }).expect(503);
    lab.state.raw = null;
    await machineOf(ana);
  });
});

test('el identificador de carga que inventa una máquina no llega a la base de datos', async () => {
  const cora = await api.user('cora');
  lab.state.raw = { body: JSON.stringify({ ok: true, session: 'a\0b/../../otra' }) };
  const { body } = await cora.post(`/labs/${LAB}/start`).expect(200);
  expect(body.environmentStatus.ready).toBe(false);
  expect(await api.db.rows("SELECT 1 FROM lab_progress WHERE machine_session LIKE '%otra%'")).toEqual([]);
});

test('crear máquinas tiene un límite por persona', async () => {
  const codes: number[] = [];
  for (let i = 0; i < 6; i++) codes.push((await ana.post(`/labs/${LAB}/start`)).status);
  expect(codes).toContain(429);
  // El de otra persona no se ve afectado.
  await bea.post(`/labs/${LAB}/start`).expect(200);
  // Al gestor solo le llegan el alumno, un laboratorio del catálogo y un identificador: nada configurable.
  for (const body of lab.created)
    expect(body).toEqual({
      owner: expect.stringMatching(/^[0-9a-f]{24}$/),
      lab: LAB,
      requestId: expect.stringMatching(/^[0-9a-f-]{36}$/),
    });
  // Queda rastro de quién crea máquinas, y un solo aviso por ventana al pasarse.
  const started = await api.db.rows("SELECT metadata FROM audit_events WHERE action = 'lab.start' LIMIT 1");
  expect(started[0]).toMatchObject({ metadata: { machine: expect.stringMatching(/^[0-9a-f]{24}$/) } });
  const limited = await api.db.rows("SELECT metadata FROM audit_events WHERE action = 'access.throttled'");
  expect(limited).toHaveLength(1);
  expect(limited[0]).toMatchObject({ metadata: { limit: 'lab-start' } });
});

test('con el gestor caído el resto de la plataforma sigue funcionando', async () => {
  await lab.stop();
  await new Promise((r) => setTimeout(r, 3_100));
  await ana.post(`/labs/${LAB}/exec`, { command: 'id' }).expect(409);
  await bea.post(`/labs/${LAB}/start`).expect(503);
  await ana.get('/subjects').expect(200);
  expect((await ana.get('/environment').expect(200)).body.online).toBe(false);
  expect(lab.unauthorized).toEqual([]);
});
