import { describe, expect, test } from '@jest/globals';
import {
  gradeCase,
  isCorrect,
  publicMatch,
  publicOrder,
  REFERS_TO_PREVIOUS,
  shuffledOptions,
} from '../../src/catalog/grading.js';
import type {
  CaseQuestion,
  ChoiceQuestion,
  InputQuestion,
  MatchQuestion,
  MultiQuestion,
  OrderQuestion,
} from '../../src/catalog/questions.js';
import { gradeAttempt, shuffle, toOriginal, type BankEntry } from '../../src/evaluations/exam.js';

/**
 * Corrección probada de forma exhaustiva (todas las combinaciones posibles)
 * en lugar de con unos pocos ejemplos: así una comparación de conjuntos mal
 * hecha, un AND cambiado por OR o un «acepta cualquier cosa no vacía» no
 * pueden pasar.
 */

const base = { id: 'q', prompt: '¿?' };
const subsets = (n: number): number[][] =>
  Array.from({ length: 2 ** n }, (_, mask) => [...Array(n).keys()].filter((i) => mask & (1 << i)));
const permutations = (n: number): number[][] =>
  n <= 1
    ? [[...Array(n).keys()]]
    : permutations(n - 1).flatMap((p) => Array.from({ length: n }, (_, k) => [...p.slice(0, k), n - 1, ...p.slice(k)]));
const sameSet = (a: number[], b: number[]) => a.length === b.length && a.every((x) => b.includes(x));

describe('multi: el conjunto elegido tiene que ser exactamente el correcto', () => {
  const q: MultiQuestion = {
    ...base,
    type: 'multi',
    prompt: '¿Cuáles son protocolos de transporte?',
    options: ['TCP', 'UDP', 'HTTP', 'FTP'],
    answer: [0, 1],
  };
  const pick = (...names: string[]) => names.map((n) => q.options.indexOf(n));

  test.each([
    [['TCP', 'UDP'], true],
    [['UDP', 'TCP'], true],
    [['TCP'], false],
    [['UDP'], false],
    [['TCP', 'HTTP'], false],
    [['TCP', 'UDP', 'HTTP'], false],
    [['TCP', 'UDP', 'HTTP', 'FTP'], false],
    [[], false],
    [['HTTP', 'FTP'], false],
  ])('%j → %s', (names, expected) => {
    expect(isCorrect(q, pick(...names))).toBe(expected);
  });

  test('de las 16 selecciones posibles solo una es correcta', () => {
    const accepted = subsets(4).filter((s) => isCorrect(q, s));
    expect(accepted).toEqual([[0, 1]]);
  });

  test('para cualquier respuesta de 1 a 6 opciones, entre 2 y 7 opciones, solo se acepta ese conjunto', () => {
    for (let n = 2; n <= 7; n++)
      for (const answer of subsets(n).filter((s) => s.length)) {
        const m: MultiQuestion = { ...base, type: 'multi', options: [...Array(n).keys()].map(String), answer };
        for (const s of subsets(n)) expect([n, answer, s, isCorrect(m, s)]).toEqual([n, answer, s, sameSet(s, answer)]);
      }
  });

  test('duplicados y orden no cambian el resultado; índices ajenos o de otro tipo, sí', () => {
    expect(isCorrect(q, [1, 0, 1, 0])).toBe(true);
    for (const wrong of [
      [0, 1, 4],
      [0, 1, -1],
      [0, 1, 1.5],
      [0, '1'],
      ['0', '1'],
      [[0], [1]],
      { 0: 0, 1: 1, length: 2 },
      '0,1',
      null,
      undefined,
      0,
    ])
      expect(isCorrect(q, wrong)).toBe(false);
  });
});

describe('choice y verdadero/falso', () => {
  test('cada opción incorrecta y cada respuesta ausente o malformada se rechazan', () => {
    for (let n = 2; n <= 6; n++)
      for (let answer = 0; answer < n; answer++) {
        const q: ChoiceQuestion = { ...base, type: 'choice', options: [...Array(n).keys()].map(String), answer };
        for (let i = 0; i < n; i++) expect(isCorrect(q, i)).toBe(i === answer);
        for (const wrong of [
          undefined,
          null,
          '',
          -1,
          n,
          answer + 0.5,
          String(answer),
          [answer],
          { answer },
          true,
          false,
          NaN,
        ])
          expect(isCorrect(q, wrong)).toBe(false);
      }
  });

  test('verdadero/falso: invertir la respuesta cambia el resultado y la ausencia no es ninguna de las dos', () => {
    const tf = (answer: number): ChoiceQuestion => ({
      ...base,
      type: 'choice',
      options: ['Verdadero', 'Falso'],
      answer,
    });
    expect([isCorrect(tf(0), 0), isCorrect(tf(0), 1), isCorrect(tf(1), 1), isCorrect(tf(1), 0)]).toEqual([
      true,
      false,
      true,
      false,
    ]);
    for (const absent of [undefined, null, '', true, false, 'true', 'Verdadero'])
      expect([isCorrect(tf(0), absent), isCorrect(tf(1), absent)]).toEqual([false, false]);
  });
});

describe('input', () => {
  const q = (patterns: string[], extra: Partial<InputQuestion> = {}): InputQuestion => ({
    ...base,
    type: 'input',
    answer: { patterns },
    ...extra,
  });

  test('sin caseSensitive no distingue mayúsculas; con él, sí', () => {
    const insensitive = q(['(sudo )?sshd -T']);
    const sensitive = q(['(sudo )?sshd -T'], { caseSensitive: true });
    expect([isCorrect(insensitive, 'sshd -T'), isCorrect(insensitive, 'sshd -t')]).toEqual([true, true]);
    expect([
      isCorrect(sensitive, 'sshd -T'),
      isCorrect(sensitive, ' sudo  sshd -T '),
      isCorrect(sensitive, 'sshd -t'),
    ]).toEqual([true, true, false]);
  });

  test('los patrones están anclados: un prefijo o un sufijo de más no pasan', () => {
    const p = q(['10\\.0\\.0\\.5', 'sshd -t']);
    for (const wrong of ['10.0.0.55', '110.0.0.5', '10.0.0.5/24', 'sshd -t; id', 'echo sshd -t', 'sshd -tx'])
      expect(isCorrect(p, wrong)).toBe(false);
    // Una alternancia sin paréntesis no rompe el anclaje.
    const alt = q(['a|b']);
    expect([isCorrect(alt, 'a'), isCorrect(alt, 'b'), isCorrect(alt, 'ab'), isCorrect(alt, 'xa')]).toEqual([
      true,
      true,
      false,
      false,
    ]);
  });

  test('vacío, solo espacios, demasiado largo o no textual: siempre incorrecto, aunque el patrón lo admitiera', () => {
    const anything = q(['.*']);
    for (const wrong of ['', '   ', '\n\t', 'a'.repeat(301), null, undefined, ['a'], { a: 1 }, true])
      expect(isCorrect(anything, wrong)).toBe(false);
    expect(isCorrect(anything, 'a'.repeat(300))).toBe(true);
  });

  test('los acentos no se normalizan: solo pasan si el patrón los admite', () => {
    expect(isCorrect(q(['autenticaci[oó]n']), 'autenticacion')).toBe(true);
    expect(isCorrect(q(['autenticación']), 'autenticacion')).toBe(false);
  });
});

describe('order y match: exhaustivo', () => {
  test('order: de todas las permutaciones (3 a 7 pasos) solo una es correcta', () => {
    for (let n = 3; n <= 7; n++) {
      const items = [...Array(n).keys()].map((i) => `paso ${i}`);
      const q: OrderQuestion = { ...base, id: `orden-${n}`, type: 'order', items };
      const shown = publicOrder(q).items;
      const right = items.map((t) => shown.indexOf(t));
      const accepted = permutations(n).filter((p) => isCorrect(q, p));
      expect(accepted).toEqual([right]);
    }
  });

  test('match: de todas las asignaciones posibles (con distractores) solo una es correcta', () => {
    const q: MatchQuestion = {
      ...base,
      id: 'puertos',
      type: 'match',
      pairs: [
        ['SSH', '22'],
        ['HTTPS', '443'],
        ['DNS', '53'],
        ['SMTP', '25'],
      ],
      distractors: ['80', '110'],
    };
    const { options } = publicMatch(q);
    const right = q.pairs.map(([, r]) => options.indexOf(r));
    const all: number[][] = [];
    const walk = (prefix: number[]) => {
      if (prefix.length === q.pairs.length) return void all.push(prefix);
      for (let i = 0; i < options.length; i++) walk([...prefix, i]);
    };
    walk([]);
    expect(all).toHaveLength(6 ** 4);
    expect(all.filter((a) => isCorrect(q, a))).toEqual([right]);
  });
});

describe('case', () => {
  const q = {
    type: 'case',
    questions: [
      { ...base, id: 'a', type: 'choice', options: ['x', 'y'], answer: 1 },
      { ...base, id: 'b', type: 'multi', options: ['x', 'y', 'z'], answer: [0, 2] },
    ],
  } as CaseQuestion;

  test('todas las combinaciones de subrespuestas: solo es correcto si todas lo son, y cada resultado va a su subpregunta', () => {
    for (const a of [0, 1, undefined])
      for (const b of subsets(3)) {
        const graded = gradeCase(q, { a, b });
        const okA = a === 1;
        const okB = sameSet(b, [0, 2]);
        expect(graded).toEqual({
          correct: okA && okB,
          results: [
            { id: 'a', correct: okA },
            { id: 'b', correct: okB },
          ],
        });
      }
  });

  test('ids ajenos, prototipos o un caso sin subpreguntas no aprueban', () => {
    expect(gradeCase(q, { c: 1, d: [0, 2] }).correct).toBe(false);
    expect(gradeCase(q, JSON.parse('{"__proto__": {"a": 1, "b": [0, 2]}}')).correct).toBe(false);
    expect(gradeCase(q, Object.create({ a: 1, b: [0, 2] })).correct).toBe(false);
    expect(gradeCase({ questions: [] }, {}).correct).toBe(false);
  });
});

describe('evaluaciones: opciones barajadas por intento', () => {
  const multi: MultiQuestion = {
    ...base,
    id: 'm',
    type: 'multi',
    options: ['TCP', 'UDP', 'HTTP', 'FTP'],
    answer: [0, 1],
  };
  const choice: ChoiceQuestion = { ...base, id: 'c', type: 'choice', options: ['a', 'b', 'c', 'd'], answer: 2 };

  test('para todas las permutaciones de 4 opciones, solo la selección mostrada correcta aprueba', () => {
    for (const order of permutations(4)) {
      const shownOf = (orig: number) => order.indexOf(orig);
      expect(isCorrect(choice, toOriginal(choice, order, shownOf(2)))).toBe(true);
      for (let shown = 0; shown < 4; shown++)
        expect(isCorrect(choice, toOriginal(choice, order, shown))).toBe(order[shown] === 2);
      for (const s of subsets(4))
        expect(isCorrect(multi, toOriginal(multi, order, s))).toBe(
          sameSet(
            s.map((i) => order[i]!),
            [0, 1],
          ),
        );
      // Índices mostrados inexistentes nunca se traducen a una opción válida.
      expect(isCorrect(choice, toOriginal(choice, order, 4))).toBe(false);
      expect(isCorrect(multi, toOriginal(multi, order, [shownOf(0), shownOf(1), 7]))).toBe(false);
    }
  });

  test('la nota se calcula con las preguntas del intento y solo con sus claves', () => {
    const entry = (q: ChoiceQuestion | MultiQuestion): BankEntry => ({
      id: `t/${q.id}`,
      key: `t:${q.id}`,
      q,
      topicId: 't',
      topicTitle: 'T',
    });
    const bank = [[entry(choice), entry(multi)]];
    const attempt = [
      { questionId: 't/c', optionOrder: [3, 2, 1, 0] },
      { questionId: 't/m', optionOrder: [1, 0, 3, 2] },
    ];
    const right = { 't:c': 1, 't:m': [0, 1] };
    expect(gradeAttempt(bank, attempt, right, 60)).toMatchObject({ score: 100, correctCount: 2, passed: true });
    // Responder con las posiciones originales en lugar de las mostradas.
    expect(gradeAttempt(bank, attempt, { 't:c': 2, 't:m': [0, 1] }, 60)).toMatchObject({ score: 50, passed: false });
    // Claves con el id interno o de otra pregunta no cuentan.
    expect(gradeAttempt(bank, attempt, { 't/c': 1, 't:x': 1 }, 60)).toMatchObject({ score: 0, correctCount: 0 });
    // Sin respuestas: 0, nunca un aprobado.
    expect(gradeAttempt(bank, attempt, {}, 60)).toMatchObject({ score: 0, passed: false, total: 2 });
    // Un intento vacío no aprueba.
    expect(gradeAttempt(bank, [], right, 60)).toMatchObject({ score: 0, passed: false, total: 0 });
  });
});

describe('order con pasos intercambiables', () => {
  const items = ['avisar', 'cambiar clave', 'cerrar sesiones', 'revisar reglas', 'cerrar incidente'];
  const q: OrderQuestion = { ...base, id: 'phishing', type: 'order', items, interchangeable: [[1, 2, 3]] };
  const shown = publicOrder(q).items;
  const answerFor = (order: string[]) => order.map((t) => shown.indexOf(t));

  test('se acepta exactamente cualquier orden que solo permute el grupo (3! = 6 de 120)', () => {
    const accepted = permutations(5)
      .filter((p) => isCorrect(q, p))
      .map((p) => p.map((i) => shown[i]));
    expect(accepted).toHaveLength(6);
    for (const order of accepted) {
      expect([order[0], order[4]]).toEqual(['avisar', 'cerrar incidente']);
      expect([...order.slice(1, 4)].sort()).toEqual([...items.slice(1, 4)].sort());
    }
  });

  test('un paso del grupo fuera de sus posiciones, o uno fijo dentro, se rechaza', () => {
    expect(
      isCorrect(q, answerFor(['cambiar clave', 'avisar', 'cerrar sesiones', 'revisar reglas', 'cerrar incidente'])),
    ).toBe(false);
    expect(
      isCorrect(q, answerFor(['avisar', 'cerrar incidente', 'cerrar sesiones', 'revisar reglas', 'cambiar clave'])),
    ).toBe(false);
  });

  test('dos grupos independientes: cada uno solo se permuta dentro de sí', () => {
    const two: OrderQuestion = {
      ...q,
      id: 'dos',
      interchangeable: [
        [0, 1],
        [3, 4],
      ],
    };
    expect(permutations(5).filter((p) => isCorrect(two, p))).toHaveLength(4);
  });
});

describe('opciones que remiten a las anteriores', () => {
  test('en un intento siempre quedan las últimas; el resto se baraja', () => {
    const options = ['a', 'b', 'c', 'Todas las anteriores'];
    const seen = new Set<string>();
    for (let i = 0; i < 200; i++) {
      const order = shuffledOptions(options, shuffle);
      expect(order[3]).toBe(3);
      expect([...order].sort()).toEqual([0, 1, 2, 3]);
      seen.add(order.join());
    }
    expect(seen.size).toBeGreaterThan(1);
  });

  test.each([
    'Todas las anteriores',
    'Ninguno de los anteriores',
    'Todo lo anterior',
    'De ninguno de los anteriores',
    'Cualquiera de las anteriores',
  ])('«%s» se reconoce', (text) => expect(REFERS_TO_PREVIOUS.test(text)).toBe(true));

  test.each(['Todas las demás', 'Es una preversión, anterior a 1.0.0', 'Las anteriores a 7.58', 'Ambas'])(
    '«%s» no se fija (no depende de la posición)',
    (text) => expect(REFERS_TO_PREVIOUS.test(text)).toBe(false),
  );
});
