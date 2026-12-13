<script setup lang="ts">
defineProps<{ eyebrow?: string; title: string; lead?: string }>();
</script>

<template>
  <header class="mb-8">
    <div class="flex flex-wrap items-start justify-between gap-4">
      <div class="min-w-0 max-w-3xl">
        <p v-if="eyebrow || $slots.eyebrow" class="eyebrow mb-2"><slot name="eyebrow">{{ eyebrow }}</slot></p>
        <h1 class="text-h1 font-semibold tracking-tight text-fg"><slot name="title">{{ title }}</slot></h1>
        <p v-if="lead" class="mt-2.5 text-body text-fg-muted">{{ lead }}</p>
      </div>
      <div v-if="$slots.actions" class="flex shrink-0 flex-wrap gap-2"><slot name="actions" /></div>
    </div>
    <div v-if="$slots.default" class="mt-4"><slot /></div>
  </header>
</template>
