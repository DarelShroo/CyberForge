<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { Terminal, ArrowRight, Laptop } from '@lucide/vue';
import type { LabSummary } from '@/api/types';
import { plural } from '@/lib/utils';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import EmptyState from '@/components/ui/EmptyState.vue';

defineProps<{ labs: LabSummary[] }>();
</script>

<template>
  <EmptyState v-if="!labs.length" title="Este tema no tiene laboratorios asociados." />
  <div v-else class="max-w-3xl">
    <p class="mb-5 text-ui text-fg-muted">{{ labs.some((l) => l.external) ? 'Aplica lo aprendido con herramientas reales. En las prácticas «En tu equipo» entregas evidencias de cada fase y CyberForge las evalúa.' : 'Aplica lo aprendido sobre un servidor Linux real y aislado. Cada actividad se verifica automáticamente.' }}</p>
    <ul class="divided surface overflow-hidden">
      <li v-for="l in labs" :key="l.id">
        <RouterLink :to="`/laboratorios/${l.id}`" class="group flex items-start gap-4 px-5 py-4 transition-colors hover:bg-raised">
          <span class="flex size-9 shrink-0 items-center justify-center rounded-md border border-line-strong bg-term text-accent"><component :is="l.external ? Laptop : Terminal" class="size-4" aria-hidden="true" /></span>
          <span class="min-w-0 grow">
            <span class="block font-medium text-fg">{{ l.title }}</span>
            <span class="mt-1 block text-small text-fg-muted">{{ l.summary }}</span>
            <span class="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-caption text-fg-subtle">
              <span>{{ l.level }}</span><span v-if="l.external">En tu equipo</span><span>{{ l.estimatedMinutes }} min</span><span>{{ plural(l.activityCount, 'actividad', 'actividades') }}</span>
              <StatusBadge :status="l.progress.status" />
              <span v-if="l.progress.status === 'in-progress'" class="font-mono">{{ l.progress.checksPassed }}/{{ l.progress.activityCount }} comprobaciones verificadas</span>
            </span>
          </span>
          <ArrowRight class="mt-2 size-4 shrink-0 text-fg-subtle group-hover:text-fg" aria-hidden="true" />
        </RouterLink>
      </li>
    </ul>
  </div>
</template>
