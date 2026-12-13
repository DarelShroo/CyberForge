import { describe, expect, test } from '@jest/globals';
import type { LabSummary, SubjectView, TopicSummary } from '../../src/catalog/catalog.js';
import { emptyDocument, type ProgressDocument } from '../../src/progress/progress-document.js';
import { labStatus, overall, subjectStatus, topicStatus, unitStatus } from '../../src/progress/summary.js';

const topic = (id: string, extra: Partial<TopicSummary> = {}): TopicSummary => ({
  id,
  subjectId: 's',
  order: 1,
  title: id,
  level: 'Básico',
  estimatedMinutes: 10,
  summary: '',
  unit: 'u1',
  sections: [
    { id: 'a', title: 'A' },
    { id: 'b', title: 'B' },
  ],
  exerciseCount: 2,
  hasAssessment: true,
  labs: ['l'],
  ce: [],
  ...extra,
});
const lab = { summary: { id: 'l', activityCount: 4 } as LabSummary };
const labs = { get: (id: string) => (id === 'l' ? lab : undefined) };
const plain = { sections: [{ id: 'a', title: 'A' }], exerciseCount: 0, hasAssessment: false, labs: [] };

const doc = (change: (d: ProgressDocument) => void = () => undefined) => {
  const d = emptyDocument();
  change(d);
  return d;
};
const read =
  (key: string, ...sectionsRead: string[]) =>
  (d: ProgressDocument) =>
    void (d.topics[key] = { sectionsRead });
const labRecord = (extra: object) => ({
  startedAt: 'x',
  session: 'm/1',
  resets: 0,
  checks: {},
  attempts: [],
  bestScore: null,
  completedAt: null,
  ...extra,
});

describe('tema', () => {
  test('visitarlo no es progreso', () => {
    const st = topicStatus(doc(read('s/t')), topic('t'), labs);
    expect(st).toMatchObject({ visited: true, percent: 0, status: 'not-started' });
  });

  test('los cuatro bloques pesan lo mismo y sin el laboratorio no se completa', () => {
    const d = doc((x) => {
      read('s/t', 'a', 'b')(x);
      x.exercises['s/t'] = { e1: { attempts: 1, correct: true }, e2: { attempts: 1, correct: true } };
      x.assessments['s/t'] = { attempts: [], best: 100, passedAt: 'x', hasPending: false };
    });
    expect(topicStatus(d, topic('t'), labs)).toMatchObject({ percent: 75, completed: false, status: 'in-progress' });
    d.labs.l = labRecord({ completedAt: 'x' });
    expect(topicStatus(d, topic('t'), labs)).toMatchObject({ percent: 100, completed: true, status: 'completed' });
  });

  test('un ejercicio resuelto tras ver la solución cuenta la mitad; un fallo, nada', () => {
    const d = doc((x) => {
      x.exercises['s/t'] = {
        e1: { attempts: 1, correct: true },
        e2: { attempts: 3, correct: true, solutionBeforeSolve: true },
        e3: { attempts: 2, correct: false },
      };
    });
    const st = topicStatus(d, topic('t', { exerciseCount: 4 }), labs);
    expect(st).toMatchObject({ exercisesSolved: 2, exercisesWithSolution: 1, exercisesAttempted: 3 });
    expect(st.blocks.find((b) => b.id === 'exercises')!.percent).toBe(38);
  });

  test('una sección que ya no existe no suma', () => {
    expect(topicStatus(doc(read('s/t', 'a', 'retirada')), topic('t'), labs).sectionsRead).toBe(1);
  });
});

test('laboratorio: las comprobaciones dan porcentaje, solo la evaluación final lo completa', () => {
  const checks = { a: { passed: true }, b: { passed: true }, c: { passed: false } };
  expect(
    labStatus(
      doc((d) => (d.labs.l = labRecord({ checks }))),
      'l',
      4,
    ),
  ).toMatchObject({
    status: 'in-progress',
    checksPassed: 2,
    percent: 50,
    completed: false,
  });
  expect(
    labStatus(
      doc((d) => (d.labs.l = labRecord({ completedAt: 'x' }))),
      'l',
      4,
    ),
  ).toMatchObject({
    percent: 100,
    completed: true,
  });
});

describe('unidad, asignatura y total', () => {
  const t = topic('t', plain);
  const unit = (id: string, topics: TopicSummary[]) => ({ id, code: id, number: 1, title: id, ra: [], topics });
  const subject = (units: ReturnType<typeof unit>[]) =>
    ({ id: 's', hours: 10, units, topics: units.flatMap((u) => u.topics) }) as unknown as SubjectView;
  const done = doc(read('s/t', 'a'));

  test('sin temas publicados no hay porcentaje', () => {
    expect(unitStatus(done, unit('u', []), labs)).toMatchObject({ status: 'unavailable', percent: null });
    expect(subjectStatus(done, subject([]), labs)).toMatchObject({
      status: 'unavailable',
      percent: null,
      completed: false,
    });
  });

  test('con unidades pendientes de publicar no llega al 100 % ni se completa', () => {
    const st = subjectStatus(done, subject([unit('u1', [t]), unit('u2', [])]), labs);
    expect(st).toMatchObject({ publishedPercent: 100, percent: 50, completed: false, status: 'in-progress' });
    expect(subjectStatus(done, subject([unit('u1', [t])]), labs)).toMatchObject({ percent: 100, completed: true });
  });

  test('el total pondera por horas y cuenta los módulos vacíos', () => {
    const row = (hours: number, s: SubjectView) => ({ hours, progress: subjectStatus(done, s, labs) });
    expect(overall([row(100, subject([unit('u1', [t])])), row(300, subject([]))])).toEqual({
      percent: 25,
      publishedPercent: 100,
    });
  });
});
