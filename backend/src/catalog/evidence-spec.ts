import type { SimpleQuestion } from './questions.js';

/**
 * Evidencias que pide una actividad hecha en el equipo del alumno. Una
 * actividad se verifica con `check` (script en su máquina de CyberForge) o con
 * `evidence`, nunca con las dos cosas.
 */
export interface EvidenceRule {
  /**
   * identify  sin esto no se reconoce la salida pedida → no verificable
   * expect    tiene que aparecer → si falta, incompleta
   * forbid    no puede aparecer → si aparece, incorrecta
   */
  kind: 'identify' | 'expect' | 'forbid';
  /**
   * Expresiones regulares; cada una se prueba línea a línea y sin distinguir
   * mayúsculas. Un grupo con nombre guarda un dato para las fases siguientes,
   * que lo usan como {{nombre}}.
   */
  patterns: string[];
  /** Líneas que deben encajar (1 si no se indica). */
  min?: number;
  /** Qué revisar, sin dar la solución. */
  feedback: string;
}
export interface EvidenceField {
  id: string;
  label: string;
  help?: string;
  placeholder?: string;
  optional?: boolean;
  /** La captura tiene que incluir el código personal del laboratorio. */
  code?: boolean;
  rules: EvidenceRule[];
}
export interface ActivityEvidence {
  fields: EvidenceField[];
  /** Comprensión del procedimiento. */
  questions?: SimpleQuestion[];
}
export const RULE_KINDS = ['identify', 'expect', 'forbid'] as const;
