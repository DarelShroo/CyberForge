<script setup lang="ts">
import { ToggleGroupRoot, ToggleGroupItem } from 'reka-ui';

const model = defineModel<string>({ required: true });
defineProps<{ label: string; options: { value: string; label: string; count?: number }[] }>();
</script>

<template>
  <ToggleGroupRoot
    :model-value="model" type="single" :aria-label="label" :roving-focus="true"
    class="inline-flex max-w-full overflow-x-auto rounded-md border border-line-strong bg-sunken p-0.5"
    @update:model-value="(v) => { if (typeof v === 'string' && v) model = v }"
  >
    <ToggleGroupItem
      v-for="o in options" :key="o.value" :value="o.value" :data-level="o.value"
      class="inline-flex h-7 items-center gap-1.5 whitespace-nowrap rounded-sm px-2.5 text-small text-fg-muted transition-colors hover:text-fg data-[state=on]:bg-overlay data-[state=on]:text-fg"
    >
      {{ o.label }}<span v-if="o.count !== undefined" class="font-mono text-caption text-fg-subtle">{{ o.count }}</span>
    </ToggleGroupItem>
  </ToggleGroupRoot>
</template>
