import type { CaseQuestion, MatchQuestion, OrderQuestion, Question } from './questions.js';

/**
 * Corrección de ejercicios y evaluaciones. Las respuestas solo existen en el
 * servidor; el navegador nunca las recibe.
 *
 *   choice  índice de la opción correcta
 *   multi   conjunto de índices correctos (el orden no importa)
 *   input   texto que encaja con algún patrón (anclado, sin mayúsculas, espacios normalizados)
 *   order   pasos en el orden correcto; el alumno los ve barajados (de forma
 *           determinista) y devuelve los índices mostrados en su orden
 *   match   parejas; la columna derecha se muestra barajada, con distractores
 *   case    caso práctico: se resuelve si todas sus subpreguntas son correctas
 */

/**
 * Permutación determinista de n elementos a partir de un texto (el id de la
 * pregunta): perm[posición mostrada] = posición original. Nunca es la
 * identidad si n > 1: la solución no puede ser lo primero que se ve.
 */
export function displayOrder(seed: string, n: number): number[] {
  let h = 2166136261;
  for (const ch of seed) {
    h ^= ch.codePointAt(0)!;
    h = Math.imul(h, 16777619) >>> 0;
  }
  const random = () => {
    h = (h + 0x6d2b79f5) >>> 0;
    let t = h;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const perm = Array.from({ length: n }, (_, i) => i);
  for (let i = n - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [perm[i], perm[j]] = [perm[j]!, perm[i]!];
  }
  if (n > 1 && perm.every((v, i) => v === i)) perm.push(perm.shift()!);
  return perm;
}

const matchOptions = (q: MatchQuestion) => [...q.pairs.map((p) => p[1]), ...(q.distractors ?? [])];
const matchSeed = (q: MatchQuestion) => `${q.id}:match`;

/** Forma pública (sin respuestas) de los tipos interactivos. */
export function publicOrder(q: OrderQuestion): { items: string[] } {
  return { items: displayOrder(q.id, q.items.length).map((i) => q.items[i]!) };
}
export function publicMatch(q: MatchQuestion): { left: string[]; options: string[] } {
  const options = matchOptions(q);
  return {
    left: q.pairs.map((p) => p[0]),
    options: displayOrder(matchSeed(q), options.length).map((i) => options[i]!),
  };
}

const isIndexList = (a: unknown, n: number, length: number): a is number[] =>
  Array.isArray(a) &&
  a.length === length &&
  a.every((v) => Number.isInteger(v) && (v as number) >= 0 && (v as number) < n);

export const normalizeText = (value: unknown): string =>
  typeof value === 'string' || typeof value === 'number' ? String(value).trim().replace(/\s+/g, ' ') : '';

export function isCorrect(q: Question, answer: unknown): boolean {
  switch (q.type) {
    case 'choice':
      return Number.isInteger(answer) && answer === q.answer;
    case 'multi': {
      if (!Array.isArray(answer) || !answer.every(Number.isInteger)) return false;
      const given = new Set(answer as number[]);
      return given.size === new Set(q.answer).size && q.answer.every((i) => given.has(i));
    }
    case 'input': {
      const text = normalizeText(answer);
      if (!text || text.length > 300) return false;
      return q.answer.patterns.some((p) => new RegExp(`^(?:${p})$`, 'i').test(text));
    }
    case 'order': {
      const n = q.items.length;
      if (!isIndexList(answer, n, n) || new Set(answer).size !== n) return false;
      const perm = displayOrder(q.id, n);
      return answer.every((shown, k) => perm[shown] === k);
    }
    case 'match': {
      const total = matchOptions(q).length;
      if (!isIndexList(answer, total, q.pairs.length)) return false;
      const perm = displayOrder(matchSeed(q), total);
      return answer.every((shown, i) => perm[shown] === i);
    }
    case 'case':
      return gradeCase(q, answer).correct;
  }
}

export interface CaseGrade {
  correct: boolean;
  results: { id: string; correct: boolean }[];
}

/** Resultado por subpregunta: cuáles son correctas, nunca cuál era la respuesta. */
export function gradeCase(q: Pick<CaseQuestion, 'questions'>, answer: unknown): CaseGrade {
  const given =
    answer && typeof answer === 'object' && !Array.isArray(answer) ? (answer as Record<string, unknown>) : {};
  const results = q.questions.map((x) => ({
    id: x.id,
    correct: isCorrect(x, Object.hasOwn(given, x.id) ? given[x.id] : undefined),
  }));
  return { correct: results.length > 0 && results.every((r) => r.correct), results };
}
