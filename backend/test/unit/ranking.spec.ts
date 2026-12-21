import { describe, expect, test } from '@jest/globals';
import { rank, type RankingScore } from '../../src/admin/ranking.js';

const row = (username: string, score: Partial<RankingScore> = {}) => ({
  username,
  percent: 0,
  publishedPercent: 0,
  topicsCompleted: 0,
  labsCompleted: 0,
  exercisesSolved: 0,
  sectionsRead: 0,
  ...score,
});
const positions = (rows: ReturnType<typeof row>[]) => rank(rows).map((r) => [r.position, r.username]);

describe('ranking', () => {
  test('ordena por progreso global, de mayor a menor', () => {
    expect(
      positions([row('ana', { percent: 10 }), row('bea', { percent: 40 }), row('carla', { percent: 25 })]),
    ).toEqual([
      [1, 'bea'],
      [2, 'carla'],
      [3, 'ana'],
    ]);
  });

  test('desempata con las cifras siguientes, por orden de importancia', () => {
    expect(
      positions([
        row('lee', { sectionsRead: 9 }),
        row('ejercicios', { exercisesSolved: 1 }),
        row('lab', { labsCompleted: 1, exercisesSolved: 0 }),
        row('tema', { topicsCompleted: 1 }),
        row('publicado', { publishedPercent: 3 }),
        row('nada'),
      ]),
    ).toEqual([
      [1, 'publicado'],
      [2, 'tema'],
      [3, 'lab'],
      [4, 'ejercicios'],
      [5, 'lee'],
      [6, 'nada'],
    ]);
  });

  test('un empate completo comparte puesto (1, 1, 3) y se lee por nombre de usuario', () => {
    expect(positions([row('zoe', { percent: 5 }), row('ana', { percent: 5 }), row('bea', { percent: 1 })])).toEqual([
      [1, 'ana'],
      [1, 'zoe'],
      [3, 'bea'],
    ]);
  });

  test('sin cuentas, ranking vacío; no altera la lista recibida', () => {
    expect(rank([])).toEqual([]);
    const input = [row('b', { percent: 1 }), row('a', { percent: 2 })];
    rank(input);
    expect(input.map((r) => r.username)).toEqual(['b', 'a']);
  });
});
