import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

// La escala tipográfica propia (text-small, text-ui…) debe declararse: si no,
// tailwind-merge la confunde con un color y elimina el color real del texto
// (p. ej. text-accent-ink de los botones primarios).
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: ['caption', 'small', 'ui', 'body', 'h3', 'h2', 'h1', 'display'],
      radius: ['xs', 'sm', 'md', 'lg'],
      shadow: ['overlay', 'pop'],
    },
  },
});

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export function esc(value: unknown): string {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

/** Texto breve con `código` y **negrita** (enunciados, pistas, mensajes de comprobación). */
export function inline(text: string | null | undefined): string {
  return esc(text)
    .replace(/`([^`]+)`/g, '<code class="tech">$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
}

/** Texto sin marcas de formato (`código`, **negrita**) para resúmenes y atributos. */
export const plainText = (text: string | null | undefined) => String(text ?? '').replace(/`([^`]+)`/g, '$1').replace(/\*\*([^*]+)\*\*/g, '$1');

/** Párrafos separados por líneas en blanco, con el formato de inline(). */
export const paragraphs = (text: string) => text.split(/\n{2,}/).map((p) => `<p>${inline(p)}</p>`).join('');

export const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export function formatDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  return new Date(iso).toLocaleString('es-ES', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export function formatDay(iso: string): string {
  return new Date(iso).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
}

/** «hace 3 h», «ayer»… para la actividad reciente. */
export function relative(iso: string | null | undefined): string {
  if (!iso) return '';
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return 'hace un momento';
  if (diff < 3600) return `hace ${Math.round(diff / 60)} min`;
  if (diff < 86400) return `hace ${Math.round(diff / 3600)} h`;
  if (diff < 172800) return 'ayer';
  if (diff < 86400 * 30) return `hace ${Math.round(diff / 86400)} días`;
  return formatDate(iso);
}

export const pad2 = (n: number) => String(n).padStart(2, '0');

export async function copyText(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Sin API del portapapeles (HTTP en red local): selección + execCommand.
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.className = 'fixed -left-[9999px] top-0';
    document.body.append(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  }
}
