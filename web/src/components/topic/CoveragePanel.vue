<script setup lang="ts">
import { ref } from 'vue';
import { RouterLink } from 'vue-router';
import { FlaskConical, BookOpen } from '@lucide/vue';
import { api } from '@/api/client';
import { useAsync } from '@/composables/useAsync';
import Collapsible from '@/components/ui/Collapsible.vue';
import ProgressBar from '@/components/ui/ProgressBar.vue';
import LoadingState from '@/components/ui/LoadingState.vue';

/** Resultados de aprendizaje y criterios de evaluación (RD 479/2020): qué los trabaja y cuánto has avanzado. */
const props = defineProps<{ subjectId: string }>();
const { data: cov, loading } = useAsync(() => api.coverage(props.subjectId));
const open = ref<Record<string, boolean>>({});
</script>

<template>
  <section aria-labelledby="cov-h" class="mt-10" data-testid="coverage">
    <h2 id="cov-h" class="mb-2 text-h2 font-semibold">Resultados de aprendizaje y criterios de evaluación</h2>
    <LoadingState v-if="loading && !cov" />
    <template v-else-if="cov">
      <p class="mb-4 max-w-2xl text-ui text-fg-muted">
        Módulo {{ cov.code }} ({{ cov.hours }} h). {{ cov.totals.covered }} de {{ cov.totals.criteria }} criterios tienen ya contenido en CyberForge.
        Tu avance en cada criterio es la media de los temas y laboratorios que lo trabajan.
      </p>
      <div class="divided surface overflow-hidden">
        <Collapsible v-for="r in cov.ra" :key="r.id" v-model:open="open[r.id]" :data-ra="r.id" trigger-class="px-5 py-3.5 hover:bg-raised/60 transition-colors">
          <template #trigger>
            <span class="w-10 shrink-0 font-mono text-small text-accent">{{ r.id }}</span>
            <span class="min-w-0 grow">
              <span class="block text-ui text-fg">{{ r.text }}</span>
              <span class="block text-caption text-fg-subtle">{{ r.covered }}/{{ r.total }} criterios con contenido</span>
            </span>
            <span class="hidden w-32 shrink-0 items-center gap-2 sm:flex">
              <ProgressBar :value="r.percent" :label="`Avance en ${r.id}`" class="grow" />
              <span class="w-9 text-right font-mono text-caption text-fg-muted">{{ r.percent }} %</span>
            </span>
          </template>
          <ul class="divided border-t border-line bg-sunken/40">
            <li v-for="c in r.criteria" :key="c.id" class="flex gap-3 px-5 py-3" :data-ce="c.id">
              <span class="w-5 shrink-0 font-mono text-small" :class="c.covered ? 'text-fg' : 'text-fg-subtle'">{{ c.letter }})</span>
              <div class="min-w-0 grow">
                <p class="text-small" :class="c.covered ? 'text-fg-muted' : 'text-fg-subtle'">{{ c.text }}</p>
                <p v-if="c.covered" class="mt-1 flex flex-wrap gap-x-3 gap-y-1 text-caption">
                  <RouterLink v-for="t in c.topics" :key="`${t.subjectId}/${t.id}`" :to="`/asignaturas/${t.subjectId}/temas/${t.id}`" class="inline-flex items-center gap-1 text-fg-muted hover:text-accent">
                    <BookOpen class="size-3" aria-hidden="true" />{{ t.title }}
                  </RouterLink>
                  <RouterLink v-for="l in c.labs" :key="l.id" :to="`/laboratorios/${l.id}`" class="inline-flex items-center gap-1 text-fg-muted hover:text-accent">
                    <FlaskConical class="size-3" aria-hidden="true" />{{ l.title }}
                  </RouterLink>
                </p>
                <p v-else class="mt-1 text-caption text-fg-subtle">Sin contenido todavía.</p>
              </div>
              <span class="w-10 shrink-0 text-right font-mono text-caption" :class="c.covered ? 'text-fg-muted' : 'text-fg-subtle'">{{ c.percent === null ? '—' : `${c.percent} %` }}</span>
            </li>
          </ul>
        </Collapsible>
      </div>
    </template>
  </section>
</template>
