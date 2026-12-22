import { afterAll, afterEach, beforeAll, describe, expect, test } from '@jest/globals';
import { isCorrect } from '../../src/catalog/grading.js';
import type { Question, SimpleQuestion } from '../../src/catalog/questions.js';
import { correctAnswer } from '../support/answers.js';
import { bundle } from '../support/content.js';
import { startFakeLab } from '../support/fake-lab.js';
import { type Client, startApi, type TestApi } from '../support/harness.js';

/**
 * La corrección y el progreso no dependen de la interfaz: se habla con la API
 * como lo haría alguien que quiere puntos sin haberlos ganado.
 */
const SID = 'ai-security';
const TID = 'ai-evidence-verification';
const TOPIC = `/subjects/${SID}/topics/${TID}`;
const ASSESSMENT = `${TOPIC}/assessment`;
const OTHER_ASSESSMENT = `/subjects/${SID}/topics/dual-lab-dc1/assessment`;
const LAB = 'linux-service-hardening';
const OTHER_LAB = 'integrity-backup';
const TOKEN = 'token-del-gestor';

const topic = bundle.topics.find((t) => t.subjectId === SID && t.id === TID)!;
const exercise = (id: string) => topic.exercises.find((e) => e.id === id)!;
const bankQuestion = (key: string) => topic.assessment!.questions.find((q) => `${TID}:${q.id}` === key)!;

let api: TestApi;
let lab: Awaited<ReturnType<typeof startFakeLab>>;
let n = 0;
beforeAll(async () => {
  lab = await startFakeLab(TOKEN);
  api = await startApi({ LAB_MANAGER_URL: lab.url, LAB_MANAGER_TOKEN: TOKEN, LAB_START_RATE_LIMIT: '1000' });
}, 120_000);
afterAll(async () => {
  await api.close();
  await lab.stop();
});
afterEach(() => void Object.assign(lab.state, { raw: null, passed: true }));
const student = (): Promise<Client> => api.user(`fraude${n++}`);

/** Respuesta abierta que el propio servidor daría por buena. */
function inputAnswer(q: SimpleQuestion): string {
  if (q.type !== 'input') throw new Error(`${q.id} no es abierta`);
  if (q.accepted && isCorrect(q, q.accepted)) return q.accepted;
  throw new Error(`${q.id}: sin respuesta modelo que encaje con sus patrones`);
}
const simpleAnswer = (q: SimpleQuestion): unknown => (q.type === 'input' ? inputAnswer(q) : correctAnswer(q));
function goodAnswer(q: Question): unknown {
  if (q.type !== 'case') return simpleAnswer(q);
  return Object.fromEntries(q.questions.map((x) => [x.id, simpleAnswer(x)]));
}

/** Respuestas con forma imposible: valen para cualquier tipo. */
const GARBAGE: unknown[] = [
  true,
  -1,
  1.5,
  999,
  1e308,
  [[0]],
  [[0, 1]],
  [null],
  [-1, -2],
  [''],
  JSON.parse('{"__proto__":{"0":true,"length":1,"c1":0},"zz":5}'),
  'x'.repeat(10_000),
  ['x'.repeat(10_000)],
];
/**
 * Respuestas vacías: no son un intento (400) y no cuentan para abrir la solución.
 * La validación descarta las claves `constructor` y `__proto__`: ese objeto llega vacío.
 */
const BLANK: unknown[] = [
  null,
  '',
  '  \n\t ',
  [],
  {},
  { c1: '', c2: null, c3: [] },
  { constructor: { prototype: { correct: true } } },
  JSON.parse('{"__proto__":{"c1":0}}'),
];

/** Respuestas casi buenas, por tipo: las que un cliente manipulado probaría primero. */
function nearMisses(q: Question): unknown[] {
  switch (q.type) {
    case 'choice':
      return [String(q.answer), q.answer + 0.5, -q.answer - 1, q.options.length, [q.answer], { 0: q.answer }];
    case 'multi': {
      const all = q.options.map((_, i) => i);
      const [head, ...rest] = q.answer;
      return [
        ...(q.answer.length === all.length ? [] : [all]),
        [...q.answer, ...all.filter((i) => !q.answer.includes(i)).slice(0, 1)],
        rest,
        // Misma longitud que la buena, rellenando con un repetido: no completa el conjunto.
        [...rest, rest[0]],
        q.answer.map(String),
        [q.answer],
        [...q.answer, -1],
        [...q.answer, q.options.length],
        [head! + 0.5, ...rest],
      ];
    }
    case 'order': {
      const good = correctAnswer(q) as number[];
      return [
        [...good.slice(0, -1), good[0]],
        good.slice(0, -1),
        [...good, good.length],
        good.map(String),
        [good],
        good.map((i) => i + good.length),
      ];
    }
    case 'match': {
      const good = correctAnswer(q) as number[];
      return [
        good.map(() => good[0]),
        [...good.slice(0, -1), good[0]],
        good.slice(0, -1),
        good.map(String),
        good.map((i) => -i - 1),
      ];
    }
    case 'input': {
      const good = inputAnswer(q);
      return [good + 'x'.repeat(10_000), [good], { good }, '.*', `${good}|x`, `(${good})`];
    }
    case 'case': {
      const good = goodAnswer(q) as Record<string, unknown>;
      const [first] = q.questions;
      const missing = { ...good };
      delete missing[first!.id];
      return [
        { inexistente: 0 },
        missing,
        Object.fromEntries(Object.entries(good).map(([k, v]) => [k, JSON.stringify(v)])),
        [good],
        Object.fromEntries(Object.entries(good).map(([k, v]) => [`${k}x`, v])),
      ];
    }
  }
}

describe('ejercicios', () => {
  test.each(topic.exercises.map((e) => [e.id, e.type]))(
    '%s (%s): forma incorrecta → incorrecto, nunca 500; la buena → correcto; fallar después no lo quita',
    async (id) => {
      const q = exercise(id);
      const c = await student();
      const path = `${TOPIC}/exercises/${id}`;
      for (const answer of [...GARBAGE, ...nearMisses(q)]) {
        const res = await c.post(path, { answer });
        expect([JSON.stringify(answer).slice(0, 80), res.status, res.body.correct]).toEqual([
          JSON.stringify(answer).slice(0, 80),
          200,
          false,
        ]);
        expect(res.body.explanation).toBeNull();
        if (q.explanation) expect(res.text).not.toContain(q.explanation);
        expect(res.text).not.toMatch(/"(answer|patterns|accepted|solution|solutionHtml)":/);
      }
      expect(await api.db.rows('SELECT attempts FROM exercise_progress WHERE user_id = $1', [c.id])).toEqual([
        { attempts: GARBAGE.length + nearMisses(q).length },
      ]);

      const ok = await c.post(path, { answer: goodAnswer(q) }).expect(200);
      expect(ok.body).toMatchObject({ correct: true, explanation: q.explanation || null, solutionAvailable: true });
      const solved = (await c.get(TOPIC).expect(200)).body.progress.exercisesSolved as number;
      expect(solved).toBe(1);

      const after = await c.post(path, { answer: GARBAGE[0] }).expect(200);
      expect(after.body).toMatchObject({ correct: false, solutionAvailable: true });
      expect((await c.get(TOPIC).expect(200)).body.progress.exercisesSolved).toBe(solved);
      const [row] = await api.db.rows('SELECT solved, last_result FROM exercise_progress WHERE user_id = $1', [c.id]);
      expect(row).toEqual({ solved: true, last_result: false });
    },
  );

  test('la solución no se abre antes de resolver o de dos intentos, y abrirla no resuelve', async () => {
    const id = 'ej-estado-waf';
    const q = exercise(id);
    const path = `${TOPIC}/exercises/${id}`;
    const c = await student();
    expect((await c.post(`${path}/solution`).expect(403)).body.code).toBe('SOLUTION_LOCKED');
    const wrong = (q as { answer: number }).answer === 0 ? 1 : 0;
    expect((await c.post(path, { answer: wrong }).expect(200)).body.solutionAvailable).toBe(false);
    const locked = await c.post(`${path}/solution`).expect(403);
    if (q.explanation) expect(locked.text).not.toContain(q.explanation);
    expect(await api.db.rows('SELECT solution_viewed_at FROM exercise_progress WHERE user_id = $1', [c.id])).toEqual([
      { solution_viewed_at: null },
    ]);

    // Resolviéndolo, la solución se abre sin penalización.
    const d = await student();
    await d.post(path, { answer: goodAnswer(q) }).expect(200);
    await d.post(`${path}/solution`).expect(200);
    expect(
      await api.db.rows('SELECT solved, solution_before_solve FROM exercise_progress WHERE user_id = $1', [d.id]),
    ).toEqual([{ solved: true, solution_before_solve: false }]);

    // Tras dos fallos se abre, pero ver la solución no cuenta como resolver.
    await c.post(path, { answer: wrong }).expect(200);
    await c.post(`${path}/solution`).expect(200);
    const { progress } = (await c.get(TOPIC).expect(200)).body;
    expect(progress.exercisesSolved).toBe(0);
  });

  test('el cuerpo no admite campos de más: no se puede declarar el resultado', async () => {
    const c = await student();
    const path = `${TOPIC}/exercises/ej-estado-waf`;
    for (const extra of [{ correct: true }, { solved: true }, { attempts: 0 }, { userId: c.id }])
      await c.post(path, { answer: 0, ...extra }).expect(400);
    // La ruta de la solución no lee el cuerpo: sigue bloqueada.
    expect((await c.post(`${path}/solution`, { force: true, solved: true }).expect(403)).body.code).toBe(
      'SOLUTION_LOCKED',
    );
    expect(await api.db.rows('SELECT 1 FROM exercise_progress WHERE user_id = $1', [c.id])).toEqual([]);
  });

  test('una respuesta vacía no es un intento: 400 y la solución sigue cerrada', async () => {
    const c = await student();
    for (const id of ['ej-estado-waf', 'ej-datos-fuera', 'ej-contar-puertos', 'ej-flujo', 'ej-nikto-case']) {
      const path = `${TOPIC}/exercises/${id}`;
      expect((await c.post(path, {}).expect(400)).body.code).toBe('BAD_REQUEST');
      for (const answer of BLANK) {
        const res = await c.post(path, { answer });
        expect([id, JSON.stringify(answer), res.status]).toEqual([id, JSON.stringify(answer), 400]);
      }
      expect((await c.post(`${path}/solution`).expect(403)).body.code).toBe('SOLUTION_LOCKED');
    }
    expect(await api.db.rows('SELECT 1 FROM exercise_progress WHERE user_id = $1', [c.id])).toEqual([]);
    expect((await c.get(TOPIC).expect(200)).body.progress.exercisesAttempted).toBe(0);
  });

  test('ejercicio, tema o asignatura inexistentes → 404', async () => {
    const c = await student();
    const otherExercise = bundle.topics
      .find((t) => t.subjectId === SID && t.id === 'dual-lab-dc1')!
      .exercises.find((e) => !topic.exercises.some((x) => x.id === e.id))!;
    for (const path of [
      `${TOPIC}/exercises/no-existe`,
      `${TOPIC}/exercises/${otherExercise.id}`,
      `${TOPIC}/exercises/__proto__`,
      `/subjects/${SID}/topics/no-existe/exercises/ej-estado-waf`,
      `/subjects/no-existe/topics/${TID}/exercises/ej-estado-waf`,
      `/subjects/linux/topics/${TID}/exercises/ej-estado-waf`,
    ]) {
      expect([path, (await c.post(path, { answer: 0 })).status]).toEqual([path, 404]);
      expect([path, (await c.post(`${path}/solution`)).status]).toEqual([path, 404]);
    }
    expect(await api.db.rows('SELECT 1 FROM exercise_progress WHERE user_id = $1', [c.id])).toEqual([]);
  });
});

interface ShownQuestion {
  id: string;
  type: string;
  options?: string[];
}
const startAttempt = async (c: Client, path = ASSESSMENT) =>
  (await c.post(`${path}/attempt`).expect(200)).body.attempt as { id: string; questions: ShownQuestion[] };

/** La buena en las posiciones que se le han mostrado a este alumno. */
function shownAnswer(shown: ShownQuestion): unknown {
  const q = bankQuestion(shown.id);
  const at = (i: number) => shown.options!.indexOf((q as { options: string[] }).options[i]!);
  if (q.type === 'choice') return at(q.answer);
  if (q.type === 'multi') return q.answer.map(at);
  return goodAnswer(q);
}

describe('evaluaciones', () => {
  test('sin intento, con uno inventado o con uno de otro ámbito no se entrega nada', async () => {
    const c = await student();
    await c.post(ASSESSMENT, { answers: {} }).expect(409);
    const own = await startAttempt(c);
    await c.post(ASSESSMENT, { answers: {} }).expect(409);
    await c.post(ASSESSMENT, { attemptId: '00000000-0000-4000-8000-000000000000', answers: {} }).expect(409);
    await c.post(ASSESSMENT, { attemptId: 'no-es-uuid', answers: {} }).expect(400);

    // El intento de este tema no vale en otro tema ni en el examen de la asignatura.
    await c.post(OTHER_ASSESSMENT, { attemptId: own.id, answers: {} }).expect(409);
    await c.post(`/subjects/${SID}/exam`, { attemptId: own.id, answers: {} }).expect(409);
    await startAttempt(c, OTHER_ASSESSMENT);
    await startAttempt(c, `/subjects/${SID}/exam`);
    await c.post(OTHER_ASSESSMENT, { attemptId: own.id, answers: {} }).expect(409);
    await c.post(`/subjects/${SID}/exam`, { attemptId: own.id, answers: {} }).expect(409);
    expect((await c.get(ASSESSMENT).expect(200)).body).toMatchObject({ attempts: [], hasPending: true });
    expect(
      await api.db.rows(
        `SELECT 1 FROM evaluation_attempts a JOIN evaluations e ON e.id = a.evaluation_id
         WHERE e.user_id = $1 AND a.status = 'SUBMITTED'`,
        [c.id],
      ),
    ).toEqual([]);
  });

  test('el cuerpo no admite campos de más ni respuestas que no sean un objeto', async () => {
    const c = await student();
    const { id } = await startAttempt(c);
    for (const body of [
      { attemptId: id, answers: {}, score: 100 },
      { attemptId: id, answers: {}, passed: true },
      { attemptId: id, answers: [] },
      { attemptId: id, answers: 'todas' },
      { attemptId: id },
    ])
      await c.post(ASSESSMENT, body).expect(400);
    expect((await c.get(ASSESSMENT).expect(200)).body).toMatchObject({ attempts: [], hasPending: true });
  });

  test('respuestas con forma imposible: nota 0, nunca 500', async () => {
    const c = await student();
    const { id, questions } = await startAttempt(c);
    const garbage = JSON.parse(
      JSON.stringify(Object.fromEntries(questions.map((q, i) => [q.id, [...BLANK, ...GARBAGE][i]]))),
    ) as Record<string, unknown>;
    // Además, claves que intentan tocar el prototipo del objeto de respuestas.
    const body = JSON.parse(`{"attemptId":"${id}","answers":${JSON.stringify(garbage).slice(0, -1)},"__proto__":{}}}`);
    const { body: res } = await c.post(ASSESSMENT, body).expect(200);
    expect(res).toMatchObject({ score: 0, correctCount: 0, passed: false, total: questions.length });
  });

  test('preguntas que no están en el intento o de otro tema no suman', async () => {
    const c = await student();
    const { id, questions } = await startAttempt(c);
    const inAttempt = new Set(questions.map((q) => q.id));
    const answers: Record<string, unknown> = {};
    // Las del banco que no han salido, con su respuesta buena en las posiciones originales.
    for (const q of topic.assessment!.questions)
      if (!inAttempt.has(`${TID}:${q.id}`)) answers[`${TID}:${q.id}`] = goodAnswer(q);
    // Las que sí han salido, con el prefijo de otro tema o sin prefijo.
    for (const q of questions) {
      answers[q.id.replace(`${TID}:`, 'dual-lab-dc1:')] = shownAnswer(q);
      answers[q.id.split(':')[1]!] = shownAnswer(q);
      answers[` ${q.id}`] = shownAnswer(q);
    }
    expect(Object.keys(answers).some((k) => inAttempt.has(k))).toBe(false);
    const { body } = await c.post(ASSESSMENT, { attemptId: id, answers }).expect(200);
    expect(body).toMatchObject({ score: 0, correctCount: 0, passed: false });
  });

  test('responder con las posiciones originales no da puntos de más: cada intento baraja las opciones', async () => {
    const c = await student();
    const { id, questions } = await startAttempt(c);
    const answers: Record<string, unknown> = {};
    const expected: Record<string, boolean> = {};
    for (const shown of questions) {
      const q = bankQuestion(shown.id);
      const sent = goodAnswer(q);
      answers[shown.id] = sent;
      // Lo que de verdad ha elegido el alumno: el texto de la opción que ocupaba esa posición en su pantalla.
      const original = (i: number) => (q as { options: string[] }).options.indexOf(shown.options![i]!);
      const meant =
        q.type === 'choice' ? original(sent as number) : q.type === 'multi' ? (sent as number[]).map(original) : sent;
      expected[shown.id] = isCorrect(q, meant);
    }
    const { body } = await c.post(ASSESSMENT, { attemptId: id, answers }).expect(200);
    const results = Object.fromEntries(
      (body.results as { id: string; correct: boolean }[]).map((r) => [r.id, r.correct]),
    );
    expect(results).toEqual(expected);
    const right = Object.values(expected).filter(Boolean).length;
    expect(body).toMatchObject({ correctCount: right, score: Math.round((right / questions.length) * 100) });
  });

  test('la nota guardada coincide con la calculada y la corrección no se revela antes de tiempo', async () => {
    const c = await student();
    const explanations = topic.assessment!.questions.map((q) => q.explanation).filter((e) => e && e.length > 20);
    for (const revealed of [false, false, true]) {
      const { id, questions } = await startAttempt(c);
      // La mitad buenas, la otra mitad vacías: suspende.
      const answers = Object.fromEntries(questions.slice(0, 3).map((q) => [q.id, shownAnswer(q)]));
      const res = await c.post(ASSESSMENT, { attemptId: id, answers }).expect(200);
      expect(res.body).toMatchObject({ passed: false, revealed });
      for (const r of res.body.results) {
        expect('answer' in r).toBe(revealed);
        expect('explanation' in r).toBe(revealed);
      }
      if (!revealed) for (const e of explanations) expect(res.text).not.toContain(e);
      const status = await c.get(ASSESSMENT).expect(200);
      expect(status.text).not.toMatch(/"(answer|explanation|patterns|accepted)":/);
      expect(status.body.attempts.at(-1)).toMatchObject({
        score: res.body.score,
        correctCount: res.body.correctCount,
        total: res.body.total,
        passed: false,
      });
    }
    const rows = await api.db.rows<{ score: number; correct_count: number }>(
      `SELECT a.score, a.correct_count FROM evaluation_attempts a JOIN evaluations e ON e.id = a.evaluation_id
       WHERE e.user_id = $1 AND a.status = 'SUBMITTED' ORDER BY a.seq`,
      [c.id],
    );
    const status = (await c.get(ASSESSMENT).expect(200)).body;
    expect(rows.map((r) => r.score)).toEqual(status.attempts.map((a: { score: number }) => a.score));
    expect(status.best).toBe(Math.max(...rows.map((r) => r.score)));
    expect(status.first).toBe(rows[0]!.score);
  });

  test('aprobar revela; una entrega ya hecha no se repite, tampoco a la vez', async () => {
    const c = await student();
    const { id, questions } = await startAttempt(c);
    const answers = Object.fromEntries(questions.map((q) => [q.id, shownAnswer(q)]));
    const responses = await Promise.all(
      Array.from({ length: 6 }, () => c.post(ASSESSMENT, { attemptId: id, answers })),
    );
    expect(responses.map((r) => r.status).sort()).toEqual([200, 409, 409, 409, 409, 409]);
    const ok = responses.find((r) => r.status === 200)!.body;
    expect(ok).toMatchObject({ score: 100, passed: true, revealed: true, attemptsCount: 1 });
    await c.post(ASSESSMENT, { attemptId: id, answers }).expect(409);
    expect(
      await api.db.rows(
        `SELECT a.status, a.score FROM evaluation_attempts a JOIN evaluations e ON e.id = a.evaluation_id
         WHERE e.user_id = $1`,
        [c.id],
      ),
    ).toEqual([{ status: 'SUBMITTED', score: 100 }]);
    expect((await c.get(ASSESSMENT).expect(200)).body).toMatchObject({ best: 100, first: 100, hasPending: false });
    expect((await c.get(TOPIC).expect(200)).body.progress.assessmentPassed).toBe(true);
  });

  test('abrir intentos a la vez crea uno solo; otra persona ni lo ve ni lo toca', async () => {
    const [a, b] = [await student(), await student()];
    const opened = await Promise.all(Array.from({ length: 6 }, () => a.post(`${ASSESSMENT}/attempt`).expect(200)));
    const ids = new Set(opened.map((r) => r.body.attempt.id as string));
    expect(ids.size).toBe(1);
    const [attemptId] = [...ids];
    expect(
      await api.db.rows(
        `SELECT count(*)::int AS n FROM evaluation_attempts a JOIN evaluations e ON e.id = a.evaluation_id
         WHERE e.user_id = $1`,
        [a.id],
      ),
    ).toEqual([{ n: 1 }]);

    expect((await b.get(ASSESSMENT).expect(200)).body).toMatchObject({ attempts: [], hasPending: false });
    const answers = Object.fromEntries(
      opened[0]!.body.attempt.questions.map((q: ShownQuestion) => [q.id, shownAnswer(q)]),
    );
    await b.post(ASSESSMENT, { attemptId, answers }).expect(409);
    const own = await startAttempt(b);
    expect(own.id).not.toBe(attemptId);
    await b.post(ASSESSMENT, { attemptId, answers }).expect(409);
    expect((await a.get(ASSESSMENT).expect(200)).body).toMatchObject({ attempts: [], hasPending: true });
    // A entrega el suyo sin problema y B sigue sin nota.
    expect((await a.post(ASSESSMENT, { attemptId, answers }).expect(200)).body.score).toBe(100);
    expect((await b.get(ASSESSMENT).expect(200)).body).toMatchObject({ attempts: [], best: null });
  });

  test('evaluación de un tema inexistente → 404', async () => {
    const c = await student();
    for (const path of [`/subjects/${SID}/topics/no-existe/assessment`, `/subjects/no-existe/exam`]) {
      await c.get(path).expect(404);
      await c.post(`${path}/attempt`).expect(404);
      await c.post(path, { attemptId: '00000000-0000-4000-8000-000000000000', answers: {} }).expect(404);
    }
  });
});

describe('laboratorios', () => {
  const activities = bundle.labs.find((l) => l.id === LAB)!.activities.map((a) => a.id);
  const check = (c: Client, activity = activities[0]!, labId = LAB) =>
    c.post(`/labs/${labId}/activities/${activity}/check`);
  const checksOf = (c: Client) =>
    api.db.rows('SELECT activity_id, passed FROM lab_checks WHERE user_id = $1 ORDER BY activity_id', [c.id]);

  test('sin iniciar no se comprueba nada ni se completa', async () => {
    const c = await student();
    await check(c).expect(409);
    await c.post(`/labs/${LAB}/finish`).expect(409);
    expect(await checksOf(c)).toEqual([]);
    expect((await c.get(`/labs/${LAB}`).expect(200)).body.progress).toMatchObject({
      checksPassed: 0,
      completed: false,
    });
  });

  test('una comprobación que no pasa no da progreso, diga lo que diga el cuerpo de la petición', async () => {
    const c = await student();
    await c.post(`/labs/${LAB}/start`).expect(200);
    lab.state.passed = false;
    const res = await c.post(`/labs/${LAB}/activities/${activities[0]}/check`, { passed: true }).expect(200);
    expect(res.body).toMatchObject({ passed: false, progress: { checksPassed: 0, completed: false } });
    expect(await checksOf(c)).toEqual([{ activity_id: `${LAB}:${activities[0]}`, passed: false }]);
    const done = await c.post(`/labs/${LAB}/finish`, { passed: true, score: 100 }).expect(200);
    expect(done.body).toMatchObject({ passed: false, score: 0, progress: { completed: false } });
    expect(await api.db.rows('SELECT completed_at FROM lab_progress WHERE user_id = $1', [c.id])).toEqual([
      { completed_at: null },
    ]);
  });

  test('a una actividad con comprobación no se le pueden entregar evidencias', async () => {
    const c = await student();
    await c.post(`/labs/${LAB}/start`).expect(200);
    await c.post(`/labs/${LAB}/activities/${activities[0]}/evidence`, { fields: { x: 'ok' } }).expect(400);
    expect(await checksOf(c)).toEqual([]);
  });

  test('no se comprueba un laboratorio distinto del cargado ni con la máquina caducada', async () => {
    const c = await student();
    await c.post(`/labs/${LAB}/start`).expect(200);
    const other = bundle.labs.find((l) => l.id === OTHER_LAB)!.activities[0]!.id;
    await check(c, other, OTHER_LAB).expect(409);
    await c.post(`/labs/${OTHER_LAB}/finish`).expect(409);

    await check(c).expect(200);
    const machine = (await c.post(`/labs/${LAB}/exec`, { command: 'id' }).expect(200)).body.stdout as string;
    lab.machines.delete(machine);
    await new Promise((r) => setTimeout(r, 3_100)); // caducidad de la lista de máquinas
    await check(c).expect(409);
    await c.post(`/labs/${LAB}/finish`).expect(409);
    expect((await c.get(`/labs/${LAB}`).expect(200)).body.progress).toMatchObject({
      checksPassed: 0,
      completed: false,
    });
    expect(await checksOf(c)).toEqual([]);
  });

  test('el progreso de otra persona no interfiere', async () => {
    const [a, b] = [await student(), await student()];
    await a.post(`/labs/${LAB}/start`).expect(200);
    await check(a).expect(200);
    // B sin máquina no puede comprobar «a través» de la de A.
    await check(b).expect(409);
    await b.post(`/labs/${LAB}/start`).expect(200);
    lab.state.passed = false;
    await check(b).expect(200);
    await b.post('/progress/reset', { scope: 'lab', id: LAB }).expect(200);
    expect(await checksOf(a)).toEqual([{ activity_id: `${LAB}:${activities[0]}`, passed: true }]);
    expect((await a.get(`/labs/${LAB}`).expect(200)).body.progress).toMatchObject({ checksPassed: 1 });
    expect(await checksOf(b)).toEqual([]);
  });
});

test('una entrega en vuelo durante un reinicio no devuelve el laboratorio a la sesión anterior', async () => {
  const EXTERNAL = 'local-model-ssh-tunnel';
  const c = await student();
  await c.post(`/labs/${EXTERNAL}/start`).expect(200);
  const first = bundle.labs.find((l) => l.id === EXTERNAL)!.activities[0]!.id;
  for (let i = 0; i < 10; i++) {
    const before = (await c.get(`/labs/${EXTERNAL}`).expect(200)).body.evidenceCode as string;
    const [reset, ...sent] = await Promise.all([
      c.post(`/labs/${EXTERNAL}/reset`),
      ...Array.from({ length: 3 }, () =>
        c.post(`/labs/${EXTERNAL}/activities/${first}/evidence`, { fields: { escucha: 'x' } }),
      ),
    ]);
    expect(reset.status).toBe(200);
    // La que se evaluó con el código viejo llega tarde: se rechaza en vez de pisar la sesión nueva.
    for (const r of sent) expect([200, 409]).toContain(r.status);
    expect((await c.get(`/labs/${EXTERNAL}`).expect(200)).body.evidenceCode).not.toBe(before);
  }
});

describe('progreso', () => {
  test('reiniciar solo afecta al propio usuario', async () => {
    const [a, b] = [await student(), await student()];
    for (const c of [a, b]) {
      await c.post(`${TOPIC}/sections/${topic.sections[0]!.id}/read`).expect(200);
      await c.post(`${TOPIC}/exercises/ej-estado-waf`, { answer: goodAnswer(exercise('ej-estado-waf')) }).expect(200);
      const { id, questions } = await startAttempt(c);
      const answers = Object.fromEntries(questions.map((q) => [q.id, shownAnswer(q)]));
      await c.post(ASSESSMENT, { attemptId: id, answers }).expect(200);
    }
    const snapshot = async (c: Client) => {
      const { body } = await c.get('/progress').expect(200);
      return JSON.stringify(body, (k, v: unknown) => (k === 'lastVisit' || k === 'at' ? undefined : v));
    };
    const before = await snapshot(a);
    await b.post('/progress/reset', { scope: 'subject', id: SID }).expect(200);
    await b.post('/progress/reset', { scope: 'all' }).expect(200);
    expect(await snapshot(a)).toBe(before);
    for (const table of ['exercise_progress', 'evaluations', 'section_reads'])
      expect(await api.db.rows(`SELECT count(*)::int AS n FROM ${table} WHERE user_id = $1`, [b.id])).toEqual([
        { n: 0 },
      ]);
    expect((await a.get(ASSESSMENT).expect(200)).body).toMatchObject({ best: 100 });
  });

  test('ninguna petición permite escribir puntuaciones directamente', async () => {
    const c = await student();
    const score = { score: 100, passed: true, best: 100, completed: true };
    const attempts: [string, string, object][] = [
      ['put', '/progress', score],
      ['patch', '/progress', score],
      ['post', '/progress', score],
      ['post', '/progress/score', score],
      ['put', ASSESSMENT, score],
      ['patch', ASSESSMENT, score],
      ['put', `${TOPIC}/exercises/ej-estado-waf`, { solved: true }],
      ['patch', `${TOPIC}/exercises/ej-estado-waf`, { solved: true }],
      ['post', `/labs/${LAB}/complete`, score],
      ['put', `/labs/${LAB}`, score],
      ['patch', `/labs/${LAB}/activities/${'legacy-service'}`, { passed: true }],
    ];
    for (const [method, path, body] of attempts)
      expect([method, path, (await c[method as 'post'](path, body)).status]).toEqual([method, path, 404]);
    await c.post('/progress/reset', { scope: 'all', score: 100 }).expect(400);
    await c.patch('/auth/profile', { name: 'x', role: 'ADMIN', score: 100 }).expect(400);
    for (const table of ['exercise_progress', 'evaluations', 'lab_progress', 'lab_checks'])
      expect(await api.db.rows(`SELECT count(*)::int AS n FROM ${table} WHERE user_id = $1`, [c.id])).toEqual([
        { n: 0 },
      ]);
  });
});
