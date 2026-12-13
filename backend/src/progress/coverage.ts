import type { Catalog, SubjectView } from '../catalog/catalog.js';
import type { ProgressDocument } from './progress-document.js';
import { labStatus, topicStatus } from './summary.js';

/**
 * Cobertura curricular: qué contenido trabaja cada criterio de evaluación
 * (RA/CE del RD 479/2020) y cuánto ha avanzado el alumno en él. Todo se deriva
 * de los criterios que declaran temas, preguntas y laboratorios.
 */
export function subjectCoverage(doc: ProgressDocument, catalog: Catalog, subject: SubjectView) {
  const module = subject.code ? catalog.curriculum.get(subject.code) : undefined;
  if (!module) return null;
  const allTopics = catalog.subjects.flatMap((s) => s.topics.map((t) => catalog.topicByKey.get(`${s.id}/${t.id}`)!));
  const allLabs = catalog.labs.map((l) => catalog.labById.get(l.id)!);

  const ra = module.outcomes.map((r) => {
    const criteria = r.criteria.map((c) => {
      const topics = allTopics
        .filter((t) => t.allCriteria.has(c.id))
        .map(({ summary }) => {
          const st = topicStatus(doc, summary, catalog.labById);
          return {
            subjectId: summary.subjectId,
            id: summary.id,
            title: summary.title,
            percent: st.percent,
            completed: st.completed,
          };
        });
      const labs = allLabs
        .filter((l) => l.allCriteria.has(c.id))
        .map(({ summary }) => {
          const st = labStatus(doc, summary.id, summary.activityCount);
          return { id: summary.id, title: summary.title, percent: st.percent, completed: st.completed };
        });
      const items = [...topics, ...labs];
      return {
        id: c.id,
        letter: c.letter,
        text: c.text,
        topics,
        labs,
        covered: items.length > 0,
        percent: items.length ? Math.round(items.reduce((a, x) => a + x.percent, 0) / items.length) : null,
      };
    });
    return {
      id: r.id,
      text: r.text,
      criteria,
      covered: criteria.filter((c) => c.covered).length,
      total: criteria.length,
      // Sobre todos sus criterios: los que aún no tienen contenido cuentan como 0.
      percent: criteria.length ? Math.round(criteria.reduce((a, c) => a + (c.percent ?? 0), 0) / criteria.length) : 0,
    };
  });
  const all = ra.flatMap((r) => r.criteria);
  return {
    code: module.code,
    hours: module.hours,
    ra,
    totals: { criteria: all.length, covered: all.filter((c) => c.covered).length },
  };
}
