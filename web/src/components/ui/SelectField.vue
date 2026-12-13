<script setup lang="ts">
import { ChevronDown } from '@lucide/vue';

const model = defineModel<string>({ required: true });
defineProps<{ label: string; options: { value: string; label: string }[] }>();
</script>

<template>
  <label class="inline-flex items-center gap-2 text-small text-fg-muted">
    {{ label }}
    <span class="relative inline-flex">
      <select v-model="model" class="h-8 appearance-none rounded-md border border-line-strong bg-raised py-0 pr-8 pl-2.5 text-small text-fg outline-none focus-visible:border-accent/60">
        <option v-for="o in options" :key="o.value" :value="o.value">{{ o.label }}</option>
      </select>
      <ChevronDown class="pointer-events-none absolute top-1/2 right-2 size-3.5 -translate-y-1/2 text-fg-subtle" aria-hidden="true" />
    </span>
  </label>
</template>
