<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { ClipboardCheck, Check, X, Play, RotateCcw, History } from '@lucide/vue';
import { api } from '@/api/client';
import type { AssessmentResult, EvaluationStart, EvaluationStatus, TopicProgressDetail } from '@/api/types';
import { toast } from '@/composables/useToast';
import { confirmDialog } from '@/composables/useConfirm';
import { formatDate, inline, plural } from '@/lib/utils';
import { ORIGIN } from '@/lib/origin';
import { initialAnswer, isEmptyAnswer, type Answer } from '@/lib/answers';
import { withdrawnCount, withdrawnNote } from '@/lib/evaluation-notes.mjs';
import AnswerControl from './AnswerControl.vue';
import ScoreRing from '@/components/ScoreRing.vue';
import Button from '@/components/ui/Button.vue';
import Badge from '@/components/ui/Badge.vue';
import LoadingState from '@/components/ui/LoadingState.vue';

/**
 * Evaluación por intentos: cada intento lo genera el servidor a partir del
 * banco de preguntas (muestra y orden distintos). La corrección detallada
 * llega al aprobar o tras `revealAfter` intentos.
 */
const props = defineProps<{
  base: string;
  heading: string;
  /** Para enlazar los puntos débiles a sus temas. */
  subjectId: string;
  showTopic?: boolean;
}>();
const emit = defineEmits<{ progress: [TopicProgressDetail] }>();

const status = ref<EvaluationStatus | null>(null);
const current = ref<EvaluationStart['attempt'] | null>(null);
const answers = reactive<Record<string, Answer>>({});
const result = ref<AssessmentResult | null>(null);
const busy = ref(false);
const top = ref<HTMLElement | null>(null);

async function load() {
  status.value = await api.evaluationStatus(props.base);
  // Un intento a medias se reanuda directamente.
  if (status.value.hasPending) await start();
}
onMounted(() => load().catch((e) => toast((e as Error).message, 'error')));

async function start() {
  busy.value = true;
  try {
    const r = await api.evaluationStart(props.base);
    const { attempt, ...st } = r;
    status.value = st;
    current.value = attempt;
    result.value = null;
    for (const k of Object.keys(answers)) delete answers[k];
  } catch (e) {
    toast((e as Error).message, 'error');
  } finally {
    busy.value = false;
  }
}

async function submit() {
  const at = current.value;
  if (!at) return;
  const payload = Object.fromEntries(at.questions.map((q) => [q.id, answers[q.id] ?? initialAnswer(q)]));
  const unanswered = at.questions.filter((q) => isEmptyAnswer(q, answers[q.id])).length;
  if (unanswered && !(await confirmDialog({
    title: 'Entregar con preguntas sin responder',
    body: [`Hay ${plural(unanswered, 'pregunta', 'preguntas')} sin responder. Contarán como incorrectas.`],
    confirmLabel: 'Entregar igualmente',
  }))) return;
  busy.value = true;
  try {
    result.value = await api.evaluationSubmit(props.base, at.id, payload);
    if (result.value.progress) emit('progress', result.value.progress);
    status.value = await api.evaluationStatus(props.base);
    top.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    toast((err as Error).message, 'error');
  } finally {
    busy.value = false;
  }
}

const resultFor = (id: string) => result.value?.results.find((r) => r.id === id);
const withdrawn = computed(() => (result.value ? withdrawnNote(withdrawnCount(result.value)) : ''));
const remainingToReveal = computed(() => Math.max(0, (status.value?.revealAfter ?? 0) - (status.value?.attempts.length ?? 0)));
</script>

<template>
  <div ref="top" class="max-w-3xl scroll-mt-[calc(var(--topbar-h)+1rem)]" data-testid="evaluation">
    <LoadingState v-if="!status" />
    <template v-else>
      <div class="mb-6 flex flex-wrap items-start justify-between gap-3 border-b border-line pb-5">
        <div>
          <h2 class="text-h2 font-semibold">{{ heading }}</h2>
          <p class="mt-1 text-ui text-fg-muted">
            Cada intento son {{ plural(status.size, 'pregunta', 'preguntas') }} elegidas al azar del banco, con las opciones en otro orden.
            Se supera con un {{ status.passScore }} % o más. La corrección detallada se muestra al aprobar o a partir del intento {{ status.revealAfter }}.
          </p>
        </div>
        <p v-if="status.attempts.length" class="text-small text-fg-subtle" data-testid="evaluation-summary">
          Mejor nota: <strong class="font-mono text-fg">{{ status.best }} %</strong> · primer intento: <span class="font-mono">{{ status.first }} %</span> ·
          {{ plural(status.attempts.length, 'intento', 'intentos') }}
        </p>
      </div>

      <section v-if="result" class="mb-8 rounded-lg border px-5 py-4" :class="result.passed ? 'border-accent/30 bg-accent-soft' : 'border-warning/30 bg-warning-soft'" role="status" data-testid="assessment-result">
        <div class="flex items-center gap-5">
          <ScoreRing :score="result.score" :passed="result.passed" />
          <div>
            <h3 class="text-h3 font-semibold">{{ result.passed ? 'Evaluación superada' : 'Todavía no superada' }}</h3>
            <p class="text-ui text-fg-muted">
              {{ result.correctCount }} de {{ result.total }} respuestas correctas.
              <template v-if="!result.passed">Necesitas un {{ result.passScore }} %.</template>
              <template v-if="!result.revealed"> Verás qué respondías mal; la respuesta correcta y su explicación, al aprobar o {{ remainingToReveal ? `dentro de ${plural(remainingToReveal, 'intento', 'intentos')}` : 'en el próximo intento' }}.</template>
            </p>
            <p v-if="withdrawn" class="mt-1.5 text-small text-fg-muted" data-testid="withdrawn-note">{{ withdrawn }}</p>
          </div>
        </div>
        <div v-if="result.weakPoints.length" class="mt-4 border-t border-line pt-3" data-testid="weak-points">
          <h4 class="eyebrow mb-1.5">Puntos débiles de este intento</h4>
          <ul class="space-y-1 text-small">
            <li v-for="w in result.weakPoints" :key="w.topicId" class="flex flex-wrap items-baseline gap-x-2">
              <RouterLink :to="`/asignaturas/${subjectId}/temas/${w.topicId}`" class="text-fg hover:text-accent">{{ w.topic }}</RouterLink>
              <span class="font-mono text-caption text-fg-subtle">{{ w.wrong }}/{{ w.total }} falladas</span>
              <span v-if="w.ce.length" class="font-mono text-caption text-fg-subtle">· CE {{ w.ce.join(', ') }}</span>
            </li>
          </ul>
        </div>
      </section>

      <div v-if="!current" class="flex flex-wrap items-center gap-3">
        <Button variant="primary" :loading="busy" loading-text="Preparando…" data-testid="evaluation-start" @click="start"><Play aria-hidden="true" />{{ status.attempts.length ? 'Nuevo intento' : 'Empezar la evaluación' }}</Button>
      </div>

      <form v-else class="divided" @submit.prevent="submit">
        <p v-if="!result && !current.questions.length" class="py-5 text-ui text-fg-muted" data-testid="evaluation-empty">
          Las preguntas de este intento se retiraron o cambiaron. Puedes entregarlo igualmente y empezar otro intento.
        </p>
        <fieldset v-for="(q, i) in current.questions" :key="q.id" class="py-5 first:pt-0" :data-q="q.id">
          <legend class="contents">
            <span class="mb-3 flex items-start gap-2 text-body text-fg">
              <span class="font-mono text-small text-fg-subtle">{{ String(i + 1).padStart(2, '0') }}</span>
              <span class="grow"><span v-html="inline(q.prompt)" /><span v-if="showTopic && q.topic" class="mt-0.5 block text-caption text-fg-subtle">{{ q.topic }}</span></span>
              <Badge v-if="q.origin && ORIGIN[q.origin] && !resultFor(q.id)" :tone="ORIGIN[q.origin].tone" :title="ORIGIN[q.origin].title" data-origin>{{ ORIGIN[q.origin].label }}</Badge>
              <Badge v-if="resultFor(q.id)" :tone="resultFor(q.id)!.correct ? 'accent' : 'danger'">
                <Check v-if="resultFor(q.id)!.correct" aria-hidden="true" /><X v-else aria-hidden="true" />{{ resultFor(q.id)!.correct ? 'Correcta' : 'Incorrecta' }}
              </Badge>
            </span>
          </legend>
          <AnswerControl v-model="answers[q.id]" :question="q" :name="`as-${q.id}`" :label="`Respuesta a la pregunta ${i + 1}`" :disabled="Boolean(result)" />
          <div v-if="resultFor(q.id)?.answer !== undefined && !resultFor(q.id)!.correct" class="mt-2.5 text-small text-fg-muted">
            <span class="text-fg-subtle">Respuesta correcta:</span> <span class="text-fg" v-html="inline(resultFor(q.id)!.answer || '')" />
          </div>
          <p v-if="resultFor(q.id)?.explanation" class="mt-1.5 text-small text-fg-muted" v-html="inline(resultFor(q.id)!.explanation!)" />
        </fieldset>
        <div class="flex flex-wrap gap-2 pt-6">
          <Button v-if="!result" type="submit" variant="primary" :loading="busy" loading-text="Corrigiendo…" data-testid="evaluation-submit"><ClipboardCheck aria-hidden="true" />Entregar evaluación</Button>
          <Button v-else variant="primary" :loading="busy" loading-text="Preparando…" data-testid="evaluation-again" @click="start"><RotateCcw aria-hidden="true" />Nuevo intento</Button>
        </div>
      </form>

      <section v-if="status.attempts.length" class="mt-10" aria-labelledby="hist-h">
        <h3 id="hist-h" class="eyebrow mb-2 flex items-center gap-1.5"><History class="size-3.5" aria-hidden="true" />Historial de intentos</h3>
        <ol class="divided text-small" data-testid="evaluation-history">
          <li v-for="(a, i) in [...status.attempts].reverse()" :key="a.at" class="flex items-center justify-between gap-3 py-1.5">
            <span class="text-fg-muted">Intento {{ status.attempts.length - i }} · {{ formatDate(a.at) }}</span>
            <span class="font-mono" :class="a.passed ? 'text-accent' : 'text-fg-muted'">{{ a.score }} %<template v-if="a.total"> ({{ a.correctCount }}/{{ a.total }})</template></span>
          </li>
        </ol>
      </section>
    </template>
  </div>
</template>
