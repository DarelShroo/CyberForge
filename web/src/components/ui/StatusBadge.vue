<script setup lang="ts">
import { computed } from 'vue';
import type { Status } from '@/api/types';
import { STATUS } from '@/lib/status';
import Badge from './Badge.vue';

const props = defineProps<{ status: Status; label?: string }>();
const s = computed(() => STATUS[props.status] ?? STATUS['not-started']);
</script>

<template>
  <Badge :tone="s.tone"><span aria-hidden="true" class="font-mono">{{ s.glyph }}</span>{{ label ?? s.label }}</Badge>
</template>
