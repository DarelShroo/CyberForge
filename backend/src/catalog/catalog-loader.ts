import type { PrismaService } from '../database/prisma.service.js';
import {
  type Catalog,
  type ConceptCategoryView,
  type ConceptContent,
  type LabContent,
  outcomeView,
  type SubjectView,
  type TopicContent,
  type TopicSummary,
} from './catalog.js';
import type { ActivityEvidence } from './evidence-spec.js';
import { renderMarkdown } from './markdown.js';
import { publicQuestion } from './question-view.js';
import type { Question } from './questions.js';

const live = { archivedAt: null };
const ORDER = { position: 'asc' } as const;

function groupBy<T>(rows: T[], key: (row: T) => string): Map<string, T[]> {
  const out = new Map<string, T[]>();
  for (const row of rows) {
    const k = key(row);
    const list = out.get(k);
    if (list) list.push(row);
    else out.set(k, [row]);
  }
  return out;
}
/** Evalúa una sola vez, cuando se pide. */
function lazy<T>(compute: () => T): () => T {
  let value: { v: T } | undefined;
  return () => (value ??= { v: compute() }).v;
}

interface QuestionRow {
  topicId: string;
  slug: string;
  type: string;
  definition: unknown;
  criteria: { criterionId: string }[];
}
const toQuestion = (r: QuestionRow): Question =>
  ({
    id: r.slug,
    type: r.type,
    ...(r.definition as object),
    ...(r.criteria.length ? { ce: r.criteria.map((c) => c.criterionId) } : {}),
  }) as Question;

/**
 * Lee la revisión publicada con un número fijo de consultas (una por tabla) en
 * una transacción de solo lectura: ni N+1 ni mezcla de dos revisiones.
 */
export async function loadCatalog(prisma: PrismaService): Promise<Catalog | null> {
  const criteria = { select: { criterionId: true }, orderBy: ORDER } as const;
  const data = await prisma.$transaction(
    async (tx) => {
      const revision = await tx.contentRevision.findFirst({ orderBy: { id: 'desc' } });
      if (!revision) return null;
      return {
        revision,
        modules: await tx.curriculumModule.findMany({
          include: { outcomes: { orderBy: ORDER, include: { criteria: { orderBy: ORDER } } } },
        }),
        subjects: await tx.subject.findMany({ where: live }),
        units: await tx.unit.findMany({ where: live, orderBy: ORDER, include: { outcomes: { orderBy: ORDER } } }),
        topics: await tx.topic.findMany({
          where: live,
          include: { criteria, labs: { orderBy: ORDER, select: { labId: true } } },
        }),
        sections: await tx.topicSection.findMany({ where: live, orderBy: ORDER }),
        exercises: await tx.exercise.findMany({ where: live, orderBy: ORDER, include: { criteria } }),
        questions: await tx.assessmentQuestion.findMany({ where: live, orderBy: ORDER, include: { criteria } }),
        labs: await tx.laboratory.findMany({
          where: live,
          include: { criteria, activities: { where: live, orderBy: ORDER, include: { criteria } } },
        }),
        categories: await tx.conceptCategory.findMany({ where: live }),
        concepts: await tx.concept.findMany({
          where: live,
          orderBy: ORDER,
          include: {
            related: { orderBy: ORDER, select: { relatedId: true } },
            topics: {
              orderBy: ORDER,
              include: { topic: { select: { subjectId: true, slug: true } }, section: { select: { slug: true } } },
            },
          },
        }),
      };
    },
    { isolationLevel: 'RepeatableRead', timeout: 30_000 },
  );
  if (!data) return null;

  const curriculum: Catalog['curriculum'] = new Map(
    data.modules.map((m) => [
      m.code,
      {
        code: m.code,
        hours: m.hours,
        outcomes: m.outcomes.map((o) => ({
          id: o.code,
          text: o.text,
          criteria: o.criteria.map((c) => ({ id: c.id, letter: c.letter, text: c.text })),
        })),
      },
    ]),
  );

  // Temas
  const sections = groupBy(data.sections, (s) => s.topicId);
  const exercises = groupBy(data.exercises, (e) => e.topicId);
  const questions = groupBy(data.questions, (q) => q.topicId);
  const topicByKey = new Map<string, TopicContent>();
  const topicsBySubject = new Map<string, TopicSummary[]>();
  const byOrder = (a: { order: number; title: string }, b: { order: number; title: string }) =>
    a.order - b.order || a.title.localeCompare(b.title);
  for (const t of data.topics) {
    const own = sections.get(t.id) ?? [];
    const topicExercises = (exercises.get(t.id) ?? []).map(toQuestion);
    const bank = (questions.get(t.id) ?? []).map(toQuestion);
    const summary: TopicSummary = {
      id: t.slug,
      subjectId: t.subjectId,
      order: t.position,
      title: t.title,
      level: t.level,
      estimatedMinutes: t.estimatedMinutes,
      summary: t.summary,
      unit: t.unitId ? t.unitId.slice(t.subjectId.length + 1) : null,
      sections: own.map((s) => ({ id: s.slug, title: s.title })),
      exerciseCount: topicExercises.length,
      hasAssessment: t.passScore !== null,
      labs: t.labs.map((l) => l.labId),
      ce: t.criteria.map((c) => c.criterionId),
    };
    const publicExercises = lazy(() => topicExercises.map(publicQuestion));
    topicByKey.set(t.id, {
      key: t.id,
      summary,
      objectives: t.objectives,
      sections: own.map((s) => {
        const html = lazy(() => renderMarkdown(s.markdown));
        return {
          key: s.id,
          id: s.slug,
          title: s.title,
          get html() {
            return html();
          },
        };
      }),
      exercises: topicExercises,
      get publicExercises() {
        return publicExercises();
      },
      assessment: t.passScore === null ? null : { passScore: t.passScore, size: t.assessmentSize, questions: bank },
      allCriteria: new Set([...summary.ce, ...[...topicExercises, ...bank].flatMap((q) => q.ce ?? [])]),
    });
    const list = topicsBySubject.get(t.subjectId);
    if (list) list.push(summary);
    else topicsBySubject.set(t.subjectId, [summary]);
  }

  // Asignaturas
  const units = groupBy(data.units, (u) => u.subjectId);
  const subjects = data.subjects
    .map((s): SubjectView => {
      const topics = (topicsBySubject.get(s.id) ?? []).sort(byOrder);
      const own = units.get(s.id) ?? [];
      const unitIds = new Set(own.map((u) => u.slug));
      return {
        id: s.id,
        order: s.position,
        code: s.moduleCode,
        hours: s.moduleCode ? (curriculum.get(s.moduleCode)?.hours ?? null) : null,
        title: s.title,
        icon: s.icon,
        description: s.description,
        objectives: s.objectives,
        competencies: s.competencies,
        units: own.map((u) => ({
          id: u.slug,
          code: u.code,
          number: u.number,
          title: u.title,
          ra: u.outcomes.map(outcomeView),
          topics: topics.filter((t) => t.unit === u.slug),
        })),
        topics,
        otherTopics: topics.filter((t) => !t.unit || !unitIds.has(t.unit)),
      };
    })
    .sort(byOrder);

  // Laboratorios
  const labById = new Map<string, LabContent>();
  for (const l of data.labs) {
    const scenario = lazy(() => renderMarkdown(l.scenario));
    const conclusion = lazy(() => (l.conclusion ? renderMarkdown(l.conclusion) : null));
    const slash = l.topicId.indexOf('/');
    labById.set(l.id, {
      summary: {
        id: l.id,
        title: l.title,
        summary: l.summary,
        level: l.level,
        estimatedMinutes: l.estimatedMinutes,
        subjectId: l.topicId.slice(0, slash),
        topicId: l.topicId.slice(slash + 1),
        activityCount: l.activities.length,
        external: l.activities.some((a) => a.evidence !== null),
      },
      environment: l.environment,
      get scenarioHtml() {
        return scenario();
      },
      get conclusionHtml() {
        return conclusion();
      },
      suggestedCommands: l.suggestedCommands,
      activities: l.activities.map((a) => {
        const html = lazy(() => renderMarkdown(a.description));
        return {
          id: a.slug,
          check: a.checkScript,
          evidence: a.evidence as unknown as ActivityEvidence | null,
          title: a.title,
          hints: a.hints,
          suggestedCommands: a.suggestedCommands,
          get descriptionHtml() {
            return html();
          },
        };
      }),
      allCriteria: new Set([...l.criteria, ...l.activities.flatMap((a) => a.criteria)].map((c) => c.criterionId)),
    });
  }

  // Biblioteca
  const conceptsByCategory = groupBy(data.concepts, (c) => c.categoryId);
  let position = 0;
  const categories = data.categories
    .map((c) => ({ ...c, order: c.position }))
    .sort(byOrder)
    .map((c): ConceptCategoryView => ({
      id: c.id,
      order: c.order,
      title: c.title,
      description: c.description,
      icon: c.icon,
      concepts: (conceptsByCategory.get(c.id) ?? []).map((x): ConceptContent => ({
        summary: {
          id: x.id,
          name: x.name,
          acronym: x.acronym,
          aliases: x.aliases,
          category: x.categoryId,
          level: x.level,
          definition: x.definition,
          tags: x.tags,
          featured: x.featured,
          added: x.addedOn,
          position: position++,
        },
        explanation: x.explanation,
        importance: x.importance,
        howItWorks: x.howItWorks,
        risks: x.risks,
        examples: x.examples,
        advantages: x.advantages,
        limitations: x.limitations,
        tools: x.tools,
        related: x.related.map((r) => r.relatedId),
        topics: x.topics.map((t) => ({
          subjectId: t.topic.subjectId,
          topicId: t.topic.slug,
          sectionId: t.section?.slug ?? null,
        })),
      })),
    }));
  const concepts = categories.flatMap((c) => c.concepts);

  return {
    revisionId: data.revision.id,
    subjects,
    subjectById: new Map(subjects.map((s) => [s.id, s])),
    topicByKey,
    labs: [...labById.values()].map((l) => l.summary).sort((a, b) => a.title.localeCompare(b.title)),
    labById,
    curriculum,
    library: {
      title: data.revision.libraryTitle,
      description: data.revision.libraryDescription,
      levels: data.revision.libraryLevels,
      categories,
      concepts,
      byId: new Map(concepts.map((c) => [c.summary.id, c])),
    },
  };
}
