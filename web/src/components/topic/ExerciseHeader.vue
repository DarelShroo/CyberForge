<script setup lang="ts">
import { Check } from '@lucide/vue';
import type { Exercise, ExerciseRecord } from '@/api/types';
import { inline, plural } from '@/lib/utils';
import { ORIGIN } from '@/lib/origin';
import { useConceptNames } from '@/composables/useConceptNames';
import Badge from '@/components/ui/Badge.vue';

const props = defineProps<{ exercise: Exercise; index: number; record?: ExerciseRecord }>();
const DIFFICULTY: Record<string, string> = { basica: 'Básica', media: 'Media', avanzada: 'Avanzada' };
const { label } = props.exercise.concepts?.length ? useConceptNames() : { label: (id: string) => id };
</script>

<template>
  <div class="flex min-w-0 grow flex-wrap items-start justify-between gap-3">
    <div :id="`q-${exercise.id}`" class="min-w-0 grow text-body">
      <span class="mr-2 font-mono text-small text-fg-subtle">{{ String(index + 1).padStart(2, '0') }}</span>
      <template v-if="exercise.type === 'case'">
        <Badge tone="info" class="mr-2 align-middle">{{ exercise.kind }}</Badge><strong class="font-semibold text-fg">{{ exercise.title }}</strong><br />
        <span class="text-fg-muted" v-html="inline(exercise.prompt)" />
      </template>
      <span v-else class="text-fg" v-html="inline(exercise.prompt)" />
      <span v-if="exercise.concepts?.length" class="mt-1.5 block text-caption text-fg-subtle" data-concepts>
        Evalúa:
        <template v-for="(c, i) in exercise.concepts" :key="c"><template v-if="i"> · </template><span class="text-fg-muted">{{ label(c) }}</span></template>
      </span>
    </div>
    <span class="flex shrink-0 flex-wrap items-center gap-1.5">
      <Badge v-if="exercise.difficulty && DIFFICULTY[exercise.difficulty]" tone="outline" :title="`Dificultad ${DIFFICULTY[exercise.difficulty].toLowerCase()}`" data-difficulty>{{ DIFFICULTY[exercise.difficulty] }}</Badge>
      <Badge v-if="exercise.origin && ORIGIN[exercise.origin]" :tone="ORIGIN[exercise.origin].tone" :title="ORIGIN[exercise.origin].title" data-origin>{{ ORIGIN[exercise.origin].label }}</Badge>
      <Badge v-if="record?.correct" tone="accent"><Check aria-hidden="true" />Resuelto{{ record.solutionBeforeSolve ? ' (con solución consultada)' : '' }}</Badge>
      <Badge v-else-if="record?.attempts" tone="outline">{{ plural(record.attempts, 'intento', 'intentos') }}</Badge>
    </span>
  </div>
</template>
