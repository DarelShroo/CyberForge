import { basename, resolve } from 'node:path';

/**
 * Análisis aproximado de una orden de shell: suficiente para reconocer las
 * formas habituales de una operación, no para contener a quien quiera
 * esquivarlo. El aislamiento de verdad lo dan los permisos del sistema.
 */

const KEYWORDS = new Set(['do', 'then', 'else', 'elif', 'if', 'while', 'until', '!', '{', '}', 'done', 'fi']);
const WRAPPERS = new Set(['sudo', 'env', 'timeout', 'time', 'nohup', 'nice', 'command', 'builtin', 'stdbuf', 'xargs', 'exec']);
const SHELLS = new Set(['bash', 'sh', 'zsh', 'dash']);

/**
 * `group` identifica el subshell de cada segmento: un `cd` no sale del suyo.
 * @returns {{ segments: Segment[], substitution: boolean, heredoc: boolean }}
 */
export function parse(command, outer = []) {
  let group = outer;
  const out = { segments: [], substitution: false, heredoc: false };
  let words = [];
  let redirects = [];
  let word = null;
  let target = false; // la palabra en curso es el destino de una redirección
  const heredocs = [];

  const endWord = () => {
    if (word === null) return;
    if (target) redirects.push(word);
    else words.push(word);
    word = null;
    target = false;
  };
  const endSegment = () => {
    endWord();
    if (words.length || redirects.length) out.segments.push(...expand({ words, redirects, group }));
    words = [];
    redirects = [];
  };
  const nested = (inner) => {
    out.substitution = true;
    const sub = parse(inner, [...group, Symbol('subshell')]);
    out.segments.push(...sub.segments);
    out.heredoc ||= sub.heredoc;
  };
  /** Consume `$(…)` o `…` desde i; devuelve la última posición consumida, o -1 si no hay sustitución. */
  const substitution = (i) => {
    const opener = command[i] === '`' ? '`' : /^[$<>]\(/.test(command.slice(i, i + 2)) ? '(' : null;
    if (!opener) return -1;
    let end = i + 1;
    if (opener === '`') end = command.indexOf('`', i + 1);
    else for (let depth = 1; depth && ++end < command.length; ) depth += { '(': 1, ')': -1 }[command[end]] ?? 0;
    if (end < 0) end = command.length;
    nested(command.slice(i + (opener === '`' ? 1 : 2), end));
    word = `${word ?? ''}$()`;
    return end;
  };

  for (let i = 0; i < command.length; i++) {
    const c = command[i];
    if (c === "'") {
      const end = command.indexOf("'", i + 1);
      word = (word ?? '') + command.slice(i + 1, end < 0 ? undefined : end);
      i = end < 0 ? command.length : end;
    } else if (c === '"') {
      word ??= '';
      for (i++; i < command.length && command[i] !== '"'; i++) {
        const skip = command[i] === '`' || command.startsWith('$(', i) ? substitution(i) : -1;
        if (skip >= 0) i = skip;
        else word += command[i] === '\\' ? (command[++i] ?? '') : command[i];
      }
    } else if (c === '\\') {
      if (command[++i] !== '\n') word = (word ?? '') + (command[i] ?? '');
    } else if (c === '#' && word === null) {
      while (i + 1 < command.length && command[i + 1] !== '\n') i++;
    } else if (c === '<' && command[i + 1] === '<' && command[i + 2] !== '<') {
      endWord();
      const m = /^<<-?\s*(['"]?)([\w.-]+)\1/.exec(command.slice(i));
      out.heredoc = true;
      if (m) heredocs.push(m[2]);
      i += (m ? m[0].length : 2) - 1;
    } else if (c === '>' && command[i + 1] !== '(') {
      if (word !== null && /^\d$/.test(word)) word = null;
      endWord();
      if (command[i + 1] === '>' || command[i + 1] === '|') i++;
      const fd = /^&(\d|-)/.exec(command.slice(i + 1));
      if (fd) i += fd[0].length;
      else {
        if (command[i + 1] === '&') i++;
        while (command[i + 1] === ' ') i++;
        target = true;
      }
    } else if (c === '`' || /^[$<>]\(/.test(command.slice(i, i + 2))) {
      i = substitution(i);
    } else if (c === '<') {
      endWord();
    } else if (c === '&' && command[i + 1] === '>') {
      endWord();
    } else if (';|&()'.includes(c)) {
      endSegment();
      if (c === '(') group = [...group, Symbol('subshell')];
      else if (c === ')' && group.length > outer.length) group = group.slice(0, -1);
    } else if (c === '\n') {
      endSegment();
      while (heredocs.length) {
        const mark = heredocs.shift();
        for (;;) {
          const next = command.indexOf('\n', i + 1);
          const line = command.slice(i + 1, next < 0 ? undefined : next).trim();
          i = next < 0 ? command.length : next;
          if (line === mark || next < 0) break;
        }
      }
    } else if (/\s/.test(c)) {
      endWord();
    } else word = (word ?? '') + c;
  }
  endSegment();
  return out;
}

/**
 * Quita asignaciones, palabras clave y envoltorios, y abre `bash -c '…'`.
 * @typedef {{ program: string, args: string[], redirects: string[], assigns: string[], wrappers: string[], group: symbol[] }} Segment
 */
function expand({ words, redirects, group }) {
  const assigns = [];
  const wrappers = [];
  let w = [...words];
  for (;;) {
    if (w.length && KEYWORDS.has(w[0])) w.shift();
    else if (w.length && /^\w+=/.test(w[0])) assigns.push(w.shift());
    else if (w.length && WRAPPERS.has(basename(w[0]))) {
      wrappers.push(basename(w.shift()));
      while (w.length && (w[0].startsWith('-') || /^\d+[smh]?$/.test(w[0]))) w.shift();
    } else break;
  }
  const program = basename(w[0] ?? '');
  const args = w.slice(1);
  const own = { program, args, redirects, assigns, wrappers, group };
  if (SHELLS.has(program)) {
    const c = args.findIndex((a) => /^-\w*c$/.test(a));
    if (c >= 0 && args[c + 1] !== undefined) return [own, ...parse(args[c + 1], [...group, Symbol('subshell')]).segments];
    // `bash guion.sh` cuenta como ejecutar el guion; `bash -n` solo lo analiza.
    const file = args.findIndex((a) => !a.startsWith('-'));
    if (file >= 0 && !args.slice(0, file).includes('-n')) return [own, { ...own, program: basename(args[file]), args: args.slice(file + 1) }];
  }
  return [own];
}

/** Suborden de git y sus argumentos, saltando las opciones globales. */
export function gitCommand(args) {
  const globals = [];
  let i = 0;
  while (i < args.length && args[i].startsWith('-')) {
    globals.push(args[i]);
    i += ['-C', '-c', '--git-dir', '--work-tree'].includes(args[i]) ? 2 : 1;
  }
  return { sub: args[i] ?? '', args: args.slice(i + 1), globals };
}

/** Carpeta en la que se ejecuta cada segmento, siguiendo los `cd` literales; un `cd` no sale de su subshell. */
export function workdirs(segments, cwd) {
  const where = new Map([[undefined, cwd]]);
  return segments.map(({ program, args, group }) => {
    const dir = where.get([undefined, ...group].findLast((g) => where.has(g)));
    if (program === 'cd' && args[0] && !/[$~]/.test(args[0])) where.set(group.at(-1), resolve(dir, args[0]));
    return dir;
  });
}

/** Rutas que escribe, mueve o borra un segmento con las órdenes habituales. Lo que haga un guion por dentro no se ve. */
export function writes({ program, args, redirects }) {
  const files = args.filter((a) => !a.startsWith('-'));
  const inPlace = ['sed', 'perl'].includes(program) && args.some((a) => /^(-\w*i|--in-place)/.test(a));
  const targets = [...redirects];
  if (inPlace) targets.push(...files.slice(1)); // el primero es el programa de sed o perl
  else if (['tee', 'rm', 'touch', 'truncate', 'mv'].includes(program)) targets.push(...files);
  else if (['cp', 'install', 'ln'].includes(program)) targets.push(...files.slice(-1));
  return targets.filter((t) => t && !t.includes('$') && !t.startsWith('/dev/'));
}

const READERS = new Set(
  'ls cat head tail wc rg grep sort uniq cut tr nl jq stat du diff comm pwd echo printf test [ true false date sha256sum basename dirname realpath readlink column cd find git sed npm node'.split(' '),
);
const GIT_READ = new Set('diff log show status blame ls-files ls-tree grep rev-parse merge-base shortlog describe cat-file check-ignore'.split(' '));
const NPM_SCRIPTS = new Set('test test:unit test:integration lint typecheck format:check build'.split(' '));
const SAFE_ENV = /^(CI|LANG|LC_ALL|NO_COLOR|FORCE_COLOR)=/;
const has = (args, re) => args.some((a) => re.test(a));

/** Motivo por el que un segmento no es de solo lectura, o null. Las pruebas y linters del proyecto cuentan como lectura. */
export function notReadOnly({ program, args, redirects, assigns, wrappers }) {
  if (redirects.some((r) => !/^\/dev\/(null|stdout|stderr)$/.test(r))) return `redirige la salida a ${redirects.join(', ')}`;
  if (assigns.some((a) => !SAFE_ENV.test(a))) return 'cambia variables de entorno';
  const wrapper = wrappers.find((w) => !['timeout', 'time'].includes(w));
  if (wrapper) return `usa «${wrapper}»`;
  if (!program || program === 'for') return null;
  if (!READERS.has(program)) return `«${program}» no está en la lista de lectura`;
  const no = (why) => `«${program}» ${why}`;
  switch (program) {
    case 'rg':
      return has(args, /^--pre/) ? no('con --pre ejecuta programas') : null;
    case 'sort':
      return has(args, /^(-\w*o|--output|--compress-program)/) ? no('escribe en un fichero') : null;
    case 'uniq':
      return args.filter((a) => !a.startsWith('-')).length > 1 ? no('con dos ficheros escribe en el segundo') : null;
    case 'find':
      return has(args, /^-(exec|ok|delete|fprint|fls)/) ? no('con acciones modifica o ejecuta') : null;
    case 'sed':
      return args[0] === '-n' && /^(\d+(,(\d+|\$))?p;?)+$/.test(args[1] ?? '') && !has(args.slice(2), /^-/)
        ? null
        : no("solo se admite como «sed -n 'N,Mp' fichero»");
    case 'git': {
      const g = gitCommand(args);
      if (g.globals.some((x) => x !== '-C' && x !== '--no-pager')) return no('con opciones globales');
      if (has(g.args, /^(--output|--ext-diff|-O|--open-files-in-pager)/)) return no('con esa opción escribe o ejecuta');
      const listing =
        (g.sub === 'branch' && g.args.every((a) => /^(-a|-v|-vv|-r|--list|--show-current)$/.test(a))) ||
        (['worktree', 'stash'].includes(g.sub) && ['list', 'show'].includes(g.args[0]));
      return GIT_READ.has(g.sub) || listing ? null : no(`${g.sub} modifica el repositorio`);
    }
    case 'npm': {
      const a = args.filter((x, i) => !/^(-s|--silent|--prefix(=(\.\/)?backend\/?)?)$/.test(x) && !(args[i - 1] === '--prefix' && /^(\.\/)?backend\/?$/.test(x)));
      if (has(a, /^(--fix|--write|-u|--update-?snapshots?|--prefix.*)$/i)) return no('con esa opción modifica ficheros');
      const script = a[0] === 'run' ? a[1] : a[0];
      const reads = NPM_SCRIPTS.has(script) || a[0] === 'ls' || (a[0] === 'audit' && a[1] !== 'fix');
      return reads ? null : no(`${a.join(' ')} no es una comprobación conocida`);
    }
    case 'node':
      return /^(-v|--version)$/.test(args[0] ?? '') ||
        (args[0] === '--test' && args.slice(1).every((a) => /^(tests|\.claude\/hooks)\/[\w./*-]+$/.test(a) && !a.includes('..'))) ||
        /^\.claude\/hooks\/(quality-gate|validate-config)\.mjs$/.test(args[0] ?? '')
        ? null
        : no('ejecuta código arbitrario');
    default:
      return null;
  }
}
