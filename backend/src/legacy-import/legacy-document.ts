import type { AttemptStatus, EvaluationKind, Prisma } from '../generated/prisma/client.js';

/**
 * Traducción del documento de progreso de la versión anterior a filas del
 * modelo relacional. Es una función pura: no toca la base de datos. Todo lo
 * que no encaja (contenido que ya no existe, campos desconocidos, valores no
 * válidos) sale como incidencia con su valor original; nada se pierde en
 * silencio.
 */

/** Identificadores que existen en el catálogo (incluido lo archivado). */
export interface KnownIds {
  subjects: Set<string>;
  units: Set<string>;
  topics: Set<string>;
  sections: Set<string>;
  exercises: Set<string>;
  questions: Set<string>;
  labs: Set<string>;
  activities: Set<string>;
  concepts: Set<string>;
}

export interface Issue {
  path: string;
  reason: string;
  payload: Prisma.InputJsonValue;
}
export interface AttemptQuestionRow {
  questionId: string;
  position: number;
  optionOrder: number[];
  correct: boolean | null;
}
export interface EvaluationAttemptRow {
  status: AttemptStatus;
  createdAt: Date | null;
  submittedAt: Date | null;
  score: number | null;
  passed: boolean | null;
  total: number | null;
  correctCount: number | null;
  questions: AttemptQuestionRow[];
}
export interface ProgressRows {
  subjectVisits: { subjectId: string; firstVisitAt: Date | null; lastVisitAt: Date | null }[];
  topicProgress: { topicId: string; firstVisitAt: Date | null; lastVisitAt: Date | null }[];
  sectionReads: { sectionId: string }[];
  exercises: {
    exerciseId: string;
    attempts: number;
    solved: boolean;
    lastResult: boolean | null;
    lastAttemptAt: Date | null;
    solvedAt: Date | null;
    solutionViewedAt: Date | null;
    solutionBeforeSolve: boolean;
  }[];
  evaluations: {
    kind: EvaluationKind;
    scopeKey: string;
    subjectId: string;
    unitId: string | null;
    topicId: string | null;
    bestScore: number | null;
    firstScore: number | null;
    passedAt: Date | null;
    attempts: EvaluationAttemptRow[];
  }[];
  labs: {
    labId: string;
    startedAt: Date | null;
    machineSession: string | null;
    resets: number;
    bestScore: number | null;
    completedAt: Date | null;
    lastActivityAt: Date | null;
    checks: { activityId: string; passed: boolean; message: string | null; checkedAt: Date | null }[];
    attempts: {
      finishedAt: Date | null;
      score: number;
      passed: boolean;
      passedCount: number;
      total: number;
      results: { activityId: string; position: number; title: string; passed: boolean; message: string | null }[];
    }[];
  }[];
  favorites: { conceptId: string; favoritedAt: Date }[];
  lastActivity: { topicId: string | null; labId: string | null; at: Date } | null;
}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => v !== null && typeof v === 'object' && !Array.isArray(v);
const obj = (v: unknown): Obj => (isObj(v) ? v : {});
const arr = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
const json = (v: unknown) => (v === undefined ? null : JSON.parse(JSON.stringify(v))) as Prisma.InputJsonValue;

/** Como el `migrate` anterior: completa los documentos de versiones antiguas. */
export function upgradeLegacyDocument(raw: unknown): Obj {
  const doc: Obj = { ...obj(raw) };
  doc.labs = Object.fromEntries(
    // La v1 no tenía sesiones de laboratorio: sus comprobaciones no se pueden atar a una máquina.
    Object.entries(obj(doc.labs)).map(([id, lab]) => [
      id,
      isObj(lab) && !('session' in lab) ? { ...lab, session: null, checks: {} } : lab,
    ]),
  );
  return doc;
}

const TOP = [
  'version',
  'profile',
  'subjects',
  'topics',
  'exercises',
  'assessments',
  'exams',
  'labs',
  'favorites',
  'lastActivity',
];

export function mapLegacyDocument(
  raw: unknown,
  known: KnownIds,
): { rows: ProgressRows; issues: Issue[]; sourceItems: number } {
  const doc = upgradeLegacyDocument(raw);
  const issues: Issue[] = [];
  let sourceItems = 0;
  const issue = (path: string, reason: string, payload: unknown) =>
    void issues.push({ path: path.slice(0, 400), reason, payload: json(payload) });

  const gone = 'Ese contenido ya no existe en el curso';
  /** Avisa de los campos que el modelo nuevo no conoce. */
  const unknownFields = (path: string, o: Obj, fields: string[]) => {
    for (const [k, v] of Object.entries(o)) if (!fields.includes(k)) issue(`${path}.${k}`, 'Campo desconocido', v);
  };
  const date = (path: string, v: unknown): Date | null => {
    if (v === undefined || v === null) return null;
    const d = typeof v === 'string' ? new Date(v) : new Date(NaN);
    if (!Number.isNaN(d.getTime())) return d;
    issue(path, 'Fecha no válida', v);
    return null;
  };
  const int = (path: string, v: unknown, max = Number.MAX_SAFE_INTEGER): number | null => {
    if (v === undefined || v === null) return null;
    if (typeof v === 'number' && Number.isFinite(v) && v >= 0 && Math.round(v) <= max) return Math.round(v);
    issue(path, 'Número no válido', v);
    return null;
  };
  /** Recorre un mapa del documento contando sus elementos y apartando los que no son objetos. */
  const each = (path: string, map: unknown, fn: (id: string, value: Obj, path: string) => void) => {
    for (const [id, value] of Object.entries(obj(map))) {
      sourceItems += 1;
      const at = `${path}.${id}`;
      if (isObj(value)) fn(id, value, at);
      else issue(at, 'Registro con un formato inesperado', value);
    }
  };

  unknownFields('$', doc, TOP);
  const rows: ProgressRows = {
    subjectVisits: [],
    topicProgress: [],
    sectionReads: [],
    exercises: [],
    evaluations: [],
    labs: [],
    favorites: [],
    lastActivity: null,
  };

  each('subjects', doc.subjects, (subjectId, s, path) => {
    if (!known.subjects.has(subjectId)) return issue(path, gone, s);
    unknownFields(path, s, ['firstVisit', 'lastVisit']);
    rows.subjectVisits.push({
      subjectId,
      firstVisitAt: date(`${path}.firstVisit`, s.firstVisit),
      lastVisitAt: date(`${path}.lastVisit`, s.lastVisit),
    });
  });

  each('topics', doc.topics, (topicId, t, path) => {
    if (!known.topics.has(topicId)) return issue(path, gone, t);
    unknownFields(path, t, ['firstVisit', 'lastVisit', 'sectionsRead']);
    rows.topicProgress.push({
      topicId,
      firstVisitAt: date(`${path}.firstVisit`, t.firstVisit),
      lastVisitAt: date(`${path}.lastVisit`, t.lastVisit),
    });
    for (const section of new Set(arr(t.sectionsRead))) {
      sourceItems += 1;
      const sectionId = `${topicId}#${String(section)}`;
      if (known.sections.has(sectionId)) rows.sectionReads.push({ sectionId });
      else issue(`${path}.sectionsRead.${String(section)}`, gone, section);
    }
  });

  for (const [topicId, bucket] of Object.entries(obj(doc.exercises))) {
    each(`exercises.${topicId}`, bucket, (slug, e, path) => {
      const exerciseId = `${topicId}:${slug}`;
      if (!known.exercises.has(exerciseId)) return issue(path, gone, e);
      unknownFields(path, e, [
        'attempts',
        'correct',
        'lastResult',
        'lastAttempt',
        'solvedAt',
        'solutionViewedAt',
        'solutionBeforeSolve',
      ]);
      rows.exercises.push({
        exerciseId,
        attempts: int(`${path}.attempts`, e.attempts) ?? 0,
        solved: e.correct === true,
        lastResult: typeof e.lastResult === 'boolean' ? e.lastResult : null,
        lastAttemptAt: date(`${path}.lastAttempt`, e.lastAttempt),
        solvedAt: date(`${path}.solvedAt`, e.solvedAt),
        solutionViewedAt: date(`${path}.solutionViewedAt`, e.solutionViewedAt),
        solutionBeforeSolve: e.solutionBeforeSolve === true,
      });
    });
  }

  const scopeOf = (
    scopeKey: string,
    isExam: boolean,
  ): { kind: EvaluationKind; subjectId: string; unitId: string | null; topicId: string | null } | null => {
    if (!isExam)
      return known.topics.has(scopeKey)
        ? { kind: 'TOPIC', subjectId: scopeKey.split('/')[0]!, unitId: null, topicId: scopeKey }
        : null;
    const [prefix, id = ''] = [scopeKey.slice(0, scopeKey.indexOf(':')), scopeKey.slice(scopeKey.indexOf(':') + 1)];
    if (prefix === 'unit' && known.units.has(id))
      return { kind: 'UNIT', subjectId: id.split('/')[0]!, unitId: id, topicId: null };
    if (prefix === 'subject' && known.subjects.has(id))
      return { kind: 'SUBJECT', subjectId: id, unitId: null, topicId: null };
    return null;
  };

  for (const [name, isExam] of [
    ['assessments', false],
    ['exams', true],
  ] as const) {
    each(name, doc[name], (scopeKey, e, path) => {
      const scope = scopeOf(scopeKey, isExam);
      if (!scope) return issue(path, gone, e);
      unknownFields(path, e, ['attempts', 'best', 'first', 'passedAt', 'pending']);
      const question = (key: unknown, at: string): string | null => {
        // Clave pública de la pregunta: '<tema>:<pregunta>'.
        const id = `${scope.subjectId}/${String(key)}`;
        if (known.questions.has(id)) return id;
        issue(at, gone, key);
        return null;
      };
      const attempts: EvaluationAttemptRow[] = [];
      arr(e.attempts).forEach((value, i) => {
        sourceItems += 1;
        const at = `${path}.attempts.${i}`;
        const a = obj(value);
        const score = int(`${at}.score`, a.score, 100);
        if (!isObj(value) || score === null) return issue(at, 'Intento sin nota válida', value);
        unknownFields(at, a, ['at', 'score', 'passed', 'total', 'correctCount', 'wrong']);
        attempts.push({
          status: 'SUBMITTED',
          createdAt: null,
          submittedAt: date(`${at}.at`, a.at),
          score,
          passed: a.passed === true,
          total: int(`${at}.total`, a.total),
          correctCount: int(`${at}.correctCount`, a.correctCount),
          // Solo constan las falladas: es lo único que guardaba la versión anterior.
          questions: [...new Set(arr(a.wrong))]
            .map((key) => question(key, `${at}.wrong.${String(key)}`))
            .filter((id) => id !== null)
            .map((questionId, position) => ({ questionId, position, optionOrder: [], correct: false })),
        });
      });
      if (isObj(e.pending)) {
        sourceItems += 1;
        const at = `${path}.pending`;
        const p = e.pending;
        unknownFields(at, p, ['id', 'createdAt', 'questions', 'perms', 'bankSize']);
        const perms = obj(p.perms);
        attempts.push({
          status: 'PENDING',
          createdAt: date(`${at}.createdAt`, p.createdAt),
          submittedAt: null,
          score: null,
          passed: null,
          total: null,
          correctCount: null,
          questions: [...new Set(arr(p.questions))]
            .map((key) => ({
              questionId: question(key, `${at}.questions.${String(key)}`),
              optionOrder: arr(perms[String(key)]).filter((n) => Number.isInteger(n)) as number[],
            }))
            .filter((q): q is { questionId: string; optionOrder: number[] } => q.questionId !== null)
            .map((q, position) => ({ ...q, position, correct: null })),
        });
      }
      rows.evaluations.push({
        ...scope,
        scopeKey,
        bestScore: int(`${path}.best`, e.best, 100),
        firstScore: int(`${path}.first`, e.first, 100),
        passedAt: date(`${path}.passedAt`, e.passedAt),
        attempts,
      });
    });
  }

  each('labs', doc.labs, (labId, l, path) => {
    if (!known.labs.has(labId)) return issue(path, gone, l);
    unknownFields(path, l, [
      'startedAt',
      'session',
      'resets',
      'checks',
      'attempts',
      'bestScore',
      'completedAt',
      'lastActivity',
    ]);
    const lab: ProgressRows['labs'][number] = {
      labId,
      startedAt: date(`${path}.startedAt`, l.startedAt),
      machineSession: typeof l.session === 'string' ? l.session.slice(0, 120) : null,
      resets: int(`${path}.resets`, l.resets) ?? 0,
      bestScore: int(`${path}.bestScore`, l.bestScore, 100),
      completedAt: date(`${path}.completedAt`, l.completedAt),
      lastActivityAt: date(`${path}.lastActivity`, l.lastActivity),
      checks: [],
      attempts: [],
    };
    each(`${path}.checks`, l.checks, (slug, c, at) => {
      const activityId = `${labId}:${slug}`;
      if (!known.activities.has(activityId)) return issue(at, gone, c);
      unknownFields(at, c, ['passed', 'message', 'at']);
      lab.checks.push({
        activityId,
        passed: c.passed === true,
        message: typeof c.message === 'string' ? c.message : null,
        checkedAt: date(`${at}.at`, c.at),
      });
    });
    arr(l.attempts).forEach((value, i) => {
      sourceItems += 1;
      const at = `${path}.attempts.${i}`;
      const a = obj(value);
      const score = int(`${at}.score`, a.score, 100);
      if (!isObj(value) || score === null) return issue(at, 'Intento sin nota válida', value);
      unknownFields(at, a, ['finishedAt', 'score', 'passed', 'passedCount', 'total', 'results']);
      const results = arr(a.results).filter(isObj);
      const kept: ProgressRows['labs'][number]['attempts'][number]['results'] = [];
      results.forEach((r, j) => {
        const activityId = `${labId}:${String(r.activityId)}`;
        if (!known.activities.has(activityId) || kept.some((k) => k.activityId === activityId))
          return issue(`${at}.results.${j}`, gone, r);
        unknownFields(`${at}.results.${j}`, r, ['activityId', 'title', 'passed', 'message']);
        kept.push({
          activityId,
          position: kept.length,
          title: typeof r.title === 'string' ? r.title : '',
          passed: r.passed === true,
          message: typeof r.message === 'string' ? r.message : null,
        });
      });
      lab.attempts.push({
        finishedAt: date(`${at}.finishedAt`, a.finishedAt),
        score,
        passed: a.passed === true,
        passedCount: int(`${at}.passedCount`, a.passedCount) ?? results.filter((r) => r.passed === true).length,
        total: int(`${at}.total`, a.total) ?? results.length,
        results: kept,
      });
    });
    rows.labs.push(lab);
  });

  const favorites = obj(doc.favorites);
  unknownFields('favorites', favorites, ['concepts']);
  for (const [conceptId, at] of Object.entries(obj(favorites.concepts))) {
    sourceItems += 1;
    const path = `favorites.concepts.${conceptId}`;
    const favoritedAt = date(path, at);
    if (!known.concepts.has(conceptId)) issue(path, gone, at);
    else if (favoritedAt) rows.favorites.push({ conceptId, favoritedAt });
  }

  if (isObj(doc.lastActivity)) {
    const a = doc.lastActivity;
    const at = date('lastActivity.at', a.at);
    const topicId = a.type === 'topic' ? `${String(a.subjectId)}/${String(a.topicId)}` : null;
    const labId = a.type === 'lab' ? String(a.labId) : null;
    const exists = topicId ? known.topics.has(topicId) : labId ? known.labs.has(labId) : false;
    if (at && exists) rows.lastActivity = { topicId, labId, at };
    else issue('lastActivity', gone, a);
  }
  return { rows, issues, sourceItems };
}

/** Recuento de filas, para los informes y la comprobación. */
export const countRows = (r: ProgressRows): Record<string, number> => ({
  asignaturas_visitadas: r.subjectVisits.length,
  temas_visitados: r.topicProgress.length,
  secciones_leidas: r.sectionReads.length,
  ejercicios: r.exercises.length,
  evaluaciones: r.evaluations.length,
  intentos_de_evaluacion: r.evaluations.reduce((n, e) => n + e.attempts.length, 0),
  laboratorios: r.labs.length,
  comprobaciones: r.labs.reduce((n, l) => n + l.checks.length, 0),
  intentos_de_laboratorio: r.labs.reduce((n, l) => n + l.attempts.length, 0),
  favoritos: r.favorites.length,
});
