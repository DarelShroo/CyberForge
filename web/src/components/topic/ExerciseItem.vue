<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { Check, X, Lightbulb, Target } from '@lucide/vue';
import { api } from '@/api/client';
import type { CaseExercise, Exercise, ExerciseSolution, Question, TopicProgressDetail } from '@/api/types';
import { toast } from '@/composables/useToast';
import { confirmDialog } from '@/composables/useConfirm';
import { inline, plural } from '@/lib/utils';
import { initialAnswer, isEmptyAnswer, type Answer } from '@/lib/answers';
import AnswerControl from './AnswerControl.vue';
import ExerciseHeader from './ExerciseHeader.vue';
import ProseContent from '@/components/ProseContent.vue';
import Button from '@/components/ui/Button.vue';
import Badge from '@/components/ui/Badge.vue';
import Collapsible from '@/components/ui/Collapsible.vue';

const props = defineProps<{ exercise: Exercise; index: number; subjectId: string; topicId: string; progress: TopicProgressDetail; startOpen: boolean }>();
const emit = defineEmits<{ progress: [TopicProgressDetail] }>();

const isCase = (e: Exercise): e is CaseExercise => e.type === 'case';
const record = computed(() => props.progress.exercises[props.exercise.id]);
const answer = ref<Answer>(isCase(props.exercise) ? undefined : initialAnswer(props.exercise));
const subAnswers = reactive<Record<string, Answer>>({});
const subMarks = reactive<Record<string, boolean>>({});
const feedback = ref<{ ok: boolean; html: string } | null>(null);
const solution = ref<ExerciseSolution | null>(null);
const showHint = ref(false);
const solutionAvailable = ref(Boolean(record.value?.correct || (record.value?.attempts ?? 0) >= 2));
const checking = ref(false);
const loadingSolution = ref(false);
const open = ref(props.startOpen);

const empty = (q: Question, a: Answer) => isEmptyAnswer(q, a);

/** Cambiar una respuesta invalida el veredicto anterior: ya no se refiere a lo que se ve. */
function edited(subId?: string) {
  feedback.value = null;
  if (subId) delete subMarks[subId];
}

async function submit() {
  const ex = props.exercise;
  let payload: unknown;
  if (isCase(ex)) {
    payload = Object.fromEntries(ex.questions.map((q) => [q.id, subAnswers[q.id] ?? initialAnswer(q)]));
    if (ex.questions.some((q) => empty(q, subAnswers[q.id]))) return toast('Responde todas las comprobaciones del caso antes de enviarlo.');
  } else {
    payload = answer.value;
    if (empty(ex, answer.value)) return toast('Responde antes de comprobar.');
  }
  checking.value = true;
  try {
    const res = await api.answerExercise(props.subjectId, props.topicId, ex.id, payload);
    for (const r of res.results ?? []) subMarks[r.id] = r.correct;
    const wrong = res.results ? res.results.filter((r) => !r.correct).length : 0;
    feedback.value = res.correct
      ? { ok: true, html: `<strong>¡Correcto!</strong> ${inline(res.explanation || (isCase(ex) ? 'Has superado todas las comprobaciones del caso. Compara tu razonamiento con la solución propuesta.' : ''))}` }
      : { ok: false, html: `<strong>${isCase(ex) ? `${plural(wrong, 'comprobación incorrecta', 'comprobaciones incorrectas')}.` : 'No es correcto.'}</strong> Revisa la teoría${ex.hint ? ' o consulta la pista' : ''} y vuelve a intentarlo (intento ${res.attempts}).` };
    if (res.solutionAvailable) solutionAvailable.value = true;
    emit('progress', res.progress);
  } catch (err) {
    toast((err as Error).message, 'error');
  } finally {
    checking.value = false;
  }
}

async function viewSolution() {
  if (!record.value?.correct) {
    const ok = await confirmDialog({
      title: 'Consultar la solución',
      body: ['Todavía no has resuelto este ejercicio. Si consultas la solución quedará registrado; el ejercicio seguirá pendiente hasta que respondas correctamente.'],
      confirmLabel: 'Ver solución',
    });
    if (!ok) return;
  }
  loadingSolution.value = true;
  try {
    solution.value = await api.exerciseSolution(props.subjectId, props.topicId, props.exercise.id);
    emit('progress', solution.value.progress);
  } catch (err) {
    toast((err as Error).message, 'error');
  } finally {
    loadingSolution.value = false;
  }
}

const caseBlocks = computed(() => {
  const ex = props.exercise;
  if (!isCase(ex)) return [];
  return [
    { title: 'Contexto', html: ex.contextHtml },
    { title: 'Instrucciones', html: ex.instructionsHtml },
    { title: 'Datos y recursos', html: ex.resourcesHtml },
    { title: 'Resultado esperado', html: ex.expectedHtml },
  ].filter((b) => b.html);
});
</script>

<template>
  <article class="py-6 first:pt-0" :data-q="exercise.id" :aria-labelledby="`q-${exercise.id}`">
    <Collapsible v-if="isCase(exercise)" v-model:open="open" trigger-class="items-start">
      <template #trigger><ExerciseHeader :exercise="exercise" :index="index" :record="record" /></template>
      <!-- Caso práctico -->
      <div v-if="isCase(exercise)" class="mt-4 space-y-5 border-l border-line-strong pl-5">
        <p v-if="exercise.objective" class="flex gap-2.5 text-ui text-fg-muted"><Target class="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" /><span><strong class="text-fg">Objetivo:</strong> <span v-html="inline(exercise.objective)" /></span></p>
        <section v-for="b in caseBlocks" :key="b.title">
          <h4 class="eyebrow mb-2">{{ b.title }}</h4>
          <ProseContent :html="b.html!" />
        </section>
        <section v-if="exercise.criteria.length">
          <h4 class="eyebrow mb-2">Criterios de evaluación</h4>
          <ul class="list-disc space-y-1 pl-5 text-ui text-fg-muted"><li v-for="c in exercise.criteria" :key="c" v-html="inline(c)" /></ul>
        </section>
        <section>
          <h4 class="eyebrow mb-3">Comprobación</h4>
          <div class="space-y-5">
            <div v-for="(sub, j) in exercise.questions" :key="sub.id" :data-sub="sub.id">
              <p class="mb-2 flex items-start gap-2 text-ui text-fg">
                <span class="font-mono text-fg-subtle">{{ j + 1 }}.</span><span v-html="inline(sub.prompt)" />
                <Badge v-if="sub.id in subMarks" :tone="subMarks[sub.id] ? 'accent' : 'danger'" class="ml-auto">
                  <Check v-if="subMarks[sub.id]" aria-hidden="true" /><X v-else aria-hidden="true" />{{ subMarks[sub.id] ? 'Correcta' : 'Incorrecta' }}
                </Badge>
              </p>
              <AnswerControl v-model="subAnswers[sub.id]" :question="sub" :name="`ex-${exercise.id}-${sub.id}`" :label="`Respuesta a la comprobación ${j + 1}`" @update:model-value="edited(sub.id)" @submit="submit" />
            </div>
          </div>
        </section>
      </div>
    </Collapsible>
    <ExerciseHeader v-else :exercise="exercise" :index="index" :record="record" />

    <!-- Ejercicio simple -->
    <div v-if="!isCase(exercise)" class="mt-3">
      <AnswerControl v-model="answer" :question="exercise" :name="`ex-${exercise.id}`" :label="`Respuesta al ejercicio ${index + 1}`" @update:model-value="edited()" @submit="submit" />
    </div>

    <div v-if="!isCase(exercise) || open" class="mt-4 flex flex-wrap gap-2" :class="isCase(exercise) && 'pl-5'">
      <Button variant="primary" size="sm" :loading="checking" loading-text="Comprobando…" @click="submit">Comprobar</Button>
      <Button v-if="exercise.hint" variant="ghost" size="sm" :aria-expanded="showHint" @click="showHint = !showHint"><Lightbulb aria-hidden="true" />Pista</Button>
      <Button v-if="solutionAvailable" variant="ghost" size="sm" :loading="loadingSolution" loading-text="Cargando…" @click="viewSolution">Ver solución</Button>
    </div>

    <div :class="isCase(exercise) && 'pl-5'">
      <p v-if="showHint && exercise.hint" class="mt-3 flex gap-2.5 rounded-md border border-warning/25 bg-warning-soft px-3.5 py-2.5 text-ui text-fg">
        <Lightbulb class="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" /><span v-html="inline(exercise.hint)" />
      </p>
      <div v-if="feedback" role="status" class="mt-3 flex gap-2.5 rounded-md border px-3.5 py-2.5 text-ui" :class="feedback.ok ? 'border-accent/30 bg-accent-soft' : 'border-danger/30 bg-danger-soft'">
        <Check v-if="feedback.ok" class="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" /><X v-else class="mt-0.5 size-4 shrink-0 text-danger" aria-hidden="true" />
        <span class="text-fg" v-html="feedback.html" />
      </div>
      <section v-if="solution" class="mt-3 rounded-md border border-line-strong bg-panel px-4 py-3.5" aria-label="Solución">
        <h4 class="mb-2 flex items-center gap-2 text-ui font-semibold text-fg"><Lightbulb class="size-4 text-accent" aria-hidden="true" />{{ 'solutionHtml' in solution ? 'Solución propuesta' : 'Solución' }}</h4>
        <template v-if="'solutionHtml' in solution">
          <ProseContent :html="solution.solutionHtml" />
          <ol class="mt-3 list-decimal space-y-2 pl-5 text-small text-fg-muted">
            <li v-for="x in solution.questions" :key="x.id">
              <strong class="text-fg" v-html="inline(isCase(exercise) ? exercise.questions.find((y) => y.id === x.id)?.prompt ?? x.id : x.id)" />
              <template v-if="x.answer"><br />Respuesta: <code class="tech">{{ x.answer }}</code></template>
              <template v-if="x.explanation"><br /><span v-html="inline(x.explanation)" /></template>
            </li>
          </ol>
        </template>
        <template v-else>
          <p v-if="solution.answer" class="text-ui text-fg"><strong>Respuesta:</strong> <span v-html="inline(solution.answer)" /></p>
          <p v-if="solution.explanation" class="mt-1.5 text-ui text-fg-muted" v-html="inline(solution.explanation)" />
        </template>
      </section>
    </div>
  </article>
</template>
