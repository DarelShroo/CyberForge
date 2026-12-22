<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { Terminal, Clock, Flag, Laptop } from '@lucide/vue';
import { api } from '@/api/client';
import { useAsync } from '@/composables/useAsync';
import { usePage } from '@/composables/usePage';
import { plural, pad2 } from '@/lib/utils';
import PageHeader from '@/components/PageHeader.vue';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import EnvStatus from '@/components/shell/EnvStatus.vue';
import EmptyState from '@/components/ui/EmptyState.vue';
import LoadingState from '@/components/ui/LoadingState.vue';
import ErrorState from '@/components/ui/ErrorState.vue';

usePage({ title: 'Laboratorios', crumbs: [{ label: 'Laboratorios' }] });
const { data, error, loading, reload } = useAsync(() => api.labs());
</script>

<template>
  <div>
    <PageHeader eyebrow="Práctica" title="Laboratorios" lead="Unos se hacen en una máquina Linux aislada de CyberForge, que comprueba el estado del sistema. Otros, en tu propio equipo con las herramientas originales: entregas las evidencias de cada fase y aquí se evalúan.">
      <EnvStatus />
    </PageHeader>
    <LoadingState v-if="loading && !data" />
    <ErrorState v-else-if="error" :error="error" :retry="reload" />
    <EmptyState v-else-if="data && !data.length" title="Todavía no hay laboratorios publicados." />
    <ol v-else-if="data" class="divided surface overflow-hidden">
      <li v-for="(l, i) in data" :key="l.id">
        <RouterLink :to="`/laboratorios/${l.id}`" class="group grid grid-cols-[minmax(0,1fr)] gap-x-4 gap-y-3 px-5 py-5 transition-colors hover:bg-raised sm:grid-cols-[2.25rem_minmax(0,1fr)_auto]">
          <span class="hidden size-9 items-center justify-center rounded-md border border-line-strong bg-term text-accent sm:flex"><component :is="l.external ? Laptop : Terminal" class="size-4" aria-hidden="true" /></span>
          <span class="min-w-0">
            <span class="flex items-baseline gap-2"><span class="font-mono text-caption text-fg-subtle">LAB-{{ pad2(i + 1) }}</span><span class="font-medium text-fg">{{ l.title }}</span></span>
            <span class="mt-1 block text-ui text-fg-muted">{{ l.summary }}</span>
            <span class="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-caption text-fg-subtle [&_svg]:size-3.5">
              <span>{{ l.level }}</span>
              <span v-if="l.external">En tu equipo</span>
              <span class="inline-flex items-center gap-1"><Clock aria-hidden="true" />{{ l.estimatedMinutes }} min</span>
              <span class="inline-flex items-center gap-1"><Flag aria-hidden="true" />{{ plural(l.activityCount, 'actividad', 'actividades') }}</span>
              <span v-if="l.progress.attempts">{{ plural(l.progress.attempts, 'intento', 'intentos') }}</span>
              <span v-if="l.progress.bestScore !== null" class="font-mono">mejor: {{ l.progress.bestScore }} %</span>
            </span>
          </span>
          <span class="flex items-start sm:justify-end"><StatusBadge :status="l.progress.status" /></span>
        </RouterLink>
      </li>
    </ol>
  </div>
</template>
