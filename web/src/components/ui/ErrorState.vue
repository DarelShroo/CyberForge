<script setup lang="ts">
import { CircleAlert } from '@lucide/vue';
import Button from './Button.vue';

defineProps<{ error: Error | null; retry?: () => void }>();
</script>

<template>
  <div role="alert" class="flex items-start gap-3 rounded-lg border border-danger/30 bg-danger-soft px-4 py-3">
    <CircleAlert class="mt-0.5 size-4 shrink-0 text-danger" aria-hidden="true" />
    <div class="grow">
      <p class="font-medium text-fg">No se ha podido cargar esta página</p>
      <p class="text-small text-fg-muted">{{ error?.message || 'Se ha producido un error.' }}</p>
    </div>
    <Button v-if="retry" size="sm" variant="ghost" @click="retry">Reintentar</Button>
  </div>
</template>
