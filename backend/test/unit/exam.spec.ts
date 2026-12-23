import { describe, expect, test } from '@jest/globals';
import type { ChoiceQuestion, OrderQuestion, Question } from '../../src/catalog/questions.js';
import {
  assessmentSize,
  type AttemptEntry,
  type BankEntry,
  drawAttempt,
  gradeAttempt,
  gradedResults,
  publicAttemptQuestions,
  sample,
  TOPIC_DEFAULT_SIZE,
} from '../../src/evaluations/exam.js';

/**
 * Evaluaciones con banco (exam.ts). Reglas decididas (2026-12-22):
 *
 * R1. Una pregunta retirada con un intento abierto no sube la nota: `total` es
 *     siempre el número de preguntas con que se abrió el intento; la retirada
 *     cuenta como no acertada y no aparece en results ni en weakPoints.
 * R2. `passed` sin redondear: total > 0 y correctCount·100 >= passScore·total.
 *     La nota es Math.round, salvo que alcance el mínimo sin haber aprobado:
 *     entonces se redondea hacia abajo.
 * R3. Un intento sin preguntas no aprueba, aunque el mínimo sea 0.
 * R4. Una choice/multi cuyo número de opciones ya no coincide con optionOrder
 *     se trata como retirada: ni se muestra ni se corrige, y cuenta en el total.
 */

const choice = (id: string, answer = 0, options = ['a', 'b', 'c', 'd']): ChoiceQuestion => ({
  id,
  prompt: `¿${id}?`,
  type: 'choice',
  options,
  answer,
  explanation: `Porque ${id}.`,
});
const entry = (q: Question, topic = 't'): BankEntry => ({
  id: `${topic}/x:${q.id}`,
  key: `${topic}:${q.id}`,
  q,
  topicId: topic,
  topicTitle: `Tema ${topic}`,
});
const identity = (n: number) => Array.from({ length: n }, (_, i) => i);
const attemptOf = (entries: BankEntry[]): AttemptEntry[] =>
  entries.map(({ id, q }) => ({ questionId: id, optionOrder: 'options' in q ? identity(q.options.length) : [] }));

/** N preguntas choice de un tema, con la respuesta correcta y una incorrecta para cada una. */
function bankOf(n: number, topic = 't') {
  const entries = Array.from({ length: n }, (_, i) => entry(choice(`q${i}`, i % 4), topic));
  const right = (e: BankEntry) => (e.q as ChoiceQuestion).answer;
  const wrong = (e: BankEntry) => ((e.q as ChoiceQuestion).answer + 1) % 4;
  return { entries, right, wrong };
}
const allRight = (entries: BankEntry[]) =>
  Object.fromEntries(entries.map((e) => [e.key, (e.q as ChoiceQuestion).answer]));

describe('R1: una pregunta retirada con el intento abierto no sube la nota', () => {
  const { entries } = bankOf(10);
  const attempt = attemptOf(entries);
  const answers = allRight(entries); // incluye las retiradas: la petición manipulada no debe contar

  test('total es el del intento abierto y la retirada cuenta como fallada', () => {
    const bank = [entries.slice(4)]; // se retiran q0..q3
    const r = gradeAttempt(bank, attempt, answers, 70);
    expect(r).toMatchObject({ total: 10, correctCount: 6, score: 60, passed: false });
  });

  test('retirar una sola no convierte un suspenso en aprobado', () => {
    // 7 aciertos: 7/10 = 70 suspende con 75; contando solo las 9 que quedan, 77,8 aprobaría.
    const bank = [entries.slice(1)];
    const answers7 = Object.fromEntries(entries.slice(1, 8).map((e) => [e.key, (e.q as ChoiceQuestion).answer]));
    expect(gradeAttempt(bank, attempt, answers7, 75)).toMatchObject({
      total: 10,
      correctCount: 7,
      score: 70,
      passed: false,
    });
    expect(gradeAttempt(bank, attempt, answers7, 70)).toMatchObject({
      total: 10,
      correctCount: 7,
      score: 70,
      passed: true,
    });
  });

  test('con todas retiradas: total del intento, ningún acierto y suspenso', () => {
    const r = gradeAttempt([[]], attempt, answers, 60);
    expect(r).toMatchObject({ total: 10, correctCount: 0, score: 0, passed: false });
  });

  test('con el banco intacto, la misma entrega es un 100', () => {
    expect(gradeAttempt([entries], attempt, answers, 70)).toMatchObject({ total: 10, correctCount: 10, score: 100 });
  });

  test('las retiradas no aparecen en results ni en weakPoints', () => {
    const kept = entries
      .slice(0, 3)
      .map((e) => ({ ...e, topicId: 'a', topicTitle: 'A', key: e.key.replace('t:', 'a:') }));
    const gone = entries.slice(3, 5).map((e) => ({ ...e, topicId: 'b', topicTitle: 'B' }));
    const full = [...kept, ...gone];
    const r = gradeAttempt([kept], attemptOf(full), {}, 60); // nada acertado
    expect(r.total).toBe(5);
    const shown = gradedResults(r.checked, true).map((x) => x.id);
    expect(shown.sort()).toEqual(kept.map((e) => e.key).sort());
    expect(r.weakPoints.map((w) => w.topicId)).toEqual(['a']);
  });

  test('publicAttemptQuestions no muestra las retiradas', () => {
    const shown = publicAttemptQuestions([entries.slice(4)], attempt).map((q) => q.id);
    expect(shown).toEqual(entries.slice(4).map((e) => e.key));
  });
});

describe('R2: aprobado sin redondear; nunca «nota >= mínimo y suspenso»', () => {
  /** Math.round de 100k/N con enteros: ⌊(200k + N) / 2N⌋. */
  const roundedPercent = (k: number, n: number) => Math.floor((200 * k + n) / (2 * n));
  const floorPercent = (k: number, n: number) => (100 * k - ((100 * k) % n)) / n;

  test('barrido N=1..60, k=0..N, mínimos 60/70/80 contra aritmética entera', () => {
    const failures: string[] = [];
    for (let n = 1; n <= 60; n++) {
      const { entries, right, wrong } = bankOf(n);
      const attempt = attemptOf(entries);
      for (let k = 0; k <= n; k++) {
        const answers = Object.fromEntries(entries.map((e, i) => [e.key, i < k ? right(e) : wrong(e)]));
        for (const pass of [60, 70, 80]) {
          const passed = 100 * k >= pass * n;
          let score = roundedPercent(k, n);
          if (!passed && score >= pass) score = floorPercent(k, n);
          const r = gradeAttempt([entries], attempt, answers, pass);
          const got = { score: r.score, passed: r.passed, total: r.total, correctCount: r.correctCount };
          const want = { score, passed, total: n, correctCount: k };
          if (JSON.stringify(got) !== JSON.stringify(want))
            failures.push(`N=${n} k=${k} mínimo=${pass}: ${JSON.stringify(got)} ≠ ${JSON.stringify(want)}`);
        }
      }
    }
    expect(failures.slice(0, 20)).toEqual([]);
  });

  test('casos concretos en el borde', () => {
    const grade = (n: number, k: number, pass: number) => {
      const { entries, right, wrong } = bankOf(n);
      const answers = Object.fromEntries(entries.map((e, i) => [e.key, i < k ? right(e) : wrong(e)]));
      return gradeAttempt([entries], attemptOf(entries), answers, pass);
    };
    // 23/33 = 69,69 %: redondeado 70, pero no llega al 70.
    expect(grade(33, 23, 70)).toMatchObject({ passed: false, score: 69 });
    // 2/3 = 66,67 % con mínimo 67: suspenso y 66, no 67.
    expect(grade(3, 2, 67)).toMatchObject({ passed: false, score: 66 });
    // Justo en el mínimo: 7/10 con 70 aprueba.
    expect(grade(10, 7, 70)).toMatchObject({ passed: true, score: 70 });
    // Justo por debajo: 6/10 con 70 suspende.
    expect(grade(10, 6, 70)).toMatchObject({ passed: false, score: 60 });
    // El redondeo normal se mantiene cuando no cruza el mínimo: 2/3 con 60 = 67, aprobado.
    expect(grade(3, 2, 60)).toMatchObject({ passed: true, score: 67 });
    // Y hacia arriba en un suspenso que no alcanza el mínimo: 1/3 = 33,3 → 33; 5/8 = 62,5 → 63 con 70.
    expect(grade(3, 1, 70)).toMatchObject({ passed: false, score: 33 });
    expect(grade(8, 5, 70)).toMatchObject({ passed: false, score: 63 });
  });

  test('medio punto exacto se redondea hacia arriba: 23/40 = 57,5 → 58 (no 57 por coma flotante)', () => {
    const { entries, right, wrong } = bankOf(40);
    const answers = Object.fromEntries(entries.map((e, i) => [e.key, i < 23 ? right(e) : wrong(e)]));
    expect(gradeAttempt([entries], attemptOf(entries), answers, 60)).toMatchObject({ score: 58, passed: false });
  });

  test('la nota es siempre un entero entre 0 y 100', () => {
    for (let n = 1; n <= 60; n++)
      for (let k = 0; k <= n; k++) {
        const { entries, right, wrong } = bankOf(n);
        const answers = Object.fromEntries(entries.map((e, i) => [e.key, i < k ? right(e) : wrong(e)]));
        const { score } = gradeAttempt([entries], attemptOf(entries), answers, 70);
        if (!Number.isInteger(score) || score < 0 || score > 100) throw new Error(`N=${n} k=${k}: ${score}`);
      }
  });
});

describe('R3: un intento sin preguntas no aprueba', () => {
  test.each([0, 60, 100])('intento vacío con mínimo %i: suspenso, 0 de 0', (pass) => {
    const { entries } = bankOf(5);
    expect(gradeAttempt([entries], [], allRight(entries), pass)).toMatchObject({
      total: 0,
      correctCount: 0,
      score: 0,
      passed: false,
    });
  });

  test('banco y respuestas vacíos con mínimo 0: suspenso', () => {
    expect(gradeAttempt([], [], {}, 0)).toMatchObject({ total: 0, passed: false });
  });
});

describe('R4: choice/multi con otro número de opciones que optionOrder = retirada', () => {
  const stable = bankOf(4).entries;

  const cases: [string, Question, AttemptEntry['optionOrder'], unknown][] = [
    ['choice con una opción más', choice('c', 1, ['a', 'b', 'c', 'd', 'e']), [2, 0, 1, 3], 2],
    ['choice con una opción menos', choice('c', 1, ['a', 'b', 'c']), [2, 0, 1, 3], 2],
    [
      'multi con una opción más',
      { id: 'm', prompt: '¿m?', type: 'multi', options: ['a', 'b', 'c', 'd'], answer: [0, 2] },
      [2, 0, 1],
      [1, 0],
    ],
    [
      'multi con una opción menos',
      { id: 'm', prompt: '¿m?', type: 'multi', options: ['a', 'b'], answer: [0, 1] },
      [1, 0, 2],
      [1, 0],
    ],
  ];

  const setup = (q: Question, optionOrder: number[]) => {
    const changed = entry(q);
    return {
      changed,
      bank: [[...stable, changed]],
      attempt: [...attemptOf(stable), { questionId: changed.id, optionOrder }],
    };
  };

  test.each(cases)('%s: no se muestra', (_name, q, optionOrder) => {
    const { changed, bank, attempt } = setup(q, optionOrder);
    expect(publicAttemptQuestions(bank, attempt).map((x) => x.id)).toEqual(stable.map((e) => e.key));
    expect(publicAttemptQuestions(bank, attempt).map((x) => x.id)).not.toContain(changed.key);
  });

  test.each(cases)('%s: no se corrige y cuenta en el total como fallada', (_name, q, optionOrder, answer) => {
    const { changed, bank, attempt } = setup(q, optionOrder);
    // La respuesta enviada es la correcta según las opciones mostradas al abrir.
    const answers = { ...allRight(stable), [changed.key]: answer };
    const r = gradeAttempt(bank, attempt, answers, 60);
    expect(r).toMatchObject({ total: 5, correctCount: 4, score: 80, passed: true });
    expect(gradedResults(r.checked, true).map((x) => x.id)).not.toContain(changed.key);
    expect(r.weakPoints).toEqual([]);
  });

  test('control: con el mismo número de opciones se muestra y se corrige', () => {
    const q = choice('c', 1, ['a', 'b', 'c', 'd']);
    const e = entry(q);
    const attempt = [{ questionId: e.id, optionOrder: [2, 0, 1, 3] }];
    expect(publicAttemptQuestions([[e]], attempt)).toEqual([
      expect.objectContaining({ id: e.key, options: ['c', 'a', 'b', 'd'] }),
    ]);
    // La opción original 1 («b») se mostró en la posición 2.
    expect(gradeAttempt([[e]], attempt, { [e.key]: 2 }, 60)).toMatchObject({ total: 1, correctCount: 1 });
    expect(gradeAttempt([[e]], attempt, { [e.key]: 1 }, 60)).toMatchObject({ total: 1, correctCount: 0 });
  });

  test('las preguntas sin opciones (optionOrder vacío) no se tratan como retiradas', () => {
    const q: OrderQuestion = { id: 'o', prompt: '¿o?', type: 'order', items: ['x', 'y', 'z'] };
    const e = entry(q);
    const attempt = [{ questionId: e.id, optionOrder: [] }];
    expect(publicAttemptQuestions([[e]], attempt).map((x) => x.id)).toEqual([e.key]);
    expect(gradeAttempt([[e]], attempt, {}, 60)).toMatchObject({ total: 1, correctCount: 0 });
    expect(gradedResults(gradeAttempt([[e]], attempt, {}, 60).checked, false).map((x) => x.id)).toEqual([e.key]);
  });
});

describe('respuestas manipuladas o mal formadas no suman', () => {
  const q = choice('c', 1);
  const e = entry(q);
  const attempt = [{ questionId: e.id, optionOrder: [2, 0, 1, 3] }]; // la correcta se mostró en la posición 2

  test.each([
    ['ausente', {}],
    ['índice original en vez del mostrado', { [e.key]: 1 }],
    ['cadena', { [e.key]: '2' }],
    ['decimal', { [e.key]: 2.0000001 }],
    ['negativo', { [e.key]: -1 }],
    ['fuera de rango', { [e.key]: 4 }],
    ['null', { [e.key]: null }],
    ['lista', { [e.key]: [2] }],
    ['objeto', { [e.key]: { 0: 2 } }],
    ['clave de otra pregunta', { 't:otra': 2 }],
  ])('%s: incorrecta', (_name, answers) => {
    expect(gradeAttempt([[e]], attempt, answers as Record<string, unknown>, 0)).toMatchObject({
      correctCount: 0,
      score: 0,
    });
  });

  test('heredada por el prototipo o por __proto__: incorrecta', () => {
    const inherited = Object.create({ [e.key]: 2 }) as Record<string, unknown>;
    expect(gradeAttempt([[e]], attempt, inherited, 60).correctCount).toBe(0);
    const proto = JSON.parse(`{"__proto__": {"${e.key}": 2}}`) as Record<string, unknown>;
    expect(gradeAttempt([[e]], attempt, proto, 60).correctCount).toBe(0);
  });

  test('control: la posición mostrada correcta sí cuenta', () => {
    expect(gradeAttempt([[e]], attempt, { [e.key]: 2 }, 60)).toMatchObject({
      correctCount: 1,
      score: 100,
      passed: true,
    });
  });
});

describe('muestreo equilibrado entre temas', () => {
  const groupsOf = (sizes: number[]) => sizes.map((n, g) => Array.from({ length: n }, (_, i) => `g${g}-${i}`));
  const scenarios: [number[], number][] = [
    [[5, 3, 8, 1, 0], 10],
    [[5, 3, 8, 1, 0], 4],
    [[5, 3, 8, 1, 0], 3], // menos huecos que temas no vacíos
    [[5, 3, 8, 1, 0], 17], // exactamente todas
    [[5, 3, 8, 1, 0], 40], // más que todas
    [[30], 15],
    [[2, 2, 2], 5],
    [[], 5],
    [[4, 4], 0],
  ];

  test.each(scenarios)('grupos %j, tamaño %i: 200 repeticiones', (sizes, size) => {
    const groups = groupsOf(sizes);
    const all = groups.flat();
    const owner = new Map(groups.flatMap((g, i) => g.map((x) => [x, i] as const)));
    const nonEmpty = sizes.filter((n) => n > 0).length;
    for (let rep = 0; rep < 200; rep++) {
      const out = sample(groups, size);
      const ctx = `repetición ${rep}: ${JSON.stringify(out)}`;
      expect({ ctx, length: out.length }).toEqual({ ctx, length: Math.min(size, all.length) });
      expect({ ctx, unique: new Set(out).size }).toEqual({ ctx, unique: out.length });
      expect({ ctx, foreign: out.filter((x) => !owner.has(x)) }).toEqual({ ctx, foreign: [] });
      const count = sizes.map(() => 0);
      for (const x of out) count[owner.get(x)!]! += 1;
      // Todos los temas no vacíos están si caben.
      if (size >= nonEmpty)
        expect({ ctx, missing: sizes.filter((n, i) => n > 0 && count[i] === 0) }).toEqual({ ctx, missing: [] });
      // Equilibrio: un tema no agotado nunca lleva dos o más preguntas menos que otro.
      for (let a = 0; a < sizes.length; a++)
        for (let b = 0; b < sizes.length; b++)
          if (count[a]! < sizes[a]!)
            expect({ ctx, a, b, gap: count[b]! - count[a]! <= 1 }).toEqual({ ctx, a, b, gap: true });
    }
  });

  test('no modifica los grupos recibidos', () => {
    const groups = groupsOf([3, 2]);
    const copy = JSON.parse(JSON.stringify(groups)) as string[][];
    sample(groups, 4);
    expect(groups).toEqual(copy);
  });

  test('drawAttempt: preguntas únicas del banco y optionOrder es una permutación (vacío sin opciones)', () => {
    const order: OrderQuestion = { id: 'o', prompt: '¿o?', type: 'order', items: ['x', 'y'] };
    const bank = [bankOf(6, 'a').entries, [...bankOf(3, 'b').entries, entry(order, 'b')]];
    const byId = new Map(bank.flat().map((e) => [e.id, e]));
    for (let rep = 0; rep < 200; rep++) {
      const attempt = drawAttempt(bank, 8);
      expect(attempt).toHaveLength(8);
      expect(new Set(attempt.map((a) => a.questionId)).size).toBe(8);
      for (const { questionId, optionOrder } of attempt) {
        const q = byId.get(questionId)!.q;
        if ('options' in q) expect([...optionOrder].sort((x, y) => x - y)).toEqual(identity(q.options.length));
        else expect(optionOrder).toEqual([]);
      }
    }
  });
});

describe('assessmentSize', () => {
  const qs = (n: number) => Array.from({ length: n });
  test.each([
    [null, 20, TOPIC_DEFAULT_SIZE],
    [null, TOPIC_DEFAULT_SIZE, TOPIC_DEFAULT_SIZE],
    [null, 10, 10],
    [null, 0, 0],
    [12, 18, 12],
    [12, 12, 12],
    [20, 10, 10],
    [1, 5, 1],
  ])('size=%p con %i preguntas → %i', (size, n, want) => {
    expect(assessmentSize({ size, questions: qs(n) })).toBe(want);
  });
});

describe('revelado de la corrección', () => {
  const q = choice('c', 2, ['uno', 'dos', 'secreta', 'cuatro']);
  const e = entry(q);
  const attempt = attemptOf([e]);

  test('sin revelar: solo id, correcto y tema; ni respuesta ni explicación', () => {
    const r = gradeAttempt([[e]], attempt, { [e.key]: 0 }, 60);
    const [shown] = gradedResults(r.checked, false);
    expect(shown).toEqual({ id: e.key, correct: false, topicId: 't', topic: 'Tema t' });
    expect(JSON.stringify(gradedResults(r.checked, false))).not.toMatch(/secreta|Porque/);
  });

  test('revelada: texto de la respuesta correcta y explicación', () => {
    const r = gradeAttempt([[e]], attempt, { [e.key]: 0 }, 60);
    expect(gradedResults(r.checked, true)).toEqual([
      { id: e.key, correct: false, topicId: 't', topic: 'Tema t', answer: 'secreta', explanation: 'Porque c.' },
    ]);
  });

  test('revelada sin explicación: null, no undefined ni cadena vacía', () => {
    const plain = entry({ ...choice('p', 0), explanation: '' });
    const r = gradeAttempt([[plain]], attemptOf([plain]), {}, 60);
    expect(gradedResults(r.checked, true)[0]).toMatchObject({ answer: 'a', explanation: null });
  });
});
