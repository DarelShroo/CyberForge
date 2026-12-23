/**
 * Progreso de un alumno tal y como lo consumen los cálculos y las respuestas:
 * una foto de solo lectura. Únicamente contiene acciones reales; todos los
 * porcentajes se derivan después (summary.ts).
 */
export interface VisitRecord {
  firstVisit?: string;
  lastVisit?: string;
}
export interface TopicRecord extends VisitRecord {
  /** Identificadores de sección, en orden de lectura. */
  sectionsRead: string[];
}
export interface ExerciseRecord {
  attempts: number;
  correct: boolean;
  lastResult?: boolean;
  lastAttempt?: string;
  solvedAt?: string;
  solutionViewedAt?: string;
  solutionBeforeSolve?: boolean;
}
export interface EvaluationAttemptRecord {
  at?: string;
  score: number;
  passed: boolean;
  total?: number;
  correctCount?: number;
}
export interface EvaluationRecord {
  attempts: EvaluationAttemptRecord[];
  best: number | null;
  first?: number;
  passedAt?: string;
  hasPending: boolean;
}
export interface LabCheckRecord {
  passed: boolean;
  message?: string;
  /** Solo en actividades con evidencias. */
  outcome?: string;
  facts?: Record<string, string>;
  at?: string;
}
export interface LabAttemptRecord {
  score: number;
  passed: boolean;
  passedCount: number;
  total: number;
  results: { activityId: string; title: string; passed: boolean; message?: string }[];
  finishedAt?: string;
}
export interface LabRecord {
  startedAt: string | null;
  session: string | null;
  resets: number;
  checks: Record<string, LabCheckRecord>;
  attempts: LabAttemptRecord[];
  bestScore: number | null;
  completedAt: string | null;
  lastActivity?: string;
}
export type LastActivityRecord =
  | { type: 'topic'; subjectId: string; topicId: string; title: string; at: string }
  | { type: 'lab'; labId: string; title: string; at: string };

export interface ProgressDocument {
  /** Por asignatura. */
  subjects: Record<string, VisitRecord>;
  /** Por tema: '<asignatura>/<tema>'. */
  topics: Record<string, TopicRecord>;
  /** Por tema y ejercicio. */
  exercises: Record<string, Record<string, ExerciseRecord>>;
  /** Evaluaciones de tema. */
  assessments: Record<string, EvaluationRecord>;
  /** Exámenes: 'unit:<asignatura>/<unidad>' | 'subject:<asignatura>'. */
  exams: Record<string, EvaluationRecord>;
  labs: Record<string, LabRecord>;
  lastActivity: LastActivityRecord | null;
}

export const emptyDocument = (): ProgressDocument => ({
  subjects: {},
  topics: {},
  exercises: {},
  assessments: {},
  exams: {},
  labs: {},
  lastActivity: null,
});
