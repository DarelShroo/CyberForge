<script setup lang="ts">
import Badge from '@/components/ui/Badge.vue';
defineProps<{ level: string }>();
const TONE: Record<string, 'outline' | 'info' | 'warning'> = { Inicial: 'outline', Intermedio: 'info', Avanzado: 'warning' };
const BARS: Record<string, number> = { Inicial: 1, Intermedio: 2, Avanzado: 3 };
</script>

<template>
  <Badge :tone="TONE[level] ?? 'outline'">
    <span class="flex items-end gap-px" aria-hidden="true"><span v-for="n in 3" :key="n" class="w-[3px] rounded-[1px]" :class="[n <= (BARS[level] ?? 1) ? 'bg-current' : 'bg-current/25', n === 1 ? 'h-1.5' : n === 2 ? 'h-2' : 'h-2.5']" /></span>{{ level }}
  </Badge>
</template>
