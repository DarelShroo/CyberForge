import { randomUUID } from 'node:crypto';
import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import { type Client, startApi, type TestApi, until } from '../support/harness.js';

/**
 * Ciclo de vida de un intento cuando el contenido cambia con el intento abierto.
 * Reglas decididas (2026-12-22):
 *
 * R1. Una pregunta retirada con un intento abierto no sube la nota: `total` es
 *     el número de preguntas con que se abrió; la retirada cuenta como fallada y
 *     no aparece en results ni en weakPoints.
 * R2. `passed` sin redondear (correctCount·100 >= passScore·total). La nota es
 *     Math.round salvo que alcance el mínimo sin aprobar: entonces, hacia abajo.
 * R4. Una choice/multi cuyo número de opciones ya no coincide con optionOrder
 *     se trata como retirada: ni se muestra ni se corrige, y cuenta en el total.
 *
 * Cada escenario usa un tema distinto: retirar preguntas o cambiar el mínimo
 * afecta a todo el catálogo de esta base de datos.
 */
const SID = 'network-system-hardening';

let api: TestApi;
let n = 0;
beforeAll(async () => void (api = await startApi()), 120_000);
afterAll(() => api.close());
const student = (): Promise<Client> => api.user(`examen${n++}`);

interface Shown {
  id: string;
  options?: string[];
}
interface Definition {
  options: string[];
  answer: number | number[];
}
const dbId = (shownId: string) => {
  const [topic, slug] = shownId.split(':');
  return `${SID}/${topic}:${slug}`;
};

/** Respuesta correcta (y una incorrecta) en las posiciones que ve el alumno, leída de la base de datos. */
async function answersFor(questions: Shown[]) {
  const right: Record<string, unknown> = {};
  const wrong: Record<string, unknown> = {};
  for (const shown of questions) {
    const [row] = await api.db.rows<{ type: string; definition: Definition }>(
      'SELECT type, definition FROM assessment_questions WHERE id = $1',
      [dbId(shown.id)],
    );
    const { type, definition: q } = row!;
    const at = (i: number) => shown.options!.indexOf(q.options[i]!);
    if (type === 'choice') {
      right[shown.id] = at(q.answer as number);
      wrong[shown.id] = (at(q.answer as number) + 1) % shown.options!.length;
    } else if (type === 'multi') {
      right[shown.id] = (q.answer as number[]).map(at);
      wrong[shown.id] = [];
    } else throw new Error(`${shown.id}: tipo ${type} no previsto en este escenario`);
  }
  return { right, wrong };
}

/**
 * Publica una revisión nueva con los cambios ya aplicados en la base de datos,
 * como haría `content:sync`, y espera a que la API la cargue (comprueba la
 * revisión cada 5 s): se detecta por el título del tema, que cambia a la vez.
 */
async function publish(c: Client, path: string, topicKey: string) {
  const title = `Revisión ${randomUUID()}`;
  await api.db.rows('UPDATE topics SET title = $2 WHERE id = $1', [topicKey, title]);
  await api.db.rows(`
    INSERT INTO content_revisions (checksum, subjects, units, topics, sections, exercises, questions, laboratories,
                                   concepts, library_title, library_description, library_levels)
    SELECT checksum, subjects, units, topics, sections, exercises, questions, laboratories,
           concepts, library_title, library_description, library_levels
    FROM content_revisions ORDER BY id DESC LIMIT 1`);
  await until(async () => (await c.get(path).expect(200)).body.title === title, 20_000);
}

const attemptRows = (userId: string, scopeKey: string) =>
  api.db.rows(
    `SELECT a.status, a.score, a.passed, a.total, a.correct_count
     FROM evaluation_attempts a JOIN evaluations e ON e.id = a.evaluation_id
     WHERE e.user_id = $1 AND e.scope_key = $2 ORDER BY a.seq`,
    [userId, scopeKey],
  );
const evaluationRow = async (userId: string, scopeKey: string) =>
  (
    await api.db.rows<{ best_score: number | null; passed_at: Date | null }>(
      'SELECT best_score, passed_at FROM evaluations WHERE user_id = $1 AND scope_key = $2',
      [userId, scopeKey],
    )
  )[0];

describe('R1: preguntas retiradas con el intento abierto', () => {
  const TID = 'introduccion-bastionado'; // 10 preguntas, intento de 10, mínimo 70
  const KEY = `${SID}/${TID}`;
  const PATH = `/subjects/${SID}/topics/${TID}/assessment`;

  test('retirar 4 de 10 y acertar las 6 restantes es un 60 suspenso, también en la base de datos', async () => {
    const c = await student();
    const { attempt } = (await c.post(`${PATH}/attempt`).expect(200)).body;
    expect(attempt.questions).toHaveLength(10);
    // Respuestas correctas a las 10, calculadas antes de retirar: enviar las de
    // las retiradas es la petición manipulada que no debe sumar.
    const { right } = await answersFor(attempt.questions);
    const retired = (attempt.questions as Shown[]).slice(0, 4).map((q) => q.id);
    const kept = (attempt.questions as Shown[]).slice(4).map((q) => q.id);

    await api.db.rows('UPDATE assessment_questions SET archived_at = now() WHERE id = ANY($1)', [retired.map(dbId)]);
    await publish(c, PATH, KEY);

    const resumed = (await c.post(`${PATH}/attempt`).expect(200)).body.attempt;
    expect(resumed.id).toBe(attempt.id);
    expect(resumed.questions.map((q: Shown) => q.id)).toEqual(kept);

    const { body } = await c.post(PATH, { attemptId: attempt.id, answers: right }).expect(200);
    expect(body).toMatchObject({
      total: 10,
      correctCount: 6,
      score: 60,
      passed: false,
      revealed: false,
      attemptsCount: 1,
    });
    expect(body.results.map((r: { id: string }) => r.id).sort()).toEqual([...kept].sort());
    expect(body.weakPoints).toEqual([]);

    expect(await attemptRows(c.id, KEY)).toEqual([
      { status: 'SUBMITTED', score: 60, passed: false, total: 10, correct_count: 6 },
    ]);
    expect(await evaluationRow(c.id, KEY)).toEqual({ best_score: 60, passed_at: null });
    const perQuestion = await api.db.rows<{ question_id: string; correct: boolean | null }>(
      `SELECT aq.question_id, aq.correct FROM attempt_questions aq WHERE aq.attempt_id = $1`,
      [attempt.id],
    );
    expect(perQuestion).toHaveLength(10);
    for (const { question_id, correct } of perQuestion)
      expect({ question_id, correct: correct === true }).toEqual({
        question_id,
        correct: !retired.map(dbId).includes(question_id),
      });
    expect((await c.get(PATH).expect(200)).body).toMatchObject({ best: 60, passedAt: null, hasPending: false });
    expect((await c.get(`/subjects/${SID}/topics/${TID}`).expect(200)).body.progress.assessmentPassed).toBe(false);
  }, 60_000);
});

describe('R1: todas las preguntas del intento retiradas', () => {
  /** Abre un intento, retira todas sus preguntas y lo entrega vacío. Devuelve las retiradas. */
  async function submitAllRetired(c: Client, topicId: string, total: number): Promise<string[]> {
    const key = `${SID}/${topicId}`;
    const path = `/subjects/${SID}/topics/${topicId}/assessment`;
    const { attempt } = (await c.post(`${path}/attempt`).expect(200)).body;
    const retired = (attempt.questions as Shown[]).map((q) => q.id);
    expect(retired).toHaveLength(total);
    await api.db.rows('UPDATE assessment_questions SET archived_at = now() WHERE id = ANY($1)', [retired.map(dbId)]);
    await publish(c, path, key);

    const { body } = await c.post(path, { attemptId: attempt.id, answers: {} }).expect(200);
    expect(body).toMatchObject({ total, correctCount: 0, score: 0, passed: false, revealed: false, attemptsCount: 1 });
    expect(body.results).toEqual([]);
    expect(body.weakPoints).toEqual([]);
    expect(await attemptRows(c.id, key)).toEqual([
      { status: 'SUBMITTED', score: 0, passed: false, total, correct_count: 0 },
    ]);
    expect(await evaluationRow(c.id, key)).toEqual({ best_score: 0, passed_at: null });
    expect((await c.get(path).expect(200)).body).toMatchObject({ best: 0, passedAt: null, hasPending: false });
    return retired;
  }

  test('se entrega como suspenso sobre el total y el intento siguiente usa las preguntas que quedan', async () => {
    const TID = 'arranque-ficheros'; // 29 preguntas, intento de 15: quedan 14
    const PATH = `/subjects/${SID}/topics/${TID}/assessment`;
    const c = await student();
    const retired = await submitAllRetired(c, TID, 15);

    const { attempt } = (await c.post(`${PATH}/attempt`).expect(200)).body;
    const ids = (attempt.questions as Shown[]).map((q) => q.id);
    expect(new Set(ids).size).toBe(14);
    expect(ids.filter((id) => retired.includes(id))).toEqual([]);
    // El intento nuevo es normal: se puede aprobar.
    const { right } = await answersFor(attempt.questions);
    const { body } = await c.post(PATH, { attemptId: attempt.id, answers: right }).expect(200);
    expect(body).toMatchObject({ total: 14, correctCount: 14, score: 100, passed: true, attemptsCount: 2 });
  }, 60_000);

  test('si el tema se queda sin preguntas, pedir otro intento da un 409 claro y no crea ninguno', async () => {
    const TID = 'autenticacion-control-acceso'; // 11 preguntas, intento de 11: no queda ninguna
    const KEY = `${SID}/${TID}`;
    const PATH = `/subjects/${SID}/topics/${TID}/assessment`;
    const c = await student();
    await submitAllRetired(c, TID, 11);
    const before = await attemptRows(c.id, KEY);

    const res = await c.post(`${PATH}/attempt`).expect(409);
    expect(res.body).toMatchObject({ code: 'CONFLICT' });
    expect(res.body.message).toMatch(/no tiene preguntas/i);
    expect(await attemptRows(c.id, KEY)).toEqual(before); // ni intento vacío ni fila nueva
    expect(await evaluationRow(c.id, KEY)).toEqual({ best_score: 0, passed_at: null });
    expect((await c.get(PATH).expect(200)).body).toMatchObject({ hasPending: false, passedAt: null });
  }, 60_000);
});

describe('R2: el mínimo se compara sin redondear', () => {
  test('10 de 15 (66,7 %) con mínimo 67: suspenso y nota 66, no «67, aprobado»', async () => {
    const TID = 'credenciales-acceso'; // 15 preguntas, intento de 15
    const KEY = `${SID}/${TID}`;
    const PATH = `/subjects/${SID}/topics/${TID}/assessment`;
    const c = await student();
    await api.db.rows('UPDATE topics SET pass_score = 67 WHERE id = $1', [KEY]);
    await publish(c, PATH, KEY);
    expect((await c.get(PATH).expect(200)).body.passScore).toBe(67);

    const { attempt } = (await c.post(`${PATH}/attempt`).expect(200)).body;
    expect(attempt.questions).toHaveLength(15);
    const { right, wrong } = await answersFor(attempt.questions);
    const answers = Object.fromEntries(
      (attempt.questions as Shown[]).map((q, i) => [q.id, i < 10 ? right[q.id] : wrong[q.id]]),
    );
    const { body } = await c.post(PATH, { attemptId: attempt.id, answers }).expect(200);
    expect(body).toMatchObject({ total: 15, correctCount: 10, score: 66, passed: false, revealed: false });
    expect(await attemptRows(c.id, KEY)).toEqual([
      { status: 'SUBMITTED', score: 66, passed: false, total: 15, correct_count: 10 },
    ]);
    expect(await evaluationRow(c.id, KEY)).toEqual({ best_score: 66, passed_at: null });
    expect((await c.get(`/subjects/${SID}/topics/${TID}`).expect(200)).body.progress.assessmentPassed).toBe(false);
  }, 60_000);

  test('control: 9 de 15 justo en el mínimo 60 aprueba con 60', async () => {
    const TID = 'redes-seguras'; // 15 preguntas, intento de 15
    const KEY = `${SID}/${TID}`;
    const PATH = `/subjects/${SID}/topics/${TID}/assessment`;
    const c = await student();
    await api.db.rows('UPDATE topics SET pass_score = 60 WHERE id = $1', [KEY]);
    await publish(c, PATH, KEY);

    const { attempt } = (await c.post(`${PATH}/attempt`).expect(200)).body;
    const { right, wrong } = await answersFor(attempt.questions);
    const answers = Object.fromEntries(
      (attempt.questions as Shown[]).map((q, i) => [q.id, i < 9 ? right[q.id] : wrong[q.id]]),
    );
    const { body } = await c.post(PATH, { attemptId: attempt.id, answers }).expect(200);
    expect(body).toMatchObject({ total: 15, correctCount: 9, score: 60, passed: true, revealed: true });
    expect(await attemptRows(c.id, KEY)).toEqual([
      { status: 'SUBMITTED', score: 60, passed: true, total: 15, correct_count: 9 },
    ]);
    expect((await evaluationRow(c.id, KEY))!.passed_at).not.toBeNull();
  }, 60_000);
});

describe('R4: una pregunta cuyas opciones cambian de número con el intento abierto', () => {
  const TID = 'planes-securizacion'; // 12 preguntas choice, intento de 12, mínimo 70
  const KEY = `${SID}/${TID}`;
  const PATH = `/subjects/${SID}/topics/${TID}/assessment`;

  test('no se muestra al reanudar el intento', async () => {
    const c = await student();
    const { attempt } = (await c.post(`${PATH}/attempt`).expect(200)).body;
    expect(attempt.questions).toHaveLength(12);
    const changed = (attempt.questions as Shown[])[0]!.id;
    const others = (attempt.questions as Shown[]).slice(1).map((q) => q.id);

    await api.db.rows(
      `UPDATE assessment_questions
       SET definition = jsonb_set(definition, '{options}', (definition->'options') || '"Opción añadida"'::jsonb)
       WHERE id = $1`,
      [dbId(changed)],
    );
    await publish(c, PATH, KEY);

    const resumed = (await c.post(`${PATH}/attempt`).expect(200)).body.attempt;
    expect(resumed.id).toBe(attempt.id);
    expect(resumed.questions.map((q: Shown) => q.id)).toEqual(others);
  }, 60_000);

  test('la respuesta correcta a la pregunta cambiada no suma', async () => {
    const TID2 = 'seguridad-perimetral'; // 17 preguntas choice, intento de 15, mínimo 70
    const KEY2 = `${SID}/${TID2}`;
    const PATH2 = `/subjects/${SID}/topics/${TID2}/assessment`;
    const c = await student();
    const { attempt } = (await c.post(`${PATH2}/attempt`).expect(200)).body;
    expect(attempt.questions).toHaveLength(15);
    const { right } = await answersFor(attempt.questions);
    const changed = (attempt.questions as Shown[])[0]!.id;

    await api.db.rows(
      `UPDATE assessment_questions
       SET definition = jsonb_set(definition, '{options}', (definition->'options') || '"Opción añadida"'::jsonb)
       WHERE id = $1`,
      [dbId(changed)],
    );
    await publish(c, PATH2, KEY2);

    const { body } = await c.post(PATH2, { attemptId: attempt.id, answers: right }).expect(200);
    // 14 de 15 = 93,3 %.
    expect(body).toMatchObject({ total: 15, correctCount: 14, score: 93, passed: true });
    expect(body.results.map((r: { id: string }) => r.id)).not.toContain(changed);
    expect(await attemptRows(c.id, KEY2)).toEqual([
      { status: 'SUBMITTED', score: 93, passed: true, total: 15, correct_count: 14 },
    ]);
  }, 60_000);
});

describe('revelado tras suspensos', () => {
  test('el tercer y el cuarto suspenso revelan la corrección; el primero y el segundo, no', async () => {
    const TID = 'monitorizacion-soc'; // 33 preguntas, intento de 15
    const KEY = `${SID}/${TID}`;
    const PATH = `/subjects/${SID}/topics/${TID}/assessment`;
    const c = await student();
    for (const [i, revealed] of [false, false, true, true].entries()) {
      const { attempt } = (await c.post(`${PATH}/attempt`).expect(200)).body;
      const { body } = await c.post(PATH, { attemptId: attempt.id, answers: {} }).expect(200);
      expect(body).toMatchObject({ score: 0, passed: false, total: 15, revealed, attemptsCount: i + 1 });
      expect(body.results).toHaveLength(15);
      for (const r of body.results) expect({ id: r.id, answer: 'answer' in r }).toEqual({ id: r.id, answer: revealed });
    }
    expect(await attemptRows(c.id, KEY)).toEqual(
      Array.from({ length: 4 }, () => ({ status: 'SUBMITTED', score: 0, passed: false, total: 15, correct_count: 0 })),
    );
  }, 60_000);
});
