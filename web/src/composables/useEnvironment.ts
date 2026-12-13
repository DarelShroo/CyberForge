import { ref } from 'vue';
import { api } from '@/api/client';
import { useAuth } from './useAuth';

/** Estado del entorno de laboratorio (agente), compartido por la barra lateral. */
const state = ref<'checking' | 'online' | 'offline' | 'server-down'>('checking');
let started = false;

async function refresh() {
  if (!useAuth().authenticated.value) return;
  try {
    state.value = (await api.environment()).online ? 'online' : 'offline';
  } catch {
    state.value = 'server-down';
  }
}

export function useEnvironment() {
  if (!started) {
    started = true;
    void refresh();
    // Fuera del ciclo de vida de los componentes: sigue tras cerrar y abrir sesión.
    setInterval(() => void refresh(), 15000);
  }
  return { state, refresh };
}
