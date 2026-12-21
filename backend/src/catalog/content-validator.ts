import { type ContentBundle, ID_RE, type RawConcept, topicKey } from './content-bundle.js';
import { validateMoves } from './content-moves.js';
import { DIFFICULTIES, type Question, QUESTION_TYPES } from './questions.js';

const ORIGINS = new Set(['autoevaluacion', 'examen', 'tarea', 'caso', 'cyberforge']);
const TOPIC_REF_RE = /^([a-z0-9][a-z0-9-]{0,63})\/([a-z0-9][a-z0-9-]{0,63})(?:#([a-z0-9][a-z0-9-]{0,63}))?$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
/** Límites que mantienen una ficha como ficha (la explicación larga vive en el tema). */
const CONCEPT_LIMITS = { definition: 320, explanation: 900, importance: 400, howItWorks: 1200, risks: 700 } as const;
const CONCEPT_LISTS = ['examples', 'advantages', 'limitations', 'tools'] as const;

export interface TopicRef {
  subjectId: string;
  topicId: string;
  sectionId: string | null;
}
export function parseTopicRef(ref: string): TopicRef | null {
  const m = TOPIC_REF_RE.exec(ref);
  return m ? { subjectId: m[1]!, topicId: m[2]!, sectionId: m[3] ?? null } : null;
}

const isList = (v: unknown, min: number, max = Infinity): v is unknown[] =>
  Array.isArray(v) && v.length >= min && v.length <= max;
const normalize = (s: string) =>
  s
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '');

/**
 * Comprueba que el contenido es publicable: identificadores, referencias,
 * preguntas bien formadas y biblioteca coherente. Devuelve la lista de
 * problemas (vacía si todo está bien). Se ejecuta antes de cada publicación y
 * en CI: un error deja en servicio la revisión anterior.
 */
export function validateContent(bundle: ContentBundle): string[] {
  const problems: string[] = [];
  const fail = (where: string, what: string): void => void problems.push(`${where}: ${what}`);
  const unique = (ids: string[], where: string) => {
    const seen = new Set<string>();
    for (const id of ids) {
      if (!ID_RE.test(id ?? '')) fail(where, `identificador inválido «${id}»`);
      if (seen.has(id)) fail(where, `identificador repetido «${id}»`);
      seen.add(id);
    }
  };

  const modules = new Set(bundle.curriculum.map((m) => m.codigo));
  const criteria = new Set(
    bundle.curriculum.flatMap((m) => m.ra.flatMap((r) => r.ce.map((c) => `${m.codigo}-${r.id}-${c.id}`))),
  );
  const checkCriteria = (ce: string[] | undefined, where: string) => {
    for (const id of ce ?? []) if (!criteria.has(id)) fail(where, `criterio de evaluación inexistente «${id}»`);
    if (new Set(ce).size !== (ce?.length ?? 0)) fail(where, 'criterio de evaluación repetido');
  };

  const conceptIds = new Set(bundle.categories.flatMap((c) => c.concepts.map((x) => x.id)));
  const validateQuestion = (q: Question, where: string, nested = false): void => {
    if (!QUESTION_TYPES.includes(q.type)) return fail(where, `tipo de pregunta desconocido «${String(q.type)}»`);
    if (!q.prompt) fail(where, 'falta prompt');
    if (q.origin !== undefined && !ORIGINS.has(q.origin)) fail(where, `origin desconocido «${q.origin}»`);
    if (q.difficulty !== undefined && !DIFFICULTIES.includes(q.difficulty))
      fail(where, `dificultad desconocida «${String(q.difficulty)}»`);
    for (const c of q.concepts ?? []) if (!conceptIds.has(c)) fail(where, `concepto inexistente «${c}»`);
    const inRange = (i: unknown, n: number) => Number.isInteger(i) && (i as number) >= 0 && (i as number) < n;
    switch (q.type) {
      case 'choice':
        if (!isList(q.options, 2) || !inRange(q.answer, q.options.length)) fail(where, 'answer fuera de rango');
        break;
      case 'multi':
        if (!isList(q.options, 2) || !isList(q.answer, 1) || !q.answer.every((i) => inRange(i, q.options.length)))
          fail(where, 'answer fuera de rango');
        break;
      case 'input': {
        if (!isList(q.answer?.patterns, 1)) return fail(where, 'faltan patrones');
        let patterns: RegExp[];
        try {
          patterns = q.answer.patterns.map((p) => new RegExp(`^(?:${p})$`, 'i'));
        } catch (err) {
          return fail(where, `patrón inválido (${(err as Error).message})`);
        }
        if (q.accepted && !patterns.some((p) => p.test(q.accepted!)))
          fail(where, "'accepted' no encaja con los patrones");
        break;
      }
      case 'order':
        if (!isList(q.items, 3, 10)) return fail(where, "'items' debe tener entre 3 y 10 pasos");
        if (new Set(q.items).size !== q.items.length) fail(where, 'pasos repetidos');
        break;
      case 'match': {
        if (!isList(q.pairs, 3, 10) || !q.pairs.every((p) => Array.isArray(p) && p.length === 2 && p[0] && p[1])) {
          return fail(where, "'pairs' debe tener entre 3 y 10 parejas completas");
        }
        const rights = [...q.pairs.map((p) => p[1]), ...(q.distractors ?? [])];
        if (new Set(rights).size !== rights.length) fail(where, 'opciones de la derecha repetidas');
        if (new Set(q.pairs.map((p) => p[0])).size !== q.pairs.length)
          fail(where, 'elementos de la izquierda repetidos');
        break;
      }
      case 'case':
        if (nested) return fail(where, 'un caso no puede anidar otro');
        for (const k of ['title', 'objective', 'context', 'instructions', 'expected', 'solution'] as const)
          if (!q[k]) fail(where, `falta ${k}`);
        if (!isList(q.criteria, 1)) fail(where, 'faltan criterios de corrección');
        if (!isList(q.questions, 1)) return fail(where, 'el caso no tiene comprobaciones');
        unique(
          q.questions.map((x) => x.id),
          where,
        );
        for (const x of q.questions) validateQuestion(x, `${where}/${x.id}`, true);
        break;
    }
  };

  // Asignaturas y unidades
  if (!bundle.subjects.length) fail('contenido', 'no hay ninguna asignatura');
  const unitIds = new Set<string>();
  for (const s of bundle.subjects) {
    if (!s.title || !s.description || !s.icon) fail(s.id, 'faltan title, description o icon');
    if (s.code !== undefined && !modules.has(s.code)) fail(s.id, `módulo inexistente en el currículo «${s.code}»`);
    unique(
      s.units.map((u) => u.id),
      `${s.id} (unidades)`,
    );
    for (const u of s.units) {
      unitIds.add(`${s.id}/${u.id}`);
      if (!u.code || !u.title || !Number.isInteger(u.number)) fail(`${s.id}/${u.id}`, 'faltan code, title o number');
    }
  }

  // Temas
  const labIds = new Set(bundle.labs.map((l) => l.id));
  const sections = new Map<string, Set<string>>();
  for (const t of bundle.topics) {
    const where = topicKey(t.subjectId, t.id);
    sections.set(where, new Set(t.sections.map((s) => s.id)));
    if (!t.title || !t.level || !t.summary) fail(where, 'faltan title, level o summary');
    if (t.unit !== undefined && !unitIds.has(`${t.subjectId}/${t.unit}`)) fail(where, `unidad inexistente «${t.unit}»`);
    unique(
      t.sections.map((s) => s.id),
      `${where} (secciones)`,
    );
    for (const s of t.sections) if (s.markdown.trim().length < 100) fail(`${where}#${s.id}`, 'sección vacía');
    const questions = [...t.exercises, ...(t.assessment?.questions ?? [])];
    unique(
      questions.map((q) => q.id),
      `${where} (ejercicios y preguntas)`,
    );
    for (const q of questions) {
      validateQuestion(q, `${where}/${q.id}`);
      checkCriteria(q.ce, `${where}/${q.id}`);
    }
    if (t.assessment) {
      const { passScore, size, questions: bank } = t.assessment;
      if (!Number.isInteger(passScore) || passScore < 0 || passScore > 100)
        fail(where, 'passScore debe estar entre 0 y 100');
      if (size !== undefined && (!Number.isInteger(size) || size < 1)) fail(where, 'size debe ser un entero positivo');
      if (!bank.length) fail(where, 'la evaluación no tiene preguntas');
    }
    for (const l of t.labs) if (!labIds.has(l)) fail(where, `laboratorio inexistente «${l}»`);
    checkCriteria(t.ce, where);
  }

  // Laboratorios
  for (const l of bundle.labs) {
    const where = `laboratorio ${l.id}`;
    if (!l.title || !l.summary || !l.level) fail(where, 'faltan title, summary o level');
    if (!sections.has(topicKey(l.subjectId, l.topicId))) fail(where, `tema inexistente «${l.subjectId}/${l.topicId}»`);
    for (const k of ['os', 'user', 'software', 'network', 'resources'])
      if (!l.environment[k]) fail(where, `environment.${k} sin declarar`);
    if (!l.activities.length) fail(where, 'no tiene actividades');
    unique(
      l.activities.map((a) => a.id),
      `${where} (actividades)`,
    );
    for (const a of l.activities) {
      if (!ID_RE.test(a.check)) fail(`${where}/${a.id}`, `nombre de comprobación inválido «${a.check}»`);
      if (!a.title || !a.description) fail(`${where}/${a.id}`, 'faltan title o description');
      checkCriteria(a.ce, `${where}/${a.id}`);
    }
    checkCriteria(l.ce, where);
  }

  validateLibrary(bundle, sections, fail);
  problems.push(...validateMoves(bundle));
  return problems;
}

function validateLibrary(
  bundle: ContentBundle,
  sections: Map<string, Set<string>>,
  fail: (where: string, what: string) => void,
): void {
  const { library, categories } = bundle;
  const levels = new Set(library.levels);
  const sources = new Set(library.sources);
  const all: (RawConcept & { category: string })[] = categories.flatMap((c) =>
    c.concepts.map((x) => ({ ...x, category: c.id })),
  );
  const ids = new Set(all.map((c) => c.id));
  const seen = new Set<string>();
  const labels = new Map<string, string>();

  for (const c of categories) {
    for (const k of ['title', 'description', 'icon'] as const) if (!c[k]) fail(`categoría ${c.id}`, `falta "${k}"`);
    if (!c.concepts.length) fail(`categoría ${c.id}`, 'no tiene conceptos');
  }
  for (const c of all) {
    const where = `concepto ${c.id || '(sin id)'} (${c.category})`;
    if (!ID_RE.test(c.id)) fail(where, 'id inválido');
    if (seen.has(c.id)) fail(where, 'id duplicado');
    seen.add(c.id);
    if (!c.name) fail(where, 'falta "name"');
    if (!c.definition) fail(where, 'falta "definition"');
    if (!levels.has(c.level)) fail(where, `nivel "${c.level}" no está en library.json`);
    for (const [field, max] of Object.entries(CONCEPT_LIMITS) as [keyof typeof CONCEPT_LIMITS, number][]) {
      if ((c[field]?.length ?? 0) > max) fail(where, `"${field}" supera ${max} caracteres`);
    }
    if (c.explanation && normalize(c.explanation) === normalize(c.definition))
      fail(where, 'la explicación repite la definición');
    for (const f of CONCEPT_LISTS) {
      if (!Array.isArray(c[f]) || c[f].some((x) => typeof x !== 'string' || !x.trim() || x.length > 300)) {
        fail(where, `"${f}" debe ser una lista de frases (máx. 300 caracteres)`);
      }
    }
    if (!DATE_RE.test(c.added)) fail(where, 'fecha "added" inválida');
    if (!sources.has(c.source)) fail(where, `fuente "${c.source}" no declarada en library.json`);
    if (!c.origin.length) fail(where, 'sin procedencia ("origin")');

    // Nombres, siglas y alias identifican un único concepto.
    for (const label of [c.name, c.acronym, ...c.aliases].filter((x): x is string => Boolean(x))) {
      const key = normalize(label);
      const owner = labels.get(key);
      if (owner && owner !== c.id) fail(where, `«${label}» ya identifica a ${owner}`);
      else labels.set(key, c.id);
    }
    if (c.related.includes(c.id)) fail(where, 'se relaciona consigo mismo');
    if (new Set(c.related).size !== c.related.length) fail(where, 'relacionado repetido');
    for (const r of c.related) if (!ids.has(r)) fail(where, `relacionado inexistente "${r}"`);

    if (!c.topics.length) fail(where, 'no enlaza con ningún tema');
    for (const ref of c.topics) {
      const t = parseTopicRef(ref);
      if (!t) {
        fail(where, `referencia de tema mal formada "${ref}"`);
        continue;
      }
      const secs = sections.get(topicKey(t.subjectId, t.topicId));
      if (!secs) fail(where, `tema inexistente ${t.subjectId}/${t.topicId}`);
      else if (t.sectionId && !secs.has(t.sectionId)) fail(where, `sección inexistente ${ref}`);
    }
  }
}
