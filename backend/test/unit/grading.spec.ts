import { describe, expect, test } from '@jest/globals';
import { gradeCase, isCorrect, publicMatch, publicOrder } from '../../src/catalog/grading.js';
import type {
  CaseQuestion,
  ChoiceQuestion,
  InputQuestion,
  MatchQuestion,
  MultiQuestion,
  OrderQuestion,
} from '../../src/catalog/questions.js';

const base = { id: 'q', prompt: '¿?' };
const choice = (answer: number, id = 'q'): ChoiceQuestion => ({
  ...base,
  id,
  type: 'choice',
  options: ['a', 'b', 'c'],
  answer,
});
const input = (pattern: string, id = 'q'): InputQuestion => ({
  ...base,
  id,
  type: 'input',
  answer: { patterns: [pattern] },
});
const asCase = (...questions: CaseQuestion['questions']) => ({ type: 'case', questions }) as CaseQuestion;

describe('corrección', () => {
  test('choice: solo acepta el índice exacto', () => {
    expect(isCorrect(choice(2), 2)).toBe(true);
    for (const wrong of [1, '2', undefined, null, [2]]) expect(isCorrect(choice(2), wrong)).toBe(false);
  });

  test('multi: el orden y los duplicados no importan, la selección sí', () => {
    const q: MultiQuestion = { ...base, type: 'multi', options: ['a', 'b', 'c', 'd', 'e'], answer: [0, 1, 4] };
    expect(isCorrect(q, [4, 0, 1])).toBe(true);
    expect(isCorrect(q, [0, 1, 1, 4])).toBe(true);
    for (const wrong of [[0, 1], [0, 1, 4, 2], 'x']) expect(isCorrect(q, wrong)).toBe(false);
  });

  test('input: patrones anclados, sin mayúsculas y con espacios normalizados', () => {
    const q = input('(sudo )?sshd -t');
    for (const ok of ['sshd -t', '  sudo   sshd -t ', 'SSHD -T']) expect(isCorrect(q, ok)).toBe(true);
    for (const wrong of ['sshd -t; rm -rf /', '', 'a'.repeat(301), 7]) expect(isCorrect(q, wrong)).toBe(false);
  });

  test('case: solo se resuelve con todas las subpreguntas correctas', () => {
    const q = asCase(choice(1, 'a'), input('10\\.0\\.0\\.5', 'b'));
    expect(gradeCase(q, { a: 1, b: ' 10.0.0.5 ' })).toEqual({
      correct: true,
      results: [
        { id: 'a', correct: true },
        { id: 'b', correct: true },
      ],
    });
    for (const wrong of [{ a: 1, b: '10.0.0.6' }, { a: 1 }, null, [1, '10.0.0.5']])
      expect(gradeCase(q, wrong).correct).toBe(false);
    expect(isCorrect(q, { a: 1, b: '10.0.0.5' })).toBe(true);
  });

  test('order: se corrige con los índices de la vista barajada, que nunca sale ya ordenada', () => {
    const items = ['Preparación', 'Detección', 'Contención', 'Erradicación', 'Recuperación'];
    const q: OrderQuestion = { ...base, id: 'pasos-ir', type: 'order', items };
    const pub = publicOrder(q);
    expect(pub.items).not.toEqual(items);
    expect([...pub.items].sort()).toEqual([...items].sort());
    expect(publicOrder(q)).toEqual(pub);
    const right = items.map((t) => pub.items.indexOf(t));
    expect(isCorrect(q, right)).toBe(true);
    for (const wrong of [[0, 1, 2, 3, 4], [...right].reverse(), [0, 0, 1, 2, 3], right.slice(0, 4), 'x'])
      expect(isCorrect(q, wrong)).toBe(false);
  });

  test('match: cada elemento con su pareja; los distractores nunca son correctos', () => {
    const q: MatchQuestion = {
      ...base,
      id: 'puertos',
      type: 'match',
      pairs: [
        ['SSH', '22/tcp'],
        ['HTTPS', '443/tcp'],
        ['DNS', '53/udp'],
      ],
      distractors: ['80/tcp'],
    };
    const pub = publicMatch(q);
    expect(pub.left).toEqual(['SSH', 'HTTPS', 'DNS']);
    expect(pub.options).toHaveLength(4);
    const right = q.pairs.map(([, r]) => pub.options.indexOf(r));
    expect(isCorrect(q, right)).toBe(true);
    const [a, b, c] = right;
    for (const wrong of [
      [b, a, c],
      [a, b, pub.options.indexOf('80/tcp')],
      [a, b],
      [9, 9, 9],
    ])
      expect(isCorrect(q, wrong)).toBe(false);
  });

  test('order y match dentro de un caso práctico', () => {
    const o: OrderQuestion = { ...base, id: 'o', type: 'order', items: ['a', 'b', 'c'] };
    const m: MatchQuestion = {
      ...base,
      id: 'm',
      type: 'match',
      pairs: [
        ['x', '1'],
        ['y', '2'],
        ['z', '3'],
      ],
    };
    const answer = {
      o: o.items.map((t) => publicOrder(o).items.indexOf(t)),
      m: m.pairs.map(([, r]) => publicMatch(m).options.indexOf(r)),
    };
    expect(gradeCase(asCase(o, m), answer).correct).toBe(true);
    expect(gradeCase(asCase(o, m), { ...answer, m: [0, 0, 0] }).correct).toBe(false);
  });
});
