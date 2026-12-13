<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { Clock, Layers, PencilLine, FlaskConical } from '@lucide/vue';
import type { TopicSummary } from '@/api/types';
import { plural, pad2 } from '@/lib/utils';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import ProgressBar from '@/components/ui/ProgressBar.vue';

defineProps<{ topic: TopicSummary; index: number }>();
</script>

<template>
  <RouterLink
    :to="`/asignaturas/${topic.subjectId}/temas/${topic.id}`"
    class="group grid grid-cols-[2rem_minmax(0,1fr)] gap-x-3 gap-y-3 px-4 py-4 transition-colors hover:bg-raised sm:grid-cols-[2rem_minmax(0,1fr)_11rem]"
    data-testid="topic-row"
  >
    <span class="pt-0.5 font-mono text-small text-fg-subtle">{{ pad2(index + 1) }}</span>
    <span class="min-w-0">
      <span class="block font-medium text-fg group-hover:text-accent-strong">{{ topic.title }}</span>
      <span class="mt-1 line-clamp-2 block text-small text-fg-muted">{{ topic.summary }}</span>
      <span class="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-caption text-fg-subtle [&_svg]:size-3.5">
        <span>{{ topic.level }}</span>
        <span class="inline-flex items-center gap-1"><Clock aria-hidden="true" />{{ topic.estimatedMinutes }} min</span>
        <span class="inline-flex items-center gap-1"><Layers aria-hidden="true" />{{ plural(topic.sections.length, 'sección', 'secciones') }}</span>
        <span class="inline-flex items-center gap-1"><PencilLine aria-hidden="true" />{{ plural(topic.exerciseCount, 'ejercicio', 'ejercicios') }}</span>
        <span v-if="topic.labs.length" class="inline-flex items-center gap-1"><FlaskConical aria-hidden="true" />{{ plural(topic.labs.length, 'laboratorio', 'laboratorios') }}</span>
      </span>
    </span>
    <span class="col-start-2 flex flex-col gap-2 sm:col-start-3 sm:items-end">
      <span class="flex items-center gap-2"><StatusBadge :status="topic.progress.status" /><span class="font-mono text-caption text-fg-muted">{{ topic.progress.percent }} %</span></span>
      <ProgressBar :value="topic.progress.percent" :complete="topic.progress.completed" :label="`Progreso de ${topic.title}`" class="sm:w-40" />
    </span>
  </RouterLink>
</template>
