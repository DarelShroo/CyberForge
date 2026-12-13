import { ref, shallowRef, watch, type WatchSource } from 'vue';

/**
 * Carga de datos de una vista: estado de carga, error y recarga. Se vuelve a
 * ejecutar cuando cambian las fuentes indicadas (p. ej., parámetros de ruta).
 */
export function useAsync<T>(loader: () => Promise<T>, sources: WatchSource[] = []) {
  const data = shallowRef<T | null>(null);
  const error = ref<Error | null>(null);
  const loading = ref(true);
  let seq = 0;

  async function run() {
    const mine = ++seq;
    loading.value = true;
    error.value = null;
    try {
      const result = await loader();
      if (mine === seq) data.value = result;
    } catch (err) {
      if (mine === seq) error.value = err as Error;
    } finally {
      if (mine === seq) loading.value = false;
    }
  }

  if (sources.length) watch(sources, run, { immediate: true });
  else void run();
  return { data, error, loading, reload: run };
}
