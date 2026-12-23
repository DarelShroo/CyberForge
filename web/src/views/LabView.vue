<script setup lang="ts">
import { computed, nextTick, reactive, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import { Play, RotateCcw, Flag, Clock, Check, X, Server, Laptop } from '@lucide/vue';
import { api } from '@/api/client';
import type { CheckRecord, FinishResult, LabDetail } from '@/api/types';
import { useAsync } from '@/composables/useAsync';
import { usePage } from '@/composables/usePage';
import { toast } from '@/composables/useToast';
import { confirmDialog } from '@/composables/useConfirm';
import { useEnvironment } from '@/composables/useEnvironment';
import { formatDate, plural } from '@/lib/utils';
import { loadLog, saveLog } from '@/lib/console-log';
import ProseContent from '@/components/ProseContent.vue';
import ScoreRing from '@/components/ScoreRing.vue';
import LabActivity from '@/components/lab/LabActivity.vue';
import LabWorkspace from '@/components/lab/LabWorkspace.vue';
import Button from '@/components/ui/Button.vue';
import Badge from '@/components/ui/Badge.vue';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import Collapsible from '@/components/ui/Collapsible.vue';
import LoadingState from '@/components/ui/LoadingState.vue';
import ErrorState from '@/components/ui/ErrorState.vue';

const props = defineProps<{ labId: string }>();
const { data: lab, error, loading, reload } = useAsync(() => api.lab(props.labId), [() => props.labId]);
const env = useEnvironment();

const state = reactive<{ env: LabDetail['environmentStatus'] | null; progress: LabDetail['progress'] | null; details: Record<string, string[]>; marks: Record<string, Record<string, boolean>>; checking: string | null }>({
  env: null, progress: null, details: {}, marks: {}, checking: null,
});
watch(lab, (l) => { if (l) { state.env = l.environmentStatus; state.progress = l.progress; } }, { immediate: true });

usePage(() => ({ title: lab.value?.title, crumbs: [{ label: 'Laboratorios', to: '/laboratorios' }, { label: lab.value?.title ?? '…' }] }));

const ready = computed(() => Boolean(state.env?.ready));
/** Se hace en el equipo del alumno: no hay máquina ni consola aquí. */
const external = computed(() => Boolean(lab.value?.external));
const preparing = ref<'start' | 'reset' | null>(null);
const finishing = ref(false);
const result = ref<FinishResult | null>(null);
const resetSignal = ref(0);
const scenarioOpen = ref(false);
const workspace = ref<InstanceType<typeof LabWorkspace> | null>(null);
const resultsEl = ref<HTMLElement | null>(null);

watch(() => state.progress?.checks, (c) => { scenarioOpen.value = !c || !Object.keys(c).length; }, { immediate: true });

const checks = computed<Record<string, CheckRecord>>(() => state.progress?.checks ?? {});
const passedNow = computed(() => Object.values(checks.value).filter((c) => c.passed).length);
const firstPending = computed(() => lab.value?.activities.findIndex((a) => !checks.value[a.id]?.passed) ?? -1);
const pendingText = computed(() => {
  const l = lab.value;
  if (!l) return '';
  const pending = l.activities.filter((a) => !checks.value[a.id]?.passed);
  if (!pending.length) return 'Todas las actividades están verificadas. Pulsa «Finalizar y evaluar» para registrar el resultado.';
  const unchecked = pending.filter((a) => !checks.value[a.id]).length;
  return `Pendientes: ${pending.map((a) => a.title).join(' · ')}.${unchecked ? ` ${unchecked} sin comprobar todavía.` : ''}`;
});

async function refreshEnv() {
  state.env = (await api.lab(props.labId).catch(() => ({ environmentStatus: { online: false } }))).environmentStatus as LabDetail['environmentStatus'];
}

async function prepare(mode: 'start' | 'reset') {
  if (!lab.value) return;
  preparing.value = mode;
  try {
    const res = mode === 'start' ? await api.startLab(lab.value.id) : await api.resetLab(lab.value.id);
    state.details = {};
    state.marks = {};
    result.value = null;
    if (external.value) {
      // El código personal llega dentro de las instrucciones: hay que volver a pedirlas.
      await reload();
      resetSignal.value++;
      toast(mode === 'start' ? 'Práctica empezada. Ya tienes tu código.' : 'Práctica reiniciada: tu código ha cambiado.');
      return;
    }
    state.env = res.environmentStatus;
    state.progress = res.progress;
    const log = loadLog(lab.value.id);
    log.push({ system: mode === 'start' ? 'Escenario preparado. El servidor está en su estado inicial.' : 'Laboratorio reiniciado: el servidor ha vuelto a su estado inicial.' });
    saveLog(lab.value.id, log);
    resetSignal.value++;
    void env.refresh();
    toast(mode === 'start' ? 'Entorno preparado. ¡Adelante!' : 'Laboratorio reiniciado.');
  } catch (err) {
    toast((err as Error).message, 'error');
  } finally {
    preparing.value = null;
  }
}

async function confirmReset() {
  const ok = await confirmDialog(external.value ? {
    title: 'Reiniciar la práctica',
    body: ['Volverás a la primera fase:'],
    bullets: ['tendrás un código nuevo, así que las capturas anteriores dejan de valer;', 'las fases superadas vuelven a quedar pendientes.'],
    note: 'Tus máquinas y herramientas no se tocan. Se conserva tu historial de evaluaciones.',
    confirmLabel: 'Reiniciar práctica',
    danger: true,
  } : {
    title: 'Reiniciar el laboratorio',
    body: ['El servidor del laboratorio volverá a su estado inicial:'],
    bullets: ['se perderán todos los cambios que has hecho en él;', 'las comprobaciones de esta sesión vuelven a quedar pendientes.'],
    note: 'Se conservan tu historial de evaluaciones y, si ya lo completaste, el laboratorio sigue constando como completado.',
    confirmLabel: 'Reiniciar laboratorio',
    danger: true,
  });
  if (ok) await prepare('reset');
}

async function runCheck(activityId: string) {
  if (!lab.value) return;
  state.checking = activityId;
  try {
    const res = await api.check(lab.value.id, activityId);
    state.progress = res.progress;
    state.details[activityId] = res.details ?? [];
    if (res.passed) toast('¡Medida verificada!');
  } catch (err) {
    toast((err as Error).message, 'error');
    if ((err as { status?: number }).status === 409) await refreshEnv();
  } finally {
    state.checking = null;
  }
}

async function sendEvidence(activityId: string, payload: { fields: Record<string, string>; answers: Record<string, unknown> }) {
  if (!lab.value) return;
  state.checking = activityId;
  try {
    const res = await api.submitEvidence(lab.value.id, activityId, payload);
    state.progress = res.progress;
    state.details[activityId] = res.details ?? [];
    state.marks[activityId] = Object.fromEntries(res.questions.map((q) => [q.id, q.correct]));
    if (res.passed) toast('¡Fase superada!');
  } catch (err) {
    toast((err as Error).message, 'error');
  } finally {
    state.checking = null;
  }
}

async function finish() {
  if (!lab.value) return;
  const ok = await confirmDialog({
    title: 'Finalizar y evaluar',
    body: [external.value
      ? 'Se registrará un intento con el resultado de las evidencias que has entregado. La práctica solo se completa si todas las fases están superadas.'
      : 'Se verificarán todas las actividades sobre el estado actual del servidor y se registrará un intento. El laboratorio solo se completa si todas se superan a la vez.'],
    confirmLabel: 'Evaluar ahora',
  });
  if (!ok) return;
  finishing.value = true;
  try {
    const res = await api.finishLab(lab.value.id);
    state.progress = res.progress;
    result.value = res;
    await nextTick();
    resultsEl.value?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  } catch (err) {
    toast((err as Error).message, 'error');
  } finally {
    finishing.value = false;
  }
}

const envFacts = computed(() => {
  const e = lab.value?.environment;
  if (!e) return [];
  if (external.value) return [
    { k: 'Equipos', v: e.os },
    { k: 'Usuario', v: e.user },
    { k: 'Fases', v: `${lab.value!.activities.length} (todas obligatorias)` },
    ...(e.network ? [{ k: 'Red', v: e.network }] : []),
    ...(e.resources ? [{ k: 'Requisitos', v: e.resources }] : []),
    ...(e.notAvailable ? [{ k: 'Límites', v: e.notAvailable }] : []),
  ];
  return [
    { k: 'Equipo', v: e.hostname, mono: true },
    { k: 'Sistema', v: e.os },
    { k: 'Usuario', v: e.user, mono: true },
    { k: 'Actividades', v: `${lab.value!.activities.length} (todas obligatorias)` },
    ...(e.network ? [{ k: 'Red', v: e.network }] : []),
    ...(e.resources ? [{ k: 'Recursos', v: e.resources }] : []),
    ...(e.notAvailable ? [{ k: 'No disponible', v: e.notAvailable }] : []),
  ];
});
</script>

<template>
  <LoadingState v-if="loading && !lab" />
  <ErrorState v-else-if="error" :error="error" :retry="reload" />
  <div v-else-if="lab && state.progress && state.env">
    <!-- Cabecera -->
    <header class="mb-8 flex flex-wrap items-start justify-between gap-4">
      <div class="min-w-0 max-w-3xl">
        <p class="eyebrow mb-2">Laboratorio · <RouterLink :to="`/asignaturas/${lab.subjectId}/temas/${lab.topicId}?tab=laboratorio`" class="hover:text-fg">tema asociado</RouterLink></p>
        <h1 class="text-h1 font-semibold tracking-tight">{{ lab.title }}</h1>
        <p class="mt-2 text-body text-fg-muted">{{ lab.summary }}</p>
        <div class="mt-3 flex flex-wrap items-center gap-2 text-small">
          <Badge tone="outline">{{ lab.level }}</Badge>
          <Badge tone="outline"><Clock aria-hidden="true" />{{ lab.estimatedMinutes }} min</Badge>
          <Badge v-if="external" tone="accent" data-testid="external-badge"><Laptop aria-hidden="true" />En tu equipo, con herramientas reales</Badge>
          <Badge v-else :tone="state.env.online ? (ready ? 'accent' : 'warning') : 'danger'" data-testid="env-badge">
            <span aria-hidden="true">{{ state.env.online ? (ready ? '●' : '○') : '×' }}</span>{{ state.env.online ? (ready ? 'Entorno preparado' : 'Entorno sin preparar') : 'Entorno no disponible' }}
          </Badge>
          <StatusBadge :status="state.progress.status" :label="state.progress.status === 'completed' ? `Completado${state.progress.completedAt ? ` el ${formatDate(state.progress.completedAt)}` : ''}` : undefined" />
          <span v-if="state.progress.bestScore !== null" class="text-fg-subtle">Mejor evaluación: <span class="font-mono text-fg-muted">{{ state.progress.bestScore }} %</span> · {{ plural(state.progress.attempts, 'intento', 'intentos') }}</span>
        </div>
      </div>
      <div v-if="ready" class="flex shrink-0 flex-wrap gap-2">
        <Button :loading="preparing === 'reset'" loading-text="Reiniciando…" @click="confirmReset"><RotateCcw aria-hidden="true" />{{ external ? 'Reiniciar práctica' : 'Reiniciar laboratorio' }}</Button>
        <Button variant="primary" :loading="finishing" loading-text="Evaluando…" @click="finish"><Flag aria-hidden="true" />Finalizar y evaluar</Button>
      </div>
    </header>

    <!-- Sin preparar: escenario + ficha del entorno -->
    <div v-if="!ready" class="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[minmax(0,1fr)_21rem]">
      <section aria-labelledby="scenario-h">
        <h2 id="scenario-h" class="eyebrow mb-4">Escenario</h2>
        <ProseContent :html="lab.scenarioHtml" />
      </section>
      <aside class="space-y-4 lg:sticky lg:top-[calc(var(--topbar-h)+1.5rem)] lg:self-start">
        <section class="overflow-hidden rounded-lg border border-line-strong bg-panel" aria-labelledby="env-h">
          <div class="flex items-center gap-2 border-b border-line bg-term px-4 py-2.5">
            <Server class="size-4 text-accent" aria-hidden="true" /><h2 id="env-h" class="font-mono text-small text-fg">{{ external ? 'Qué necesitas en tu equipo' : 'Entorno de prácticas' }}</h2>
          </div>
          <dl class="divided px-4 text-small">
            <div v-for="f in envFacts" :key="f.k" class="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 py-2.5">
              <dt class="text-fg-subtle">{{ f.k }}</dt><dd :class="f.mono ? 'font-mono text-fg' : 'text-fg-muted'">{{ f.v }}</dd>
            </div>
            <div v-if="lab.environment.software?.length" class="grid grid-cols-[6.5rem_minmax(0,1fr)] gap-3 py-2.5">
              <dt class="text-fg-subtle">Software</dt>
              <dd><ul class="space-y-1 text-fg-muted"><li v-for="s in lab.environment.software" :key="s">{{ s }}</li></ul></dd>
            </div>
          </dl>
          <p v-if="lab.environment.platform" class="border-t border-line px-4 py-3 text-caption text-fg-subtle">{{ lab.environment.platform }}</p>
          <div class="border-t border-line px-4 py-4">
            <template v-if="state.env.online">
              <Button variant="primary" class="w-full" :loading="preparing === 'start'" :loading-text="external ? 'Un momento…' : 'Preparando el servidor…'" data-action="start" @click="prepare('start')">
                <Play aria-hidden="true" />{{ external ? 'Empezar la práctica' : state.progress.started ? 'Preparar el entorno y continuar' : 'Iniciar laboratorio' }}
              </Button>
              <p class="mt-3 text-caption text-fg-subtle">
                {{ external ? 'Trabajas con tus propias máquinas y entregas aquí las evidencias de cada fase. Al empezar recibes un código personal que incluirás en tus capturas.' : state.progress.started
                  ? 'Tu sesión anterior de este laboratorio ya no existe (el entorno se reinició, se recreó el contenedor o se usó otro laboratorio). Al prepararlo, el servidor vuelve a su estado inicial y tendrás que repetir las comprobaciones; tu historial de intentos se conserva.'
                  : 'Se preparará un servidor Linux real con el estado inicial del escenario.' }}
              </p>
            </template>
            <p v-else role="alert" class="text-small text-danger">El contenedor del laboratorio no responde. Comprueba que está en marcha con <code class="tech">docker compose ps</code>.</p>
          </div>
        </section>
        <section v-if="state.progress.lastAttempt" class="rounded-lg border border-line px-4 py-3 text-small">
          <h2 class="eyebrow mb-1">Último intento</h2>
          <p class="text-fg-muted">{{ formatDate(state.progress.lastAttempt.finishedAt) }} · <span class="font-mono">{{ state.progress.lastAttempt.score }} %</span> · {{ state.progress.lastAttempt.passed ? 'superado' : 'no superado' }}</p>
        </section>
      </aside>
    </div>

    <!-- Preparado: procedimiento + espacio de trabajo -->
    <template v-else>
      <section v-if="result" ref="resultsEl" class="mb-8 scroll-mt-[calc(var(--topbar-h)+1rem)] rounded-lg border px-5 py-5" :class="result.passed ? 'border-accent/30 bg-accent-soft' : 'border-warning/30 bg-warning-soft'" aria-labelledby="result-h" data-testid="lab-results">
        <div class="flex flex-wrap items-center gap-5">
          <ScoreRing :score="result.score" :passed="result.passed" />
          <div class="min-w-0 grow">
            <p class="eyebrow">Evaluación final</p>
            <h2 id="result-h" class="text-h2 font-semibold">{{ result.passed ? 'Laboratorio superado' : 'Laboratorio no superado todavía' }}</h2>
            <p class="text-ui text-fg-muted">{{ result.passedCount }} de {{ result.total }} {{ external ? 'fases superadas' : 'medidas verificadas' }}. {{ result.passed ? 'Todas las comprobaciones obligatorias se han superado a la vez: laboratorio completado.' : 'Todas las comprobaciones son obligatorias: corrige lo pendiente y vuelve a evaluar.' }}</p>
          </div>
        </div>
        <ul class="mt-5 space-y-2.5">
          <li v-for="r in result.results" :key="r.activityId" class="flex gap-3 text-ui">
            <Check v-if="r.passed" class="mt-0.5 size-4 shrink-0 text-accent" aria-label="Superada" /><X v-else class="mt-0.5 size-4 shrink-0 text-danger" aria-label="No superada" />
            <span><strong class="font-medium text-fg">{{ r.title }}</strong><span class="block text-small text-fg-muted">{{ r.message }}</span></span>
          </li>
        </ul>
        <div v-if="result.passed && lab.conclusionHtml" class="mt-6 border-t border-line-strong pt-5">
          <h3 class="eyebrow mb-3">Conclusiones</h3>
          <ProseContent :html="lab.conclusionHtml" />
        </div>
      </section>

      <div class="grid grid-cols-[minmax(0,1fr)] gap-6" :class="external ? 'max-w-4xl' : 'xl:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)]'">
        <div class="min-w-0 space-y-6">
          <Collapsible v-model:open="scenarioOpen" class="rounded-lg border border-line" trigger-class="px-4 py-3 hover:bg-panel rounded-lg">
            <template #trigger><span class="font-medium text-fg">Escenario</span><span class="text-small text-fg-subtle">Contexto, objetivo y entorno</span></template>
            <div class="border-t border-line px-4 py-4"><ProseContent :html="lab.scenarioHtml" /></div>
          </Collapsible>

          <section v-if="external" class="rounded-lg border border-accent/30 bg-accent-soft px-4 py-3 text-ui text-fg" aria-labelledby="code-h">
            <h2 id="code-h" class="eyebrow mb-1">Tu código para esta práctica</h2>
            <p><code class="tech" data-testid="evidence-code">{{ lab.evidenceCode }}</code> · Inclúyelo en las capturas que lo pidan: demuestra que las has hecho tú y ahora. Las órdenes propuestas ya lo llevan.</p>
          </section>

          <section aria-labelledby="procedure-h">
            <div class="mb-2 flex flex-wrap items-baseline justify-between gap-2">
              <h2 id="procedure-h" class="text-h2 font-semibold">Procedimiento</h2>
              <span class="font-mono text-small text-fg-muted" data-testid="activity-count">{{ passedNow }} de {{ lab.activities.length }} verificadas en esta sesión</span>
            </div>
            <p class="mb-4 text-small text-fg-subtle" data-testid="pending-hint">{{ pendingText }}</p>
            <div class="divided overflow-hidden rounded-lg border border-line bg-panel">
              <LabActivity
                v-for="(a, i) in lab.activities" :key="a.id + resetSignal" :activity="a" :index="i" :check="checks[a.id]" :details="state.details[a.id]"
                :checking="state.checking === a.id" :start-open="i === firstPending" :locked="external && firstPending !== -1 && i > firstPending" :max-evidence="lab.maxEvidenceLength" :marks="state.marks[a.id]"
                @check="runCheck(a.id)" @evidence="sendEvidence(a.id, $event)" @insert="workspace?.insert($event)"
              />
            </div>
          </section>
        </div>

        <div v-if="!external" class="h-[min(78vh,720px)] min-h-[440px] xl:sticky xl:top-[calc(var(--topbar-h)+1.25rem)]">
          <LabWorkspace ref="workspace" :lab="lab" :reset-signal="resetSignal" @unready="refreshEnv" />
        </div>
      </div>
    </template>
  </div>
</template>
