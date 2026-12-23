/**
 * Control de cierre: comprueba las zonas del repositorio que han cambiado.
 *
 *   SessionStart  guarda la huella de cada zona
 *   Stop          si una zona cambió y no está ya comprobada, ejecuta sus
 *                 comprobaciones; un fallo devuelve el turno UNA vez. Pide
 *                 también la revisión independiente de lo crítico (agents.mjs)
 *   a mano        node .claude/hooks/quality-gate.mjs [zona…]   (sin zonas: todas)
 *
 * La huella es del contenido, así que también ve los cambios hechos desde Bash
 * o por un subagente. No sustituye a integración, e2e ni Playwright.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { reviewersOf } from './agents.mjs';
import { fileHash, history, PROJECT, record, save, STATE, statePath } from './state.mjs';

const npm = (script, dir) => ['npm', 'run', '-s', script, ...(dir ? ['--prefix', dir] : [])];

const DEFAULT_AREAS = {
  backend: {
    paths: ['backend'],
    needs: 'backend/node_modules',
    checks: [npm('typecheck', 'backend'), npm('lint', 'backend'), npm('format:check', 'backend'), npm('test:unit', 'backend')],
    pending: 'integración (npm run build && npm run test:integration, en backend)',
  },
  interfaz: {
    paths: ['web', 'tests', 'playwright.config.ts', 'vite.config.mts', 'tsconfig.json', 'eslint.config.mjs'],
    needs: 'node_modules',
    checks: [npm('typecheck'), npm('lint'), npm('test')],
    pending: 'Playwright y e2e (scripts/kata/test-vm.sh test)',
  },
  contenido: {
    paths: ['content'],
    needs: 'backend/node_modules',
    checks: [npm('test:unit', 'backend')],
    pending: 'si cambia un laboratorio con máquina, su prueba en Kata',
  },
  'lab-runner': { paths: ['lab-runner', 'lab-env'], checks: [], pending: 'docker build -o lab-runner/dist lab-runner, y e2e en Kata' },
  agentes: {
    paths: ['.claude', 'AGENTS.md', 'CLAUDE.md', 'docs/engineering'],
    checks: [['node', '.claude/hooks/validate-config.mjs'], ['node', '--test', '.claude/hooks/hooks.test.mjs']],
  },
};
// Solo para las pruebas de este fichero.
const AREAS = process.env.CYBERFORGE_GATE_AREAS ? JSON.parse(readFileSync(process.env.CYBERFORGE_GATE_AREAS, 'utf8')) : DEFAULT_AREAS;

const files = (...paths) => {
  const list = execFileSync('git', ['-C', PROJECT, 'ls-files', '-z', '-c', '-o', '--exclude-standard', '--', ...paths], { encoding: 'utf8', maxBuffer: 64 << 20 });
  return [...new Set(list.split('\0'))].filter(Boolean).sort();
};
function fingerprint({ paths }) {
  const hash = createHash('sha256');
  for (const file of files(...paths)) {
    const path = join(PROJECT, file);
    if (existsSync(path) && statSync(path).isFile()) hash.update(`${file}\0`).update(readFileSync(path)).update('\0');
  }
  return hash.digest('hex');
}
const load = (path) => (existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : {});

// ------------------------------------------------------ revisión independiente

const criticalHashes = () => Object.fromEntries(files('.').filter((f) => reviewersOf(f).length).map((f) => [f, fileHash(f)]));

/**
 * Ficheros críticos que han cambiado en la sesión y cuya versión actual no ha aprobado cada revisor exigido.
 * `news`: alguno no se había pedido todavía. `outside`: cambiaron sin pasar por Edit/Write de esta sesión,
 * así que pueden ser de otra; se avisa una vez por versión.
 */
function pendingReview(sessionId, base) {
  const now = criticalHashes();
  const log = history(sessionId);
  const edited = new Set(log.filter((e) => e.type === 'edit').map((e) => e.file));
  const result = { lines: [], outside: [], news: [] };
  for (const file of new Set([...Object.keys(base), ...Object.keys(now)])) {
    const hash = now[file] ?? null;
    if (hash === (base[file] ?? null)) continue;
    const mentioned = log.some((e) => e.type === 'asked' && e.file === file && e.hash === hash);
    if (!edited.has(file)) {
      if (!mentioned) result.outside.push({ file, hash });
      continue;
    }
    for (const agent of reviewersOf(file)) {
      const last = log.findLast((e) => e.type === 'review' && e.file === file && e.agent === agent);
      if (last?.hash === hash && last.verdict !== 'RECHAZADO') continue;
      const why = !last ? 'sin revisar' : last.hash === hash ? 'rechazado' : 'cambió después de la revisión';
      result.lines.push(`- ${file}: ${why} (${agent})`);
      if (!mentioned) result.news.push({ file, hash });
    }
  }
  return result;
}

/** @returns {{ ok: boolean, skipped?: boolean, text: string }} */
function check(name) {
  const { checks, needs, pending } = AREAS[name];
  const left = pending ? ` Sin ejecutar: ${pending}.` : '';
  if (needs && !existsSync(join(PROJECT, needs))) return { ok: true, skipped: true, text: `${name}: NO comprobado, falta ${needs} (npm ci).` };
  // Las pruebas de los hooks lanzan node --test: dentro de otro node --test no se ejecutarían.
  const { NODE_TEST_CONTEXT: _, ...env } = process.env;
  for (const [cmd, ...args] of checks) {
    const r = spawnSync(cmd, args, { cwd: PROJECT, encoding: 'utf8', timeout: 240_000, env, maxBuffer: 64 << 20 });
    if (r.status !== 0) {
      const output = `${r.stdout ?? ''}${r.stderr ?? ''}${r.error ? `\n${r.error.message}` : ''}`.trim().split('\n').slice(-40).join('\n');
      return { ok: false, text: `${name}: falla «${[cmd, ...args].join(' ')}»\n${output}` };
    }
  }
  const done = checks.map((c) => c.filter((x) => !['npm', 'run', '-s', '--prefix', 'node', '--test'].includes(x)).join(' ')).join(', ');
  return { ok: true, text: `${name}: ${done ? `superado (${done}).` : 'sin comprobación rápida.'}${left}` };
}

const names = process.argv.slice(2);
// settings.json pasa --hook: solo entonces hay JSON en la entrada estándar.
if (names[0] !== '--hook') {
  const unknown = names.filter((n) => !AREAS[n]);
  if (unknown.length) {
    console.error(`Zona desconocida: ${unknown.join(', ')}. Zonas: ${Object.keys(AREAS).join(', ')}`);
    process.exit(2);
  }
  const results = (names.length ? names : Object.keys(AREAS)).map(check);
  for (const r of results) console.log(r.text);
  process.exit(results.every((r) => r.ok) ? 0 : 1);
}

const input = JSON.parse(readFileSync(0, 'utf8'));
const session = `${statePath('session', input.session_id)}.json`;
const criticalFile = `${statePath('critical', input.session_id)}.json`;
const passedFile = join(STATE, 'passed.json');
const prints = () => Object.fromEntries(Object.entries(AREAS).map(([name, area]) => [name, fingerprint(area)]));

// Una sesión reanudada conserva su punto de partida.
const fresh = !existsSync(session);
if (fresh) save(session, prints());
if (!existsSync(criticalFile)) save(criticalFile, criticalHashes());

if (input.hook_event_name === 'SessionStart') {
  for (const f of readdirSync(STATE)) {
    const path = join(STATE, f);
    if (/^(session|report|critical|trace|agent|lock)-/.test(f) && Date.now() - statSync(path).mtimeMs > 14 * 86_400_000) rmSync(path);
  }
} else if (!fresh && !(input.background_tasks ?? []).some((t) => t.type === 'subagent')) {
  const base = load(session);
  const passed = load(passedFile);
  const now = prints();
  const changed = Object.keys(AREAS).filter((n) => now[n] !== base[n] && now[n] !== passed[n]);
  const results = changed.map((name) => ({ name, ...check(name) }));
  for (const r of results) if (r.ok && !r.skipped) passed[r.name] = now[r.name];
  if (results.length) save(passedFile, passed);
  const failed = results.some((r) => !r.ok);
  const review = pendingReview(input.session_id, load(criticalFile));

  const parts = [];
  if (results.length) parts.push(`${failed ? 'Control de cierre NO superado' : 'Control de cierre'}\n${results.map((r) => r.text).join('\n')}`);
  if (review.lines.length) parts.push(`Falta la revisión independiente de ficheros críticos:\n${review.lines.join('\n')}`);
  const block = !input.stop_hook_active && (failed || review.news.length > 0);
  if (block) {
    if (failed) parts.push('Corrige la causa sin debilitar pruebas. Si el fallo no es de tu cambio (otra sesión, trabajo previo), no lo arregles: dilo en la respuesta.');
    if (review.lines.length)
      parts.push('Si el cambio está terminado, usa el skill revisar-cambio; el revisor cita la ruta completa de cada fichero en «Archivos inspeccionados». Si sigue a medias o la persona ha decidido no revisarlo, dilo en la respuesta: por esta versión no se vuelve a preguntar.');
    for (const { file, hash } of review.news) record(input.session_id, { type: 'asked', file, hash });
    process.stdout.write(JSON.stringify({ decision: 'block', reason: parts.join('\n\n') }));
  } else {
    if (review.outside.length) parts.push(`Ficheros críticos cambiados desde Bash o por otra sesión, sin revisión registrada: ${review.outside.map((o) => o.file).join(', ')}.`);
    for (const o of review.outside) record(input.session_id, { type: 'asked', ...o });
    if (parts.length) process.stdout.write(JSON.stringify({ systemMessage: parts.join('\n\n') }));
  }
}
