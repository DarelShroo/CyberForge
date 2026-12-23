import { describe, expect, test } from '@jest/globals';
import type { ContentBundle } from '../../src/catalog/content-bundle.js';
import { validateContent } from '../../src/catalog/content-validator.js';
import type { Question } from '../../src/catalog/questions.js';
import { bundle } from '../support/content.js';

/** Reglas del validador añadidas en la auditoría de validación (2026-12-22). */
const withExercise = (q: Question, inAssessment = false): string[] => {
  const copy = structuredClone<ContentBundle>(bundle);
  const topic = copy.topics.find((t) => t.assessment)!;
  if (inAssessment) topic.assessment!.questions.push(q);
  else topic.exercises.push(q);
  return validateContent(copy);
};
const base = { id: 'auditoria-x', prompt: '¿?' };

describe('validador: preguntas que no se pueden corregir bien', () => {
  test('el contenido real no tiene ninguno de estos problemas', () => {
    expect(validateContent(bundle)).toEqual([]);
  });

  test.each<[string, Question, RegExp]>([
    [
      'opciones repetidas en choice',
      { ...base, type: 'choice', options: ['TCP', 'UDP', 'TCP '], answer: 0 },
      /opciones repetidas/,
    ],
    [
      'opciones repetidas en multi',
      { ...base, type: 'multi', options: ['a', 'a', 'b'], answer: [0] },
      /opciones repetidas/,
    ],
    [
      'multi con índices repetidos',
      { ...base, type: 'multi', options: ['a', 'b', 'c'], answer: [0, 0] },
      /índices repetidos/,
    ],
    [
      '«Todas las anteriores» que no es la última',
      { ...base, type: 'choice', options: ['a', 'Todas las anteriores', 'b'], answer: 1 },
      /tiene que ser la última/,
    ],
    ['input sin respuesta modelo', { ...base, type: 'input', answer: { patterns: ['sshd -t'] } }, /falta 'accepted'/],
    [
      'input con respuesta modelo que no encaja',
      { ...base, type: 'input', answer: { patterns: ['sshd -T'] }, accepted: 'sshd -t', caseSensitive: true },
      /no encaja/,
    ],
    [
      'caseSensitive que no es booleano',
      {
        ...base,
        type: 'input',
        answer: { patterns: ['x'] },
        accepted: 'x',
        caseSensitive: 'yes' as unknown as boolean,
      },
      /caseSensitive/,
    ],
    [
      'grupo intercambiable no consecutivo',
      { ...base, type: 'order', items: ['a', 'b', 'c', 'd'], interchangeable: [[0, 2]] },
      /interchangeable/,
    ],
    [
      'grupo intercambiable que abarca todos los pasos',
      { ...base, type: 'order', items: ['a', 'b', 'c'], interchangeable: [[0, 1, 2]] },
      /interchangeable/,
    ],
    [
      'grupos que se solapan',
      {
        ...base,
        type: 'order',
        items: ['a', 'b', 'c', 'd'],
        interchangeable: [
          [0, 1],
          [1, 2],
        ],
      },
      /interchangeable/,
    ],
  ])('%s', (_, q, problem) => {
    expect(withExercise(q).join('\n')).toMatch(problem);
  });

  test('una evaluación no admite casos prácticos', () => {
    const q = {
      ...base,
      type: 'case',
      title: 't',
      objective: 'o',
      context: 'c',
      instructions: 'i',
      expected: 'e',
      solution: 's',
      criteria: ['c'],
      questions: [{ id: 'a', prompt: '¿?', type: 'choice', options: ['x', 'y'], answer: 0 }],
    } as Question;
    expect(withExercise(q, true).join('\n')).toMatch(/no admite casos prácticos/);
    expect(withExercise(q)).toEqual([]);
  });

  test('opciones válidas con «Todas las anteriores» al final y grupos válidos pasan', () => {
    expect(withExercise({ ...base, type: 'choice', options: ['a', 'b', 'Todas las anteriores'], answer: 2 })).toEqual(
      [],
    );
    expect(withExercise({ ...base, type: 'order', items: ['a', 'b', 'c', 'd'], interchangeable: [[1, 2]] })).toEqual(
      [],
    );
  });
});
