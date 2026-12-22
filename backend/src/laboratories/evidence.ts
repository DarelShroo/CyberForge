import { randomBytes } from 'node:crypto';
import type { ActivityEvidence, EvidenceRule } from '../catalog/evidence-spec.js';
import { gradeCase } from '../catalog/grading.js';
import { sha256 } from '../common/crypto.js';

/**
 * Evaluación de lo que el alumno entrega de una práctica hecha en SU equipo
 * (herramientas reales, fuera de CyberForge). Reglas deterministas escritas
 * con el laboratorio: ni se ejecuta nada ni opina un modelo. No es
 * infalsificable; exige una salida reconocible, propia y coherente, y además
 * que se entienda.
 */
export const OUTCOMES = ['correct', 'incomplete', 'incorrect', 'unverifiable'] as const;
export type EvidenceOutcome = (typeof OUTCOMES)[number];

export interface EvidenceResult {
  outcome: EvidenceOutcome;
  passed: boolean;
  message: string;
  details: string[];
  /** Resultado de cada pregunta de comprensión, sin la respuesta. */
  questions: { id: string; correct: boolean }[];
  /** Datos de la evidencia que usarán las fases siguientes (p. ej. la IP de la diana). */
  facts: Record<string, string>;
}

export const MAX_FIELD_LENGTH = 16_000;
const MAX_LINE_LENGTH = 1_000;
const MAX_FACT_LENGTH = 200;

const SESSION_PREFIX = 'external/';
export const newExternalSession = (): string => SESSION_PREFIX + randomBytes(12).toString('hex');
export const isExternalSession = (session: string): boolean => session.startsWith(SESSION_PREFIX);
/** Código que el alumno incluye en sus capturas: cambia en cada inicio o reinicio. */
export const evidenceCode = (session: string): string => `CF-${sha256(session).slice(0, 8).toUpperCase()}`;
export const CODE_PLACEHOLDER = '{{codigo}}';

const SECRETS = [
  /-----BEGIN [A-Z ]*PRIVATE KEY-----/,
  /\b(?:sk-[A-Za-z0-9_-]{20,}|gh[pousr]_[A-Za-z0-9]{30,}|AKIA[0-9A-Z]{16})\b/,
];

/** Lo que se copia de una terminal trae colores y retornos de carro. */
// eslint-disable-next-line no-control-regex
const ANSI = /\u001b(?:\[[0-?]*[ -/]*[@-~]|\][^\u0007]*\u0007)/g;
/** Los espacios finales de la terminal no cuentan. Las líneas no se recortan: lo que quedara fuera no se evaluaría. */
const linesOf = (text: string): string[] =>
  text
    .replace(ANSI, '')
    .split(/\r\n|\r|\n/)
    .map((l) => l.trimEnd());

const escapeRegex = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** `{{dato}}` se sustituye por el valor de una fase anterior; sin él, la regla no puede cumplirse. */
export const compilePattern = (pattern: string, facts: Record<string, string>): RegExp =>
  new RegExp(
    pattern.replace(/\{\{([a-z][a-z0-9_]*)\}\}/g, (_, name: string) =>
      Object.hasOwn(facts, name) ? escapeRegex(facts[name]!) : '(?!)',
    ),
    'i',
  );

/** Líneas que encajan con alguna de las expresiones, y los datos con nombre que capturan. */
function match(rule: EvidenceRule, lines: string[], facts: Record<string, string>) {
  const patterns = rule.patterns.map((p) => compilePattern(p, facts));
  const captured: Record<string, string> = {};
  let hits = 0;
  for (const line of lines) {
    const found = patterns.map((p) => p.exec(line)).find(Boolean);
    if (!found) continue;
    hits++;
    for (const [name, value] of Object.entries(found.groups ?? {}))
      if (value && !Object.hasOwn(captured, name)) captured[name] = value.slice(0, MAX_FACT_LENGTH);
  }
  return { ok: hits >= (rule.min ?? 1), captured };
}

export function assessEvidence(
  spec: ActivityEvidence,
  submission: { fields: Record<string, unknown>; answers: Record<string, unknown> },
  context: { code: string; facts: Record<string, string> },
): EvidenceResult {
  const facts: Record<string, string> = {};
  const problems: Record<Exclude<EvidenceOutcome, 'correct'>, string[]> = {
    incorrect: [],
    unverifiable: [],
    incomplete: [],
  };

  for (const field of spec.fields) {
    const raw = Object.hasOwn(submission.fields, field.id) ? submission.fields[field.id] : '';
    const text = typeof raw === 'string' ? raw : '';
    if (!text.trim()) {
      if (!field.optional) problems.incomplete.push(`**${field.label}**: falta la evidencia.`);
      continue;
    }
    if (SECRETS.some((s) => s.test(text))) {
      problems.unverifiable.push(
        `**${field.label}**: parece contener una clave o un token. Quítalo y vuelve a enviarla; no se ha guardado.`,
      );
      continue;
    }
    const lines = linesOf(text);
    if (lines.some((l) => l.length > MAX_LINE_LENGTH)) {
      problems.unverifiable.push(
        `**${field.label}**: tiene líneas de más de ${MAX_LINE_LENGTH} caracteres, que no son de la salida pedida. Pega solo la salida de la orden.`,
      );
      continue;
    }
    const unknown = field.rules.find((r) => r.kind === 'identify' && !match(r, lines, context.facts).ok);
    if (unknown) {
      problems.unverifiable.push(`**${field.label}**: ${unknown.feedback}`);
      continue;
    }
    if (field.code && !text.toUpperCase().includes(context.code)) {
      problems.unverifiable.push(
        `**${field.label}**: no aparece tu código \`${context.code}\`. Repite la captura con la orden propuesta, que lo incluye.`,
      );
    }
    for (const rule of field.rules) {
      const { ok, captured } = match(rule, lines, { ...context.facts, ...facts });
      if (rule.kind === 'forbid') {
        if (ok) problems.incorrect.push(`**${field.label}**: ${rule.feedback}`);
        continue;
      }
      if (!ok) problems.incomplete.push(`**${field.label}**: ${rule.feedback}`);
      for (const [name, value] of Object.entries(captured)) {
        const known = context.facts[name] ?? facts[name];
        if (known !== undefined && known.toLowerCase() !== value.toLowerCase())
          problems.incorrect.push(
            `**${field.label}**: aparece \`${value}\`, pero antes habías entregado \`${known}\`. Las evidencias tienen que ser del mismo entorno.`,
          );
        else facts[name] = value;
      }
    }
  }

  const { results: questions } = gradeCase({ questions: spec.questions ?? [] }, submission.answers);
  const wrong = questions.filter((q) => !q.correct).length;
  const outcome: EvidenceOutcome =
    (['incorrect', 'unverifiable', 'incomplete'] as const).find((o) => problems[o].length) ??
    (wrong ? 'incomplete' : 'correct');
  const details = [...problems.incorrect, ...problems.unverifiable, ...problems.incomplete];
  if (wrong) details.push(`Preguntas por revisar: ${wrong} de ${questions.length}.`);
  const messages: Record<EvidenceOutcome, string> = {
    correct: 'Evidencia coherente con el objetivo y preguntas correctas.',
    incomplete: problems.incomplete.length
      ? 'Vas bien, pero falta información para dar la fase por buena.'
      : 'La evidencia es válida. Repasa las preguntas: también cuenta entender el resultado.',
    incorrect: 'La evidencia muestra algo que no cumple el objetivo.',
    unverifiable: 'Con lo entregado no se puede comprobar el resultado.',
  };
  return { outcome, passed: outcome === 'correct', message: messages[outcome], details, questions, facts };
}
