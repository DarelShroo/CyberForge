/**
 * Terminal interactiva del laboratorio: una shell real (PTY) en el contenedor,
 * mostrada con xterm.js (cargado bajo demanda). Transporte HTTP con sondeo
 * largo: el agente retiene la petición hasta que hay salida nueva.
 */
import type { Terminal as XTerm } from '@xterm/xterm';
import type { FitAddon as XFit } from '@xterm/addon-fit';
import { api, ApiError } from '@/api/client';
import { installCspShim, watchStyles } from './csp-shim';

export type TermStatusKind = 'info' | 'warning' | 'error';
export interface LabTerminal {
  host: HTMLDivElement;
  readonly isOpen: boolean;
  onChange(fn: (e: { open: boolean; reason?: string }) => void): () => void;
  open(): Promise<void>;
  close(): Promise<void>;
  type(text: string, enter?: boolean): void;
  focus(): void;
  dispose(): void;
}

let libs: Promise<[typeof import('@xterm/xterm'), typeof import('@xterm/addon-fit')]> | null = null;
function loadXterm() {
  if (!libs) {
    installCspShim();
    libs = Promise.all([
      import('@xterm/xterm'),
      import('@xterm/addon-fit'),
      import('@xterm/xterm/css/xterm.css'),
      document.fonts?.load('14px "JetBrains Mono"').catch(() => null),
    ]).then(([x, f]) => [x, f] as [typeof import('@xterm/xterm'), typeof import('@xterm/addon-fit')])
      .catch((err) => { libs = null; throw err; });
  }
  return libs;
}

const THEME = {
  background: '#0c0e10', foreground: '#cfd6dc', cursor: '#b8e35a', cursorAccent: '#0c0e10',
  selectionBackground: 'rgba(184, 227, 90, 0.28)',
  black: '#1b1f23', red: '#f0706b', green: '#b8e35a', yellow: '#e9ac47', blue: '#79acf2', magenta: '#c49cf0', cyan: '#6fd0c4', white: '#cfd6dc',
  brightBlack: '#6b757e', brightRed: '#f59a95', brightGreen: '#cdf07e', brightYellow: '#f1c477', brightBlue: '#a2c6f6', brightMagenta: '#d8bdf5', brightCyan: '#97e0d6', brightWhite: '#f3f5f6',
};

const b64ToBytes = (b64: string) => Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));

const MESSAGES: Record<string, string> = {
  reset: 'El laboratorio se ha reiniciado: esta sesión pertenecía al entorno anterior.',
  idle: 'La sesión se cerró por inactividad.',
  gone: 'La sesión ya no existe en el laboratorio (se reinició o se recreó el contenedor).',
  closed: 'Sesión cerrada.',
};

export function createLabTerminal(labId: string, onStatus: (text: string, kind: TermStatusKind) => void): LabTerminal {
  const host = document.createElement('div');
  host.className = 'term-host';
  let term: XTerm | null = null;
  let fit: XFit | null = null;
  let id: string | null = null;
  let since = 0;
  let generation = 0;
  let disposed = false;
  let stopStyles: (() => void) | null = null;
  let resizeObserver: ResizeObserver | null = null;
  let resizeTimer: ReturnType<typeof setTimeout> | undefined;
  let inputQueue = '';
  let sending = false;
  let lastSize = '';
  const listeners = new Set<(e: { open: boolean; reason?: string }) => void>();

  async function ensureTerm() {
    if (term) return;
    const [{ Terminal }, { FitAddon }] = await loadXterm();
    if (disposed) return;
    stopStyles = watchStyles(host);
    term = new Terminal({
      fontFamily: "'JetBrains Mono', ui-monospace, monospace",
      fontSize: 13.5,
      lineHeight: 1.18,
      cursorBlink: true,
      scrollback: 5000,
      theme: THEME,
    });
    fit = new FitAddon();
    term.loadAddon(fit);
    term.open(host);
    term.onData((data) => send(data));
    resizeObserver = new ResizeObserver(() => scheduleFit());
    resizeObserver.observe(host);
    scheduleFit(0);
  }

  function scheduleFit(delay = 80) {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (!term || !fit || !host.isConnected || !host.clientWidth || !host.clientHeight) return;
      try { fit.fit(); } catch { return; }
      const size = `${term.cols}x${term.rows}`;
      if (id && size !== lastSize) {
        lastSize = size;
        api.terminalResize(id, term.cols, term.rows).catch(() => {});
      }
    }, delay);
  }

  function send(data: string) {
    if (!id) return;
    inputQueue += data;
    void flush();
  }

  async function flush() {
    if (sending || !inputQueue || !id) return;
    sending = true;
    const chunk = inputQueue.slice(0, 4000);
    inputQueue = inputQueue.slice(chunk.length);
    try {
      await api.terminalInput(id, chunk);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) ended('gone');
      else onStatus(`No se pudo enviar la entrada: ${(err as Error).message}`, 'error');
    } finally {
      sending = false;
    }
    if (inputQueue) void flush();
  }

  async function pollLoop(myGen: number, termId: string) {
    let failures = 0;
    while (!disposed && myGen === generation) {
      let r;
      try {
        r = await api.terminalOutput(termId, since);
        failures = 0;
      } catch (err) {
        if (myGen !== generation) return;
        if (err instanceof ApiError && err.status === 404) return ended('gone');
        failures += 1;
        onStatus(`Conexión con la terminal interrumpida (${(err as Error).message}). Reintentando…`, 'error');
        await new Promise((res) => setTimeout(res, Math.min(5000, 500 * failures)));
        continue;
      }
      if (myGen !== generation) return;
      if (r.data) term?.write(b64ToBytes(r.data));
      since = r.next;
      if (r.firewall_pending) {
        onStatus(r.firewall_confirmed
          ? 'Cortafuegos modificado · la plataforma sigue llegando al laboratorio: cambio confirmado.'
          : 'Cortafuegos modificado · ¡la plataforma ha perdido el acceso al laboratorio (puerto 7070)! Las reglas anteriores se restaurarán automáticamente en unos 20 s.',
        r.firewall_confirmed ? 'info' : 'error');
      }
      if (r.closed) return ended(r.reason ?? 'exit', r.exit_code);
    }
  }

  function ended(reason: string, exitCode?: number | null) {
    id = null;
    generation += 1;
    const text = reason === 'exit'
      ? `La sesión terminó${exitCode !== null && exitCode !== undefined ? ` (código ${exitCode})` : ''}.`
      : MESSAGES[reason] || 'Sesión finalizada.';
    term?.write(`\r\n\x1b[2m[${text} Pulsa «Nueva sesión» para abrir otra.]\x1b[0m\r\n`);
    onStatus(text, 'warning');
    listeners.forEach((fn) => fn({ open: false, reason }));
  }

  return {
    host,
    get isOpen() { return Boolean(id); },
    onChange(fn) { listeners.add(fn); return () => listeners.delete(fn); },

    async open() {
      await ensureTerm();
      if (disposed || !term || !fit) return;
      if (id) await this.close();
      await new Promise((res) => setTimeout(res, 120));
      try { fit.fit(); } catch { /* sin tamaño todavía: se usa el predeterminado */ }
      const { id: newId } = await api.terminalOpen(labId, term.cols, term.rows);
      id = newId;
      since = 0;
      lastSize = `${term.cols}x${term.rows}`;
      generation += 1;
      term.reset();
      onStatus('Sesión interactiva abierta como root. Sal con «exit» o pulsa «Nueva sesión» si se bloquea.', 'info');
      listeners.forEach((fn) => fn({ open: true }));
      void pollLoop(generation, id);
      term.focus();
    },

    async close() {
      const old = id;
      id = null;
      generation += 1;
      if (old) await api.terminalClose(old).catch(() => {});
    },

    type(text, enter = false) {
      if (!id || !term) return;
      if (enter) send(`${text}\r`);
      else term.paste(text);
      term.focus();
    },

    focus() { term?.focus(); scheduleFit(0); },

    dispose() {
      disposed = true;
      const old = id;
      id = null;
      generation += 1;
      if (old) api.terminalAbandon(old);
      resizeObserver?.disconnect();
      clearTimeout(resizeTimer);
      term?.dispose();
      stopStyles?.();
      host.remove();
    },
  };
}
