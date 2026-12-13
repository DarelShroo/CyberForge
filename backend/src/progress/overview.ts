import type { Catalog } from '../catalog/catalog.js';
import type { ProgressDocument } from './progress-document.js';
import { labStatus, overall, subjectStatus, topicStatus } from './summary.js';

/** Resumen completo del progreso de un alumno (su página de progreso y la vista del profesorado). */
export function buildOverview(
  doc: ProgressDocument,
  catalog: Catalog,
  profile: { name: string; username: string; createdAt: Date },
) {
  const subjects = catalog.subjects.map((s) => ({
    id: s.id,
    title: s.title,
    icon: s.icon,
    code: s.code,
    hours: s.hours,
    progress: subjectStatus(doc, s, catalog.labById),
    topics: s.topics.map((t) => ({ id: t.id, title: t.title, progress: topicStatus(doc, t, catalog.labById) })),
  }));
  const labs = catalog.labs.map((l) => ({
    id: l.id,
    title: l.title,
    subjectId: l.subjectId,
    topicId: l.topicId,
    progress: labStatus(doc, l.id, l.activityCount),
    attempts: doc.labs[l.id]?.attempts ?? [],
  }));
  const topics = subjects.flatMap((s) => s.topics);
  const available = subjects.filter((s) => s.progress.status !== 'unavailable');
  const sum = (pick: (p: (typeof topics)[number]['progress']) => number) =>
    topics.reduce((acc, t) => acc + pick(t.progress), 0);

  return {
    profile: { name: profile.name, username: profile.username, createdAt: profile.createdAt },
    totals: {
      subjectsVisited: subjects.filter((s) => s.progress.visited).length,
      subjectsStarted: available.filter((s) => s.progress.status !== 'not-started').length,
      subjectsCompleted: available.filter((s) => s.progress.completed).length,
      subjectsAvailable: available.length,
      subjectsTotal: subjects.length,
      topicsVisited: topics.filter((t) => t.progress.visited).length,
      topicsStarted: topics.filter((t) => t.progress.status !== 'not-started').length,
      topicsCompleted: topics.filter((t) => t.progress.completed).length,
      topicsTotal: topics.length,
      exercisesSolved: sum((p) => p.exercisesSolved),
      exercisesTotal: sum((p) => p.exercisesTotal),
      labsStarted: labs.filter((l) => l.progress.started).length,
      labsCompleted: labs.filter((l) => l.progress.completed).length,
      labsTotal: labs.length,
      exercisesWithSolution: sum((p) => p.exercisesWithSolution),
      ...overall(subjects),
    },
    lastActivity: doc.lastActivity,
    subjects,
    labs,
    assessments: Object.entries(doc.assessments).map(([key, a]) => ({ key, ...a })),
    exams: Object.entries(doc.exams).map(([key, a]) => ({ key, ...a })),
  };
}
