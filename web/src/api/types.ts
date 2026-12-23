/** Contratos de la API de CyberForge (backend/src). Solo lectura: el frontend no los cambia. */

export type Status = 'not-started' | 'in-progress' | 'completed' | 'unavailable';

export interface SubjectProgress {
  status: Status;
  visited: boolean;
  lastVisit: string | null;
  topicsCompleted: number;
  topicsTotal: number;
  /** Sobre todo el módulo: las unidades sin contenido cuentan como 0. */
  percent: number | null;
  /** Solo sobre los temas publicados. */
  publishedPercent: number | null;
  unitsAvailable: number;
  unitsTotal: number;
  completed: boolean;
}

export interface SubjectSummary {
  id: string;
  order: number;
  title: string;
  icon: string;
  description: string;
  topicCount: number;
  unitCount: number;
  unitsAvailable: number;
  progress: SubjectProgress;
}

export interface Block {
  id: 'theory' | 'exercises' | 'assessment' | 'labs';
  label: string;
  done: number;
  total: number;
  percent: number;
}

export interface TopicProgress {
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
  blocks: Block[];
  percent: number;
  completed: boolean;
}

export interface ExerciseRecord {
  attempts: number;
  correct: boolean;
  solutionBeforeSolve?: boolean;
}

export interface TopicProgressDetail extends TopicProgress {
  sectionsReadIds: string[];
  exercises: Record<string, ExerciseRecord>;
  assessment: { best: number; attempts: { at: string; score: number; passed: boolean }[] } | null;
}

export interface Ra { id: string; text?: string; note?: string; criteria?: string[] }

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
  progress: TopicProgress;
}

export interface Unit {
  id: string;
  code: string;
  number: number;
  title: string;
  ra: Ra[];
  topics: TopicSummary[];
  progress: { status: Status; topicsCompleted: number; topicsTotal: number; percent: number; completed: boolean };
}

export interface SubjectDetail {
  id: string;
  title: string;
  icon: string;
  description: string;
  objectives: string[];
  competencies: string[];
  units: Unit[];
  topics: TopicSummary[];
  otherTopics: TopicSummary[];
  progress: SubjectProgress;
}

export type QuestionType = 'choice' | 'multi' | 'input' | 'order' | 'match';
export interface Question {
  id: string;
  type: QuestionType;
  prompt: string;
  /** choice / multi: opciones; match: columna derecha (barajada en el servidor). */
  options?: string[];
  /** order: pasos barajados en el servidor; se responde con sus índices en el orden elegido. */
  items?: string[];
  /** match: columna izquierda, en orden. */
  left?: string[];
  /** Procedencia: autoevaluacion | examen | tarea | caso | cyberforge. */
  origin?: string;
  placeholder?: string;
  hint?: string;
  /** basica | media | avanzada */
  difficulty?: string;
  /** Conceptos de la biblioteca que evalúa (ids). */
  concepts?: string[];
}

export interface CaseExercise {
  id: string;
  type: 'case';
  kind: string;
  title: string;
  prompt: string;
  objective?: string;
  contextHtml?: string;
  instructionsHtml?: string;
  resourcesHtml?: string;
  expectedHtml?: string;
  criteria: string[];
  questions: Question[];
  hint?: string;
  origin?: string;
  difficulty?: string;
  concepts?: string[];
}

export type Exercise = Question | CaseExercise;

export interface LabProgress {
  status: Status;
  started: boolean;
  completed: boolean;
  checksPassed: number;
  activityCount: number;
  attempts: number;
  lastAttempt: LabAttempt | null;
  bestScore: number | null;
  resets: number;
  startedAt: string | null;
  completedAt: string | null;
  percent: number;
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
  progress: LabProgress;
}

export interface TopicConcept { id: string; name: string; acronym: string | null; definition: string; sections: string[] }

export interface TopicDetail {
  id: string;
  subjectId: string;
  title: string;
  level: string;
  estimatedMinutes: number;
  summary: string;
  unit: { id: string; code: string; title: string; ra: Ra[] } | null;
  objectives: string[];
  sections: { id: string; title: string; html: string }[];
  exercises: Exercise[];
  assessment: { passScore: number; bankSize: number; size: number } | null;
  labs: LabSummary[];
  subject: { id: string; title: string };
  progress: TopicProgressDetail;
  concepts: TopicConcept[];
}

export interface Environment { online: boolean; loadedLab?: string | null; loadedAt?: string | null; ready?: boolean }

export interface EvidenceField { id: string; label: string; help?: string; placeholder?: string; optional: boolean; code: boolean }
/** Lo que se entrega de una fase hecha en el equipo del alumno. */
export interface ActivityEvidence { fields: EvidenceField[]; questions: Question[] }
export type EvidenceOutcome = 'correct' | 'incomplete' | 'incorrect' | 'unverifiable';

export interface Activity { id: string; title: string; descriptionHtml: string; hints: string[]; suggestedCommands: string[]; evidence: ActivityEvidence | null }

export interface CheckRecord { passed: boolean; message: string; at?: string; outcome?: EvidenceOutcome }

export interface LabAttemptResult { activityId: string; title: string; passed: boolean; message: string }
export interface LabAttempt { score: number; passed: boolean; passedCount: number; total: number; results: LabAttemptResult[]; finishedAt: string }

export interface LabDetail extends LabSummary {
  environment: {
    hostname: string;
    os: string;
    user: string;
    software?: string[];
    notAvailable?: string;
    network?: string;
    resources?: string;
    platform?: string;
  };
  scenarioHtml: string;
  conclusionHtml: string | null;
  suggestedCommands: { label: string; command: string }[];
  activities: Activity[];
  environmentStatus: Environment;
  /** Solo en prácticas externas ya empezadas. */
  evidenceCode: string | null;
  maxEvidenceLength: number;
  progress: LabProgress & { checks: Record<string, CheckRecord> };
}

export interface ExecResult {
  exit_code: number;
  stdout: string;
  stderr: string;
  timed_out: boolean;
  truncated: boolean;
  duration_ms: number;
  firewall_changed?: boolean;
  firewall_confirmed?: boolean;
}

export interface CheckResult {
  activityId: string;
  passed: boolean;
  message: string;
  details?: string[];
  progress: LabDetail['progress'];
}

export interface EvidenceResult extends CheckResult {
  outcome: EvidenceOutcome;
  questions: { id: string; correct: boolean }[];
}

export interface FinishResult {
  score: number;
  passed: boolean;
  passedCount: number;
  total: number;
  results: LabAttemptResult[];
  progress: LabDetail['progress'];
}

export interface ConceptCategory { id: string; order: number; title: string; description: string; icon: string; count: number }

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

export interface Library {
  title: string;
  description: string;
  levels: string[];
  categories: ConceptCategory[];
  concepts: ConceptSummary[];
  favorites: string[];
}

export interface ConceptRef { id: string; name: string; acronym: string | null; definition: string; category: string }

export interface ConceptDetail extends Omit<ConceptSummary, 'category'> {
  category: { id: string; title: string; icon: string };
  explanation: string;
  importance: string;
  howItWorks: string | null;
  risks: string | null;
  examples: string[];
  advantages: string[];
  limitations: string[];
  tools: string[];
  labs: { id: string; title: string; level: string }[];
  related: ConceptRef[];
  referencedBy: ConceptRef[];
  topics: {
    subjectId: string;
    subjectTitle: string;
    unitCode?: string;
    topicId: string;
    topicTitle: string;
    sectionId?: string;
    sectionTitle?: string;
  }[];
  favorite: boolean;
  favoritedAt: string | null;
  prev: ConceptRef | null;
  next: ConceptRef | null;
}

export interface Totals {
  subjectsVisited: number;
  subjectsStarted: number;
  subjectsCompleted: number;
  subjectsAvailable: number;
  subjectsTotal: number;
  topicsVisited: number;
  topicsStarted: number;
  topicsCompleted: number;
  topicsTotal: number;
  exercisesSolved: number;
  exercisesTotal: number;
  labsStarted: number;
  labsCompleted: number;
  labsTotal: number;
  exercisesWithSolution: number;
  /** Todo el ciclo, ponderado por las horas de cada módulo. */
  percent: number;
  /** Solo los módulos con contenido publicado. */
  publishedPercent: number;
}

export interface LastActivity { type: 'topic' | 'lab'; subjectId?: string; topicId?: string; labId?: string; title: string; at: string }

export interface ProgressOverview {
  profile: { name: string; username: string; createdAt: string };
  totals: Totals;
  lastActivity: LastActivity | null;
  subjects: { id: string; title: string; icon: string; code: string | null; hours: number | null; progress: SubjectProgress; topics: { id: string; title: string; progress: TopicProgress }[] }[];
  labs: { id: string; title: string; subjectId: string; topicId: string; progress: LabProgress; attempts: LabAttempt[] }[];
  assessments: { key: string; attempts: { at: string; score: number; passed: boolean }[] }[];
}

export interface ExerciseAnswerResult {
  correct: boolean;
  attempts: number;
  results: { id: string; correct: boolean }[] | null;
  explanation: string | null;
  solutionAvailable: boolean;
  progress: TopicProgressDetail;
}

export type ExerciseSolution =
  | { answer: string | null; explanation: string | null; progress: TopicProgressDetail }
  | { solutionHtml: string; questions: { id: string; answer: string | null; explanation: string | null }[]; progress: TopicProgressDetail };

/** Evaluación por intentos (tema, unidad o asignatura). */
export interface EvaluationStatus {
  kind: 'topic' | 'unit' | 'subject';
  title: string;
  passScore: number;
  size: number;
  revealAfter: number;
  attempts: { at: string; score: number; passed: boolean; total?: number; correctCount?: number }[];
  best: number | null;
  first: number | null;
  passedAt: string | null;
  hasPending: boolean;
}
export interface AttemptQuestion extends Question { topic?: string }
export interface EvaluationStart extends EvaluationStatus {
  attempt: { id: string; createdAt: string; questions: AttemptQuestion[] };
}
export interface WeakPoint { topicId: string; topic: string; wrong: number; total: number; ce: string[] }
export interface AssessmentResult {
  score: number;
  correctCount: number;
  total: number;
  passScore: number;
  passed: boolean;
  revealed: boolean;
  results: { id: string; correct: boolean; topicId: string; topic: string; answer?: string | null; explanation?: string | null }[];
  weakPoints: WeakPoint[];
  best: number;
  first: number;
  attemptsCount: number;
  revealAfter: number;
  progress?: TopicProgressDetail;
}

export interface TerminalOutput {
  data: string;
  next: number;
  lost: boolean;
  closed: boolean;
  reason: string | null;
  exit_code: number | null;
  firewall_pending?: boolean;
  firewall_confirmed?: boolean;
}

export type Role = 'STUDENT' | 'TEACHER' | 'ADMIN';
export interface Profile { id: string; username: string; name: string; role: Role; createdAt: string }
export interface Account extends Profile { email: string | null }
export interface AccountSession { id: string; createdAt: string; lastSeenAt: string; ip: string | null; userAgent: string | null; current: boolean }
export type UserStatus = 'ACTIVE' | 'DISABLED';
/** Una fila del ranking de administración (GET /admin/ranking). */
export interface RankingEntry {
  position: number;
  id: string;
  username: string;
  name: string;
  role: Role;
  status: UserStatus;
  createdAt: string;
  lastActivityAt: string | null;
  percent: number;
  publishedPercent: number;
  topicsCompleted: number;
  topicsTotal: number;
  exercisesSolved: number;
  exercisesTotal: number;
  labsCompleted: number;
  labsTotal: number;
  sectionsRead: number;
  sectionsTotal: number;
}
export interface Ranking { generatedAt: string; items: RankingEntry[] }
export interface AuthStatus {
  authenticated: boolean;
  profile: Profile | null;
  hasProfiles: boolean;
  registration: 'open' | 'closed';
  legacyProgress: boolean;
  /** Hay servidor de correo: recuperación de contraseña y verificación disponibles. */
  mail: boolean;
  csrfToken: string | null;
}

export interface CoverageItem { subjectId?: string; id: string; title: string; percent: number; completed: boolean }
export interface CoverageCriterion { id: string; letter: string; text: string; topics: CoverageItem[]; labs: CoverageItem[]; covered: boolean; percent: number | null }
export interface CoverageRa { id: string; text: string; criteria: CoverageCriterion[]; covered: number; total: number; percent: number }
export interface Coverage { code: string; hours: number; ra: CoverageRa[]; totals: { criteria: number; covered: number } }
