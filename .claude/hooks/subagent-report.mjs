/**
 * Al terminar un subagente libera sus ficheros. Exige a los del proyecto un informe con
 * todos sus apartados y con las órdenes que ejecutaron; a los revisores, además,
 * un veredicto, que queda registrado para el control de cierre. Lo devuelve UNA vez; la segunda pasa como esté, para
 * no perder el trabajo ni entrar en bucle.
 *
 * El informe llega como texto final (SubagentStop) o, en modo automático, con
 * la herramienta SubagentHandback (PreToolUse).
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { PROJECT_AGENTS, REVIEWERS, reviewersOf } from './agents.mjs';
import { fileHash, history, record, release, statePath } from './state.mjs';

export const SECTIONS = [
  'Objetivo', 'Archivos inspeccionados', 'Archivos modificados', 'Análisis', 'Decisiones técnicas',
  'Comprobaciones ejecutadas', 'Resultados', 'Problemas encontrados', 'Limitaciones', 'Riesgos pendientes',
];

const heading = (name) => new RegExp(`^\\s*(?:#+|\\d+[.)]|\\*\\*)[\\s\\d.)*]*${name}`, 'im');
/** Texto de un apartado, hasta el siguiente. */
function section(text, name) {
  const from = text.slice(text.search(heading(name)));
  const next = SECTIONS[SECTIONS.indexOf(name) + 1];
  const end = next ? from.search(heading(next)) : -1;
  return end > 0 ? from.slice(0, end) : from;
}
const verdict = (text) => /\b(APROBADO CON CAMBIOS MENORES|APROBADO|RECHAZADO|SIN VEREDICTO)\b/.exec(section(text, 'Resultados'))?.[1];

/** Lo que le falta al informe, o null. */
function missing(text, agent) {
  const absent = SECTIONS.filter((s) => !heading(s).test(text));
  if (absent.length) return `faltan los apartados: ${absent.join(', ')}`;
  const checks = section(text, 'Comprobaciones ejecutadas');
  if (!/`[^`]+`|```/.test(checks) && !/no ejecutad|ninguna/i.test(checks))
    return '«Comprobaciones ejecutadas» no incluye ninguna orden: cítalas entre acentos graves con su resultado, o escribe «No ejecutadas» y el motivo';
  if (REVIEWERS.has(agent) && !verdict(text))
    return '«Resultados» no tiene veredicto: APROBADO, APROBADO CON CAMBIOS MENORES, RECHAZADO o, si no había un cambio que juzgar, SIN VEREDICTO';
  return null;
}

/** Anota qué versión de cada fichero crítico se ha revisado: solo los que el informe cita como inspeccionados. */
function recordReview(session, agent, text) {
  const result = verdict(text);
  if (result === 'SIN VEREDICTO') return;
  const seen = section(text, 'Archivos inspeccionados');
  const edited = new Set(history(session).filter((e) => e.type === 'edit').map((e) => e.file));
  for (const file of edited)
    if (seen.includes(file) && reviewersOf(file).includes(agent)) record(session, { type: 'review', file, agent, hash: fileHash(file), verdict: result });
}

const input = JSON.parse(readFileSync(0, 'utf8'));
const { agent_id, agent_type, session_id } = input;
const handback = input.tool_name === 'SubagentHandback';
let problem = null;
if (PROJECT_AGENTS.has(agent_type)) {
  const text = String((handback ? input.tool_input?.message : input.last_assistant_message) ?? '');
  const mark = statePath('report', agent_id);
  // La marca evita insistir y, tras un SubagentHandback, volver a revisar el texto de cierre.
  const seen = existsSync(mark) || input.stop_hook_active === true;
  const lacks = missing(text, agent_type);
  problem = seen ? null : lacks;
  if (!lacks && REVIEWERS.has(agent_type) && session_id) recordReview(session_id, agent_type, text);
  if (handback) writeFileSync(mark, '');
}
if (problem) {
  const reason = `Informe incompleto: ${problem}. Reenvía el informe entero con el formato de CLAUDE.md, sin afirmar nada que no hayas ejecutado.`;
  process.stdout.write(
    JSON.stringify(
      handback
        ? { hookSpecificOutput: { hookEventName: 'PreToolUse', permissionDecision: 'deny', permissionDecisionReason: reason } }
        : { decision: 'block', reason },
    ),
  );
} else if (!handback && agent_id) release(agent_id);
