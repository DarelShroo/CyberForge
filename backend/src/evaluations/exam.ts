import { randomInt } from 'node:crypto';
import type { TopicContent } from '../catalog/catalog.js';
import { questionKey } from '../catalog/content-bundle.js';
import { isCorrect, shuffledOptions } from '../catalog/grading.js';
import { answerText, publicQuestion } from '../catalog/question-view.js';
import type { Question } from '../catalog/questions.js';

/**
 * Evaluaciones con banco de preguntas (tema, unidad y asignatura).
 *
 * - Cada intento es una muestra aleatoria del banco, repartida entre los temas
 *   del ámbito, con preguntas y opciones barajadas. El navegador recibe su id
 *   y las preguntas sin respuestas; el resto queda en la base de datos.
 * - La corrección detallada solo se muestra al aprobar o tras REVEAL_AFTER
 *   intentos: antes se sabe qué se falló, no cuál era la respuesta.
 * - Un intento en curso se reanuda: no se puede «volver a tirar».
 */
export const REVEAL_AFTER = 3;
export const TOPIC_DEFAULT_SIZE = 15;
export const UNIT_SIZE = 20;
export const SUBJECT_SIZE = 30;
export const EXAM_PASS = 60;

export const assessmentSize = (a: { size: number | null; questions: unknown[] }): number =>
  Math.min(a.questions.length, a.size || TOPIC_DEFAULT_SIZE);

export function shuffle<T>(list: readonly T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = randomInt(i + 1);
    [a[i], a[j]] = [a[j]!, a[i]!];
  }
  return a;
}

/** Muestra equilibrada: una pregunta de cada grupo por turnos, para que todos los temas estén presentes. */
export function sample<T>(groups: readonly T[][], size: number): T[] {
  const queues = shuffle(groups.map((g) => shuffle(g)).filter((g) => g.length));
  const out: T[] = [];
  while (out.length < size && queues.some((q) => q.length)) {
    for (const q of queues) if (q.length && out.length < size) out.push(q.pop()!);
  }
  return shuffle(out);
}

/** Pregunta del banco: `key` es la que ve el navegador; `id`, la de la base de datos. */
export interface BankEntry {
  id: string;
  key: string;
  q: Question;
  topicId: string;
  topicTitle: string;
}
export interface AttemptEntry {
  questionId: string;
  optionOrder: number[];
}

export const buildBank = (topics: TopicContent[]): BankEntry[][] =>
  topics
    .filter((t) => t.assessment)
    .map((t) =>
      t.assessment!.questions.map((q) => ({
        id: questionKey(t.key, q.id),
        key: `${t.summary.id}:${q.id}`,
        q,
        topicId: t.summary.id,
        topicTitle: t.summary.title,
      })),
    );

export const drawAttempt = (bank: BankEntry[][], size: number): AttemptEntry[] =>
  sample(bank, size).map(({ id, q }) => ({
    questionId: id,
    optionOrder: q.type === 'choice' || q.type === 'multi' ? shuffledOptions(q.options, shuffle) : [],
  }));

/**
 * Preguntas del intento que se pueden mostrar y corregir. Una retirada del banco, o una choice/multi cuyas
 * opciones ya no coinciden con las barajadas al abrir, no se muestra ni se corrige, pero sigue contando en el
 * total del intento (ver `gradeAttempt`): retirarla no puede subir la nota.
 */
function entriesOf(bank: BankEntry[][], attempt: AttemptEntry[]) {
  const byId = new Map(bank.flat().map((e) => [e.id, e]));
  return attempt.flatMap(({ questionId, optionOrder }) => {
    const entry = byId.get(questionId);
    if (!entry) return [];
    const { q } = entry;
    if ((q.type === 'choice' || q.type === 'multi') && q.options.length !== optionOrder.length) return [];
    return [{ entry, optionOrder }];
  });
}

export function publicAttemptQuestions(bank: BankEntry[][], attempt: AttemptEntry[]) {
  return entriesOf(bank, attempt).map(({ entry, optionOrder }) => {
    const out = { ...publicQuestion(entry.q), id: entry.key, topic: entry.topicTitle } as Record<string, unknown>;
    if (optionOrder.length && 'options' in entry.q)
      out.options = optionOrder.map((i) => (entry.q as { options: string[] }).options[i]);
    return out;
  });
}

/** Traduce la respuesta (posiciones mostradas) a las posiciones originales. */
export function toOriginal(q: Question, optionOrder: number[], answer: unknown): unknown {
  if (!optionOrder.length) return answer;
  const map = (shown: unknown) => (Number.isInteger(shown) ? (optionOrder[shown as number] ?? -1) : -1);
  if (q.type === 'choice') return map(answer);
  if (q.type === 'multi') return Array.isArray(answer) ? answer.map(map) : answer;
  return answer;
}

export function gradeAttempt(
  bank: BankEntry[][],
  attempt: AttemptEntry[],
  answers: Record<string, unknown>,
  passScore: number,
) {
  const checked = entriesOf(bank, attempt).map(({ entry, optionOrder }) => {
    const given = Object.hasOwn(answers, entry.key) ? answers[entry.key] : undefined;
    return { entry, correct: isCorrect(entry.q, toOriginal(entry.q, optionOrder, given)) };
  });
  const correctCount = checked.filter((c) => c.correct).length;
  const total = attempt.length;
  // Todo con enteros: con coma flotante, 23/40 daría 57 y un 69,7 % podría figurar como 70 sin aprobar.
  const passed = total > 0 && correctCount * 100 >= passScore * total;
  let score = total ? Math.floor((200 * correctCount + total) / (2 * total)) : 0;
  // Nunca «nota >= mínimo» y suspenso: si el redondeo la subiera hasta el mínimo sin llegar, se trunca.
  if (total && !passed && score >= passScore) score = Math.floor((100 * correctCount) / total);

  // Puntos débiles: temas y criterios con preguntas falladas en este intento.
  const weak = new Map<string, { topicId: string; topic: string; wrong: number; total: number; ce: Set<string> }>();
  for (const { entry, correct } of checked) {
    let w = weak.get(entry.topicId);
    if (!w)
      weak.set(
        entry.topicId,
        (w = { topicId: entry.topicId, topic: entry.topicTitle, wrong: 0, total: 0, ce: new Set() }),
      );
    w.total += 1;
    if (correct) continue;
    w.wrong += 1;
    for (const ce of entry.q.ce ?? []) w.ce.add(ce);
  }
  return {
    score,
    correctCount,
    total,
    passed,
    checked,
    weakPoints: [...weak.values()]
      .filter((w) => w.wrong > 0)
      .map((w) => ({ ...w, ce: [...w.ce] }))
      .sort((a, b) => b.wrong / b.total - a.wrong / a.total),
  };
}

export const gradedResults = (checked: ReturnType<typeof gradeAttempt>['checked'], reveal: boolean) =>
  checked.map(({ entry, correct }) => ({
    id: entry.key,
    correct,
    topicId: entry.topicId,
    topic: entry.topicTitle,
    ...(reveal
      ? {
          answer: entry.q.type === 'case' ? null : answerText(entry.q),
          explanation: entry.q.explanation || null,
        }
      : {}),
  }));
