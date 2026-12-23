/**
 * PreToolUse: normas del proyecto que se pueden comprobar antes de actuar.
 *
 *   deny  nunca procede (CETI, .env, migraciones confirmadas, progreso real…)
 *   ask   lo decide una persona (publicar, desplegar, destruir, desactivar pruebas)
 *
 * Un fallo de este guion también bloquea: sale con código 2.
 */
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { matchesGlob, relative, resolve } from 'node:path';
import { SCOPES, READ_ONLY, reviewersOf } from './agents.mjs';
import { gitCommand, notReadOnly, parse, workdirs, writes } from './shell.mjs';
import { heartbeat, PROJECT, record, reserve } from './state.mjs';

class Decision {
  constructor(kind, reason) {
    this.kind = kind;
    this.reason = reason;
  }
}
const deny = (reason) => {
  throw new Decision('deny', reason);
};
const ask = (reason) => {
  throw new Decision('ask', reason);
};
const git = (...args) => execFileSync('git', ['-C', PROJECT, ...args], { encoding: 'utf8', maxBuffer: 64 << 20 });

// ------------------------------------------------------------------ secretos

const SECRET =
  /-----BEGIN [A-Z ]*PRIVATE KEY-----|\b(?:sk-(?:ant-)?[A-Za-z0-9_-]{32,}|gh[pousr]_[A-Za-z0-9]{30,}|github_pat_\w{40,}|AKIA[0-9A-Z]{16}|xox[abpr]-[\w-]{20,})\b/;
/** El contenido y las pruebas usan secretos ficticios como material de estudio. */
const FAKE_SECRETS = /^(content|tests|backend\/test|\.claude\/hooks)\//;
const ENV_FILE = /(^|\/)\.env(\.(?!example$)[\w.-]+)?$/;

/** Fichero con un posible secreto en lo que se va a confirmar (`base`: --cached, o HEAD si se añade todo). */
function committedSecret(base) {
  let file = '';
  for (const line of git('diff', base, '-U0', '--no-color', '--no-ext-diff').split('\n')) {
    if (line.startsWith('+++ ')) file = line.slice(6);
    else if (line.startsWith('+') && !FAKE_SECRETS.test(file) && SECRET.test(line)) return file;
  }
  return null;
}

// ------------------------------------------------------------------ ficheros

const count = (text, re) => (text.match(re) ?? []).length;
const DISABLED = /\b(?:test|it|describe)\.(?:skip|only|todo|fixme)\b|\bx(?:it|describe|test)\(|@ts-(?:ignore|nocheck|expect-error)|eslint-disable/g;

/** Normas de cualquier escritura, venga de Edit, Write o Bash. Devuelve la ruta en el repositorio, o null si está fuera. */
function checkTarget(path, { agent_type: agent, agent_id, session_id }) {
  if (/\/CETI(\/|$)/.test(path)) deny('CETI es material original de solo lectura. Trabaja sobre content/ y anota la procedencia en docs/curso/.');
  if (ENV_FILE.test(path)) deny('Los ficheros .env contienen secretos reales: los edita la persona o scripts/init-env.sh.');
  const rel = relative(PROJECT, path);
  if (rel.startsWith('..')) return null; // fuera del repositorio deciden los permisos normales
  if (/(^|\/)(dist|node_modules)\/|^backend\/src\/generated\//.test(rel)) deny(`${rel} es un fichero generado: cambia su origen y vuelve a compilar.`);
  if (/^backend\/prisma\/migrations\//.test(rel) && git('ls-files', '--', rel).trim())
    deny('Las migraciones confirmadas no se editan: crea otra (backend/README.md).');

  if (READ_ONLY.has(agent)) deny(`${agent} solo revisa: describe el cambio en el informe y que lo aplique quien implementa.`);
  const scope = SCOPES[agent];
  if (scope && !(scope.allow.some((g) => matchesGlob(rel, g)) && !scope.deny?.some((g) => matchesGlob(rel, g))))
    deny(`${rel} está fuera del ámbito de ${agent} (${scope.allow.join(', ')}). Devuélvelo como propuesta en el informe.`);

  const holder = reserve(rel, agent_id, agent);
  if (holder) deny(`${rel} lo está editando ${holder}. Espera a que termine o reparte los ficheros de otra forma; no lo cambies desde Bash.`);
  if (session_id && reviewersOf(rel).length) record(session_id, { type: 'edit', file: rel, agent: agent ?? 'principal' });
  return rel;
}

function checkFile({ file_path, notebook_path, content, new_string, old_string }, who, cwd) {
  const path = resolve(cwd, file_path ?? notebook_path ?? '');
  const rel = checkTarget(path, who);
  if (rel === null) return;
  const text = content ?? new_string ?? '';
  if (SECRET.test(text) && !FAKE_SECRETS.test(rel)) deny('El texto parece contener una clave o un token real. Usa variables de entorno.');
  if (/\.(ts|vue|js|mjs)$/.test(rel) && !rel.startsWith('.claude/')) {
    const before = content === undefined ? (old_string ?? '') : existsSync(path) ? readFileSync(path, 'utf8') : '';
    if (count(text, DISABLED) > count(before, DISABLED))
      ask(`El cambio desactiva una prueba o una comprobación estática en ${rel}. ¿Lo autorizas?`);
  }
}

// ------------------------------------------------------------------- órdenes

const isCeti = (word) => !/\s/.test(word) && /(^|[/=])CETI(\/|$)/.test(word) && word.includes('/');
/** La línea de atribución, no una mención a la norma. */
const AI_CREDIT = /co-authored-by:[^\n]*<[^\n>]+>|generated with \[?claude|noreply@anthropic\.com/i;

function checkCeti(segments, cwd) {
  // Dónde está cada subshell; el que no ha cambiado de carpeta hereda la de fuera.
  const where = new Map([[undefined, /\/CETI(\/|$)/.test(cwd)]]);
  for (const s of segments) {
    const { program, args, redirects, group } = s;
    const inside = where.get([undefined, ...group].findLast((g) => where.has(g)));
    if (program === 'cd') {
      where.set(group.at(-1), isCeti(args[0] ?? '') || (inside && !/^[/~]/.test(args[0] ?? '~')));
      continue;
    }
    if (!inside && ![...args, ...redirects].some(isCeti)) continue;
    const safeRedirects = redirects.every((r) => !isCeti(r) && (!inside || r.startsWith('/')));
    const copiesOut =
      ['cp', 'pdftotext'].includes(program) && args.length > 1 && !isCeti(args.at(-1)) && !args.some((a) => /^(-t|--target-directory)/.test(a)) &&
      (!inside || /^[/-]/.test(args.at(-1)));
    const projectScript = /^python3?$/.test(program) && /^scripts\/(curso|auditoria|fundamentos)\//.test(args[0] ?? '');
    const lists = program === 'pdfinfo' || (program === 'unzip' && /^-[lp]$/.test(args[0] ?? ''));
    // Lo que abre `bash -c` ya se comprueba como segmento propio.
    const shell = /^(ba|z|da)?sh$/.test(program);
    if (!safeRedirects || !(copiesOut || projectScript || lists || shell || notReadOnly({ ...s, redirects: [] }) === null))
      deny(`CETI es de solo lectura y «${program}» podría modificarlo. Copia lo que necesites fuera con cp o léelo con Read.`);
  }
}

function checkGit(args, command, addsAll) {
  const g = gitCommand(args);
  const has = (re) => g.args.some((a) => re.test(a));
  if (g.sub === 'commit') {
    if (AI_CREDIT.test(command)) deny('Política del repositorio: los commits no llevan Co-authored-by ni atribución a la IA.');
    if (has(/^--amend$/)) ask('Reescribe el último commit. ¿Lo autorizas?');
    const file = committedSecret(addsAll || has(/^(-\w*a\w*|--all)$/) ? 'HEAD' : '--cached');
    if (file) deny(`Hay una posible clave o token en los cambios de ${file}. Retírala antes de confirmar.`);
  }
  const discards =
    (g.sub === 'checkout' && !has(/^-[bB]$/) && has(/^(--|\.|-f|--force)$/)) ||
    ['restore', 'clean', 'filter-repo', 'filter-branch', 'rebase'].includes(g.sub) ||
    (g.sub === 'reset' && has(/^--(hard|merge|keep)$/)) ||
    (g.sub === 'stash' && !['list', 'show'].includes(g.args[0])) ||
    (g.sub === 'branch' && has(/^(-D|-d|--delete|-M|-f|--force)$/)) ||
    (g.sub === 'worktree' && g.args[0] === 'remove');
  if (g.sub === 'push') ask('Publica en el repositorio remoto. ¿Lo autorizas?');
  if (discards) ask(`«git ${g.sub}» puede descartar trabajo sin confirmar o reescribir la historia. ¿Lo autorizas?`);
}

function checkDocker(args) {
  const text = args.join(' ');
  if (/^(volume (rm|prune)|system prune)/.test(text)) ask('Borra volúmenes o imágenes de Docker, que pueden tener datos reales. ¿Lo autorizas?');
  const [action, ...rest] = args[0] === 'container' ? args.slice(1) : args;
  if (['exec', 'stop', 'rm', 'kill', 'restart'].includes(action) && rest.some((a) => /^cyberforge-(?!e2e)/.test(a)))
    ask(`«docker ${action}» actúa sobre la instancia real. ¿Lo autorizas?`);
  if (args[0] !== 'compose') return;
  const p = args.findIndex((a) => a === '-p' || a === '--project-name');
  const project = p >= 0 ? args[p + 1] : args.find((a) => a.startsWith('--project-name='))?.split('=')[1];
  if (project?.startsWith('cyberforge-')) return; // pilas de pruebas
  if (args.includes('down') && args.some((a) => a === '-v' || a === '--volumes')) deny('Borraría la base de datos de la instancia real.');
  const change = args.find((a) => ['up', 'down', 'stop', 'restart', 'kill', 'rm'].includes(a));
  if (change) ask(`«docker compose ${change}» afecta a la instancia real, que puede estar en uso. ¿Lo autorizas?`);
}

const REMOTE_SCRIPTS = new Set(['deploy-homelab.sh', 'restore.sh', 'install-runtime.sh', 'uninstall-runtime.sh']);
const REAL = /(127\.0\.0\.1|localhost|0\.0\.0\.0):8080\b/;

/** Los ignorados (compilados, resultados, cachés) son salidas de herramientas; los .env también lo están y sí se comprueban. */
const isOutput = (path) => !ENV_FILE.test(path) && spawnSync('git', ['-C', PROJECT, 'check-ignore', '-q', '--', path]).status === 0;

function checkBash(command, who, cwd) {
  const agent = who.agent_type;
  const { segments, substitution, heredoc } = parse(command);
  if (READ_ONLY.has(agent)) {
    if (substitution) deny(`${agent} solo lee: sin sustitución de órdenes.`);
    if (heredoc) deny(`${agent} solo lee: sin documentos en línea.`);
    for (const s of segments) {
      const reason = notReadOnly(s);
      if (reason) deny(`${agent} solo lee: ${reason}.`);
    }
  }
  checkCeti(segments, cwd);
  const dirs = workdirs(segments, cwd);
  segments.forEach((s, i) => writes(s).map((t) => resolve(dirs[i], t)).filter((path) => !isOutput(path)).forEach((path) => checkTarget(path, who)));

  // Primero lo prohibido en toda la orden; después, lo que se puede autorizar.
  const questions = [];
  const addsAll = segments.some((s) => s.program === 'git' && gitCommand(s.args).sub === 'add');
  for (const { program, args, assigns } of segments) {
    const check = (fn) => {
      try {
        fn();
      } catch (d) {
        if (!(d instanceof Decision) || d.kind === 'deny') throw d;
        questions.push(d);
      }
    };
    if (!['ls', 'stat', 'echo'].includes(program) && args.some((a) => ENV_FILE.test(a)))
      deny('Los ficheros .env contienen secretos reales: no se leen ni se copian. La plantilla es deploy/env.example.');
    const line = [...assigns, program, ...args].join(' ');
    const writes = args.some((a) => /^(-d|--data.*|--json|-F|--form.*|-T|--upload-file)$/.test(a)) || /(-X|--request)[ =]?(POST|PUT|PATCH|DELETE)/i.test(line);
    const tests = ['npx', 'npm', 'node', 'playwright', 'test-ui.sh', 'test-e2e.sh'].includes(program);
    if (REAL.test(line) && ((program === 'curl' && writes) || (tests && /playwright|CYBERFORGE_E2E_URL|test/.test(line))))
      deny('Las pruebas nunca van contra la instancia real (8080): escribirían en el progreso de los alumnos. Usa scripts/test-e2e.sh o scripts/kata/test-vm.sh.');
    if (/^(npx |npm exec (-- )?)?prisma (migrate reset|db push)\b/.test([program, ...args].join(' '))) deny('migrate reset borra los datos y db push se salta las migraciones (backend/README.md).');
    if (program === 'git') check(() => checkGit(args, command, addsAll));
    if (program === 'gh' && AI_CREDIT.test(command)) deny('Política del repositorio: las PR no llevan atribución a la IA.');
    if (program === 'gh' && /^(pr|issue|release) (create|edit|merge|comment|close|delete)\b/.test(args.join(' '))) check(() => ask('Publica en GitHub. ¿Lo autorizas?'));
    if (program === 'docker') check(() => checkDocker(args));
    if (['ssh', 'scp', 'rsync', 'sftp'].includes(program) && (program !== 'rsync' || args.some((a) => /^[\w.@-]+:/.test(a))))
      check(() => ask(`«${program}» actúa en otro equipo. ¿Lo autorizas?`));
    if (REMOTE_SCRIPTS.has(program)) check(() => ask(`${program} modifica una instancia o este equipo. ¿Lo autorizas?`));
    if (program === 'npm' && (args.some((a) => /^(install|i|add|update|up|uninstall|remove|rm)$/.test(a)) || (args.includes('audit') && args.includes('fix'))))
      check(() => ask('Cambia las dependencias. Para instalar lo ya fijado usa «npm ci». ¿Lo autorizas?'));
  }
  if (questions.length) throw questions[0];
}

// ------------------------------------------------------------------- entrada

try {
  const input = JSON.parse(readFileSync(0, 'utf8'));
  const cwd = input.cwd ?? PROJECT;
  if (input.agent_id) heartbeat(input.agent_id);
  if (input.tool_name === 'Bash') checkBash(input.tool_input.command ?? '', input, cwd);
  else checkFile(input.tool_input, input, cwd);
} catch (d) {
  if (!(d instanceof Decision)) {
    console.error(`El control guard.mjs ha fallado y bloquea por prudencia: ${d.message}`);
    process.exit(2);
  }
  process.stdout.write(
    JSON.stringify({
      hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: d.kind, permissionDecisionReason: d.reason },
    }),
  );
}
