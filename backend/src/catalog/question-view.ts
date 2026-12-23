import { publicMatch, publicOrder } from './grading.js';
import { renderMarkdown as md } from './markdown.js';
import type { Question, SimpleQuestion } from './questions.js';

/** Pregunta para el navegador: se construye campo a campo, así un campo privado nuevo no se filtra solo. */
export function publicQuestion(q: Question): Record<string, unknown> {
  const base = {
    id: q.id,
    type: q.type,
    prompt: q.prompt,
    hint: q.hint,
    origin: q.origin,
    placeholder: q.placeholder,
    ce: q.ce,
    difficulty: q.difficulty,
    concepts: q.concepts,
  };
  switch (q.type) {
    case 'choice':
    case 'multi':
      return { ...base, options: q.options };
    case 'input':
      return base;
    case 'order':
      return { ...base, ...publicOrder(q) };
    case 'match':
      return { ...base, ...publicMatch(q) };
    case 'case':
      return {
        id: q.id,
        type: 'case',
        kind: q.kind || 'Caso práctico',
        title: q.title,
        prompt: q.prompt,
        objective: q.objective || '',
        contextHtml: md(q.context),
        instructionsHtml: md(q.instructions),
        resourcesHtml: md(q.resources),
        expectedHtml: md(q.expected),
        criteria: q.criteria ?? [],
        hasSolution: Boolean(q.solution),
        difficulty: q.difficulty,
        concepts: q.concepts,
        questions: q.questions.map(publicQuestion),
      };
  }
}

/** Respuesta correcta en texto, para mostrarla cuando ya se puede revelar. */
export function answerText(q: SimpleQuestion): string | null {
  switch (q.type) {
    case 'choice':
      return q.options[q.answer] ?? null;
    case 'multi':
      return q.answer.map((i) => q.options[i]).join(' · ');
    case 'input':
      return q.accepted || null;
    case 'order': {
      const groups = q.interchangeable ?? [];
      return q.items
        .map((t, i) => {
          const g = groups.find((x) => x.includes(i));
          if (!g) return `${i + 1}. ${t}`;
          if (i !== g[0]) return null;
          return `${i + 1}–${i + g.length}. ${g.map((j) => q.items[j]).join(' · ')} (en cualquier orden)`;
        })
        .filter((x) => x !== null)
        .join(' → ');
    }
    case 'match':
      return q.pairs.map(([l, r]) => `${l} → ${r}`).join(' · ');
  }
}

export type ExerciseSolutionView =
  | { answer: string | null; explanation: string | null }
  | { solutionHtml: string; questions: { id: string; answer: string | null; explanation: string | null }[] };

/** Solución modelo de un ejercicio (solo se envía cuando el alumno puede verla). */
export function exerciseSolution(q: Question): ExerciseSolutionView {
  if (q.type !== 'case') return { answer: answerText(q), explanation: q.explanation || null };
  return {
    solutionHtml: md(q.solution),
    questions: q.questions.map((x) => ({ id: x.id, answer: answerText(x), explanation: x.explanation || null })),
  };
}
