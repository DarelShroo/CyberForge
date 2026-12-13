<script setup lang="ts">
defineProps<{ title: string; description?: string }>();
</script>

<template>
  <div class="rounded-lg border border-dashed border-line-strong px-6 py-8 text-center">
    <p class="font-medium text-fg">{{ title }}</p>
    <p v-if="description" class="mx-auto mt-1 max-w-md text-small text-fg-muted">{{ description }}</p>
    <div v-if="$slots.default" class="mt-4 flex justify-center gap-2"><slot /></div>
  </div>
</template>
