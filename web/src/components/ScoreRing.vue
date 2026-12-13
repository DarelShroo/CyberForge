<script setup lang="ts">
import { computed } from 'vue';
const props = defineProps<{ score: number; passed: boolean }>();
const r = 38;
const c = 2 * Math.PI * r;
const offset = computed(() => c * (1 - Math.max(0, Math.min(100, props.score)) / 100));
</script>

<template>
  <svg viewBox="0 0 92 92" class="size-20 shrink-0" role="img" :aria-label="`Puntuación ${score} %`">
    <circle cx="46" cy="46" :r="r" fill="none" stroke="var(--color-overlay)" stroke-width="6" />
    <circle
      cx="46" cy="46" :r="r" fill="none" stroke-width="6" stroke-linecap="round" transform="rotate(-90 46 46)"
      :stroke="passed ? 'var(--color-accent)' : 'var(--color-warning)'" :stroke-dasharray="c.toFixed(2)" :stroke-dashoffset="offset.toFixed(2)"
      class="transition-[stroke-dashoffset] duration-700 ease-out"
    />
    <text x="46" y="47" text-anchor="middle" dominant-baseline="middle" fill="var(--color-fg)" font-family="var(--font-mono)" font-size="17" font-weight="500">{{ score }}%</text>
  </svg>
</template>
