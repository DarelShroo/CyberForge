<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { api, ApiError } from '@/api/client';
import { useAuth } from '@/composables/useAuth';
import { toast } from '@/composables/useToast';
import BrandMark from '@/components/shell/BrandMark.vue';
import Button from '@/components/ui/Button.vue';
import TextInput from '@/components/ui/TextInput.vue';

/** Sin enlace, pide uno por correo; con él (#/restablecer?token=…), elige la contraseña. */
document.title = 'Restablecer contraseña · CyberForge';
const route = useRoute();
const router = useRouter();
const token = computed(() => (typeof route.query.token === 'string' ? route.query.token : ''));

// Si queda una sesión abierta en este navegador, hace falta su token CSRF.
onMounted(() => { useAuth().refresh().catch(() => {}); });

const identifier = ref('');
const password = ref('');
const password2 = ref('');
const sent = ref(false);
const error = ref('');
const busy = ref(false);
watch(token, () => { sent.value = false; error.value = ''; });

async function submit() {
  error.value = '';
  if (token.value && password.value !== password2.value) {
    error.value = 'Las contraseñas no coinciden.';
    return;
  }
  busy.value = true;
  try {
    if (token.value) {
      await api.resetPassword(token.value, password.value);
      toast('Contraseña cambiada. Ya puedes entrar.');
      await router.replace('/acceso');
    } else {
      await api.forgotPassword(identifier.value);
      sent.value = true;
    }
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : 'No se ha podido completar la operación.';
  } finally {
    busy.value = false;
  }
}
</script>

<template>
  <section class="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-10" aria-labelledby="reset-h" data-testid="reset">
    <BrandMark class="mb-8" />
    <h1 id="reset-h" class="text-h1 font-semibold tracking-tight">{{ token ? 'Elige una contraseña nueva' : 'Recupera el acceso' }}</h1>
    <p v-if="sent" role="status" class="mt-2 text-fg-muted" data-testid="reset-sent">
      Si esa cuenta existe y tiene un correo verificado, recibirá un enlace en unos minutos.
    </p>
    <template v-else>
      <p class="mt-2 text-fg-muted">{{ token ? 'Se cerrarán todas las sesiones abiertas de la cuenta.' : 'Te enviaremos un enlace al correo verificado de tu cuenta.' }}</p>
      <form class="mt-6 space-y-4" novalidate @submit.prevent="submit">
        <label v-if="!token" class="block">
          <span class="mb-1 block text-small text-fg-muted">Usuario o correo</span>
          <TextInput v-model="identifier" name="username" autocomplete="username" autocapitalize="none" spellcheck="false" required data-testid="reset-identifier" />
        </label>
        <template v-else>
          <label class="block">
            <span class="mb-1 block text-small text-fg-muted">Contraseña nueva</span>
            <TextInput v-model="password" type="password" name="password" autocomplete="new-password" required data-testid="reset-password" />
            <span class="mt-1 block text-caption text-fg-subtle">Mínimo 10 caracteres y sin contener el usuario.</span>
          </label>
          <label class="block">
            <span class="mb-1 block text-small text-fg-muted">Repite la contraseña</span>
            <TextInput v-model="password2" type="password" name="password2" autocomplete="new-password" required data-testid="reset-password2" />
          </label>
        </template>
        <p v-if="error" role="alert" class="rounded-md border border-danger/40 bg-danger-soft px-3 py-2 text-small text-danger" data-testid="reset-error">{{ error }}</p>
        <Button type="submit" variant="primary" class="w-full" :loading="busy" data-testid="reset-submit">{{ token ? 'Cambiar contraseña' : 'Enviar enlace' }}</Button>
      </form>
    </template>
    <p class="mt-6 text-center"><RouterLink to="/acceso" class="link text-small">Volver al acceso</RouterLink></p>
  </section>
</template>
