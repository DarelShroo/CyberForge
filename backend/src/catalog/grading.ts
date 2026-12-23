import type { CaseQuestion, InputQuestion, MatchQuestion, OrderQuestion, Question } from './questions.js';

/**
 * Corrección de ejercicios y evaluaciones. Las respuestas solo existen en el
 * servidor; el navegador nunca las recibe.
 *
 *   choice  índice de la opción correcta
 *   multi   conjunto de índices correctos (el orden no importa)
 *   input   texto que encaja con algún patrón (anclado, espacios normalizados y, salvo
 *           `caseSensitive`, sin distinguir mayúsculas)
 *   order   pasos en el orden correcto; el alumno los ve barajados (de forma
 *           determinista) y devuelve los índices mostrados en su orden. Los
 *           pasos de un grupo `interchangeable` pueden ir en cualquier orden
 *           dentro de las posiciones del grupo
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

/** Grupo intercambiable de cada paso (undefined si su posición es fija). */
const orderGroups = (q: OrderQuestion): (number | undefined)[] => {
  const group: (number | undefined)[] = q.items.map(() => undefined);
  (q.interchangeable ?? []).forEach((g, gi) => g.forEach((i) => (group[i] = gi)));
  return group;
};

const isIndexList = (a: unknown, n: number, length: number): a is number[] =>
  Array.isArray(a) &&
  a.length === length &&
  a.every((v) => Number.isInteger(v) && (v as number) >= 0 && (v as number) < n);

/**
 * «Todas las anteriores», «Ninguno de los anteriores»…: solo tienen sentido en
 * la última posición, así que al barajar se quedan ahí.
 */
export const REFERS_TO_PREVIOUS = /^\s*(de\s+)?(todas|todos|todo|ninguna|ninguno|cualquiera)\b.*\banterior(es)?\b/i;

/** Orden barajado de las opciones de un intento: la que remite a las anteriores sigue la última. */
export function shuffledOptions(options: readonly string[], shuffle: (list: number[]) => number[]): number[] {
  const indices = options.map((_, i) => i);
  if (options.length > 1 && REFERS_TO_PREVIOUS.test(options.at(-1)!))
    return [...shuffle(indices.slice(0, -1)), indices.length - 1];
  return shuffle(indices);
}

/** Patrones de una pregunta input, tal y como se corrigen. */
export const inputPatterns = (q: InputQuestion): RegExp[] =>
  q.answer.patterns.map((p) => new RegExp(`^(?:${p})$`, q.caseSensitive ? '' : 'i'));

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
      return inputPatterns(q).some((p) => p.test(text));
    }
    case 'order': {
      const n = q.items.length;
      if (!isIndexList(answer, n, n) || new Set(answer).size !== n) return false;
      const perm = displayOrder(q.id, n);
      // Cada posición tiene su paso o, si es de un grupo intercambiable, otro del mismo grupo.
      const group = orderGroups(q);
      return answer.every(
        (shown, k) => perm[shown] === k || (group[k] !== undefined && group[k] === group[perm[shown]!]),
      );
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
