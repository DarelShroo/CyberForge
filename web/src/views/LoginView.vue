<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { api, ApiError } from '@/api/client';
import { useAuth } from '@/composables/useAuth';
import { toast } from '@/composables/useToast';
import BrandMark from '@/components/shell/BrandMark.vue';
import Button from '@/components/ui/Button.vue';
import TextInput from '@/components/ui/TextInput.vue';
import SegmentedControl from '@/components/ui/SegmentedControl.vue';

document.title = 'Acceso · CyberForge';
const route = useRoute();
const router = useRouter();
const auth = useAuth();

const mode = ref<'login' | 'register'>('login');
const username = ref('');
const password = ref('');
const password2 = ref('');
const name = ref('');
const claimCode = ref('');
const error = ref('');
const busy = ref(false);

const registrationOpen = computed(() => auth.status.value?.registration !== 'closed');
const next = computed(() => {
  const n = typeof route.query.next === 'string' ? route.query.next : '/';
  return n.startsWith('/') && !n.startsWith('/acceso') ? n : '/';
});

onMounted(async () => {
  const s = await auth.refresh().catch(() => null);
  if (s?.authenticated) return router.replace(next.value);
  // Instalación nueva: lo primero es crear un perfil.
  if (s && !s.hasProfiles) mode.value = 'register';
});

async function submit() {
  error.value = '';
  if (mode.value === 'register' && password.value !== password2.value) {
    error.value = 'Las contraseñas no coinciden.';
    return;
  }
  busy.value = true;
  try {
    if (mode.value === 'login') {
      const r = await api.login(username.value, password.value);
      auth.setProfile(r.profile);
    } else {
      const r = await api.register({ username: username.value, password: password.value, name: name.value, claimCode: claimCode.value || undefined });
      auth.setProfile(r.profile);
      toast(r.adoptedLegacy ? 'Perfil creado con el progreso anterior recuperado.' : 'Perfil creado.');
    }
    await auth.refresh();
    await router.replace(next.value);
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : 'No se ha podido completar el acceso.';
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <section class="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-10" aria-labelledby="login-h" data-testid="login">
    <BrandMark class="mb-8" />
    <p class="eyebrow mb-2">Curso de especialización en Ciberseguridad</p>
    <h1 id="login-h" class="text-h1 font-semibold tracking-tight">{{ mode === 'login' ? 'Entra en tu perfil' : 'Crea tu perfil' }}</h1>
    <p class="mt-2 text-fg-muted">
      Cada alumno tiene su propio progreso, sus evaluaciones y su máquina de laboratorio aislada.
    </p>

    <SegmentedControl
      v-if="registrationOpen" v-model="mode" class="mt-6" label="Modo de acceso"
      :options="[{ value: 'login', label: 'Entrar' }, { value: 'register', label: 'Crear perfil' }]"
    />

    <form class="mt-6 space-y-4" novalidate @submit.prevent="submit">
      <label class="block">
        <span class="mb-1 block text-small text-fg-muted">Usuario</span>
        <TextInput v-model="username" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required data-testid="login-username" />
      </label>
      <label v-if="mode === 'register'" class="block">
        <span class="mb-1 block text-small text-fg-muted">Nombre visible <span class="text-fg-subtle">(opcional)</span></span>
        <TextInput v-model="name" name="name" autocomplete="nickname" maxlength="60" />
      </label>
      <label class="block">
        <span class="mb-1 block text-small text-fg-muted">Contraseña</span>
        <TextInput
          v-model="password" type="password" name="password" required data-testid="login-password"
          :autocomplete="mode === 'login' ? 'current-password' : 'new-password'"
        />
        <span v-if="mode === 'register'" class="mt-1 block text-caption text-fg-subtle">Mínimo 10 caracteres y sin contener el usuario.</span>
      </label>
      <label v-if="mode === 'register'" class="block">
        <span class="mb-1 block text-small text-fg-muted">Repite la contraseña</span>
        <TextInput v-model="password2" type="password" name="password2" autocomplete="new-password" required data-testid="login-password2" />
      </label>
      <label v-if="mode === 'register' && auth.status.value?.legacyProgress" class="block">
        <span class="mb-1 block text-small text-fg-muted">Código de recuperación del progreso anterior <span class="text-fg-subtle">(opcional)</span></span>
        <TextInput v-model="claimCode" name="claim" autocomplete="off" spellcheck="false" placeholder="XXXX-XXXX-XXXX" input-class="font-mono" />
        <span class="mt-1 block text-caption text-fg-subtle">
          Esta instalación tiene progreso de la versión anterior, sin perfiles. Quien administra el servidor obtiene el código con
          la orden <code class="tech">legacy:claim-code</code>.
        </span>
      </label>

      <p v-if="error" role="alert" class="rounded-md border border-danger/40 bg-danger-soft px-3 py-2 text-small text-danger" data-testid="login-error">{{ error }}</p>

      <Button type="submit" variant="primary" class="w-full" :loading="busy" :loading-text="mode === 'login' ? 'Entrando…' : 'Creando…'" data-testid="login-submit">
        {{ mode === 'login' ? 'Entrar' : 'Crear perfil y entrar' }}
      </Button>
      <p v-if="mode === 'login' && auth.status.value?.mail" class="text-center">
        <RouterLink to="/restablecer" class="link text-small" data-testid="forgot-link">He olvidado mi contraseña</RouterLink>
      </p>
    </form>
  </section>
</template>
