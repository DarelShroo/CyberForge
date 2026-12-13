import { reactive } from 'vue';

export interface Toast { id: number; message: string; kind: 'info' | 'error' }
export const toasts = reactive<Toast[]>([]);
let seq = 0;

/** Aviso breve (role="status"); los errores duran más. */
export function toast(message: string, kind: Toast['kind'] = 'info') {
  const id = ++seq;
  toasts.push({ id, message, kind });
  while (toasts.length > 3) toasts.shift();
  setTimeout(() => dismiss(id), kind === 'error' ? 6000 : 3800);
}
export function dismiss(id: number) {
  const i = toasts.findIndex((t) => t.id === id);
  if (i !== -1) toasts.splice(i, 1);
}
