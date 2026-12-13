<script setup lang="ts">
import { computed } from 'vue';
import { useEnvironment } from '@/composables/useEnvironment';

const { state } = useEnvironment();
const view = computed(() => ({
  checking: { text: 'Comprobando entorno…', dot: 'bg-fg-subtle' },
  online: { text: 'Entorno de laboratorio activo', dot: 'bg-accent' },
  offline: { text: 'Entorno de laboratorio no disponible', dot: 'bg-danger' },
  'server-down': { text: 'Servidor no disponible', dot: 'bg-danger' },
})[state.value]);
</script>

<template>
  <p class="flex items-center gap-2 text-small text-fg-muted" data-testid="env-status" title="Estado del entorno de laboratorio">
    <span class="relative flex size-2">
      <span v-if="state === 'online'" class="absolute inline-flex size-full rounded-full bg-accent opacity-40 motion-safe:animate-ping [animation-iteration-count:3]" />
      <span class="relative inline-flex size-2 rounded-full" :class="view.dot" />
    </span>
    {{ view.text }}
  </p>
</template>
