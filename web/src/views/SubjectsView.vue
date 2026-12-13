<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { ArrowRight } from '@lucide/vue';
import { api } from '@/api/client';
import { useAsync } from '@/composables/useAsync';
import { usePage } from '@/composables/usePage';
import { plural } from '@/lib/utils';
import { iconFor } from '@/lib/icons';
import PageHeader from '@/components/PageHeader.vue';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import ProgressBar from '@/components/ui/ProgressBar.vue';
import LoadingState from '@/components/ui/LoadingState.vue';
import ErrorState from '@/components/ui/ErrorState.vue';

usePage({ title: 'Asignaturas', crumbs: [{ label: 'Asignaturas' }] });
const { data, error, loading, reload } = useAsync(() => api.subjects());
</script>

<template>
  <div>
    <PageHeader eyebrow="Curso de especialización" title="Asignaturas" lead="Los seis módulos del curso. Cada uno se organiza en unidades con temas de teoría, ejercicios, evaluación y laboratorios prácticos." />
    <LoadingState v-if="loading && !data" />
    <ErrorState v-else-if="error" :error="error" :retry="reload" />
    <ul v-else-if="data" class="divided surface overflow-hidden">
      <li v-for="s in data" :key="s.id">
        <RouterLink :to="`/asignaturas/${s.id}`" class="group grid grid-cols-[minmax(0,1fr)] gap-4 px-5 py-5 transition-colors hover:bg-raised md:grid-cols-[minmax(0,1fr)_13rem]">
          <span class="flex min-w-0 gap-4">
            <span class="flex size-9 shrink-0 items-center justify-center rounded-md border border-line-strong bg-raised" :class="s.topicCount ? 'text-accent' : 'text-fg-subtle'">
              <component :is="iconFor(s.icon)" class="size-[18px]" aria-hidden="true" />
            </span>
            <span class="min-w-0">
              <span class="flex items-center gap-2 text-h3 font-semibold text-fg">{{ s.title }}<ArrowRight class="size-4 text-fg-subtle opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true" /></span>
              <span class="mt-1 block text-ui text-fg-muted">{{ s.description }}</span>
              <span v-if="s.unitCount" class="mt-2 block font-mono text-caption text-fg-subtle">{{ plural(s.unitCount, 'unidad', 'unidades') }} · {{ s.unitsAvailable }} con temas · {{ plural(s.topicCount, 'tema', 'temas') }}</span>
            </span>
          </span>
          <span class="flex flex-col justify-center gap-2 md:items-end">
            <template v-if="s.topicCount">
              <span class="flex items-center gap-2"><StatusBadge :status="s.progress.status" /><span class="font-mono text-caption text-fg-muted">{{ s.progress.percent }} %</span></span>
              <ProgressBar :value="s.progress.percent" :complete="s.progress.completed" :label="`Progreso de ${s.title}`" class="md:w-48" />
            </template>
            <span v-else class="text-small text-fg-subtle">Contenido en preparación · no cuenta para el progreso</span>
          </span>
        </RouterLink>
      </li>
    </ul>
  </div>
</template>
