import type { Question } from '@/api/types';

export type Answer = number | number[] | string | undefined;

/** Respuesta inicial de cada tipo (lo que se envía si el alumno no toca nada). */
export function initialAnswer(q: Question): Answer {
  if (q.type === 'multi') return [];
  if (q.type === 'input') return '';
  if (q.type === 'order') return (q.items ?? []).map((_, i) => i);
  if (q.type === 'match') return (q.left ?? []).map(() => -1);
  return undefined;
}

/** ¿Está sin responder? (ordenar siempre tiene un orden: nunca está vacía). */
export function isEmptyAnswer(q: Question, a: Answer): boolean {
  if (q.type === 'input') return !String(a ?? '').trim();
  if (q.type === 'multi') return !(a as number[] | undefined)?.length;
  if (q.type === 'order') return false;
  if (q.type === 'match') return !Array.isArray(a) || a.length === 0 || a.some((v) => v < 0);
  return a === undefined;
}
