import { afterAll, beforeAll, expect, test } from '@jest/globals';
import { cli, createDatabase, PASSWORD, type TestDatabase } from '../support/harness.js';

/**
 * content/moves.json: el progreso hecho en un tema que luego cambia de
 * asignatura le sigue. Se reproduce lo que ocurre en una instancia real: la
 * base de datos tiene aún las filas archivadas de la ubicación antigua, con
 * progreso de alumnos, y se vuelve a publicar el contenido.
 */
const OLD = 'network-system-hardening/security-fundamentals';
const NEW = 'foundations/security-fundamentals';
const OSI = 'foundations/network-models';

let db: TestDatabase;
let alumno: string;
let otro: string;

/** Copia las filas de la ubicación nueva con las claves antiguas, archivadas, como las dejó la publicación anterior. */
async function recreateOldLayout() {
  await db.rows(
    `
    INSERT INTO topics (id, subject_id, unit_id, slug, position, title, level, estimated_minutes, summary, objectives,
                        pass_score, assessment_size, archived_at, updated_at)
    SELECT $1, 'network-system-hardening', 'network-system-hardening/brs01', slug, position, title, level,
           estimated_minutes, summary, objectives, pass_score, assessment_size, now(), now()
    FROM topics WHERE id = $2`,
    [OLD, NEW],
  );
  for (const from of [NEW, OSI]) {
    await db.rows(
      `
      INSERT INTO topic_sections (id, topic_id, slug, position, title, markdown, archived_at)
      SELECT $1 || '#' || slug, $1, slug, position, title, markdown, now() FROM topic_sections
      WHERE topic_id = $2 AND slug <> 'introduction' AND ($2 = $3 OR slug = 'osi-tcpip')`,
      [OLD, from, NEW],
    );
    for (const table of ['exercises', 'assessment_questions'])
      await db.rows(
        `
        INSERT INTO ${table} (id, topic_id, slug, position, type, definition, archived_at)
        SELECT $1 || ':' || slug, $1, slug, position, type, definition, now() FROM ${table}
        WHERE topic_id = $2 AND ($2 = $3 OR slug IN ('osi-tcpip-sesion', 'osi-tcpip-defensas', 'q-waf-capa', 'q-capa-red', 'q-8021x'))`,
        [OLD, from, NEW],
      );
  }
}

async function newUser(name: string): Promise<string> {
  const { code } = await cli(db.vars, ['admin:create', name, '--password-stdin'], PASSWORD);
  expect(code).toBe(0);
  const [row] = await db.rows<{ id: string }>('SELECT id FROM users WHERE username = $1', [name]);
  return row!.id;
}

/** Progreso de un alumno en la ubicación antigua: tema, dos lecturas, dos ejercicios, evaluación con intento y última actividad. */
async function oldProgress(userId: string) {
  await db.rows('INSERT INTO topic_progress (user_id, topic_id, first_visit_at) VALUES ($1, $2, now())', [userId, OLD]);
  for (const s of ['cia-triad', 'osi-tcpip'])
    await db.rows('INSERT INTO section_reads (user_id, section_id, read_at) VALUES ($1, $2, now())', [
      userId,
      `${OLD}#${s}`,
    ]);
  for (const e of ['hash-no-descifra', 'osi-tcpip-sesion'])
    await db.rows('INSERT INTO exercise_progress (user_id, exercise_id, attempts, solved) VALUES ($1, $2, 1, true)', [
      userId,
      `${OLD}:${e}`,
    ]);
  const [ev] = await db.rows<{ id: string }>(
    `INSERT INTO evaluations (user_id, kind, scope_key, subject_id, unit_id, topic_id, best_score)
     VALUES ($1, 'TOPIC', $2, 'network-system-hardening', NULL, $2, 80) RETURNING id`,
    [userId, OLD],
  );
  const [at] = await db.rows<{ id: string }>(
    `INSERT INTO evaluation_attempts (evaluation_id, status, score, passed, total, correct_count)
     VALUES ($1, 'SUBMITTED', 80, true, 2, 2) RETURNING id`,
    [ev!.id],
  );
  for (const [i, q] of ['q-aes', 'q-8021x'].entries())
    await db.rows(
      'INSERT INTO attempt_questions (attempt_id, question_id, position, correct) VALUES ($1, $2, $3, true)',
      [at!.id, `${OLD}:${q}`, i],
    );
  await db.rows('INSERT INTO last_activity (user_id, topic_id, at) VALUES ($1, $2, now())', [userId, OLD]);
}

beforeAll(async () => {
  db = await createDatabase();
  await recreateOldLayout();
  alumno = await newUser('alumno');
  otro = await newUser('otro');
  await oldProgress(alumno);
  await oldProgress(otro);
  // «otro» ya tenía progreso en la ubicación nueva: no se pisa.
  await db.rows('INSERT INTO topic_progress (user_id, topic_id, first_visit_at) VALUES ($1, $2, now())', [otro, NEW]);
  const sync = await cli(db.vars, ['content:sync', '--force']);
  expect(sync.code).toBe(0);
}, 120_000);
afterAll(() => db.drop());

const list = async (sql: string, userId: string) =>
  (await db.rows<{ k: string }>(sql, [userId])).map((r) => r.k).sort();

test('el tema, sus lecturas y sus ejercicios pasan a la ubicación nueva, y lo separado va a su tema', async () => {
  expect(await list('SELECT topic_id k FROM topic_progress WHERE user_id = $1', alumno)).toEqual([NEW]);
  expect(await list('SELECT section_id k FROM section_reads WHERE user_id = $1', alumno)).toEqual([
    `${OSI}#osi-tcpip`,
    `${NEW}#cia-triad`,
  ]);
  expect(await list('SELECT exercise_id k FROM exercise_progress WHERE user_id = $1', alumno)).toEqual([
    `${OSI}:osi-tcpip-sesion`,
    `${NEW}:hash-no-descifra`,
  ]);
  expect(await list('SELECT topic_id k FROM last_activity WHERE user_id = $1', alumno)).toEqual([NEW]);
});

test('la evaluación del tema y las preguntas de sus intentos se trasladan', async () => {
  const [ev] = await db.rows<{ scope_key: string; subject_id: string; unit_id: string | null; best_score: number }>(
    "SELECT scope_key, subject_id, unit_id, best_score FROM evaluations WHERE user_id = $1 AND kind = 'TOPIC'",
    [alumno],
  );
  expect(ev).toEqual({ scope_key: NEW, subject_id: 'foundations', unit_id: null, best_score: 80 });
  expect(
    await list(
      `SELECT aq.question_id k FROM attempt_questions aq JOIN evaluation_attempts a ON a.id = aq.attempt_id
       JOIN evaluations e ON e.id = a.evaluation_id WHERE e.user_id = $1`,
      alumno,
    ),
  ).toEqual([`${OSI}:q-8021x`, `${NEW}:q-aes`]);
});

test('nunca pisa: si ya había progreso en el destino, el antiguo se queda donde estaba', async () => {
  expect(await list('SELECT topic_id k FROM topic_progress WHERE user_id = $1', otro)).toEqual([NEW, OLD].sort());
  // Lo que no chocaba sí se ha movido.
  expect(await list('SELECT section_id k FROM section_reads WHERE user_id = $1', otro)).toEqual([
    `${OSI}#osi-tcpip`,
    `${NEW}#cia-triad`,
  ]);
});

test('es idempotente: volver a publicar no cambia nada', async () => {
  const snapshot = async () =>
    db.rows(`SELECT (SELECT json_agg(t ORDER BY t) FROM (SELECT user_id, topic_id FROM topic_progress) t) a,
                    (SELECT json_agg(s ORDER BY s) FROM (SELECT user_id, section_id FROM section_reads) s) b,
                    (SELECT json_agg(e ORDER BY e) FROM (SELECT user_id, scope_key FROM evaluations) e) c`);
  const before = await snapshot();
  expect((await cli(db.vars, ['content:sync', '--force'])).code).toBe(0);
  expect(await snapshot()).toEqual(before);
});
