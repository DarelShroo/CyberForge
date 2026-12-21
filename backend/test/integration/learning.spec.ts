import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import { type Client, startApi, type TestApi } from '../support/harness.js';

const SID = 'network-system-hardening';
const TID = 'linux-service-hardening';
const TOPIC = `/subjects/${SID}/topics/${TID}`;
const BIG = `/subjects/${SID}/topics/configuracion-sistemas/assessment`; // banco de 30 preguntas

let api: TestApi;
let n = 0;
beforeAll(async () => void (api = await startApi()), 120_000);
afterAll(() => api.close());
const student = (): Promise<Client> => api.user(`alumno${n++}`);
const progress = async (c: Client) => (await c.get(TOPIC).expect(200)).body.progress;

interface RawQuestion {
  type: string;
  options?: string[];
  answer?: number | number[];
  accepted?: string;
  items?: string[];
  pairs?: [string, string][];
}

/** Respuestas correctas en las posiciones que ve el alumno, leyendo la solución de la base de datos. */
async function solve(prefix: string, questions: { id: string; options?: string[]; items?: string[] }[]) {
  const answers: Record<string, unknown> = {};
  for (const shown of questions) {
    const [topic, id] = shown.id.split(':');
    const [row] = await api.db.rows<{ definition: RawQuestion }>(
      "SELECT definition || jsonb_build_object('type', type) AS definition FROM assessment_questions WHERE id = $1",
      [`${prefix}/${topic}:${id}`],
    );
    const q = row!.definition;
    const at = (i: number) => shown.options!.indexOf(q.options![i]!);
    if (q.type === 'choice') answers[shown.id] = at(q.answer as number);
    else if (q.type === 'multi') answers[shown.id] = (q.answer as number[]).map(at);
    else if (q.type === 'input')
      answers[shown.id] = q.accepted ?? 'sshd -T'; // la única sin respuesta modelo
    else if (q.type === 'order') answers[shown.id] = q.items!.map((t) => shown.items!.indexOf(t));
    else if (q.type === 'match') answers[shown.id] = q.pairs!.map(([, right]) => shown.options!.indexOf(right));
  }
  return answers;
}

describe('temas y ejercicios', () => {
  test('abrir no es progreso; leer sí, y repetir no suma', async () => {
    const c = await student();
    await c.get(`/subjects/${SID}`).expect(200);
    expect(await progress(c)).toMatchObject({ status: 'not-started', percent: 0 });
    await c.post(`${TOPIC}/sections/introduccion/read`).expect(200);
    const once = await progress(c);
    expect(once.status).toBe('in-progress');
    expect(once.percent).toBeGreaterThan(0);
    await Promise.all([1, 2, 3].map(() => c.post(`${TOPIC}/sections/introduccion/read`).expect(200)));
    expect({ ...(await progress(c)), lastVisit: once.lastVisit }).toEqual(once);
    await c.post(`${TOPIC}/sections/no-existe/read`).expect(404);
  });

  test('un fallo cuenta como intento; la solución se abre tras dos y penaliza', async () => {
    const c = await student();
    const path = `${TOPIC}/exercises/ss-flags`;
    const first = await c.post(path, { answer: 'no es' }).expect(200);
    expect(first.body.correct).toBe(false);
    expect((await c.post(`${path}/solution`).expect(403)).body.code).toBe('SOLUTION_LOCKED');
    await c.post(path, { answer: 'tampoco' }).expect(200);
    await c.post(`${path}/solution`).expect(200);
    expect((await progress(c)).exercisesAttempted).toBe(1);
    const [row] = await api.db.rows(
      'SELECT attempts, solved, solution_before_solve FROM exercise_progress WHERE user_id = $1',
      [c.id],
    );
    expect(row).toEqual({ attempts: 2, solved: false, solution_before_solve: true });
  });

  test('respuestas simultáneas no pierden intentos', async () => {
    const c = await student();
    await Promise.all(
      Array.from({ length: 10 }, () => c.post(`${TOPIC}/exercises/ss-flags`, { answer: 'x' }).expect(200)),
    );
    const [row] = await api.db.rows('SELECT attempts FROM exercise_progress WHERE user_id = $1', [c.id]);
    expect(row).toEqual({ attempts: 10 });
  });
});

describe('evaluaciones', () => {
  test('el intento se reanuda, no se vuelve a sortear, ni con peticiones simultáneas', async () => {
    const c = await student();
    const starts = await Promise.all([1, 2, 3, 4].map(() => c.post(`${BIG}/attempt`).expect(200)));
    expect(new Set(starts.map((r) => r.body.attempt.id)).size).toBe(1);
    expect(starts[0]!.body.attempt.questions).toHaveLength(15);
    expect((await c.post(`${BIG}/attempt`)).body.attempt).toEqual(starts[0]!.body.attempt);
  });

  test('aprobar da la corrección y entregarlo dos veces cuenta una', async () => {
    const c = await student();
    const { attempt } = (await c.post(`${BIG}/attempt`).expect(200)).body;
    await c.post(BIG, { answers: {} }).expect(409);
    const body = { attemptId: attempt.id, answers: await solve(SID, attempt.questions) };
    const codes = await Promise.all([1, 2, 3].map(() => c.post(BIG, body)));
    expect(codes.map((r) => r.status).sort()).toEqual([200, 409, 409]);
    const ok = codes.find((r) => r.status === 200)!.body;
    expect(ok).toMatchObject({ score: 100, passed: true, revealed: true, attemptsCount: 1 });
    expect(ok.results.every((r: object) => 'answer' in r)).toBe(true);
    expect((await c.get(BIG)).body).toMatchObject({ best: 100, hasPending: false });
  });

  test('suspender no enseña las respuestas hasta el tercer intento', async () => {
    const c = await student();
    for (const revealed of [false, false, true]) {
      const { attempt } = (await c.post(`${BIG}/attempt`).expect(200)).body;
      const { body } = await c.post(BIG, { attemptId: attempt.id, answers: { intruso: 1 } }).expect(200);
      expect(body).toMatchObject({ score: 0, passed: false, revealed, total: 15 });
      expect('answer' in body.results[0]).toBe(revealed);
      expect(body.weakPoints.length).toBeGreaterThan(0);
    }
  });

  test('exámenes de unidad y de asignatura', async () => {
    // Hace falta una unidad con al menos tres temas evaluables: desde el traslado
    // de los temas de fundamentos (content/moves.json), solo las tiene foundations.
    const EXAM_SID = 'foundations';
    const c = await student();
    const unit = (await c.get(`/subjects/${EXAM_SID}`)).body.units.find(
      (u: { topics: { hasAssessment: boolean }[] }) => u.topics.filter((t) => t.hasAssessment).length >= 3,
    );
    for (const path of [`/subjects/${EXAM_SID}/units/${unit.id}/exam`, `/subjects/${EXAM_SID}/exam`]) {
      const { attempt } = (await c.post(`${path}/attempt`).expect(200)).body;
      const answers = await solve(EXAM_SID, attempt.questions);
      expect((await c.post(path, { attemptId: attempt.id, answers }).expect(200)).body).toMatchObject({ score: 100 });
    }
    await c.post(`/subjects/${EXAM_SID}/units/no-existe/exam/attempt`).expect(404);
  });
});

describe('reinicios y favoritos', () => {
  test('reiniciar una asignatura borra solo lo suyo; reiniciar todo conserva cuenta y favoritos', async () => {
    const c = await student();
    await c.post(`${TOPIC}/sections/introduccion/read`).expect(200);
    await c.get('/subjects/digital-forensics').expect(200);
    await c.put('/concepts/cve/favorite', { favorite: true }).expect(200);
    await c.put('/concepts/rpo/favorite', { favorite: true }).expect(200);
    await c.put('/concepts/rpo/favorite', { favorite: false }).expect(200);

    await c.post('/progress/reset', { scope: 'subject', id: SID }).expect(200);
    expect(await api.db.rows('SELECT subject_id FROM subject_visits WHERE user_id = $1', [c.id])).toEqual([
      { subject_id: 'digital-forensics' },
    ]);
    expect(await progress(c)).toMatchObject({ percent: 0, status: 'not-started' });

    await c.post('/progress/reset', { scope: 'all' }).expect(200);
    expect((await c.get('/concepts')).body.favorites).toEqual(['cve']);
    await c.get('/auth/me').expect(200);
    await c.post('/progress/reset', { scope: 'subject' }).expect(400);
    await c.post('/progress/reset', { scope: 'nada' }).expect(400);
  });
});
