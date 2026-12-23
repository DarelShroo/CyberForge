/**
 * Estado compartido entre los hooks, en .cache/claude/ (fuera de git):
 *
 *   agent-<id>        señal de vida de un subagente; se borra al terminar
 *   lock-<hash>       quién está editando un fichero; vale mientras viva su agente
 *   trace-<sesión>    ediciones de ficheros críticos y revisiones recibidas (JSONL)
 *
 * Evita choques por descuido. No es un mecanismo de seguridad.
 */
import { createHash } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readFileSync, renameSync, rmdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

export const PROJECT = resolve(process.env.CLAUDE_PROJECT_DIR ?? process.cwd());
export const STATE = join(PROJECT, '.cache/claude');
/** Un agente que muere no avisa: sin actividad durante este tiempo, sus reservas caducan. */
const ALIVE_MS = 30 * 60_000;

const sha = (data) => createHash('sha256').update(data).digest('hex');
const safe = (id) => String(id).replace(/[^\w-]/g, '');
export const statePath = (kind, id) => {
  mkdirSync(STATE, { recursive: true });
  return join(STATE, `${kind}-${safe(id)}`);
};
/** Huella de un fichero del repositorio, o null si no existe. */
export const fileHash = (rel) => {
  const path = join(PROJECT, rel);
  return existsSync(path) && statSync(path).isFile() ? sha(readFileSync(path)) : null;
};
export function save(path, data) {
  writeFileSync(`${path}.${process.pid}`, JSON.stringify(data));
  renameSync(`${path}.${process.pid}`, path);
}

// ------------------------------------------------------------------ reservas

export const heartbeat = (agentId) => writeFileSync(statePath('agent', agentId), '');
export const release = (agentId) => rmSync(statePath('agent', agentId), { force: true });
const isAlive = (agentId) => {
  const s = statSync(statePath('agent', agentId), { throwIfNoEntry: false });
  return s !== undefined && Date.now() - s.mtimeMs < ALIVE_MS;
};

/**
 * Ejecuta `fn` sin que otro hook lo haga a la vez. Mirar quién tiene un fichero y quedárselo son
 * dos pasos: sin esto, dos agentes podrían relevar a la vez la misma reserva caducada.
 */
function exclusive(fn) {
  const mutex = statePath('mutex', 'lock');
  for (const start = Date.now(); ; ) {
    try {
      mkdirSync(mutex); // atómico: falla si ya existe
      break;
    } catch (e) {
      if (e.code !== 'EEXIST') throw e;
      // Dentro solo se leen y escriben unos bytes: si tarda tanto, su proceso murió.
      if (Date.now() - start > 5_000) throw new Error(`no se libera ${mutex}; si no hay otra sesión trabajando, bórralo`, { cause: e });
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 5);
    }
  }
  try {
    return fn();
  } finally {
    rmdirSync(mutex);
  }
}

/** Tipo del agente vivo que tiene el fichero, si es otro; si está libre y hay `agentId`, lo reserva. */
export function reserve(rel, agentId, agentType) {
  const lock = statePath('lock', sha(rel).slice(0, 24));
  return exclusive(() => {
    const holder = existsSync(lock) ? JSON.parse(readFileSync(lock, 'utf8')) : null;
    if (holder && holder.id !== agentId && isAlive(holder.id)) return holder.type;
    if (agentId) save(lock, { id: agentId, type: agentType ?? 'otro agente' });
    return null;
  });
}

// ----------------------------------------------------------------- registro

export const record = (session, entry) => appendFileSync(statePath('trace', session), `${JSON.stringify({ at: new Date().toISOString(), ...entry })}\n`);
/** Una línea dañada (proceso cortado al escribir) se descarta: perder un apunte solo hace que se vuelva a pedir la revisión. */
export function history(session) {
  const path = statePath('trace', session);
  if (!existsSync(path)) return [];
  return readFileSync(path, 'utf8').split('\n').flatMap((line) => {
    try {
      return [JSON.parse(line)];
    } catch {
      return [];
    }
  });
}
