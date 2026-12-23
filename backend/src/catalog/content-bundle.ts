import type { RawMove } from './content-moves.js';
import type { ActivityEvidence } from './evidence-spec.js';
import type { Question } from './questions.js';

/** Contenido completo del curso tal y como está en ./content, ya leído y sin interpretar. */
export interface ContentBundle {
  curriculum: RawCurriculumModule[];
  subjects: RawSubject[];
  topics: RawTopic[];
  labs: RawLab[];
  library: RawLibrary;
  categories: RawCategory[];
  /** Traslados de temas (content/moves.json): el progreso sigue al contenido. */
  moves: RawMove[];
}
export interface RawCurriculumModule {
  codigo: string;
  nombre: string;
  horas: number;
  ects: number;
  ra: { id: string; texto: string; ce: { id: string; texto: string }[] }[];
}
export interface RawUnitOutcome {
  id: string;
  text?: string | null;
  note?: string;
  criteria?: string[];
}
export interface RawUnit {
  id: string;
  code: string;
  number: number;
  title: string;
  ra: RawUnitOutcome[];
}
export interface RawSubject {
  id: string;
  order: number;
  code?: string;
  title: string;
  icon: string;
  description: string;
  objectives: string[];
  competencies: string[];
  units: RawUnit[];
}
export interface RawTopic {
  id: string;
  subjectId: string;
  order: number;
  title: string;
  level: string;
  estimatedMinutes: number;
  summary: string;
  unit?: string;
  objectives: string[];
  sections: { id: string; title: string; markdown: string }[];
  exercises: Question[];
  assessment: { passScore: number; size?: number; questions: Question[] } | null;
  labs: string[];
  ce: string[];
}
export interface RawLab {
  id: string;
  title: string;
  summary: string;
  level: string;
  estimatedMinutes: number;
  subjectId: string;
  topicId: string;
  scenario: string;
  conclusion: string | null;
  environment: Record<string, unknown>;
  suggestedCommands: { label: string; command: string }[];
  ce: string[];
  activities: RawActivity[];
}
export interface RawActivity {
  id: string;
  /** Exactamente una de las dos: script en la máquina de CyberForge o evidencias del alumno. */
  check: string | null;
  evidence: ActivityEvidence | null;
  title: string;
  description: string;
  hints: string[];
  suggestedCommands: string[];
  ce: string[];
}
export interface RawLibrary {
  title: string;
  description: string;
  levels: string[];
  initialRelease: string;
  defaultSource: string;
  sources: string[];
}
export interface RawConcept {
  id: string;
  name: string;
  acronym: string | null;
  aliases: string[];
  level: string;
  definition: string;
  explanation: string | null;
  importance: string | null;
  howItWorks: string | null;
  risks: string | null;
  examples: string[];
  advantages: string[];
  limitations: string[];
  tools: string[];
  related: string[];
  tags: string[];
  /** 'asignatura/tema#sección' */
  topics: string[];
  added: string;
  featured: boolean;
  /** Procedencia: trazabilidad interna; se valida pero no se publica. */
  source: string;
  origin: string[];
}
export interface RawCategory {
  id: string;
  order: number;
  title: string;
  description: string;
  icon: string;
  concepts: RawConcept[];
}

export const ID_RE = /^[a-z0-9][a-z0-9-]{0,63}$/;

// Identificadores en la base de datos (claves naturales; ver schema.prisma).
export const topicKey = (subjectId: string, topicId: string) => `${subjectId}/${topicId}`;
export const unitKey = (subjectId: string, unitId: string) => `${subjectId}/${unitId}`;
export const sectionKey = (topic: string, sectionId: string) => `${topic}#${sectionId}`;
export const questionKey = (topic: string, questionId: string) => `${topic}:${questionId}`;
export const activityKey = (labId: string, activityId: string) => `${labId}:${activityId}`;
