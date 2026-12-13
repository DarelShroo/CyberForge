<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { TabsRoot, TabsContent } from 'reka-ui';
import { BookOpen, PencilLine, ClipboardCheck, FlaskConical, Clock } from '@lucide/vue';
import { api } from '@/api/client';
import type { Block, TopicProgressDetail } from '@/api/types';
import { useAsync } from '@/composables/useAsync';
import { usePage } from '@/composables/usePage';
import PageHeader from '@/components/PageHeader.vue';
import TheoryPanel from '@/components/topic/TheoryPanel.vue';
import ExerciseItem from '@/components/topic/ExerciseItem.vue';
import AssessmentPanel from '@/components/topic/AssessmentPanel.vue';
import TopicLabsPanel from '@/components/topic/TopicLabsPanel.vue';
import TabsBar from '@/components/ui/TabsBar.vue';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import ProgressBar from '@/components/ui/ProgressBar.vue';
import LoadingState from '@/components/ui/LoadingState.vue';
import ErrorState from '@/components/ui/ErrorState.vue';

const props = defineProps<{ subjectId: string; topicId: string }>();
const route = useRoute();
const router = useRouter();
const { data: topic, error, loading, reload } = useAsync(() => api.topic(props.subjectId, props.topicId), [() => props.topicId]);
const progress = ref<TopicProgressDetail | null>(null);
watch(topic, (t) => { progress.value = t ? { ...t.progress } : null; }, { immediate: true });

usePage(() => {
  const t = topic.value;
  return {
    title: t?.title,
    crumbs: [
      { label: 'Asignaturas', to: '/asignaturas' },
      { label: t?.subject.title ?? '…', to: `/asignaturas/${props.subjectId}` },
      ...(t?.unit ? [{ label: t.unit.code, to: `/asignaturas/${props.subjectId}?unidad=${t.unit.id}` }] : []),
      { label: t?.title ?? '…' },
    ],
  };
});

const TABS = ['teoria', 'ejercicios', 'evaluacion', 'laboratorio'];
const tab = computed({
  get: () => (route.query.seccion ? 'teoria' : TABS.includes(route.query.tab as string) ? (route.query.tab as string) : 'teoria'),
  set: (value: string) => { void router.replace({ query: { ...route.query, tab: value, seccion: undefined } }); },
});

const BLOCK_TEXT: Record<Block['id'], (b: Block, p: TopicProgressDetail) => string> = {
  theory: (b) => `${b.done}/${b.total}`,
  exercises: (b) => `${b.done}/${b.total}`,
  assessment: (b, p) => (b.done ? `superada (${p.assessmentBest} %)` : p.assessmentBest === null ? 'pendiente' : `no superada (${p.assessmentBest} %)`),
  labs: (b) => `${b.done}/${b.total} · ${b.percent} %`,
};
const BLOCK_TODO: Record<Block['id'], string> = {
  theory: 'marca como leídas todas las secciones',
  exercises: 'resuelve todos los ejercicios',
  assessment: 'supera la evaluación',
  labs: 'supera el laboratorio (todas sus comprobaciones)',
};

const tabs = computed(() => {
  const p = progress.value;
  if (!p || !topic.value) return [];
  return [
    { value: 'teoria', label: 'Teoría', icon: BookOpen, count: `${p.sectionsRead}/${p.sectionsTotal}` },
    { value: 'ejercicios', label: 'Ejercicios', icon: PencilLine, count: `${p.exercisesSolved}/${p.exercisesTotal}` },
    { value: 'evaluacion', label: 'Evaluación', icon: ClipboardCheck, count: p.assessmentPassed ? '✓' : '' },
    { value: 'laboratorio', label: 'Laboratorio', icon: FlaskConical, count: topic.value.labs.length },
  ];
});
const firstUnsolved = computed(() => topic.value?.exercises.findIndex((e) => !progress.value?.exercises[e.id]?.correct) ?? -1);
const setProgress = (p: TopicProgressDetail) => { progress.value = p; };
</script>

<template>
  <LoadingState v-if="loading && !topic" />
  <ErrorState v-else-if="error" :error="error" :retry="reload" />
  <div v-else-if="topic && progress">
    <PageHeader :title="topic.title" :lead="topic.summary">
      <template #eyebrow>
        <template v-if="topic.unit"><span class="text-accent">{{ topic.unit.code }}</span> · {{ topic.unit.title }}</template>
        <template v-else>Tema</template>
      </template>
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2 text-small text-fg-subtle">
        <span>{{ topic.level }}</span>
        <span class="inline-flex items-center gap-1.5"><Clock class="size-3.5" aria-hidden="true" />{{ topic.estimatedMinutes }} min</span>
      </div>
    </PageHeader>

    <section class="mb-8 rounded-lg border border-line bg-panel px-5 py-4" aria-label="Progreso del tema" data-testid="topic-progress">
      <div class="flex flex-wrap items-center gap-x-4 gap-y-2">
        <span class="text-ui font-medium text-fg">Progreso del tema</span>
        <StatusBadge :status="progress.status" />
        <ProgressBar class="min-w-32 grow basis-40" :value="progress.percent" :complete="progress.completed" label="Progreso del tema" />
        <span class="font-mono text-ui text-fg">{{ progress.percent }} %</span>
      </div>
      <ul class="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-small">
        <li v-for="b in progress.blocks" :key="b.id" class="flex items-center gap-1.5" :class="b.percent === 100 ? 'text-accent' : b.percent > 0 ? 'text-fg' : 'text-fg-subtle'">
          <span aria-hidden="true" class="font-mono">{{ b.percent === 100 ? '●' : b.percent > 0 ? '◐' : '○' }}</span>{{ b.label }} <span class="font-mono text-fg-muted">{{ BLOCK_TEXT[b.id](b, progress) }}</span>
        </li>
      </ul>
      <p class="mt-2 text-small text-fg-subtle">
        {{ progress.completed ? 'Has completado todos los bloques obligatorios del tema.' : `Para completar el tema: ${progress.blocks.filter((b) => b.percent < 100).map((b) => BLOCK_TODO[b.id]).join(' · ')}.` }}
      </p>
    </section>

    <TabsRoot v-model="tab" :unmount-on-hide="false">
      <TabsBar label="Partes del tema" :tabs="tabs" />
      <TabsContent value="teoria" class="pt-8 outline-none">
        <TheoryPanel :topic="topic" :progress="progress" @progress="setProgress" @go-to="tab = $event" />
      </TabsContent>
      <TabsContent value="ejercicios" class="pt-8 outline-none">
        <p class="mb-6 max-w-3xl text-ui text-fg-muted">Ejercicios de práctica con corrección automática en el servidor. Los casos prácticos se resuelven cuando todas sus comprobaciones son correctas. La solución se puede consultar al resolver el ejercicio o tras dos intentos.</p>
        <div class="divided max-w-3xl">
          <ExerciseItem
            v-for="(ex, i) in topic.exercises" :key="ex.id" :exercise="ex" :index="i" :subject-id="topic.subjectId" :topic-id="topic.id"
            :progress="progress" :start-open="i === Math.max(0, firstUnsolved)" @progress="setProgress"
          />
        </div>
      </TabsContent>
      <TabsContent value="evaluacion" class="pt-8 outline-none">
        <AssessmentPanel :topic="topic" :progress="progress" @progress="setProgress" />
      </TabsContent>
      <TabsContent value="laboratorio" class="pt-8 outline-none">
        <TopicLabsPanel :labs="topic.labs" />
      </TabsContent>
    </TabsRoot>
  </div>
</template>
