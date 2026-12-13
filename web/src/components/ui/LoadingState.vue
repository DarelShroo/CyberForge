<script setup lang="ts">
import Spinner from './Spinner.vue';
defineProps<{ label?: string }>();
</script>

<template>
  <div class="flex items-center gap-2.5 py-16 text-small text-fg-subtle" role="status" aria-live="polite" data-loading>
    <Spinner /> {{ label ?? 'Cargando…' }}
  </div>
</template>
