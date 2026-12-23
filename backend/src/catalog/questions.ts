/** Preguntas de ejercicios y evaluaciones, tal y como se redactan (CON respuestas: solo en el servidor). */

interface BaseQuestion {
  id: string;
  prompt: string;
  explanation?: string;
  hint?: string;
  origin?: string;
  placeholder?: string;
  ce?: string[];
  /** Dificultad declarada por quien redacta la pregunta. */
  difficulty?: Difficulty;
  /** Conceptos de la biblioteca que evalúa (ids). */
  concepts?: string[];
}
export const DIFFICULTIES = ['basica', 'media', 'avanzada'] as const;
export type Difficulty = (typeof DIFFICULTIES)[number];
export interface ChoiceQuestion extends BaseQuestion {
  type: 'choice';
  options: string[];
  answer: number;
}
export interface MultiQuestion extends BaseQuestion {
  type: 'multi';
  options: string[];
  answer: number[];
}
export interface InputQuestion extends BaseQuestion {
  type: 'input';
  answer: { patterns: string[] };
  accepted?: string;
  /**
   * Distingue mayúsculas. Solo cuando cambian el significado (opciones de una
   * orden: `sshd -t` valida, `sshd -T` muestra la configuración efectiva).
   */
  caseSensitive?: boolean;
}
export interface OrderQuestion extends BaseQuestion {
  type: 'order';
  items: string[];
  /**
   * Pasos consecutivos (índices de `items`) cuyo orden entre sí da igual: sin
   * esto, el evaluador rechazaría órdenes igual de válidos que el de `items`.
   */
  interchangeable?: number[][];
}
export interface MatchQuestion extends BaseQuestion {
  type: 'match';
  pairs: [string, string][];
  distractors?: string[];
}
export type SimpleQuestion = ChoiceQuestion | MultiQuestion | InputQuestion | OrderQuestion | MatchQuestion;

export interface CaseQuestion extends BaseQuestion {
  type: 'case';
  kind?: string;
  title: string;
  objective?: string;
  context?: string;
  instructions?: string;
  resources?: string;
  expected?: string;
  criteria?: string[];
  solution?: string;
  questions: SimpleQuestion[];
}
export type Question = SimpleQuestion | CaseQuestion;
export const QUESTION_TYPES = ['choice', 'multi', 'input', 'order', 'match', 'case'] as const;
