import { createHash } from 'node:crypto';
import { cp, mkdtemp, readdir, readFile, rm, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/**
 * Lectura de los datos de la versión anterior: la base SQLite
 * (cyberforge.db) y los JSON de los que partió. Los originales solo se leen
 * para copiarlos a un directorio temporal; todo el trabajo se hace ahí.
 */
export interface LegacyUser {
  id: string;
  username: string;
  name: string;
  /** Formato autodescriptivo scrypt$N$r$p$sal$hash. */
  passwordHash: string;
  active: boolean;
  createdAt: string;
  lastLoginAt: string | null;
  adoptedLegacyAt: string | null;
  /** Documento de progreso, tal y como lo entendía la versión anterior. */
  document: Record<string, unknown>;
  from: 'sqlite' | 'json';
}
export interface LegacyShared {
  contentSha256: string;
  document: unknown;
  claimCode: string | null;
  /** Ya reclamado en la versión anterior: se conserva, pero no se ofrece. */
  claimed: { userId: string | null; at: string } | null;
}
export interface LegacySource {
  files: { path: string; sha256: string; bytes: number }[];
  users: LegacyUser[];
  shared: LegacyShared[];
  /** Sesiones vigentes en origen: no se migran. */
  sessions: number;
  /** Inconsistencias encontradas en el propio origen. */
  problems: { path: string; reason: string; payload: unknown }[];
}

const USERNAME_RE = /^[a-z0-9][a-z0-9._-]{2,31}$/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
export const SCRYPT_HASH_RE = /^scrypt\$\d+\$\d+\$\d+\$[a-f0-9]+\$[a-f0-9]+$/;
const DB_FILE = 'cyberforge.db';

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => v !== null && typeof v === 'object' && !Array.isArray(v);
const obj = (v: unknown): Obj => (isObj(v) ? v : {});
const text = (v: unknown): string | null => (typeof v === 'string' && v ? v : null);

async function listFiles(root: string): Promise<string[]> {
  const names = await readdir(root);
  const top = names.filter((n) =>
    [DB_FILE, `${DB_FILE}-wal`, `${DB_FILE}-shm`, 'accounts.json', 'progress.json', 'legacy-claim-code.txt'].includes(
      n,
    ),
  );
  const profiles = names.includes('profiles')
    ? (await readdir(join(root, 'profiles'))).filter((n) => UUID_RE.test(n)).sort()
    : [];
  const progress = [];
  for (const id of profiles)
    if (await stat(join(root, 'profiles', id, 'progress.json')).catch(() => null))
      progress.push(`profiles/${id}/progress.json`);
  return [...top.sort(), ...progress];
}

export async function hashFiles(root: string): Promise<LegacySource['files']> {
  return Promise.all(
    (await listFiles(root)).map(async (path) => {
      const data = await readFile(join(root, path));
      return { path, sha256: createHash('sha256').update(data).digest('hex'), bytes: data.byteLength };
    }),
  );
}

export async function readLegacySource(root: string): Promise<LegacySource> {
  const files = await hashFiles(root);
  if (!files.length)
    throw new Error(`En ${root} no hay datos de CyberForge (cyberforge.db, accounts.json o progress.json).`);
  const copy = await mkdtemp(join(tmpdir(), 'cf-legacy-'));
  try {
    for (const f of files) await cp(join(root, f.path), join(copy, f.path));
    const source: LegacySource = { files, users: [], shared: [], sessions: 0, problems: [] };
    if (files.some((f) => f.path === DB_FILE)) await readSqlite(join(copy, DB_FILE), source);
    await readJsonFiles(copy, source);
    return source;
  } finally {
    await rm(copy, { recursive: true, force: true });
  }
}

/** Añade un usuario si es válido y no está repetido; si no, lo anota como problema. */
function addUser(source: LegacySource, user: LegacyUser, path: string): void {
  const payload = { ...user, passwordHash: undefined, document: user.document };
  const reason = !UUID_RE.test(user.id)
    ? 'Identificador no válido'
    : !USERNAME_RE.test(user.username)
      ? 'Nombre de usuario no válido'
      : !SCRYPT_HASH_RE.test(user.passwordHash)
        ? 'Hash de contraseña con un formato desconocido'
        : source.users.some((u) => u.username === user.username || u.id === user.id)
          ? 'Usuario duplicado'
          : null;
  if (reason) source.problems.push({ path, reason, payload });
  else source.users.push(user);
}

// ---------------------------------------------------------------- SQLite

type Row = Record<string, string | number | null>;

async function readSqlite(file: string, source: LegacySource): Promise<void> {
  const { default: Database } = await import('better-sqlite3');
  const db = new Database(file);
  try {
    const integrity = db.pragma('integrity_check', { simple: true });
    if (integrity !== 'ok') throw new Error(`La base SQLite de origen está dañada: ${String(integrity)}`);
    for (const violation of db.pragma('foreign_key_check') as unknown[])
      source.problems.push({
        path: `${DB_FILE}/foreign_key_check`,
        reason: 'Referencia rota en el origen',
        payload: violation,
      });

    const all = (sql: string, ...args: unknown[]) => db.prepare(sql).all(...args) as Row[];
    const profiles =
      all(`SELECT p.id, p.user_id, p.display_name, p.adopted_legacy_at, u.username, u.password_hash, u.is_active, u.created_at, u.last_login_at
                            FROM profiles p JOIN users u ON u.id = p.user_id ORDER BY p.created_at, p.id`);
    for (const p of profiles) {
      addUser(
        source,
        {
          // El identificador del perfil: de él depende la máquina de laboratorio.
          id: String(p.id),
          username: String(p.username),
          name: String(p.display_name),
          passwordHash: String(p.password_hash),
          active: p.is_active === 1,
          createdAt: String(p.created_at),
          lastLoginAt: text(p.last_login_at),
          adoptedLegacyAt: text(p.adopted_legacy_at),
          document: readDocument(all, String(p.id)),
          from: 'sqlite',
        },
        `${DB_FILE}/profiles/${String(p.id)}`,
      );
    }
    for (const u of all('SELECT id, username FROM users WHERE id NOT IN (SELECT user_id FROM profiles)')) {
      source.problems.push({ path: `${DB_FILE}/users/${String(u.id)}`, reason: 'Cuenta sin perfil', payload: u });
    }
    source.sessions = Number(all('SELECT COUNT(*) AS n FROM sessions')[0]!.n);
    for (const l of all('SELECT * FROM legacy_progress ORDER BY id')) {
      source.shared.push({
        contentSha256: String(l.content_sha256),
        document: JSON.parse(String(l.document)),
        claimCode: text(l.claim_code),
        claimed: l.claimed_at ? { userId: text(l.claimed_by_profile_id), at: String(l.claimed_at) } : null,
      });
    }
  } finally {
    db.close();
  }
}

/** Reconstruye el documento lógico de un perfil a partir de sus tablas. */
function readDocument(all: (sql: string, ...args: unknown[]) => Row[], profileId: string): Obj {
  const rows = (table: string, order = '') => all(`SELECT * FROM ${table} WHERE profile_id = ?${order}`, profileId);
  const parse = (v: unknown): unknown => (typeof v === 'string' ? JSON.parse(v) : undefined);
  /** Quita lo ausente y añade lo que el esquema anterior guardó en `extra`. */
  const record = (fields: Obj, r: Row): Obj => ({
    ...Object.fromEntries(Object.entries(fields).filter(([, v]) => v !== null && v !== undefined)),
    ...obj(parse(r.extra)),
  });
  const bool = (v: unknown) => (v === null ? undefined : v === 1);

  const state = rows('progress_state')[0];
  const { __favorites, ...topExtra } = obj(parse(state?.extra));
  const doc = { subjects: {}, topics: {}, exercises: {}, assessments: {}, exams: {}, labs: {}, ...topExtra } as Record<
    string,
    Obj
  >;

  for (const r of rows('subject_visits'))
    doc.subjects![String(r.subject_id)] = record({ firstVisit: r.first_visit, lastVisit: r.last_visit }, r);
  const sections: Record<string, string[]> = {};
  for (const r of rows('topic_sections_read', ' ORDER BY seq'))
    (sections[`${r.subject_id}/${r.topic_id}`] ??= []).push(String(r.section_id));
  for (const r of rows('topic_progress')) {
    const key = `${r.subject_id}/${r.topic_id}`;
    doc.topics![key] = record(
      { firstVisit: r.first_visit, lastVisit: r.last_visit, sectionsRead: sections[key] ?? [] },
      r,
    );
  }
  for (const r of rows('exercise_progress')) {
    const bucket = (doc.exercises![`${r.subject_id}/${r.topic_id}`] ??= {}) as Obj;
    bucket[String(r.exercise_id)] = record(
      {
        attempts: r.attempts,
        correct: r.correct === 1,
        lastResult: bool(r.last_result),
        lastAttempt: r.last_attempt,
        solvedAt: r.solved_at,
        solutionViewedAt: r.solution_viewed_at,
        solutionBeforeSolve: bool(r.solution_before_solve),
      },
      r,
    );
  }
  for (const r of rows('evaluations')) {
    const attempts = all('SELECT * FROM evaluation_attempts WHERE evaluation_id = ? ORDER BY seq', r.id).map((a) =>
      record(
        {
          at: a.at,
          score: a.score,
          passed: a.passed === 1,
          total: a.total,
          correctCount: a.correct_count,
          wrong: parse(a.wrong),
        },
        a,
      ),
    );
    doc[r.kind === 'exam' ? 'exams' : 'assessments']![String(r.scope_key)] = record(
      { attempts, best: r.best, first: r.first_score, passedAt: r.passed_at, pending: parse(r.pending) },
      r,
    );
  }
  for (const r of rows('lab_progress')) {
    const own = (table: string, order = '') =>
      all(`SELECT * FROM ${table} WHERE profile_id = ? AND lab_id = ?${order}`, profileId, r.lab_id);
    doc.labs![String(r.lab_id)] = {
      session: null,
      ...record(
        {
          startedAt: r.started_at,
          session: r.session,
          resets: r.resets,
          checks: Object.fromEntries(
            own('lab_checks').map((c) => [
              String(c.activity_id),
              record({ passed: c.passed === 1, message: c.message, at: c.checked_at }, c),
            ]),
          ),
          attempts: own('lab_attempts', ' ORDER BY seq').map((a) =>
            record(
              {
                finishedAt: a.finished_at,
                score: a.score,
                passed: a.passed === 1,
                passedCount: a.passed_count,
                total: a.total,
                results: parse(a.results),
              },
              a,
            ),
          ),
          bestScore: r.best_score,
          completedAt: r.completed_at,
          lastActivity: r.last_activity,
        },
        r,
      ),
    };
  }
  doc.favorites = {
    ...obj(__favorites),
    concepts: Object.fromEntries(rows('concept_favorites').map((f) => [String(f.concept_id), f.favorited_at])),
  };
  const last = parse(state?.last_activity);
  if (isObj(last)) doc.lastActivity = last;
  return doc;
}

// ------------------------------------------------------------------ JSON

async function readJson(root: string, path: string): Promise<unknown> {
  const raw = await readFile(join(root, path), 'utf8').catch(() => null);
  if (raw === null) return undefined;
  try {
    return JSON.parse(raw);
  } catch (err) {
    throw new Error(`${path} no es un JSON válido: ${(err as Error).message}`, { cause: err });
  }
}

/**
 * Completa con los JSON lo que no esté en SQLite (instalaciones que nunca
 * llegaron a usarla). Si un perfil está en los dos sitios manda SQLite, que es
 * donde la aplicación escribía desde que lo importó.
 */
async function readJsonFiles(root: string, source: LegacySource): Promise<void> {
  const accounts = await readJson(root, 'accounts.json');
  if (accounts !== undefined && !isObj(accounts)) throw new Error('accounts.json no tiene el formato esperado.');
  const profiles = Array.isArray(obj(accounts).profiles) ? (obj(accounts).profiles as unknown[]) : [];
  for (const [i, value] of profiles.entries()) {
    const p = obj(value);
    const id = String(p.id);
    if (source.users.some((u) => u.id === id)) continue;
    addUser(
      source,
      {
        id,
        username: String(p.username),
        name: text(p.name) ?? String(p.username),
        passwordHash: `scrypt$16384$8$1$${String(p.salt)}$${String(p.hash)}`,
        active: true,
        createdAt: text(p.createdAt) ?? new Date().toISOString(),
        lastLoginAt: null,
        adoptedLegacyAt: text(p.adoptedLegacyAt),
        document: UUID_RE.test(id) ? obj(await readJson(root, `profiles/${id}/progress.json`)) : {},
        from: 'json',
      },
      `accounts.json/profiles/${i}`,
    );
  }
  if (!source.users.some((u) => u.from === 'sqlite')) source.sessions = Object.keys(obj(obj(accounts).sessions)).length;
  for (const { path } of source.files) {
    const id = /^profiles\/([^/]+)\//.exec(path)?.[1];
    if (id && !source.users.some((u) => u.id === id))
      source.problems.push({
        path,
        reason: 'Progreso sin ninguna cuenta asociada',
        payload: await readJson(root, path),
      });
  }

  const shared = source.files.find((f) => f.path === 'progress.json');
  if (shared && !source.shared.some((s) => s.contentSha256 === shared.sha256)) {
    const document = await readJson(root, 'progress.json');
    if (source.shared.some((s) => !s.claimed)) {
      source.problems.push({
        path: 'progress.json',
        reason: 'Difiere del progreso anterior que ya está pendiente de reclamar',
        payload: document,
      });
    } else {
      const code = (await readFile(join(root, 'legacy-claim-code.txt'), 'utf8').catch(() => '')).trim();
      source.shared.push({
        contentSha256: shared.sha256,
        document,
        claimCode: /^[A-Z0-9]{4}(-[A-Z0-9]{4}){2}$/.test(code) ? code : null,
        claimed: null,
      });
    }
  }
}
