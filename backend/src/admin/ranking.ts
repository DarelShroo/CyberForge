/** Cifras con las que se ordena el ranking, de más a menos importante. */
export interface RankingScore {
  percent: number;
  publishedPercent: number;
  topicsCompleted: number;
  labsCompleted: number;
  exercisesSolved: number;
  sectionsRead: number;
}

const ORDER: readonly (keyof RankingScore)[] = [
  'percent',
  'publishedPercent',
  'topicsCompleted',
  'labsCompleted',
  'exercisesSolved',
  // Desempata al principio, cuando los porcentajes redondeados aún son 0.
  'sectionsRead',
];

/** Negativo si `a` va por delante de `b`. */
const compareScores = (a: RankingScore, b: RankingScore): number => {
  for (const key of ORDER) if (a[key] !== b[key]) return b[key] - a[key];
  return 0;
};

/**
 * Ordena de mayor a menor progreso y asigna puestos de competición (1, 1, 3):
 * quien empata en todas las cifras comparte puesto. El nombre de usuario solo
 * fija el orden de lectura dentro de un empate, nunca el puesto.
 */
export function rank<T extends RankingScore & { username: string }>(rows: readonly T[]): (T & { position: number })[] {
  const sorted = [...rows].sort(
    (a, b) => compareScores(a, b) || (a.username < b.username ? -1 : a.username > b.username ? 1 : 0),
  );
  let position = 0;
  return sorted.map((row, i) => {
    if (i === 0 || compareScores(sorted[i - 1]!, row) !== 0) position = i + 1;
    return { ...row, position };
  });
}
