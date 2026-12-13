import { createHash, randomBytes, scryptSync } from 'node:crypto';
import { mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeAll, describe, expect, test } from '@jest/globals';
import Database from 'better-sqlite3';
import { cli, PASSWORD, startApi, type TestApi } from '../support/harness.js';

/** Migración desde la versión anterior (SQLite y JSON) con datos inventados que cubren todos los tipos de registro. */
const [ANA, BEA, HUERFANO] = [
  '11111111-1111-4111-8111-111111111111',
  '22222222-2222-4222-8222-222222222222',
  '33333333-3333-4333-8333-333333333333',
];
const SID = 'network-system-hardening';
const TOPIC = `${SID}/linux-service-hardening`;
const LAB = 'linux-service-hardening';
const AT = '2026-01-02T10:00:00.000Z';
const CODE = 'ABCD-2345-WXYZ';

const hash = (password: string) => {
  const salt = randomBytes(16).toString('hex');
  return { salt, hash: scryptSync(password, salt, 64, { N: 16384, r: 8, p: 1 }).toString('hex') };
};
const document = (activity: string) => ({
  version: 2,
  profile: { id: 'x', name: 'x', createdAt: AT },
  subjects: { [SID]: { firstVisit: AT, lastVisit: AT } },
  topics: {
    [TOPIC]: {
      firstVisit: AT,
      lastVisit: AT,
      sectionsRead: ['introduccion', 'introduccion'],
      nota: 'campo desconocido',
    },
    'retirada/tema': { firstVisit: AT, sectionsRead: ['a'] },
  },
  exercises: {
    [TOPIC]: {
      'ss-flags': {
        attempts: 3,
        correct: true,
        lastResult: true,
        lastAttempt: AT,
        solvedAt: AT,
        solutionBeforeSolve: true,
      },
    },
  },
  assessments: {
    [TOPIC]: {
      attempts: [
        { at: AT, score: 60, passed: false },
        { at: AT, score: 100, passed: true, total: 1, correctCount: 1, wrong: [] },
      ],
      best: 100,
      first: 60,
      passedAt: AT,
    },
  },
  exams: {
    [`subject:${SID}`]: {
      attempts: [
        { at: AT, score: 50, passed: false, total: 2, correctCount: 1, wrong: ['linux-service-hardening:q-effective'] },
      ],
      best: 50,
      first: 50,
    },
  },
  labs: {
    [LAB]: {
      startedAt: AT,
      session: 'clave/1',
      resets: 2,
      checks: { [activity]: { passed: true, message: 'ok', at: AT } },
      attempts: [
        {
          score: 33,
          passed: false,
          passedCount: 1,
          total: 6,
          results: [{ activityId: activity, title: 'T', passed: true }],
          finishedAt: AT,
        },
      ],
      bestScore: 33,
      completedAt: null,
      lastActivity: AT,
    },
  },
  favorites: { concepts: { cve: AT, 'ya-no-existe': AT } },
  lastActivity: { type: 'topic', subjectId: SID, topicId: 'linux-service-hardening', title: 'T', at: AT },
});

let api: TestApi;
let dir: string;
let report: Report;
interface Report {
  ok: boolean;
  originalsUntouched: boolean;
  users: { username: string; result: string; from: string; rows: Record<string, number> }[];
  issues: { path: string; reason: string }[];
}
const files = () =>
  Object.fromEntries(
    readdirSync(dir, { recursive: true, withFileTypes: true })
      .filter((e) => e.isFile())
      .map((e) => join(e.parentPath, e.name))
      .map((f) => [f, createHash('sha256').update(readFileSync(f)).digest('hex')]),
  );
const count = async (table: string) =>
  (await api.db.rows<{ n: number }>(`SELECT count(*)::int AS n FROM ${table}`))[0]!.n;

beforeAll(async () => {
  api = await startApi();
  const [activity] = await api.db.rows<{ slug: string }>('SELECT slug FROM lab_activities WHERE lab_id = $1 LIMIT 1', [
    LAB,
  ]);
  const doc = document(activity!.slug);

  dir = mkdtempSync(join(tmpdir(), 'cf-legacy-test-'));
  const write = (path: string, value: unknown) => {
    mkdirSync(dirname(join(dir, path)), { recursive: true });
    writeFileSync(join(dir, path), typeof value === 'string' ? value : JSON.stringify(value));
  };
  // Bea y una cuenta repetida, solo en los JSON; Ana, en SQLite y (con datos más viejos) en los JSON.
  write('accounts.json', {
    version: 1,
    profiles: [
      { id: ANA, username: 'ana', name: 'Nombre viejo', createdAt: AT, ...hash('otra') },
      { id: BEA, username: 'bea', name: 'Bea', createdAt: AT, ...hash('clave-de-bea-2') },
      { id: randomUuid(), username: 'bea', name: 'Doble', createdAt: AT, ...hash('x') },
      { id: randomUuid(), username: 'rara', name: 'Rara', createdAt: AT, salt: 'zz', hash: 'zz' },
    ],
    sessions: {},
  });
  write(`profiles/${BEA}/progress.json`, doc);
  write(`profiles/${HUERFANO}/progress.json`, doc);
  write('progress.json', doc);
  write('legacy-claim-code.txt', `${CODE}\n`);

  const db = new Database(join(dir, 'cyberforge.db'));
  db.exec(readFileSync(fileURLToPath(new URL('../fixtures/legacy-schema.sql', import.meta.url)), 'utf8'));
  const ana = hash('clave-de-ana-1');
  const run = (sql: string, ...args: unknown[]) => db.prepare(sql).run(...args);
  run(
    'INSERT INTO users VALUES (?, ?, ?, ?, ?, ?, 1)',
    ANA,
    'ana',
    `scrypt$16384$8$1$${ana.salt}$${ana.hash}`,
    AT,
    AT,
    AT,
  );
  run('INSERT INTO profiles VALUES (?, ?, ?, ?, ?, NULL)', ANA, ANA, 'Ana Pérez', AT, AT);
  run('INSERT INTO sessions VALUES (?, ?, ?, ?)', 'a'.repeat(64), ANA, AT, AT);
  run('INSERT INTO topic_progress VALUES (?, ?, ?, ?, ?, ?)', ANA, SID, 'linux-service-hardening', AT, AT, '{}');
  run('INSERT INTO topic_sections_read VALUES (?, ?, ?, ?, 0)', ANA, SID, 'linux-service-hardening', 'introduccion');
  run('INSERT INTO concept_favorites VALUES (?, ?, ?)', ANA, 'cve', AT);
  db.close();
}, 120_000);
afterAll(async () => {
  await api.close();
  rmSync(dir, { recursive: true, force: true });
});
const randomUuid = () => crypto.randomUUID();
const run = (...args: string[]) => cli(api.db.vars, args);

test('el simulacro informa de todo y no guarda nada', async () => {
  const before = files();
  const { code, output } = await run('legacy:import', '--source', dir, '--dry-run');
  expect([code, output]).toEqual([0, expect.stringContaining('simulacro')]);
  expect(output).not.toMatch(/scrypt\$|[a-f0-9]{128}/);
  expect(await count('users')).toBe(0);
  expect(await count('import_records')).toBe(0);
  expect(files()).toEqual(before);
});

test('la importación real lleva cada dato a su sitio y no toca los originales', async () => {
  const before = files();
  const file = join(dir, '..', `informe-${randomBytes(4).toString('hex')}.json`);
  const { code, output } = await run('legacy:import', '--source', dir, '--report', file);
  expect([output, code]).toEqual([expect.any(String), 0]);
  report = JSON.parse(readFileSync(file, 'utf8')) as Report;
  rmSync(file);
  expect(report).toMatchObject({ ok: true, originalsUntouched: true });
  expect(files()).toEqual(before);
  expect(report.users.map((u) => [u.username, u.from, u.result])).toEqual([
    ['ana', 'sqlite', 'importado'],
    ['bea', 'json', 'importado'],
  ]);
  expect(report.users[1]!.rows).toEqual({
    asignaturas_visitadas: 1,
    temas_visitados: 1,
    secciones_leidas: 1,
    ejercicios: 1,
    evaluaciones: 2,
    intentos_de_evaluacion: 3,
    laboratorios: 1,
    comprobaciones: 1,
    intentos_de_laboratorio: 1,
    favoritos: 1,
  });
  expect((await run('legacy:verify', '--source', dir)).code).toBe(0);
});

test('lo que no encaja queda apuntado con su valor original', async () => {
  const reasons = report.issues.map((i) => i.reason);
  for (const expected of [
    'Usuario duplicado',
    'Hash de contraseña con un formato desconocido',
    'Progreso sin ninguna cuenta asociada',
    'Campo desconocido',
    'Ese contenido ya no existe en el curso',
  ])
    expect(reasons).toContain(expected);
  const rows = await api.db.rows<{ payload: unknown }>("SELECT payload FROM import_issues WHERE path LIKE '%.nota'");
  expect(rows[0]!.payload).toBe('campo desconocido');
  // Ni siquiera ahí se guardan hashes.
  expect(JSON.stringify(await api.db.rows('SELECT * FROM import_issues'))).not.toMatch(/scrypt|"hash"|"salt"/);
});

test('repetirla no duplica nada ni pisa lo que se haya avanzado después', async () => {
  await api.db.owner.query('UPDATE exercise_progress SET attempts = 9 WHERE user_id = $1', [BEA]);
  const tables = ['users', 'section_reads', 'evaluation_attempts', 'lab_attempts', 'legacy_progress', 'import_issues'];
  const before = await Promise.all(tables.map(count));
  const { code, output } = await run('legacy:import', '--source', dir);
  expect(code).toBe(0);
  expect(output.match(/ya importado/g)!.length).toBeGreaterThanOrEqual(2);
  expect(await Promise.all(tables.map(count))).toEqual(before);
  expect(await api.db.rows('SELECT attempts FROM exercise_progress WHERE user_id = $1', [BEA])).toEqual([
    { attempts: 9 },
  ]);
  // La comprobación avisa de que ya no coincide con el origen.
  expect((await run('legacy:verify', '--source', dir)).output).toMatch(/difiere en/);
});

describe('después de migrar', () => {
  test('se entra con la contraseña de siempre, y pasa a Argon2id', async () => {
    const c = api.client();
    await c.login('ana', 'clave-de-ana-1');
    expect(c.id).toBe(ANA); // el mismo identificador: conserva su máquina de laboratorio
    const [row] = await api.db.rows<{ password_hash: string }>('SELECT password_hash FROM users WHERE id = $1', [ANA]);
    expect(row!.password_hash).toMatch(/^\$argon2id\$/);
    await c.login('ana', 'clave-de-ana-1');
    expect((await c.get('/auth/me')).body.name).toBe('Ana Pérez');
    expect((await c.get('/concepts')).body.favorites).toEqual(['cve']);
  });

  test('el progreso se ve igual que antes', async () => {
    const c = api.client();
    await c.login('bea', 'clave-de-bea-2');
    const { progress } = (await c.get(`/subjects/${SID}/topics/linux-service-hardening`).expect(200)).body;
    expect(progress).toMatchObject({
      sectionsReadIds: ['introduccion'],
      exercisesSolved: 1,
      exercisesWithSolution: 1,
      assessmentBest: 100,
      assessmentPassed: true,
    });
    expect((await c.get(`/subjects/${SID}/exam`)).body).toMatchObject({ best: 50, first: 50 });
  });

  test('el progreso sin dueño solo se entrega con su código, una vez', async () => {
    const register = (username: string, claimCode: string) =>
      api.client().post('/auth/register', { username, password: PASSWORD, claimCode });
    expect((await api.client().get('/auth/status')).body.legacyProgress).toBe(true);
    await register('intrusa', 'AAAA-BBBB-CCCC').expect(403);
    expect(await api.db.rows("SELECT 1 FROM users WHERE username = 'intrusa'")).toEqual([]);
    const both = await Promise.all([register('duena', CODE.toLowerCase()), register('rapida', CODE)]);
    expect(both.map((r) => r.status).sort()).toEqual([201, 403]);
    const winner = both.find((r) => r.status === 201)!.body;
    expect(winner.adoptedLegacy).toBe(true);
    expect(
      await api.db.rows('SELECT concept_id FROM concept_favorites WHERE user_id = $1', [winner.profile.id]),
    ).toEqual([{ concept_id: 'cve' }]);
    expect((await api.client().get('/auth/status')).body.legacyProgress).toBe(false);
  });
});

test('un origen vacío o dañado se rechaza con un mensaje claro y sin cambios', async () => {
  const empty = mkdtempSync(join(tmpdir(), 'cf-legacy-test-'));
  const before = await count('users');
  expect(await run('legacy:import', '--source', empty)).toMatchObject({
    code: 1,
    output: expect.stringContaining('no hay datos'),
  });
  writeFileSync(join(empty, 'accounts.json'), '{"profiles": [');
  expect(await run('legacy:import', '--source', empty)).toMatchObject({
    code: 1,
    output: expect.stringContaining('accounts.json no es un JSON válido'),
  });
  expect(await count('users')).toBe(before);
  rmSync(empty, { recursive: true });
});
