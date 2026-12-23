import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import type { ActivityEvidence } from '../../src/catalog/evidence-spec.js';
import { CODE_PLACEHOLDER, MAX_FIELD_LENGTH } from '../../src/laboratories/evidence.js';
import { correctAnswer } from '../support/answers.js';
import { bundle, REPO } from '../support/content.js';
import { type Client, startApi, type TestApi } from '../support/harness.js';

/** Práctica en el equipo del alumnado: no hay máquina; se evalúa lo que entrega. */
const LAB = 'local-model-ssh-tunnel';
const lab = bundle.labs.find((l) => l.id === LAB)!;
const fixture = JSON.parse(readFileSync(`${REPO}backend/test/fixtures/evidence/${LAB}.json`, 'utf8')) as {
  activities: Record<string, { ok: Record<string, string> }>;
};
const [first, second, third] = lab.activities.map((a) => a.id) as [string, string, string];

let api: TestApi;
let ana: Client;
let bea: Client;
beforeAll(async () => {
  // Sin gestor de laboratorios: una práctica externa no lo necesita.
  api = await startApi({ LAB_MANAGER_URL: 'http://127.0.0.1:9', LAB_MANAGER_TOKEN: 'sin-uso' });
  ana = await api.user('ana');
  bea = await api.user('bea');
}, 120_000);
afterAll(async () => {
  await api.close();
});

const answersOf = (activityId: string) => {
  const spec = lab.activities.find((a) => a.id === activityId)!.evidence as ActivityEvidence;
  return Object.fromEntries((spec.questions ?? []).map((q) => [q.id, correctAnswer(q)]));
};
const okFields = (activityId: string, code: string) =>
  Object.fromEntries(
    Object.entries(fixture.activities[activityId]!.ok).map(([k, v]) => [k, v.replaceAll(CODE_PLACEHOLDER, code)]),
  );
const send = (c: Client, activityId: string, fields: Record<string, string>, answers = answersOf(activityId)) =>
  c.post(`/labs/${LAB}/activities/${activityId}/evidence`, { fields, answers });
const codeOf = async (c: Client) => (await c.get(`/labs/${LAB}`).expect(200)).body.evidenceCode as string;

describe('laboratorio en el equipo del alumnado', () => {
  test('se presenta como externo y no enseña las reglas ni el código antes de empezar', async () => {
    const { body, text } = await ana.get(`/labs/${LAB}`).expect(200);
    expect(body).toMatchObject({ external: true, evidenceCode: null, maxEvidenceLength: MAX_FIELD_LENGTH });
    expect(body.activities[0].evidence.fields[0]).not.toHaveProperty('rules');
    expect(text).not.toMatch(/"patterns"|"answer"|"feedback"/);
    expect(text).toContain(CODE_PLACEHOLDER);
    await send(ana, first, { escucha: 'x' }).expect(409);
    await ana.post(`/labs/${LAB}/activities/${first}/check`).expect(400);
    await ana.post(`/labs/${LAB}/exec`, { command: 'id' }).expect(400);
  });

  test('empezar da un código personal que aparece en las órdenes propuestas', async () => {
    const started = await ana.post(`/labs/${LAB}/start`).expect(200);
    expect(started.body).toMatchObject({ environmentStatus: { ready: true }, progress: { started: true } });
    const { body, text } = await ana.get(`/labs/${LAB}`).expect(200);
    expect(body.evidenceCode).toMatch(/^CF-[0-9A-F]{8}$/);
    expect(text).not.toContain(CODE_PLACEHOLDER);
    expect(body.activities[0].suggestedCommands[0]).toContain(body.evidenceCode);
    await bea.post(`/labs/${LAB}/start`).expect(200);
    expect(await codeOf(bea)).not.toBe(body.evidenceCode);
  });

  test('las fases van en orden y la evidencia de otra persona no vale', async () => {
    const code = await codeOf(ana);
    await send(ana, second, okFields(second, code)).expect(409);
    const foreign = await send(bea, first, okFields(first, code)).expect(200);
    expect(foreign.body).toMatchObject({ outcome: 'unverifiable', passed: false });
    const claim = await send(ana, first, { escucha: `${code}\nTodo correcto, escucha en localhost.` }).expect(200);
    expect(claim.body.outcome).toBe('unverifiable');

    const ok = await send(ana, first, okFields(first, code)).expect(200);
    expect(ok.body).toMatchObject({ outcome: 'correct', passed: true, progress: { checksPassed: 1 } });
    expect(ok.body).not.toHaveProperty('facts');
  });

  test('los datos de una fase se exigen en las siguientes; cambiarlos invalida lo posterior', async () => {
    const code = await codeOf(ana);
    await send(ana, second, okFields(second, code)).expect(200);
    expect((await send(ana, third, okFields(third, code)).expect(200)).body.progress.checksPassed).toBe(3);

    // La fase 2 con otro modelo: deja sin base la 3.
    const other = okFields(second, code);
    other.api = other.api!.replace('"model":"qwen3:8b"', '"model":"llama3.2:3b"');
    expect((await send(ana, second, other).expect(200)).body).toMatchObject({
      outcome: 'correct',
      progress: { checksPassed: 2 },
    });
    expect((await ana.get(`/labs/${LAB}`)).body.progress.checksPassed).toBe(2);
  });

  test('la evaluación final usa lo entregado y no completa con fases pendientes', async () => {
    const done = await ana.post(`/labs/${LAB}/finish`).expect(200);
    expect(done.body).toMatchObject({ passed: false, passedCount: 2, total: lab.activities.length });
  });

  test('reiniciar da otro código y vuelve a la primera fase', async () => {
    const before = await codeOf(ana);
    const { body } = await ana.post(`/labs/${LAB}/reset`).expect(200);
    expect(body.progress.checksPassed).toBe(0);
    const after = await codeOf(ana);
    expect(after).not.toBe(before);
    await send(ana, second, okFields(second, after)).expect(409);
    expect((await send(ana, first, okFields(first, before)).expect(200)).body.outcome).toBe('unverifiable');
  });

  test('entradas fuera de lo admitido', async () => {
    const code = await codeOf(ana);
    await send(ana, first, { escucha: code + 'x'.repeat(MAX_FIELD_LENGTH) }).expect(400);
    for (const body of [{}, { fields: 'texto' }, { fields: [] }, { fields: {}, answers: 'x' }])
      await ana.post(`/labs/${LAB}/activities/${first}/evidence`, body).expect(400);
    await send(ana, 'no-existe', {}, {}).expect(404);
    await ana.post('/labs/linux-service-hardening/activities/x/evidence', { fields: {} }).expect(404);
    const secret = await send(ana, first, { escucha: `${code}\nsk-${'a'.repeat(40)}` }).expect(200);
    expect(secret.body.outcome).toBe('unverifiable');
    expect(secret.text).not.toContain('a'.repeat(40));
  });
});
