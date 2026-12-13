<script setup lang="ts">
import { evaluationPath } from '@/api/client';
import type { TopicDetail, TopicProgressDetail } from '@/api/types';
import EmptyState from '@/components/ui/EmptyState.vue';
import EvaluationRunner from './EvaluationRunner.vue';

defineProps<{ topic: TopicDetail; progress: TopicProgressDetail }>();
const emit = defineEmits<{ progress: [TopicProgressDetail] }>();
</script>

<template>
  <EmptyState v-if="!topic.assessment" title="Este tema no tiene evaluación." />
  <EvaluationRunner
    v-else :base="evaluationPath.topic(topic.subjectId, topic.id)" heading="Evaluación del tema" :subject-id="topic.subjectId"
    @progress="(p) => emit('progress', p)"
  />
</template>
