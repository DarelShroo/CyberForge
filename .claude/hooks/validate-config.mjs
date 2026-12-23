/**
 * Comprueba que la configuración de agentes es coherente:
 *   node .claude/hooks/validate-config.mjs
 *
 * Claude Code ignora sin avisar un campo mal escrito, un modelo desconocido o
 * una regla cuya ruta no existe; esto lo convierte en un error.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { dirname, join, matchesGlob, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { CRITICAL, PROJECT_AGENTS, READ_ONLY, REVIEWERS, SCOPES } from './agents.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const errors = [];
const fail = (file, message) => errors.push(`${file}: ${message}`);
const read = (path) => readFileSync(join(ROOT, path), 'utf8');
const list = (dir) => readdirSync(join(ROOT, dir)).map((f) => `${dir}/${f}`);
const tracked = execFileSync('git', ['-C', ROOT, 'ls-files', '-z', '-c', '-o', '--exclude-standard'], { encoding: 'utf8', maxBuffer: 64 << 20 }).split('\0').filter(Boolean);

/** Solo el subconjunto de YAML que usan estos ficheros: escalares y listas. Lo demás es un error. */
function frontmatter(file) {
  const m = /^---\n([\s\S]*?)\n---\n([\s\S]*)$/.exec(read(file));
  if (!m) return fail(file, 'no empieza por un bloque ---') ?? { data: {}, body: '' };
  const data = {};
  let key;
  for (const line of m[1].split('\n')) {
    const field = /^([\w-]+):(?: (.*))?$/.exec(line);
    const item = /^ {2}- (.+)$/.exec(line);
    const raw = field?.[2] ?? item?.[1];
    let value = raw;
    if (raw?.startsWith('"')) {
      try {
        value = JSON.parse(raw);
      } catch {
        fail(file, `comillas mal cerradas: ${line}`);
      }
    } else if (raw && /: | #/.test(raw)) fail(file, `«${field?.[1] ?? 'lista'}» necesita comillas: contiene «: » o « #»`);
    if (field) data[(key = field[1])] = value ?? [];
    else if (item && Array.isArray(data[key])) data[key].push(value);
    else fail(file, `línea no admitida: ${line}`);
  }
  return { data, body: m[2].trim() };
}

// ------------------------------------------------------------------- agentes

const AGENT_FIELDS = new Set(['name', 'description', 'tools', 'model', 'effort', 'color', 'maxTurns']);
const MODELS = new Set(['opus', 'sonnet', 'haiku', 'fable', 'inherit']);
const EFFORTS = new Set(['low', 'medium', 'high', 'xhigh', 'max']);
const TOOLS = new Set(['Read', 'Grep', 'Glob', 'Edit', 'Write', 'Bash', 'Skill', 'WebFetch', 'WebSearch']);
const claudeMd = read('CLAUDE.md');
const selection = read('docs/engineering/model-selection.md');
const architecture = read('docs/engineering/multi-agent-architecture.md');
const found = new Set();
for (const file of list('.claude/agents')) {
  const { data, body } = frontmatter(file);
  found.add(data.name);
  for (const k of Object.keys(data)) if (!AGENT_FIELDS.has(k)) fail(file, `campo desconocido «${k}»`);
  if (file !== `.claude/agents/${data.name}.md`) fail(file, 'el nombre no coincide con el fichero');
  if (!data.description) fail(file, 'falta description');
  if (!MODELS.has(data.model)) fail(file, `modelo no admitido «${data.model}»`);
  if (!EFFORTS.has(data.effort)) fail(file, `esfuerzo no admitido «${data.effort}»`);
  if (body.length < 300) fail(file, 'instrucciones vacías o demasiado cortas');
  const tools = String(data.tools ?? '').split(', ');
  for (const t of tools) if (!TOOLS.has(t)) fail(file, `herramienta no admitida «${t}»`);
  const writes = tools.includes('Edit') || tools.includes('Write');
  if (READ_ONLY.has(data.name) && writes) fail(file, 'es de solo lectura y tiene Edit o Write');
  if (!READ_ONLY.has(data.name) && !SCOPES[data.name]) fail(file, 'no tiene permisos declarados en agents.mjs');
  if (!claudeMd.includes(`\`${data.name}\``)) fail(file, 'no aparece en CLAUDE.md');
  if (!architecture.includes(`\n| \`${data.name}\` |`)) fail(file, 'no tiene fila en docs/engineering/multi-agent-architecture.md');
  if (REVIEWERS.has(data.name) && !body.includes('SIN VEREDICTO')) fail(file, 'es revisor y sus instrucciones no explican el veredicto que exige subagent-report.mjs');
  if (!new RegExp(`\`${data.name}\` \\| ${data.model} \\| ${data.effort} \\|`).test(selection)) fail(file, 'modelo o esfuerzo distintos de docs/engineering/model-selection.md');
}
for (const name of PROJECT_AGENTS) if (!found.has(name)) fail('.claude/hooks/agents.mjs', `«${name}» no tiene fichero en .claude/agents/`);
for (const [name, { allow }] of Object.entries(SCOPES))
  for (const g of allow) if (!tracked.some((f) => matchesGlob(f, g))) fail('.claude/hooks/agents.mjs', `${name}: «${g}» no coincide con ningún fichero`);
for (const { area, paths, reviewers } of CRITICAL) {
  for (const g of paths) if (!tracked.some((f) => matchesGlob(f, g))) fail('.claude/hooks/agents.mjs', `zona crítica «${area}»: «${g}» no coincide con ningún fichero`);
  for (const a of reviewers) if (!REVIEWERS.has(a)) fail('.claude/hooks/agents.mjs', `zona crítica «${area}»: «${a}» no es revisor`);
}

// ---------------------------------------------------------- reglas y skills

const expand = (g) => {
  const m = /\{([^{}]+)\}/.exec(g);
  return m ? m[1].split(',').flatMap((x) => expand(g.replace(m[0], x))) : [g];
};
for (const file of list('.claude/rules')) {
  const { data } = frontmatter(file);
  if (!Array.isArray(data.paths) || !data.paths.length) fail(file, 'falta paths: se cargaría siempre');
  for (const g of [data.paths ?? []].flat().flatMap(expand))
    if (!tracked.some((f) => matchesGlob(f, g))) fail(file, `«${g}» no coincide con ningún fichero`);
}
for (const dir of list('.claude/skills')) {
  const file = `${dir}/SKILL.md`;
  const { data } = frontmatter(file);
  if (data.name !== dir.split('/').at(-1)) fail(file, 'el nombre no coincide con la carpeta');
  if (!data.description) fail(file, 'falta description');
}

// ----------------------------------------------------------- hooks y enlaces

const settings = JSON.parse(read('.claude/settings.json'));
for (const h of Object.values(settings.hooks).flat().flatMap((x) => x.hooks))
  for (const a of h.args.filter((x) => !x.startsWith('--'))) if (!existsSync(a.replace('${CLAUDE_PROJECT_DIR}', ROOT))) fail('.claude/settings.json', `no existe ${a}`);

const docs = ['AGENTS.md', 'CLAUDE.md', ...list('docs/engineering'), ...list('.claude/agents'), ...list('.claude/rules'), ...list('.claude/skills').map((d) => `${d}/SKILL.md`)];
for (const file of docs) {
  const text = read(file);
  const links = [...text.matchAll(/\]\((?!https?:|#)([^)#\s]+)/g)].map((m) => join(dirname(file), m[1]));
  const imports = [...text.matchAll(/^@(\S+)$/gm)].map((m) => join(dirname(file), m[1]));
  // Rutas del repositorio citadas entre acentos graves, sin comodines ni variables.
  const paths = [...text.matchAll(/`((?:backend|web|content|docs|scripts|tests|lab-runner|lab-env|\.claude|\.github)\/[\w./-]+)`/g)].map((m) => m[1]);
  for (const [, name] of text.matchAll(/`([a-z]+(?:-[a-z]+)*-(?:engineer|developer|architect|reviewer|specialist))`/g))
    if (!found.has(name)) fail(file, `nombra un agente que no existe: ${name}`);
  for (const p of [...links, ...imports, ...paths]) if (!existsSync(join(ROOT, p))) fail(file, `referencia a un fichero que no existe: ${p}`);
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`Configuración de agentes correcta: ${found.size} agentes, ${docs.length} documentos con referencias válidas.`);
