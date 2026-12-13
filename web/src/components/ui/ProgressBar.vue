<script setup lang="ts">
import { computed } from 'vue';
import { cn } from '@/lib/utils';

const props = withDefaults(defineProps<{ value: number | null; label: string; complete?: boolean; size?: 'sm' | 'md'; class?: string }>(), { size: 'sm', class: undefined });
const pct = computed(() => Math.max(0, Math.min(100, Math.round(props.value ?? 0))));
</script>

<template>
  <div
    role="progressbar" :aria-label="label" :aria-valuenow="pct" aria-valuemin="0" aria-valuemax="100"
    :class="cn('w-full overflow-hidden rounded-full bg-overlay', size === 'sm' ? 'h-1' : 'h-1.5', props.class)"
  >
    <div
      class="h-full rounded-full transition-[width] duration-500 ease-out"
      :class="complete || pct === 100 ? 'bg-accent' : 'bg-fg-muted'"
      :style="{ width: `${pct}%` }"
    />
  </div>
</template>
