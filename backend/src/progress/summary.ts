import type { LabSummary, SubjectView, TopicSummary, UnitView } from '../catalog/catalog.js';
import type { LabAttemptRecord, ProgressDocument } from './progress-document.js';

/**
 * Deriva estados y porcentajes del progreso real y del catálogo. Funciones
 * puras: el documento siempre llega como argumento.
 *
 * Tema: todos los bloques son obligatorios y pesan lo mismo.
 *   Teoría        secciones marcadas como leídas / secciones
 *   Ejercicios    resueltos / total; el resuelto tras abrir su solución cuenta la mitad
 *   Evaluación    1 si se ha aprobado, si no 0
 *   Laboratorio   1 si está completado; si no, comprobaciones verificadas / actividades
 *   Abrir un tema se anota como visita, nunca como progreso.
 * Unidad: media de sus temas; sin temas publicados está «unavailable».
 * Asignatura: `percent` se mide contra el módulo ENTERO (una unidad sin
 *   contenido cuenta 0); `publishedPercent`, solo contra lo publicado. Con
 *   unidades pendientes nunca está «completed».
 * Total: ponderado por las horas de cada módulo (RD 479/2020).
 * Laboratorio: completado solo si una evaluación final verificó a la vez
 *   todas las actividades contra la máquina real.
 */
export type Status = 'not-started' | 'in-progress' | 'completed' | 'unavailable';
export type LabIndex = Pick<Map<string, { summary: LabSummary }>, 'get'>;

const ratio = (done: number, total: number) => (total > 0 ? Math.min(done, total) / total : 0);
const pct = (r: number) => Math.round(r * 100);
const average = (values: number[]) => Math.round(values.reduce((a, v) => a + v, 0) / values.length);

export interface LabStatusView {
  status: Status;
  started: boolean;
  completed: boolean;
  checksPassed: number;
  activityCount: number;
  attempts: number;
  lastAttempt: LabAttemptRecord | null;
  bestScore: number | null;
  resets: number;
  startedAt: string | null;
  completedAt: string | null;
  percent: number;
}

export function labStatus(doc: ProgressDocument, labId: string, activityCount: number): LabStatusView {
  const l = doc.labs[labId];
  const checksPassed = Object.values(l?.checks ?? {}).filter((c) => c.passed).length;
  const completed = Boolean(l?.completedAt);
  return {
    status: completed ? 'completed' : l?.startedAt ? 'in-progress' : 'not-started',
    started: Boolean(l?.startedAt),
    completed,
    checksPassed,
    activityCount,
    attempts: l?.attempts.length ?? 0,
    lastAttempt: l?.attempts.at(-1) ?? null,
    bestScore: l?.bestScore ?? null,
    resets: l?.resets ?? 0,
    startedAt: l?.startedAt ?? null,
    completedAt: l?.completedAt ?? null,
    percent: completed ? 100 : pct(ratio(checksPassed, activityCount)),
  };
}

export interface TopicStatusView {
  status: Status;
  visited: boolean;
  lastVisit: string | null;
  sectionsRead: number;
  sectionsTotal: number;
  exercisesSolved: number;
  exercisesWithSolution: number;
  exercisesAttempted: number;
  exercisesTotal: number;
  assessmentAttempts: number;
  assessmentBest: number | null;
  assessmentPassed: boolean;
  labsCompleted: number;
  labsTotal: number;
  blocks: { id: string; label: string; done: number; total: number; percent: number }[];
  percent: number;
  completed: boolean;
}

export const topicKeyOf = (t: { subjectId: string; id: string }) => `${t.subjectId}/${t.id}`;

export function topicStatus(doc: ProgressDocument, topic: TopicSummary, labs: LabIndex): TopicStatusView {
  const key = topicKeyOf(topic);
  const visit = doc.topics[key];
  const assessment = doc.assessments[key];
  const records = Object.values(doc.exercises[key] ?? {});

  const sectionIds = new Set(topic.sections.map((s) => s.id));
  const sectionsRead = (visit?.sectionsRead ?? []).filter((id) => sectionIds.has(id)).length;
  const solved = records.filter((e) => e.correct);
  const exercisesWithSolution = solved.filter((e) => e.solutionBeforeSolve).length;
  const exercisesAttempted = records.filter((e) => e.attempts > 0).length;
  const assessmentPassed = Boolean(assessment?.passedAt);
  const topicLabs = topic.labs.map((id) => labStatus(doc, id, labs.get(id)?.summary.activityCount ?? 0));
  const labsCompleted = topicLabs.filter((l) => l.completed).length;

  const blocks: { id: string; label: string; done: number; total: number; ratio: number }[] = [];
  if (topic.sections.length) {
    blocks.push({
      id: 'theory',
      label: 'Teoría',
      done: sectionsRead,
      total: topic.sections.length,
      ratio: ratio(sectionsRead, topic.sections.length),
    });
  }
  if (topic.exerciseCount) {
    blocks.push({
      id: 'exercises',
      label: 'Ejercicios',
      done: solved.length,
      total: topic.exerciseCount,
      ratio: ratio(solved.length - exercisesWithSolution / 2, topic.exerciseCount),
    });
  }
  if (topic.hasAssessment)
    blocks.push({
      id: 'assessment',
      label: 'Evaluación',
      done: assessmentPassed ? 1 : 0,
      total: 1,
      ratio: assessmentPassed ? 1 : 0,
    });
  if (topicLabs.length) {
    blocks.push({
      id: 'labs',
      label: 'Laboratorio',
      done: labsCompleted,
      total: topicLabs.length,
      ratio: topicLabs.reduce((acc, l) => acc + l.percent / 100, 0) / topicLabs.length,
    });
  }

  const completed = blocks.length > 0 && blocks.every((b) => b.ratio === 1);
  const active =
    sectionsRead > 0 ||
    exercisesAttempted > 0 ||
    (assessment?.attempts.length ?? 0) > 0 ||
    topicLabs.some((l) => l.started);
  return {
    status: completed ? 'completed' : active ? 'in-progress' : 'not-started',
    visited: Boolean(visit),
    lastVisit: visit?.lastVisit ?? null,
    sectionsRead,
    sectionsTotal: topic.sections.length,
    exercisesSolved: solved.length,
    exercisesWithSolution,
    exercisesAttempted,
    exercisesTotal: topic.exerciseCount,
    assessmentAttempts: assessment?.attempts.length ?? 0,
    assessmentBest: assessment?.best ?? null,
    assessmentPassed,
    labsCompleted,
    labsTotal: topicLabs.length,
    blocks: blocks.map((b) => ({ id: b.id, label: b.label, done: b.done, total: b.total, percent: pct(b.ratio) })),
    percent: blocks.length ? pct(blocks.reduce((acc, b) => acc + b.ratio, 0) / blocks.length) : 0,
    completed,
  };
}

export interface UnitStatusView {
  status: Status;
  topicsCompleted: number;
  topicsTotal: number;
  percent: number | null;
  completed: boolean;
}

export function unitStatus(doc: ProgressDocument, unit: UnitView, labs: LabIndex): UnitStatusView {
  const topics = unit.topics.map((t) => topicStatus(doc, t, labs));
  if (!topics.length)
    return { status: 'unavailable', topicsCompleted: 0, topicsTotal: 0, percent: null, completed: false };
  const completed = topics.every((t) => t.completed);
  return {
    status: completed ? 'completed' : topics.some((t) => t.status !== 'not-started') ? 'in-progress' : 'not-started',
    topicsCompleted: topics.filter((t) => t.completed).length,
    topicsTotal: topics.length,
    percent: average(topics.map((t) => t.percent)),
    completed,
  };
}

export interface SubjectStatusView {
  visited: boolean;
  lastVisit: string | null;
  unitsAvailable: number;
  unitsTotal: number;
  topicsTotal: number;
  status: Status;
  topicsCompleted: number;
  percent: number | null;
  publishedPercent: number | null;
  completed: boolean;
}

export function subjectStatus(
  doc: ProgressDocument,
  subject: Pick<SubjectView, 'id' | 'topics' | 'units'>,
  labs: LabIndex,
): SubjectStatusView {
  const visit = doc.subjects[subject.id];
  const topics = subject.topics.map((t) => topicStatus(doc, t, labs));
  const unitsAvailable = subject.units.filter((u) => u.topics.length).length;
  const base = {
    visited: Boolean(visit),
    lastVisit: visit?.lastVisit ?? null,
    unitsAvailable,
    unitsTotal: subject.units.length,
    topicsTotal: topics.length,
  };
  if (!topics.length)
    return {
      ...base,
      status: 'unavailable',
      topicsCompleted: 0,
      percent: null,
      publishedPercent: null,
      completed: false,
    };
  const publishedPercent = average(topics.map((t) => t.percent));
  const completed = topics.every((t) => t.completed) && unitsAvailable === subject.units.length;
  return {
    ...base,
    status: completed ? 'completed' : topics.some((t) => t.status !== 'not-started') ? 'in-progress' : 'not-started',
    topicsCompleted: topics.filter((t) => t.completed).length,
    percent: subject.units.length
      ? average(subject.units.map((u) => unitStatus(doc, u, labs).percent ?? 0))
      : publishedPercent,
    publishedPercent,
    completed,
  };
}

/** Cifra global, ponderada por las horas de cada módulo. */
export function overall(rows: { hours: number | null; progress: SubjectStatusView }[]): {
  percent: number;
  publishedPercent: number;
} {
  const weight = (s: { hours: number | null }) => s.hours || 1;
  const weighted = (list: typeof rows, value: (p: SubjectStatusView) => number) => {
    const total = list.reduce((acc, s) => acc + weight(s), 0);
    return total ? Math.round(list.reduce((acc, s) => acc + weight(s) * value(s.progress), 0) / total) : 0;
  };
  return {
    percent: weighted(rows, (p) => p.percent ?? 0),
    publishedPercent: weighted(
      rows.filter((s) => s.progress.status !== 'unavailable'),
      (p) => p.publishedPercent ?? 0,
    ),
  };
}

/** Bloque de progreso completo de un tema, como lo usa su página. */
export function topicProgressDetail(doc: ProgressDocument, topic: TopicSummary, labs: LabIndex) {
  const key = topicKeyOf(topic);
  return {
    ...topicStatus(doc, topic, labs),
    sectionsReadIds: doc.topics[key]?.sectionsRead ?? [],
    exercises: doc.exercises[key] ?? {},
    assessment: doc.assessments[key] ?? null,
  };
}
