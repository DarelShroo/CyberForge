/**
 * ¿Qué órdenes necesitan una terminal interactiva? Si se escriben en la consola
 * de órdenes sueltas (sin TTY), la plataforma las abre en la pestaña Terminal.
 * Módulo sin dependencias: lo usan el navegador y las pruebas de Node.
 */
const FULL_SCREEN = new Set(['nano', 'vi', 'vim', 'view', 'vimdiff', 'rvim', 'less', 'more', 'most', 'man', 'top', 'htop', 'watch', 'visudo', 'vipw', 'vigr', 'mc', 'tmux', 'screen', 'telnet', 'sftp']);
// Intérpretes: solo son interactivos sin argumentos (sqlite3, con la base de datos).
const BARE_SHELLS = new Set(['bash', 'sh', 'dash', 'python3', 'python', 'sqlite3']);

/** ¿La orden necesita una terminal interactiva? (heurística deliberadamente conservadora) */
export function needsTerminal(command) {
  const cmd = command.trim();
  if (/[|<>]/.test(cmd)) return false; // con tuberías o redirecciones no es interactiva
  const words = cmd.split(/\s+/);
  const prog = words[0].replace(/^.*\//, '');
  if (FULL_SCREEN.has(prog)) return true;
  if (prog === 'crontab' && words.includes('-e')) return true;
  if (prog === 'su') return !words.includes('-c');
  if (prog === 'passwd') return !words.some((w) => /^-(-stdin|[a-zA-Z]*[lSdeu])/.test(w));
  if (prog === 'ssh') {
    // Interactiva si no lleva orden remota (solo el destino) y no es BatchMode.
    if (/BatchMode=yes/i.test(cmd)) return false;
    const operands = [];
    for (let i = 1; i < words.length; i += 1) {
      if (/^-[bcDEeFIiJLlmOoPpQRSWw]$/.test(words[i])) { i += 1; continue; } // opción con argumento
      if (!words[i].startsWith('-')) operands.push(words[i]);
    }
    return operands.length <= 1;
  }
  if (BARE_SHELLS.has(prog)) return words.length === 1 || (prog === 'sqlite3' && words.length === 2);
  return false;
}
