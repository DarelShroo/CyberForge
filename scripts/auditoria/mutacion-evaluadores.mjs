#!/usr/bin/env node
/**
 * Pruebas de mutación de los evaluadores (corrección de preguntas, exámenes y
 * evidencias). Cada mutación introduce un fallo realista en una copia
 * desechable del backend y ejecuta las pruebas unitarias: si siguen pasando,
 * la mutación «sobrevive» y las pruebas no habrían detectado ese fallo.
 *
 *   node scripts/auditoria/mutacion-evaluadores.mjs          # todas
 *   node scripts/auditoria/mutacion-evaluadores.mjs multi    # las que contienen «multi» en el nombre
 *
 * Nunca modifica el árbol de trabajo: copia backend/src y backend/test a un
 * directorio temporal (mkdtemp) y enlaza node_modules y content.
 * Sale con código 1 si alguna mutación sobrevive.
 */
import { spawnSync } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const REPO = resolve(import.meta.dirname, '../..');
const SPECS = [
  'test/unit/grading.spec.ts',
  'test/unit/grading-exhaustive.spec.ts',
  'test/unit/content-grading.spec.ts',
  'test/unit/evidence.spec.ts',
  'test/unit/evidence-fixtures.spec.ts',
  'test/unit/evidence-adversarial.spec.ts',
  'test/unit/evaluator-regressions.spec.ts',
  'test/unit/exam.spec.ts',
];

const G = 'src/catalog/grading.ts';
const E = 'src/evaluations/exam.ts';
const V = 'src/laboratories/evidence.ts';
/** [nombre, archivo, texto original, texto mutado] */
const MUTATIONS = [
  ['choice: igualdad invertida', G, 'Number.isInteger(answer) && answer === q.answer', 'Number.isInteger(answer) && answer !== q.answer'],
  ['choice: acepta cualquier entero', G, 'Number.isInteger(answer) && answer === q.answer', 'Number.isInteger(answer)'],
  ['multi: sin comparar tamaños (acepta superconjuntos)', G, 'given.size === new Set(q.answer).size && ', ''],
  ['multi: basta una coincidencia', G, 'q.answer.every((i) => given.has(i))', 'q.answer.some((i) => given.has(i))'],
  ['multi: AND cambiado por OR', G, 'given.size === new Set(q.answer).size && q.answer', 'given.size === new Set(q.answer).size || q.answer'],
  ['multi: ignora opciones elegidas incorrectas', G, 'given.size === new Set(q.answer).size && ', 'given.size >= new Set(q.answer).size && '],
  ['multi: vacío aceptado', G, "if (!Array.isArray(answer) || !answer.every(Number.isInteger)) return false;", "if (!Array.isArray(answer) || !answer.every(Number.isInteger)) return false;\n      if (!answer.length) return true;"],
  ['input: respuesta vacía no se rechaza', G, 'if (!text || text.length > 300) return false;', 'if (text.length > 300) return false;'],
  ['input: acepta cualquier texto no vacío', G, 'return inputPatterns(q).some((p) => p.test(text));', 'return text.length > 0;'],
  ['input: patrones sin anclar', G, 'new RegExp(`^(?:${p})$`', 'new RegExp(`(?:${p})`'],
  ['input: ignora caseSensitive', G, "q.caseSensitive ? '' : 'i'", "'i'"],
  ['order: comparación invertida', G, 'perm[shown] === k ||', 'perm[shown] !== k ||'],
  ['order: sin exigir pasos distintos', G, ' || new Set(answer).size !== n) return false;', ') return false;'],
  ['order: grupo indefinido cuenta como grupo', G, 'group[k] !== undefined && ', ''],
  ['match: cualquier asignación vale', G, 'answer.every((shown, i) => perm[shown] === i)', 'answer.every(() => true)'],
  ['match: sin comprobar la longitud', G, 'if (!isIndexList(answer, total, q.pairs.length)) return false;', 'if (!Array.isArray(answer)) return false;'],
  ['case: basta una subpregunta', G, 'results.every((r) => r.correct)', 'results.some((r) => r.correct)'],
  ['case: sin subpreguntas aprueba', G, 'results.length > 0 && ', ''],
  ['case: lee propiedades heredadas', G, 'Object.hasOwn(given, x.id) ? given[x.id] : undefined', 'given[x.id]'],
  ['examen: ignora el barajado', E, '(optionOrder[shown as number] ?? -1)', '(shown as number)'],
  ['examen: índice inexistente se traduce a una opción', E, '(optionOrder[shown as number] ?? -1)', '(optionOrder[shown as number] ?? 0)'],
  ['examen: intento vacío aprueba', E, 'const passed = total > 0 && ', 'const passed = '],
  ['examen: total solo con las corregidas', E, 'const total = attempt.length;', 'const total = checked.length;'],
  ['examen: aprobado decidido con la nota redondeada', E, 'const passed = total > 0 && correctCount * 100 >= passScore * total;', 'const passed = total > 0 && Math.round((correctCount / total) * 100) >= passScore;'],
  ['examen: aprobado con > en vez de >=', E, 'correctCount * 100 >= passScore * total', 'correctCount * 100 > passScore * total'],
  ['examen: no se trunca la nota del suspenso', E, 'if (total && !passed && score >= passScore)', 'if (false)'],
  ['examen: truncado solo si la nota supera el mínimo', E, '!passed && score >= passScore', '!passed && score > passScore'],
  ['examen: no se descartan choice/multi con otro número de opciones', E, "if ((q.type === 'choice' || q.type === 'multi') && q.options.length !== optionOrder.length) return [];", ''],
  ['examen: no se descarta la choice con otro número de opciones', E, "if ((q.type === 'choice' || q.type === 'multi') && q.options", "if ((q.type === 'multi') && q.options"],
  ['examen: no se descarta la multi con otro número de opciones', E, "if ((q.type === 'choice' || q.type === 'multi') && q.options", "if ((q.type === 'choice') && q.options"],
  ['examen: muestreo sin equilibrar por temas', E, 'const queues = shuffle(groups.map((g) => shuffle(g)).filter((g) => g.length));', 'const queues = [shuffle(groups.flat())];'],
  ['examen: se revela siempre la corrección', E, '...(reveal', '...(true'],
  ['examen: claves heredadas', E, 'Object.hasOwn(answers, entry.key) ? answers[entry.key] : undefined', 'answers[entry.key]'],
  ['examen: «Todas las anteriores» se baraja', G, 'if (options.length > 1 && REFERS_TO_PREVIOUS.test(options.at(-1)!))', 'if (false)'],
  ['evidencias: forbid invertido', V, "if (rule.kind === 'forbid') {\n        if (ok)", "if (rule.kind === 'forbid') {\n        if (!ok)"],
  ['evidencias: sin comprobar el código personal', V, 'if (field.code && !text.toUpperCase().includes(context.code))', 'if (false)'],
  ['evidencias: ignora el mínimo de líneas', V, 'hits >= (rule.min ?? 1)', 'hits >= 1'],
  ['evidencias: preguntas falladas no cuentan', V, "(wrong ? 'incomplete' : 'correct')", "'correct'"],
  ['evidencias: datos incoherentes entre fases', V, 'known !== undefined && known.toLowerCase() !== value.toLowerCase()', 'false'],
  ['evidencias: campo obligatorio vacío aceptado', V, 'if (!field.optional) problems.incomplete.push', 'if (false) problems.incomplete.push'],
  ['evidencias: secretos aceptados', V, 'if (SECRETS.some((s) => s.test(text))) {', 'if (false) {'],
  ['evidencias: líneas largas se recortan (evasión)', V, 'if (lines.some((l) => l.length > MAX_LINE_LENGTH)) {', 'if (false) {'],
  ['evidencias: sin quitar espacios finales', V, '.map((l) => l.trimEnd());', '.map((l) => l);'],
  ['evidencias: regla identify ignorada', V, "r.kind === 'identify' && !match(r, lines, context.facts).ok", 'false'],
];

const filter = process.argv[2];
const work = mkdtempSync(join(tmpdir(), 'cf-mutation-'));
try {
  const backend = join(work, 'backend');
  for (const p of ['src', 'test', 'jest.config.mjs', 'tsconfig.json', 'package.json'])
    cpSync(join(REPO, 'backend', p), join(backend, p), { recursive: true });
  symlinkSync(join(REPO, 'backend', 'node_modules'), join(backend, 'node_modules'));
  symlinkSync(join(REPO, 'content'), join(work, 'content'));

  const run = () =>
    spawnSync('npx', ['jest', '--selectProjects', 'unit', '--silent', ...SPECS], {
      cwd: backend,
      env: { ...process.env, NODE_OPTIONS: '--experimental-vm-modules --no-warnings' },
      encoding: 'utf8',
    });

  const baseline = run();
  if (baseline.status !== 0) {
    console.error('Las pruebas fallan sin mutaciones: corrígelas antes.\n' + baseline.stderr.slice(-3000));
    process.exit(2);
  }

  const survived = [];
  let tried = 0;
  for (const [name, file, from, to] of MUTATIONS) {
    if (filter && !name.includes(filter)) continue;
    const path = join(backend, file);
    const original = readFileSync(path, 'utf8');
    const count = original.split(from).length - 1;
    if (count !== 1) {
      console.log(`?? ${name}: el texto original aparece ${count} veces en ${file}; mutación no aplicada`);
      survived.push(`${name} (no aplicada)`);
      continue;
    }
    writeFileSync(path, original.replace(from, to));
    const result = run();
    writeFileSync(path, original);
    tried++;
    const killed = result.status !== 0;
    console.log(`${killed ? 'MUERTA     ' : 'SOBREVIVE  '} ${name}`);
    if (!killed) survived.push(name);
  }
  console.log(`\n${tried - survived.length}/${tried} mutaciones detectadas por las pruebas.`);
  if (survived.length) {
    console.log('Sobreviven:\n' + survived.map((s) => `  - ${s}`).join('\n'));
    process.exitCode = 1;
  }
} finally {
  rmSync(work, { recursive: true, force: true });
}
