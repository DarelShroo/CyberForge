<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import { ArrowRight, BookOpen, FlaskConical, Library, Terminal, Check, X, Search } from '@lucide/vue';
import { api } from '@/api/client';
import type { Block } from '@/api/types';
import { useAsync } from '@/composables/useAsync';
import { usePage } from '@/composables/usePage';
import { openSearch } from '@/composables/useSearch';
import { plural, relative, pad2 } from '@/lib/utils';
import { iconFor } from '@/lib/icons';
import ProgressBar from '@/components/ui/ProgressBar.vue';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import Badge from '@/components/ui/Badge.vue';
import Kbd from '@/components/ui/Kbd.vue';
import LoadingState from '@/components/ui/LoadingState.vue';
import ErrorState from '@/components/ui/ErrorState.vue';

usePage({ crumbs: [{ label: 'Panel' }] });

const { data, error, loading, reload } = useAsync(async () => {
  const [progress, subjects, labs] = await Promise.all([api.progress(), api.subjects(), api.labs()]);
  return { progress, subjects, labs };
});

const TODO: Record<Block['id'], { text: string; tab: string }> = {
  theory: { text: 'Lee las secciones de teoría pendientes', tab: 'teoria' },
  exercises: { text: 'Resuelve los ejercicios pendientes', tab: 'ejercicios' },
  assessment: { text: 'Haz la evaluación del tema', tab: 'evaluacion' },
  labs: { text: 'Supera el laboratorio del tema', tab: 'laboratorio' },
};

/** Punto de partida: la última actividad registrada (o la primera asignatura con temas). */
const resume = computed(() => {
  const p = data.value?.progress;
  if (!p) return null;
  const last = p.lastActivity;
  if (last?.type === 'lab') return { kind: 'Laboratorio', title: last.title, to: `/laboratorios/${last.labId}`, when: last.at, icon: Terminal };
  if (last?.type === 'topic') return { kind: 'Tema', title: last.title, to: `/asignaturas/${last.subjectId}/temas/${last.topicId}`, when: last.at, icon: BookOpen };
  return null;
});

/**
 * Siguiente paso, calculado solo con el progreso guardado: el primer tema no
 * completado de la asignatura en curso y su primer bloque pendiente.
 */
const next = computed(() => {
  const p = data.value?.progress;
  if (!p) return null;
  const last = p.lastActivity;
  const subjects = [...p.subjects].sort((a, b) => Number(b.id === last?.subjectId) - Number(a.id === last?.subjectId));
  for (const s of subjects) {
    for (const t of s.topics) {
      if (t.progress.completed) continue;
      const block = t.progress.blocks.find((b) => b.percent < 100);
      if (!block) continue;
      return { subject: s.title, topic: t.title, todo: TODO[block.id], block, to: `/asignaturas/${s.id}/temas/${t.id}?tab=${TODO[block.id].tab}` };
    }
  }
  return null;
});

/** Actividad reciente real: evaluaciones de laboratorio y de temas. */
const recent = computed(() => {
  const p = data.value?.progress;
  if (!p) return [];
  const titles = Object.fromEntries(p.subjects.flatMap((s) => s.topics.map((t) => [`${s.id}/${t.id}`, { title: t.title, to: `/asignaturas/${s.id}/temas/${t.id}?tab=evaluacion` }])));
  const labs = p.labs.flatMap((l) => l.attempts.map((a) => ({ at: a.finishedAt, title: l.title, detail: `Laboratorio · ${a.passedCount}/${a.total} comprobaciones · ${a.score} %`, passed: a.passed, to: `/laboratorios/${l.id}` })));
  const assessments = p.assessments.flatMap((a) => (titles[a.key] ? a.attempts.map((x) => ({ at: x.at, title: titles[a.key].title, detail: `Evaluación del tema · ${x.score} %`, passed: x.passed, to: titles[a.key].to })) : []));
  return [...labs, ...assessments].sort((a, b) => b.at.localeCompare(a.at)).slice(0, 5);
});

const metrics = computed(() => {
  const t = data.value?.progress.totals;
  if (!t) return [];
  return [
    { label: 'Temas completados', value: t.topicsCompleted, total: t.topicsTotal },
    { label: 'Ejercicios resueltos', value: t.exercisesSolved, total: t.exercisesTotal },
    { label: 'Laboratorios superados', value: t.labsCompleted, total: t.labsTotal },
    { label: 'Asignaturas iniciadas', value: t.subjectsStarted, total: t.subjectsAvailable },
  ];
});

const firstSubject = computed(() => data.value?.subjects.find((s) => s.topicCount > 0));
</script>

<template>
  <LoadingState v-if="loading && !data" />
  <ErrorState v-else-if="error" :error="error" :retry="reload" />
  <div v-else-if="data" class="space-y-10">
    <header class="flex flex-wrap items-end justify-between gap-4">
      <div class="max-w-2xl">
        <p class="eyebrow mb-2">Ciberseguridad en Entornos de las TI</p>
        <h1 class="text-h1 font-semibold tracking-tight">Aprende practicando sobre sistemas reales</h1>
        <p class="mt-2 text-body text-fg-muted">Teoría, ejercicios con corrección en el servidor y laboratorios Linux aislados que se verifican automáticamente.</p>
      </div>
      <button type="button" class="hidden h-9 items-center gap-2 rounded-md border border-line-strong bg-panel px-3 text-small text-fg-subtle hover:text-fg-muted md:flex" aria-keyshortcuts="Control+K" @click="openSearch">
        <Search class="size-4" aria-hidden="true" />Buscar un concepto o tema<span class="flex gap-0.5" aria-hidden="true"><Kbd>Ctrl</Kbd><Kbd>K</Kbd></span>
      </button>
    </header>

    <div class="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_20rem]">
      <div class="min-w-0 space-y-8">
        <!-- Continuar -->
        <section aria-labelledby="continue-h">
          <h2 id="continue-h" class="sr-only">Continuar aprendiendo</h2>
          <RouterLink
            :to="resume?.to ?? (firstSubject ? `/asignaturas/${firstSubject.id}` : '/asignaturas')"
            class="group relative flex items-center gap-4 overflow-hidden rounded-lg border border-line bg-raised px-5 py-5 transition-colors hover:border-line-strong"
            data-testid="continue"
          >
            <span class="absolute inset-y-0 left-0 w-0.5 bg-accent" aria-hidden="true" />
            <span class="flex size-10 shrink-0 items-center justify-center rounded-md border border-line-strong bg-panel text-accent">
              <component :is="resume?.icon ?? BookOpen" class="size-5" aria-hidden="true" />
            </span>
            <span class="min-w-0 grow">
              <span class="eyebrow block">{{ resume ? `Continuar · ${resume.kind}` : 'Empieza por aquí' }}</span>
              <span class="mt-0.5 block line-clamp-2 text-h3 font-semibold text-fg">{{ resume?.title ?? firstSubject?.title ?? 'Asignaturas' }}</span>
              <span class="block text-small text-fg-subtle">{{ resume ? `Última actividad ${relative(resume.when)}` : 'Primera asignatura con temas y laboratorios publicados.' }}</span>
            </span>
            <ArrowRight class="size-5 shrink-0 text-fg-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-fg" aria-hidden="true" />
          </RouterLink>

          <RouterLink v-if="next" :to="next.to" class="mt-2 flex items-center gap-3 rounded-md px-5 py-3 text-ui transition-colors hover:bg-panel" data-testid="next-step">
            <span class="eyebrow shrink-0">Siguiente paso</span>
            <span class="min-w-0 grow line-clamp-2 sm:truncate text-fg-muted"><span class="text-fg">{{ next.todo.text }}</span> · {{ next.topic }}</span>
            <span class="shrink-0 font-mono text-caption text-fg-subtle">{{ next.block.done }}/{{ next.block.total }}</span>
          </RouterLink>
        </section>

        <!-- Laboratorios -->
        <section aria-labelledby="labs-h">
          <div class="mb-3 flex items-baseline justify-between gap-3">
            <h2 id="labs-h" class="text-h2 font-semibold">Laboratorios</h2>
            <RouterLink to="/laboratorios" class="text-small text-fg-muted hover:text-fg">Todos ({{ data.labs.length }})</RouterLink>
          </div>
          <ul class="divided surface overflow-hidden">
            <li v-for="(l, i) in data.labs" :key="l.id">
              <RouterLink :to="`/laboratorios/${l.id}`" class="flex items-center gap-4 px-4 py-3 transition-colors hover:bg-raised">
                <span class="w-6 shrink-0 font-mono text-caption text-fg-subtle">{{ pad2(i + 1) }}</span>
                <span class="min-w-0 grow">
                  <span class="block line-clamp-2 sm:truncate font-medium text-fg">{{ l.title }}</span>
                  <span class="block text-small text-fg-subtle">{{ l.level }} · {{ l.estimatedMinutes }} min · {{ plural(l.activityCount, 'actividad', 'actividades') }}</span>
                </span>
                <StatusBadge :status="l.progress.status" class="shrink-0" />
              </RouterLink>
            </li>
          </ul>
        </section>

        <!-- Asignaturas -->
        <section aria-labelledby="subjects-h">
          <div class="mb-3 flex items-baseline justify-between gap-3">
            <h2 id="subjects-h" class="text-h2 font-semibold">Asignaturas</h2>
            <RouterLink to="/asignaturas" class="text-small text-fg-muted hover:text-fg">Ver unidades</RouterLink>
          </div>
          <ul class="grid grid-cols-[minmax(0,1fr)] gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2">
            <li v-for="s in data.subjects" :key="s.id" class="bg-panel">
              <RouterLink :to="`/asignaturas/${s.id}`" class="flex h-full flex-col gap-3 px-4 py-4 transition-colors hover:bg-raised">
                <span class="flex items-center gap-2.5">
                  <component :is="iconFor(s.icon)" class="size-4 shrink-0" :class="s.topicCount ? 'text-accent' : 'text-fg-subtle'" aria-hidden="true" />
                  <span class="truncate font-medium" :class="s.topicCount ? 'text-fg' : 'text-fg-muted'">{{ s.title }}</span>
                </span>
                <template v-if="s.topicCount">
                  <span class="mt-auto flex items-center justify-between text-small text-fg-subtle">
                    <span>{{ plural(s.topicCount, 'tema', 'temas') }} · {{ s.progress.topicsCompleted }} completados</span>
                    <span class="font-mono text-fg-muted">{{ s.progress.percent }} %</span>
                  </span>
                  <ProgressBar :value="s.progress.percent" :complete="s.progress.completed" :label="`Progreso de ${s.title}`" />
                </template>
                <span v-else class="mt-auto text-small text-fg-subtle">Contenido en preparación</span>
              </RouterLink>
            </li>
          </ul>
        </section>
      </div>

      <aside class="space-y-8">
        <section aria-labelledby="progress-h" class="surface p-5">
          <div class="flex items-baseline justify-between">
            <h2 id="progress-h" class="text-h3 font-semibold">Tu progreso</h2>
            <span class="font-mono text-h2 font-medium text-fg" data-testid="global-percent">{{ data.progress.totals.percent }} %</span>
          </div>
          <ProgressBar class="mt-3" size="md" :value="data.progress.totals.percent" label="Progreso global" />
          <dl class="mt-5 space-y-2.5">
            <div v-for="m in metrics" :key="m.label" class="flex items-baseline justify-between gap-3 text-ui">
              <dt class="text-fg-muted">{{ m.label }}</dt>
              <dd class="font-mono text-fg">{{ m.value }}<span class="text-fg-subtle"> / {{ m.total }}</span></dd>
            </div>
          </dl>
          <RouterLink to="/progreso" class="mt-5 inline-flex items-center gap-1.5 text-small text-fg-muted hover:text-fg">Ver detalle <ArrowRight class="size-3.5" /></RouterLink>
        </section>

        <section aria-labelledby="recent-h">
          <h2 id="recent-h" class="eyebrow mb-3">Actividad reciente</h2>
          <ol v-if="recent.length" class="space-y-3">
            <li v-for="(r, i) in recent" :key="i">
              <RouterLink :to="r.to" class="flex gap-3 rounded-md transition-colors hover:text-fg">
                <span class="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full" :class="r.passed ? 'bg-accent-soft text-accent' : 'bg-warning-soft text-warning'">
                  <Check v-if="r.passed" class="size-3" aria-hidden="true" /><X v-else class="size-3" aria-hidden="true" />
                  <span class="sr-only">{{ r.passed ? 'Superado' : 'No superado' }}</span>
                </span>
                <span class="min-w-0">
                  <span class="block truncate text-ui text-fg">{{ r.title }}</span>
                  <span class="block text-small text-fg-subtle">{{ r.detail }} · {{ relative(r.at) }}</span>
                </span>
              </RouterLink>
            </li>
          </ol>
          <p v-else class="text-small text-fg-subtle">Aún no hay evaluaciones entregadas. Aparecerán aquí al terminar un laboratorio o una evaluación de tema.</p>
        </section>

        <section aria-labelledby="shortcuts-h">
          <h2 id="shortcuts-h" class="eyebrow mb-3">Accesos</h2>
          <ul class="space-y-1">
            <li><RouterLink to="/biblioteca" class="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-ui text-fg-muted hover:bg-panel hover:text-fg"><Library class="size-4 text-fg-subtle" aria-hidden="true" />Biblioteca de conceptos</RouterLink></li>
            <li><RouterLink to="/biblioteca/favoritos" class="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-ui text-fg-muted hover:bg-panel hover:text-fg"><Badge tone="outline" class="px-1">★</Badge>Conceptos favoritos</RouterLink></li>
            <li><RouterLink to="/laboratorios" class="flex items-center gap-2.5 rounded-md px-2 py-1.5 text-ui text-fg-muted hover:bg-panel hover:text-fg"><FlaskConical class="size-4 text-fg-subtle" aria-hidden="true" />Entorno de prácticas</RouterLink></li>
          </ul>
        </section>
      </aside>
    </div>
  </div>
</template>
