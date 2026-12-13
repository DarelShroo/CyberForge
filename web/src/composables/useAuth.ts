import { ref, computed } from 'vue';
import { api } from '@/api/client';
import type { AuthStatus, Profile } from '@/api/types';

/** Sesión del alumno, compartida por toda la interfaz. */
const status = ref<AuthStatus | null>(null);
let pending: Promise<AuthStatus> | null = null;

async function refresh(): Promise<AuthStatus> {
  pending ??= api.authStatus().then((s) => { status.value = s; return s; }).finally(() => { pending = null; });
  return pending;
}

function setProfile(profile: Profile | null) {
  if (status.value) status.value = { ...status.value, authenticated: Boolean(profile), profile };
  else void refresh();
}

export function useAuth() {
  return {
    status,
    profile: computed(() => status.value?.profile ?? null),
    authenticated: computed(() => Boolean(status.value?.authenticated)),
    refresh,
    setProfile,
    async logout() {
      await api.logout();
      setProfile(null);
    },
  };
}
