import type { Status } from '@/api/types';

/** Estados uniformes en toda la app: glifo + texto (nunca solo color). */
export const STATUS: Record<Status, { label: string; glyph: string; tone: 'neutral' | 'info' | 'accent' }> = {
  'not-started': { label: 'No iniciado', glyph: '○', tone: 'neutral' },
  'in-progress': { label: 'En progreso', glyph: '◐', tone: 'info' },
  completed: { label: 'Completado', glyph: '●', tone: 'accent' },
  unavailable: { label: 'En preparación', glyph: '–', tone: 'neutral' },
};
