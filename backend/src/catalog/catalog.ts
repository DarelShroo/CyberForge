import type { UnitOutcome } from '../generated/prisma/client.js';
import type { ActivityEvidence } from './evidence-spec.js';
import type { Question } from './questions.js';

/** Ficha de un tema en listados (contrato público). */
export interface TopicSummary {
  id: string;
  subjectId: string;
  order: number;
  title: string;
  level: string;
  estimatedMinutes: number;
  summary: string;
  unit: string | null;
  sections: { id: string; title: string }[];
  exerciseCount: number;
  hasAssessment: boolean;
  labs: string[];
  ce: string[];
}
export interface UnitView {
  id: string;
  code: string;
  number: number;
  title: string;
  ra: { id: string; text?: string | null; note?: string; criteria?: string[] }[];
  topics: TopicSummary[];
}
export interface SubjectView {
  id: string;
  order: number;
  code: string | null;
  hours: number | null;
  title: string;
  icon: string;
  description: string;
  objectives: string[];
  competencies: string[];
  units: UnitView[];
  topics: TopicSummary[];
  /** Temas sin unidad: para que nunca desaparezcan de la interfaz. */
  otherTopics: TopicSummary[];
}
/** Contenido completo de un tema, CON respuestas: no sale del servidor tal cual. */
export interface TopicContent {
  /** '<asignatura>/<tema>' */
  key: string;
  summary: TopicSummary;
  objectives: string[];
  sections: { key: string; id: string; title: string; html: string }[];
  exercises: Question[];
  publicExercises: Record<string, unknown>[];
  assessment: { passScore: number; size: number | null; questions: Question[] } | null;
  /** Criterios que trabaja el tema o cualquiera de sus preguntas. */
  allCriteria: Set<string>;
}
export interface LabSummary {
  id: string;
  title: string;
  summary: string;
  level: string;
  estimatedMinutes: number;
  subjectId: string;
  topicId: string;
  activityCount: number;
  /** Se hace en el equipo del alumno, con herramientas reales. */
  external: boolean;
}
export interface LabActivityContent {
  id: string;
  check: string | null;
  evidence: ActivityEvidence | null;
  title: string;
  descriptionHtml: string;
  hints: string[];
  suggestedCommands: string[];
}
export interface LabContent {
  summary: LabSummary;
  environment: unknown;
  scenarioHtml: string;
  conclusionHtml: string | null;
  suggestedCommands: unknown;
  activities: LabActivityContent[];
  allCriteria: Set<string>;
}
export interface CurriculumModuleView {
  code: string;
  hours: number;
  outcomes: { id: string; text: string; criteria: { id: string; letter: string; text: string }[] }[];
}
export interface ConceptSummary {
  id: string;
  name: string;
  acronym: string | null;
  aliases: string[];
  category: string;
  level: string;
  definition: string;
  tags: string[];
  featured: boolean;
  added: string;
  position: number;
}
export interface ConceptContent {
  summary: ConceptSummary;
  explanation: string | null;
  importance: string | null;
  howItWorks: string | null;
  risks: string | null;
  examples: string[];
  advantages: string[];
  limitations: string[];
  tools: string[];
  related: string[];
  topics: { subjectId: string; topicId: string; sectionId: string | null }[];
}
export interface ConceptCategoryView {
  id: string;
  order: number;
  title: string;
  description: string;
  icon: string;
  concepts: ConceptContent[];
}

/** Foto inmutable de una revisión del contenido. La comparten todas las peticiones. */
export interface Catalog {
  revisionId: number;
  subjects: SubjectView[];
  subjectById: Map<string, SubjectView>;
  /** Clave '<asignatura>/<tema>'. */
  topicByKey: Map<string, TopicContent>;
  labs: LabSummary[];
  labById: Map<string, LabContent>;
  curriculum: Map<string, CurriculumModuleView>;
  library: {
    title: string;
    description: string;
    levels: string[];
    categories: ConceptCategoryView[];
    concepts: ConceptContent[];
    byId: Map<string, ConceptContent>;
  };
}

export const outcomeView = (o: UnitOutcome) => ({
  id: o.code,
  ...(o.text === null && o.note !== null ? { text: null } : { text: o.text }),
  ...(o.note !== null ? { note: o.note } : {}),
  ...(o.criteria.length ? { criteria: o.criteria } : {}),
});
