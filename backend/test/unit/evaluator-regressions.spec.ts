import { describe, expect, test } from '@jest/globals';
import type { ActivityEvidence } from '../../src/catalog/evidence-spec.js';
import { isCorrect, publicOrder } from '../../src/catalog/grading.js';
import type { ChoiceQuestion, OrderQuestion } from '../../src/catalog/questions.js';
import { type BankEntry, gradeAttempt } from '../../src/evaluations/exam.js';
import { assessEvidence } from '../../src/laboratories/evidence.js';

/** Fallos encontrados en la auditoría de validación (2026-12-22) que no deben volver. */

describe('regresiones de los evaluadores', () => {
  test('order con grupo intercambiable: repetir un mismo paso del grupo no aprueba', () => {
    const items = ['a', 'b', 'c', 'd'];
    const q: OrderQuestion = { id: 'g', prompt: '¿?', type: 'order', items, interchangeable: [[1, 2]] };
    const shown = publicOrder(q).items;
    const at = (t: string) => shown.indexOf(t);
    expect(isCorrect(q, [at('a'), at('c'), at('b'), at('d')])).toBe(true);
    expect(isCorrect(q, [at('a'), at('b'), at('b'), at('d')])).toBe(false);
    expect(isCorrect(q, [at('a'), at('c'), at('c'), at('d')])).toBe(false);
  });

  test('examen: solo cuentan las respuestas propias del objeto enviado, no las heredadas', () => {
    const q: ChoiceQuestion = { id: 'c', prompt: '¿?', type: 'choice', options: ['a', 'b'], answer: 1 };
    const bank: BankEntry[][] = [[{ id: 't/c', key: 't:c', q, topicId: 't', topicTitle: 'T' }]];
    const attempt = [{ questionId: 't/c', optionOrder: [0, 1] }];
    expect(gradeAttempt(bank, attempt, { 't:c': 1 }, 60).score).toBe(100);
    expect(gradeAttempt(bank, attempt, Object.create({ 't:c': 1 }) as Record<string, unknown>, 60).score).toBe(0);
  });

  describe('evidencias', () => {
    const spec: ActivityEvidence = {
      fields: [
        {
          id: 'diario',
          label: 'Diario',
          rules: [
            { kind: 'identify', patterns: ['^\\{"herramienta"'], feedback: 'No es el diario.' },
            { kind: 'expect', patterns: ['"estado":"completed"\\}$'], feedback: 'Falta una ejecución completada.' },
            { kind: 'forbid', patterns: ['"target":"192\\.168\\.56\\.1"'], feedback: 'Se atacó al anfitrión.' },
          ],
        },
      ],
    };
    const assess = (text: string) =>
      assessEvidence(spec, { fields: { diario: text }, answers: {} }, { code: 'CF-X', facts: {} });
    const ok = '{"herramienta":"nmap","target":"192.168.56.103","estado":"completed"}';
    const attack = '{"herramienta":"nmap","target":"192.168.56.1","estado":"completed"}';

    test('lo prohibido escondido tras 1000 caracteres de relleno no pasa', () => {
      expect(assess(`${ok}\n${attack}`).outcome).toBe('incorrect');
      const padded = `{"herramienta":"nmap","relleno":"${'x'.repeat(1000)}","target":"192.168.56.1","estado":"completed"}`;
      expect(assess(`${ok}\n${padded}`)).toMatchObject({ outcome: 'unverifiable', passed: false });
    });

    test('los espacios finales que deja la terminal no cambian el resultado', () => {
      expect(assess(`${ok}   \t`).outcome).toBe('correct');
      expect(assess(`${ok}\n${attack}  `).outcome).toBe('incorrect');
    });
  });
});
