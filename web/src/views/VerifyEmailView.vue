<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { RouterLink, useRoute } from 'vue-router';
import { api, ApiError } from '@/api/client';
import { useAuth } from '@/composables/useAuth';
import BrandMark from '@/components/shell/BrandMark.vue';
import LoadingState from '@/components/ui/LoadingState.vue';

document.title = 'Verificar correo · CyberForge';
const route = useRoute();
const auth = useAuth();
const result = ref<'pending' | 'ok' | 'error'>('pending');
const error = ref('');

onMounted(async () => {
  try {
    // Con la sesión abierta hace falta su token CSRF, que llega con el estado.
    await auth.refresh();
    await api.verifyEmail(typeof route.query.token === 'string' ? route.query.token : '');
    result.value = 'ok';
  } catch (e) {
    error.value = e instanceof ApiError ? e.message : 'No se ha podido verificar el correo.';
    result.value = 'error';
  }
});
</script>

<template>
  <section class="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 py-10" aria-labelledby="verify-h" data-testid="verify">
    <BrandMark class="mb-8" />
    <h1 id="verify-h" class="text-h1 font-semibold tracking-tight">Verificación del correo</h1>
    <LoadingState v-if="result === 'pending'" />
    <p v-else-if="result === 'ok'" role="status" class="mt-2 text-fg-muted" data-testid="verify-ok">Correo verificado. Ya puedes usarlo para entrar y para recuperar la contraseña.</p>
    <p v-else role="alert" class="mt-4 rounded-md border border-danger/40 bg-danger-soft px-3 py-2 text-small text-danger" data-testid="verify-error">{{ error }}</p>
    <p class="mt-6"><RouterLink to="/" class="link text-small">Ir a CyberForge</RouterLink></p>
  </section>
</template>
