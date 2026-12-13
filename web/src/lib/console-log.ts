import type { ExecResult } from '@/api/types';

/** Historial de la consola de un laboratorio (solo en el navegador, sessionStorage). */
export interface ConsoleEntry { command?: string; result?: ExecResult; error?: string; system?: string; pending?: boolean }

const key = (labId: string) => `cf-console-${labId}`;

export function loadLog(labId: string): ConsoleEntry[] {
  try { return JSON.parse(sessionStorage.getItem(key(labId)) || '[]') as ConsoleEntry[]; } catch { return []; }
}
export function saveLog(labId: string, log: ConsoleEntry[]) {
  try { sessionStorage.setItem(key(labId), JSON.stringify(log.filter((e) => !e.pending).slice(-60))); } catch { /* sin almacenamiento */ }
}
/** Al reiniciar el progreso se borra también el historial de esos laboratorios. */
export function clearConsoleLogs(labIds: string[]) {
  try { labIds.forEach((id) => sessionStorage.removeItem(key(id))); } catch { /* nada que borrar */ }
}
