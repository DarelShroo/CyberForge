import { describe, expect, test } from '@jest/globals';
import { displayOrder, isCorrect, publicMatch, publicOrder, shuffledOptions } from '../../src/catalog/grading.js';
import type { Question, SimpleQuestion } from '../../src/catalog/questions.js';
import { shuffle, toOriginal } from '../../src/evaluations/exam.js';
import { bundle } from '../support/content.js';

/**
 * Todas las preguntas reales del curso (ejercicios, subpreguntas de casos,
 * evaluaciones y comprensión de las prácticas), una por una: la respuesta
 * modelo se acepta y cualquier otra respuesta posible se rechaza. Las
 * combinaciones se enumeran completas cuando caben (multi hasta 2^n, order
 * hasta 7! permutaciones); si no, se prueban todas las de un solo cambio.
 */

interface Item {
  where: string;
  q: SimpleQuestion;
  inExam: boolean;
}

const items: Item[] = [];
const add = (q: Question, where: string, inExam: boolean) => {
  if (q.type === 'case') for (const sub of q.questions) items.push({ where: `${where}/${sub.id}`, q: sub, inExam });
  else items.push({ where, q, inExam });
};
for (const t of bundle.topics) {
  for (const q of t.exercises) add(q, `${t.subjectId}/${t.id}/exercises/${q.id}`, false);
  for (const q of t.assessment?.questions ?? []) add(q, `${t.subjectId}/${t.id}/assessment/${q.id}`, true);
}
for (const lab of bundle.labs)
  for (const a of lab.activities)
    for (const q of a.evidence?.questions ?? []) add(q, `labs/${lab.id}/${a.id}/${q.id}`, false);

const byType = (type: SimpleQuestion['type']) => items.filter((i) => i.q.type === type);
const subsets = (n: number): number[][] =>
  Array.from({ length: 2 ** n }, (_, mask) => [...Array(n).keys()].filter((i) => mask & (1 << i)));
const permutations = (n: number): number[][] =>
  n <= 1
    ? [[...Array(n).keys()]]
    : permutations(n - 1).flatMap((p) => Array.from({ length: n }, (_, k) => [...p.slice(0, k), n - 1, ...p.slice(k)]));
const sameSet = (a: number[], b: number[]) => a.length === b.length && a.every((x) => b.includes(x));
/** Respuestas que no son de ningún tipo válido: nunca pueden aprobar. */
const MALFORMED: unknown[] = [undefined, null, '', '   ', {}, [], true, false, NaN, -1, 1e9, 'a'.repeat(301)];
/** Texto que no responde a nada: ninguna pregunta input puede aceptarlo. */
const JUNK = [
  'a',
  'x',
  '?',
  '*',
  '.*',
  '-',
  'test',
  'no sé',
  'N/A',
  'ninguno',
  "' OR 1=1 --",
  '<script>alert(1)</script>',
];

/** Lista de fallos para que el informe diga qué preguntas, no solo cuántas. */
const failures = (list: Item[], check: (i: Item) => string | null) =>
  list.flatMap((i) => {
    const why = check(i);
    return why ? [`${i.where}: ${why}`] : [];
  });

describe('banco real de preguntas', () => {
  test('el inventario contiene todas las preguntas del curso', () => {
    // 2 793 preguntas en el inventario de la auditoría (docs/auditoria/AUDITORIA_INTEGRAL_VALIDACION_CYBERFORGE.md).
    expect(items.length).toBeGreaterThanOrEqual(2793);
    expect(new Set(items.map((i) => i.where)).size).toBe(items.length);
  });

  test('choice: solo la opción marcada aprueba, y nada malformado', () => {
    expect(
      failures(byType('choice'), ({ q }) => {
        if (q.type !== 'choice') return null;
        for (let i = 0; i < q.options.length; i++)
          if (isCorrect(q, i) !== (i === q.answer)) return `la opción ${i} da ${!(i === q.answer)}`;
        for (const bad of [...MALFORMED, String(q.answer), [q.answer], q.options.length])
          if (isCorrect(q, bad)) return `acepta ${JSON.stringify(bad)}`;
        return null;
      }),
    ).toEqual([]);
  });

  test('multi: de todas las selecciones posibles solo aprueba el conjunto marcado', () => {
    expect(
      failures(byType('multi'), ({ q }) => {
        if (q.type !== 'multi') return null;
        if (q.options.length > 12) return 'demasiadas opciones para enumerarlas';
        for (const s of subsets(q.options.length))
          if (isCorrect(q, s) !== sameSet(s, q.answer))
            return `la selección ${JSON.stringify(s)} da ${!sameSet(s, q.answer)}`;
        if (!isCorrect(q, [...q.answer].reverse().concat(q.answer)))
          return 'el orden o los duplicados cambian el resultado';
        for (const bad of MALFORMED) if (isCorrect(q, bad)) return `acepta ${JSON.stringify(bad)}`;
        return null;
      }),
    ).toEqual([]);
  });

  test('input: la respuesta modelo aprueba; vacío, basura y respuestas de otras preguntas no', () => {
    const inputs = byType('input');
    const models = inputs.map(({ q }) => (q.type === 'input' ? q.accepted! : ''));
    expect(
      failures(inputs, ({ q }) => {
        if (q.type !== 'input') return null;
        if (!q.accepted) return 'sin respuesta modelo';
        if (!isCorrect(q, q.accepted)) return `rechaza su respuesta modelo «${q.accepted}»`;
        if (!isCorrect(q, `  ${q.accepted}  `)) return 'los espacios alrededor cambian el resultado';
        for (const bad of [...MALFORMED, ...JUNK]) if (isCorrect(q, bad)) return `acepta ${JSON.stringify(bad)}`;
        // La respuesta modelo de otra pregunta no debería servir aquí (salvo que sea la misma). Los
        // números se repiten con sentidos distintos (p. ej. 0 también es el descriptor de stdin).
        const foreign = models.find(
          (m) => m && !/^\d+$/.test(m) && m.toLowerCase() !== q.accepted!.toLowerCase() && isCorrect(q, m),
        );
        return foreign ? `acepta «${foreign}», respuesta de otra pregunta` : null;
      }),
    ).toEqual([]);
  });

  test('order: de todas las permutaciones solo aprueban las correctas', () => {
    expect(
      failures(byType('order'), ({ q }) => {
        if (q.type !== 'order') return null;
        const n = q.items.length;
        const shown = publicOrder(q).items;
        const right = q.items.map((t) => shown.indexOf(t));
        if (!isCorrect(q, right)) return 'rechaza el orden correcto';
        const groupOf = (i: number) => (q.interchangeable ?? []).findIndex((g) => g.includes(i));
        const expected = (p: number[]) => {
          const perm = displayOrder(q.id, n);
          return p.every((s, k) => perm[s] === k || (groupOf(k) >= 0 && groupOf(k) === groupOf(perm[s]!)));
        };
        if (n > 8) return 'demasiados pasos para enumerarlos';
        for (const p of permutations(n))
          if (isCorrect(q, p) !== expected(p)) return `la permutación ${JSON.stringify(p)}`;
        for (const bad of [...MALFORMED, right.slice(0, -1), [...right, right[0]], right.map(() => right[0])])
          if (isCorrect(q, bad)) return `acepta ${JSON.stringify(bad)}`;
        return null;
      }),
    ).toEqual([]);
  });

  test('match: de todas las asignaciones posibles solo aprueba la correcta', () => {
    expect(
      failures(byType('match'), ({ q }) => {
        if (q.type !== 'match') return null;
        const { options } = publicMatch(q);
        const right = q.pairs.map(([, r]) => options.indexOf(r));
        if (!isCorrect(q, right)) return 'rechaza las parejas correctas';
        const total = options.length ** q.pairs.length;
        if (total <= 200_000) {
          let accepted = 0;
          const walk = (prefix: number[]) => {
            if (prefix.length === q.pairs.length) return void (accepted += Number(isCorrect(q, prefix)));
            for (let i = 0; i < options.length; i++) walk([...prefix, i]);
          };
          walk([]);
          if (accepted !== 1) return `${accepted} asignaciones aprueban`;
        } else {
          // Todas las de un solo cambio: cualquier fila con cualquier otra opción.
          for (let row = 0; row < right.length; row++)
            for (let o = 0; o < options.length; o++)
              if (
                o !== right[row] &&
                isCorrect(
                  q,
                  right.map((v, k) => (k === row ? o : v)),
                )
              )
                return `la fila ${row} acepta la opción ${o}`;
        }
        for (const bad of [...MALFORMED, right.slice(0, -1)])
          if (isCorrect(q, bad)) return `acepta ${JSON.stringify(bad)}`;
        return null;
      }),
    ).toEqual([]);
  });

  test('evaluaciones: con opciones barajadas, la selección mostrada correcta aprueba y cualquier otra no', () => {
    const exam = items.filter((i) => i.inExam && (i.q.type === 'choice' || i.q.type === 'multi'));
    expect(
      failures(exam, ({ q }) => {
        if (q.type !== 'choice' && q.type !== 'multi') return null;
        for (let round = 0; round < 5; round++) {
          const order = shuffledOptions(q.options, shuffle);
          const shownOf = (orig: number) => order.indexOf(orig);
          if (q.type === 'choice') {
            for (let s = 0; s < order.length; s++)
              if (isCorrect(q, toOriginal(q, order, s)) !== (s === shownOf(q.answer))) return `posición mostrada ${s}`;
          } else {
            const right = q.answer.map(shownOf);
            if (!isCorrect(q, toOriginal(q, order, right))) return 'rechaza la selección correcta mostrada';
            if (q.answer.length < q.options.length && isCorrect(q, toOriginal(q, order, q.answer)))
              if (!sameSet(right, q.answer)) return 'acepta las posiciones originales';
          }
        }
        return null;
      }),
    ).toEqual([]);
  });
});
