/**
 * Exige a los agentes del proyecto un informe con todos sus apartados y con las
 * órdenes que ejecutaron. Lo devuelve UNA vez; la segunda pasa como esté, para
 * no perder el trabajo ni entrar en bucle.
 *
 * El informe llega como texto final (SubagentStop) o, en modo automático, con
 * la herramienta SubagentHandback (PreToolUse).
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { PROJECT_AGENTS } from './agents.mjs';

export const SECTIONS = [
  'Objetivo', 'Archivos inspeccionados', 'Archivos modificados', 'Análisis', 'Decisiones técnicas',
  'Comprobaciones ejecutadas', 'Resultados', 'Problemas encontrados', 'Limitaciones', 'Riesgos pendientes',
];

/** Lo que le falta al informe, o null. */
function missing(text) {
  const heading = (name) => new RegExp(`^\\s*(?:#+|\\d+[.)]|\\*\\*)[\\s\\d.)*]*${name}`, 'im');
  const absent = SECTIONS.filter((s) => !heading(s).test(text));
  if (absent.length) return `faltan los apartados: ${absent.join(', ')}`;
  const checks = text.slice(text.search(heading('Comprobaciones ejecutadas'))).split(/\n(?=\s*(?:#+|\*\*)[\s\d.)*]*Resultados)/i)[0];
  if (!/`[^`]+`|```/.test(checks) && !/no ejecutad|ninguna/i.test(checks))
    return '«Comprobaciones ejecutadas» no incluye ninguna orden: cítalas entre acentos graves con su resultado, o escribe «No ejecutadas» y el motivo';
  return null;
}

const input = JSON.parse(readFileSync(0, 'utf8'));
if (PROJECT_AGENTS.has(input.agent_type)) {
  const handback = input.tool_name === 'SubagentHandback';
  const dir = join(process.env.CLAUDE_PROJECT_DIR ?? '.', '.cache/claude');
  const mark = join(dir, `report-${String(input.agent_id).replace(/[^\w-]/g, '')}`);
  // La marca evita insistir y, tras un SubagentHandback, volver a revisar el texto de cierre.
  const seen = existsSync(mark) || input.stop_hook_active === true;
  const problem = seen ? null : missing(String((handback ? input.tool_input?.message : input.last_assistant_message) ?? ''));
  if (handback) {
    mkdirSync(dir, { recursive: true });
    writeFileSync(mark, '');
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
  }
}
