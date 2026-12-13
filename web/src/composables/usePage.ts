import { reactive, watchEffect, onBeforeUnmount, type MaybeRefOrGetter, toValue } from 'vue';

export interface Crumb { label: string; to?: string }

/** Cabecera contextual compartida (barra superior): migas de pan de la página actual. */
export const pageState = reactive<{ crumbs: Crumb[] }>({ crumbs: [] });

const BASE_TITLE = 'CyberForge';

/** Declara las migas y el título de la página (se limpian al salir de ella). */
export function usePage(meta: MaybeRefOrGetter<{ title?: string; crumbs: Crumb[] }>) {
  watchEffect(() => {
    const m = toValue(meta);
    pageState.crumbs = m.crumbs;
    document.title = m.title ? `${m.title} · ${BASE_TITLE}` : `${BASE_TITLE} — Ciberseguridad práctica`;
  });
  onBeforeUnmount(() => {
    pageState.crumbs = [];
  });
}
