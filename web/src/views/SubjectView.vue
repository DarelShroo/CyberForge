<script setup lang="ts">
import { computed, nextTick, reactive, watch } from 'vue';
import { useRoute } from 'vue-router';
import { Target, Check, ClipboardCheck } from '@lucide/vue';
import { api } from '@/api/client';
import { useAsync } from '@/composables/useAsync';
import { usePage } from '@/composables/usePage';
import { plural } from '@/lib/utils';
import { iconFor } from '@/lib/icons';
import PageHeader from '@/components/PageHeader.vue';
import TopicRow from '@/components/topic/TopicRow.vue';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import ProgressBar from '@/components/ui/ProgressBar.vue';
import Collapsible from '@/components/ui/Collapsible.vue';
import EmptyState from '@/components/ui/EmptyState.vue';
import Button from '@/components/ui/Button.vue';
import CoveragePanel from '@/components/topic/CoveragePanel.vue';
import LoadingState from '@/components/ui/LoadingState.vue';
import ErrorState from '@/components/ui/ErrorState.vue';

const props = defineProps<{ subjectId: string }>();
const route = useRoute();
const { data: s, error, loading, reload } = useAsync(() => api.subject(props.subjectId), [() => props.subjectId]);
usePage(() => ({ title: s.value?.title, crumbs: [{ label: 'Asignaturas', to: '/asignaturas' }, { label: s.value?.title ?? '…' }] }));

const open = reactive<Record<string, boolean>>({});
const focus = computed(() => route.query.unidad as string | undefined);
watch([s, focus], async () => {
  if (!s.value) return;
  for (const u of s.value.units) open[u.id] = focus.value ? focus.value === u.id : u.topics.length > 0;
  if (focus.value) {
    await nextTick();
    document.getElementById(`unidad-${focus.value}`)?.scrollIntoView({ block: 'start' });
  }
}, { immediate: true });
</script>

<template>
  <LoadingState v-if="loading && !s" />
  <ErrorState v-else-if="error" :error="error" :retry="reload" />
  <div v-else-if="s">
    <PageHeader :title="s.title" :lead="s.description">
      <template #eyebrow><span class="inline-flex items-center gap-2"><component :is="iconFor(s.icon)" class="size-3.5 text-accent" aria-hidden="true" />Asignatura</span></template>
      <div v-if="s.topics.length" class="flex max-w-md items-center gap-3">
        <StatusBadge :status="s.progress.status" />
        <ProgressBar :value="s.progress.percent" :complete="s.progress.completed" :label="`Progreso de ${s.title}`" class="grow" />
        <span class="shrink-0 font-mono text-small text-fg-muted" :title="`${s.progress.publishedPercent} % de lo publicado`">{{ s.progress.topicsCompleted }}/{{ s.topics.length }} temas · {{ s.progress.percent }} % del módulo</span>
      </div>
    </PageHeader>

    <div class="mb-12 grid grid-cols-[minmax(0,1fr)] gap-8 md:grid-cols-2">
      <section>
        <h2 class="eyebrow mb-3">Objetivos generales</h2>
        <ul class="space-y-2.5">
          <li v-for="o in s.objectives" :key="o" class="flex gap-3 text-ui text-fg-muted"><Target class="mt-0.5 size-4 shrink-0 text-fg-subtle" aria-hidden="true" />{{ o }}</li>
        </ul>
      </section>
      <section>
        <h2 class="eyebrow mb-3">Competencias que trabajarás</h2>
        <ul class="space-y-2.5">
          <li v-for="c in s.competencies" :key="c" class="flex gap-3 text-ui text-fg-muted"><Check class="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />{{ c }}</li>
        </ul>
      </section>
    </div>

    <section aria-labelledby="units-h">
      <h2 id="units-h" class="mb-4 text-h2 font-semibold">Unidades</h2>
      <div v-if="s.units.length" class="divided surface overflow-hidden">
        <Collapsible
          v-for="u in s.units" :id="`unidad-${u.id}`" :key="u.id" v-model:open="open[u.id]"
          :data-unit="u.id" :data-open="open[u.id]" trigger-class="px-5 py-4 hover:bg-raised/60 transition-colors"
        >
          <template #trigger>
            <span class="w-14 shrink-0 font-mono text-small" :class="u.topics.length ? 'text-accent' : 'text-fg-subtle'">{{ u.code }}</span>
            <span class="min-w-0 grow">
              <span class="block font-medium" :class="u.topics.length ? 'text-fg' : 'text-fg-muted'">{{ u.title }}</span>
              <span class="block text-small text-fg-subtle">{{ u.ra.map((r) => r.id).join(', ') }} · {{ u.topics.length ? plural(u.topics.length, 'tema', 'temas') : 'En preparación: cuenta como pendiente en el progreso del módulo' }}</span>
            </span>
            <span class="hidden shrink-0 items-center gap-3 sm:flex">
              <template v-if="u.topics.length">
                <StatusBadge :status="u.progress.status" />
                <span class="w-10 text-right font-mono text-caption text-fg-muted">{{ u.progress.percent }} %</span>
              </template>
              <StatusBadge v-else status="unavailable" />
            </span>
          </template>
          <div class="border-t border-line bg-sunken/40 px-5 pt-4 pb-5">
            <h3 class="eyebrow mb-2">Resultados de aprendizaje</h3>
            <ul class="mb-5 space-y-2 text-small text-fg-muted">
              <li v-for="r in u.ra" :key="r.id" class="flex gap-3">
                <span class="w-9 shrink-0 font-mono text-fg">{{ r.id }}</span>
                <span v-if="r.text">{{ r.text }}</span>
                <span v-else><em>{{ r.note }}</em>
                  <ul v-if="r.criteria" class="mt-1 list-disc space-y-1 pl-4"><li v-for="c in r.criteria" :key="c">{{ c }}</li></ul>
                </span>
              </li>
            </ul>
            <div v-if="u.topics.length" class="divided overflow-hidden rounded-md border border-line bg-panel">
              <TopicRow v-for="(t, i) in u.topics" :key="t.id" :topic="t" :index="i" />
            </div>
            <p v-else class="text-small text-fg-subtle">Esta unidad todavía no tiene temas desarrollados en CyberForge.</p>
            <div v-if="u.topics.some((t) => t.hasAssessment)" class="mt-4">
              <Button size="sm" :to="`/asignaturas/${s.id}/evaluacion?unidad=${u.id}`" :data-unit-exam="u.id"><ClipboardCheck aria-hidden="true" />Examen de la unidad</Button>
            </div>
          </div>
        </Collapsible>
      </div>
      <template v-if="s.otherTopics.length">
        <h3 class="mt-8 mb-3 text-h3 font-semibold">Otros temas</h3>
        <div class="divided surface overflow-hidden"><TopicRow v-for="(t, i) in s.otherTopics" :key="t.id" :topic="t" :index="i" /></div>
      </template>
      <EmptyState v-if="!s.units.length && !s.topics.length" title="Todavía no hay temas publicados en esta asignatura." />
    </section>
    <section v-if="s.topics.some((t) => t.hasAssessment)" aria-labelledby="exam-h" class="mt-10">
      <h2 id="exam-h" class="mb-2 text-h2 font-semibold">Prueba integradora</h2>
      <p class="mb-4 max-w-2xl text-ui text-fg-muted">Preguntas de todas las unidades publicadas, repartidas entre sus temas. Sirve para comprobar que relacionas lo aprendido en toda la asignatura.</p>
      <Button variant="primary" :to="`/asignaturas/${s.id}/evaluacion`" data-testid="subject-exam"><ClipboardCheck aria-hidden="true" />Hacer la prueba integradora</Button>
    </section>
    <CoveragePanel :subject-id="s.id" />
    <p class="mt-8 text-small text-fg-subtle">El progreso de la asignatura se mide sobre todas sus unidades: las que están en preparación cuentan como pendientes.</p>
  </div>
</template>
