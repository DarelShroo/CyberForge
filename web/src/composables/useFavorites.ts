import { ref } from 'vue';
import { api } from '@/api/client';
import { toast } from './useToast';

/** Favoritos de la biblioteca (se guardan con el progreso, en el servidor). */
const favorites = ref<Set<string>>(new Set());
const order = ref<string[]>([]);
const busy = ref<Set<string>>(new Set());

export function useFavorites() {
  function set(list: string[]) {
    order.value = [...list];
    favorites.value = new Set(list);
  }
  async function toggle(id: string) {
    if (busy.value.has(id)) return;
    const next = !favorites.value.has(id);
    busy.value = new Set([...busy.value, id]);
    try {
      const res = await api.setFavorite(id, next);
      set(res.favorites);
      toast(next ? 'Añadido a favoritos' : 'Quitado de favoritos');
    } catch (err) {
      toast((err as Error).message, 'error');
    } finally {
      const b = new Set(busy.value);
      b.delete(id);
      busy.value = b;
    }
  }
  return { favorites, order, busy, set, toggle, isFav: (id: string) => favorites.value.has(id) };
}
