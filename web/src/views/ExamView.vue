<script setup lang="ts">
import { computed } from 'vue';
import { evaluationPath } from '@/api/client';
import { api } from '@/api/client';
import { useAsync } from '@/composables/useAsync';
import { usePage } from '@/composables/usePage';
import PageHeader from '@/components/PageHeader.vue';
import LoadingState from '@/components/ui/LoadingState.vue';
import ErrorState from '@/components/ui/ErrorState.vue';
import EvaluationRunner from '@/components/topic/EvaluationRunner.vue';

/** Examen de una unidad (?unidad=<id>) o de toda la asignatura (prueba integradora). */
const props = defineProps<{ subjectId: string; unitId?: string }>();
const { data: s, loading, error, reload } = useAsync(() => api.subject(props.subjectId));
const unit = computed(() => (props.unitId ? s.value?.units.find((u) => u.id === props.unitId) ?? null : null));
const base = computed(() => (props.unitId ? evaluationPath.unit(props.subjectId, props.unitId) : evaluationPath.subject(props.subjectId)));
const title = computed(() => (unit.value ? `Examen de ${unit.value.code}` : 'Prueba integradora de la asignatura'));

usePage(() => ({
  title: title.value,
  crumbs: [
    { label: 'Asignaturas', to: '/asignaturas' },
    { label: s.value?.title ?? '…', to: `/asignaturas/${props.subjectId}` },
    { label: unit.value ? unit.value.code : 'Prueba integradora' },
  ],
}));
</script>

<template>
  <LoadingState v-if="loading && !s" />
  <ErrorState v-else-if="error" :error="error" :retry="reload" />
  <div v-else-if="s">
    <PageHeader
      eyebrow="Evaluación" :title="unit ? `${unit.code} · ${unit.title}` : s.title"
      :lead="unit
        ? 'Preguntas de todos los temas de la unidad, repartidas entre ellos. Mide si has consolidado la unidad completa.'
        : 'Prueba integradora: preguntas de todas las unidades publicadas de la asignatura, repartidas entre sus temas.'"
    />
    <EvaluationRunner :base="base" :heading="title" :subject-id="subjectId" show-topic />
  </div>
</template>
