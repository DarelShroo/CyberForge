import { ref } from 'vue';
import { api } from '@/api/client';

/**
 * Nombre de cada concepto de la biblioteca, para etiquetar los conceptos que
 * evalúa un ejercicio. Se pide una sola vez por sesión y se comparte.
 */
const names = ref<Map<string, string>>(new Map());
let loading: Promise<void> | null = null;

export function useConceptNames() {
  loading ??= api
    .concepts()
    .then((lib) => {
      names.value = new Map(lib.concepts.map((c) => [c.id, c.acronym ? `${c.acronym}` : c.name]));
    })
    .catch(() => {
      // Sin la biblioteca se muestran los identificadores; se reintenta en la próxima vista.
      loading = null;
    });
  return { label: (id: string) => names.value.get(id) ?? id };
}
