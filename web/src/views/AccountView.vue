<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { api, ApiError } from '@/api/client';
import { useAsync } from '@/composables/useAsync';
import { useAuth } from '@/composables/useAuth';
import { usePage } from '@/composables/usePage';
import { toast } from '@/composables/useToast';
import { formatDate } from '@/lib/utils';
import PageHeader from '@/components/PageHeader.vue';
import Badge from '@/components/ui/Badge.vue';
import Button from '@/components/ui/Button.vue';
import ErrorState from '@/components/ui/ErrorState.vue';
import LoadingState from '@/components/ui/LoadingState.vue';
import TextInput from '@/components/ui/TextInput.vue';

usePage({ title: 'Mi cuenta', crumbs: [{ label: 'Mi cuenta' }] });
const auth = useAuth();
const { data, error, loading, reload } = useAsync(async () => {
  const [account, sessions] = await Promise.all([api.account(), api.sessions()]);
  return { account, sessions };
});
const mail = computed(() => Boolean(auth.status.value?.mail));

const name = ref('');
const email = ref('');
const emailPassword = ref('');
const current = ref('');
const password = ref('');
const password2 = ref('');
watch(data, (d) => { if (d) { name.value = d.account.name; email.value = d.account.email ?? ''; } });

const busy = ref('');
const failed = ref<{ form: string; message: string } | null>(null);
/** Una operación cada vez; el error se muestra junto a su formulario. */
async function run(form: string, action: () => Promise<string>) {
  if (busy.value) return;
  busy.value = form;
  failed.value = null;
  try {
    toast(await action());
  } catch (e) {
    failed.value = { form, message: e instanceof ApiError ? e.message : 'No se ha podido completar la operación.' };
  } finally {
    busy.value = '';
  }
}

const saveName = () => run('name', async () => {
  auth.setProfile((await api.updateProfile(name.value)).profile);
  return 'Nombre guardado.';
});
const savePassword = () => run('password', async () => {
  if (password.value !== password2.value) throw new ApiError('Las contraseñas no coinciden.', 400);
  await api.changePassword(current.value, password.value);
  current.value = password.value = password2.value = '';
  await reload();
  return 'Contraseña cambiada. Se han cerrado las demás sesiones.';
});
const saveEmail = (value: string | null) => run('email', async () => {
  const { pending } = await api.setEmail(value, emailPassword.value);
  emailPassword.value = '';
  if (!pending) await reload();
  return pending ? 'Te hemos enviado un enlace: el correo se guardará al abrirlo.' : 'Correo quitado.';
});
const closeSession = (id: string) => run('sessions', async () => {
  await api.closeSession(id);
  await reload();
  return 'Sesión cerrada.';
});
const closeOthers = () => run('sessions', async () => {
  await api.closeOtherSessions();
  await reload();
  return 'Se han cerrado las demás sesiones.';
});

/** «Firefox en Linux» a partir del navegador declarado; es solo orientativo. */
function device(ua: string | null): string {
  if (!ua) return 'Dispositivo desconocido';
  const browser = [['Edg/', 'Edge'], ['Firefox/', 'Firefox'], ['Chrome/', 'Chrome'], ['Safari/', 'Safari']].find(([k]) => ua.includes(k))?.[1];
  const system = [['Android', 'Android'], ['iPhone', 'iPhone'], ['iPad', 'iPad'], ['Windows', 'Windows'], ['Mac OS', 'macOS'], ['Linux', 'Linux']].find(([k]) => ua.includes(k))?.[1];
  return browser ? `${browser}${system ? ` en ${system}` : ''}` : ua.slice(0, 60);
}
const alert = 'rounded-md border border-danger/40 bg-danger-soft px-3 py-2 text-small text-danger';
</script>

<template>
  <div>
    <PageHeader eyebrow="Perfil" title="Mi cuenta" :lead="data ? `@${data.account.username} · creada el ${formatDate(data.account.createdAt)}` : undefined" />
    <LoadingState v-if="loading && !data" />
    <ErrorState v-else-if="error" :error="error" :retry="reload" />
    <div v-else-if="data" class="grid max-w-3xl gap-8">
      <section aria-labelledby="name-h" class="surface p-5">
        <h2 id="name-h" class="mb-3 text-h3 font-semibold">Nombre visible</h2>
        <form class="space-y-4" novalidate @submit.prevent="saveName">
          <TextInput v-model="name" aria-labelledby="name-h" name="name" autocomplete="nickname" maxlength="60" data-testid="account-name" />
          <p v-if="failed?.form === 'name'" role="alert" :class="alert">{{ failed.message }}</p>
          <Button type="submit" :loading="busy === 'name'" data-testid="account-name-save">Guardar nombre</Button>
        </form>
      </section>

      <section aria-labelledby="password-h" class="surface p-5">
        <h2 id="password-h" class="mb-3 text-h3 font-semibold">Contraseña</h2>
        <form class="space-y-4" novalidate @submit.prevent="savePassword">
          <input type="text" name="username" autocomplete="username" :value="data.account.username" hidden readonly />
          <label class="block">
            <span class="mb-1 block text-small text-fg-muted">Contraseña actual</span>
            <TextInput v-model="current" type="password" name="current" autocomplete="current-password" data-testid="account-current" />
          </label>
          <label class="block">
            <span class="mb-1 block text-small text-fg-muted">Contraseña nueva</span>
            <TextInput v-model="password" type="password" name="password" autocomplete="new-password" data-testid="account-password" />
            <span class="mt-1 block text-caption text-fg-subtle">Mínimo 10 caracteres y sin contener el usuario.</span>
          </label>
          <label class="block">
            <span class="mb-1 block text-small text-fg-muted">Repite la contraseña nueva</span>
            <TextInput v-model="password2" type="password" name="password2" autocomplete="new-password" data-testid="account-password2" />
          </label>
          <p v-if="failed?.form === 'password'" role="alert" :class="alert" data-testid="account-password-error">{{ failed.message }}</p>
          <Button type="submit" :loading="busy === 'password'" data-testid="account-password-save">Cambiar contraseña</Button>
        </form>
      </section>

      <section v-if="mail || data.account.email" aria-labelledby="email-h" class="surface p-5">
        <h2 id="email-h" class="text-h3 font-semibold">Correo</h2>
        <p class="mt-1 mb-3 text-small text-fg-subtle">Opcional. Sirve para recuperar la contraseña y para entrar. Se guarda al abrir el enlace que te enviaremos.</p>
        <form class="space-y-4" novalidate @submit.prevent="saveEmail(email)">
          <label class="block">
            <span class="mb-1 block text-small text-fg-muted">Dirección</span>
            <TextInput v-model="email" type="email" name="email" autocomplete="email" :disabled="!mail" data-testid="account-email" />
          </label>
          <label class="block">
            <span class="mb-1 block text-small text-fg-muted">Contraseña actual</span>
            <TextInput v-model="emailPassword" type="password" name="email-password" autocomplete="current-password" data-testid="account-email-password" />
          </label>
          <p v-if="failed?.form === 'email'" role="alert" :class="alert">{{ failed.message }}</p>
          <div class="flex flex-wrap gap-2">
            <Button v-if="mail" type="submit" :loading="busy === 'email'" data-testid="account-email-save">Verificar correo</Button>
            <Button v-if="data.account.email" variant="danger" :disabled="busy === 'email'" @click="saveEmail(null)">Quitar correo</Button>
          </div>
        </form>
      </section>

      <section aria-labelledby="sessions-h">
        <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 id="sessions-h" class="text-h3 font-semibold">Sesiones abiertas</h2>
          <Button v-if="data.sessions.length > 1" size="sm" :loading="busy === 'sessions'" data-testid="account-close-others" @click="closeOthers">Cerrar las demás</Button>
        </div>
        <p v-if="failed?.form === 'sessions'" role="alert" class="mb-3" :class="alert">{{ failed.message }}</p>
        <ul class="divided surface" data-testid="account-sessions">
          <li v-for="s in data.sessions" :key="s.id" class="flex items-center justify-between gap-3 px-4 py-3">
            <div class="min-w-0">
              <p class="text-ui font-medium text-fg">{{ device(s.userAgent) }} <Badge v-if="s.current" tone="accent">Esta sesión</Badge></p>
              <p class="text-small text-fg-subtle"><span class="font-mono">{{ s.ip ?? '—' }}</span> · última actividad: {{ formatDate(s.lastSeenAt) }}</p>
            </div>
            <Button v-if="!s.current" size="sm" variant="danger" :disabled="busy === 'sessions'" :aria-label="`Cerrar la sesión de ${device(s.userAgent)}`" @click="closeSession(s.id)">Cerrar</Button>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
