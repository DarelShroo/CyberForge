<script setup lang="ts">
import { computed, ref } from 'vue';
import { RouterLink } from 'vue-router';
import { Check, X, RotateCcw, Trash2, CornerDownRight } from '@lucide/vue';
import { api, ApiError } from '@/api/client';
import { useAsync } from '@/composables/useAsync';
import { usePage } from '@/composables/usePage';
import { confirmDialog, type ConfirmRequest } from '@/composables/useConfirm';
import { toast } from '@/composables/useToast';
import { clearConsoleLogs } from '@/lib/console-log';
import { formatDate, plural } from '@/lib/utils';
import PageHeader from '@/components/PageHeader.vue';
import ProgressBar from '@/components/ui/ProgressBar.vue';
import StatusBadge from '@/components/ui/StatusBadge.vue';
import Badge from '@/components/ui/Badge.vue';
import Button from '@/components/ui/Button.vue';
import Collapsible from '@/components/ui/Collapsible.vue';
import LoadingState from '@/components/ui/LoadingState.vue';
import ErrorState from '@/components/ui/ErrorState.vue';

usePage({ title: 'Progreso', crumbs: [{ label: 'Progreso' }] });
const { data: p, error, loading, reload } = useAsync(() => api.progress());

const topicTitles = computed(() => Object.fromEntries((p.value?.subjects ?? []).flatMap((s) => s.topics.map((t) => [`${s.id}/${t.id}`, t.title]))));
const labAttempts = computed(() => (p.value?.labs ?? [])
  .flatMap((l) => l.attempts.map((a) => ({ ...a, title: l.title, labId: l.id })))
  .sort((a, b) => b.finishedAt.localeCompare(a.finishedAt)));
const assessmentAttempts = computed(() => (p.value?.assessments ?? [])
  .flatMap((a) => a.attempts.map((x) => ({ ...x, key: a.key })))
  .filter((a) => topicTitles.value[a.key])
  .sort((a, b) => b.at.localeCompare(a.at)));
const subjectsWithProgress = computed(() => (p.value?.subjects ?? []).filter((s) => s.progress.visited || (s.progress.status !== 'not-started' && s.progress.status !== 'unavailable')));
const labsWithProgress = computed(() => (p.value?.labs ?? []).filter((l) => l.progress.started || l.attempts.length));

const metrics = computed(() => {
  const t = p.value?.totals;
  if (!t) return [];
  return [
    { label: 'Asignaturas iniciadas', value: t.subjectsStarted, total: t.subjectsAvailable },
    { label: 'Temas completados', value: t.topicsCompleted, total: t.topicsTotal },
    { label: 'Ejercicios resueltos', value: t.exercisesSolved, total: t.exercisesTotal },
    { label: 'Laboratorios completados', value: t.labsCompleted, total: t.labsTotal },
  ];
});

type Scope = 'all' | 'subject' | 'lab';
const RESET_TEXT: Record<Scope, (title: string) => Omit<ConfirmRequest, 'confirmLabel' | 'danger'>> = {
  lab: (title) => ({
    title: `Reiniciar el progreso de «${title}»`,
    body: ['Se borrará de forma permanente:'],
    bullets: ['el estado del laboratorio (iniciado / completado);', 'las comprobaciones verificadas;', 'el historial de evaluaciones finales y reinicios.'],
    note: 'Si el entorno tiene este laboratorio cargado, el servidor de prácticas volverá también a su estado inicial. No se modifica el contenido educativo ni el progreso de otros temas o laboratorios.',
  }),
  subject: (title) => ({
    title: `Reiniciar el progreso de «${title}»`,
    body: ['Se borrará de forma permanente todo lo registrado en esta asignatura:'],
    bullets: ['las visitas a la asignatura y a sus temas;', 'las secciones de teoría marcadas como leídas;', 'los ejercicios resueltos y sus intentos;', 'las evaluaciones y sus notas;', 'el progreso de sus laboratorios (y el entorno vuelve a su estado inicial si tenía uno cargado).'],
    note: 'El resto de asignaturas y el contenido educativo no se modifican.',
  }),
  all: () => ({
    title: 'Reiniciar todo el progreso',
    body: [
      'Se borrará todo tu progreso de aprendizaje: visitas, teoría leída, ejercicios, evaluaciones y laboratorios. Tu perfil empezará de nuevo en 0 %.',
      'El entorno de prácticas volverá a su estado inicial si tiene un laboratorio cargado.',
    ],
    note: 'No se borra el contenido educativo, la configuración de CyberForge ni tus conceptos favoritos de la biblioteca. Esta acción no se puede deshacer.',
  }),
};

const busy = ref<string | null>(null);
async function reset(scope: Scope, id?: string, title = '') {
  const ok = await confirmDialog({ ...RESET_TEXT[scope](title), confirmLabel: 'Reiniciar definitivamente', danger: true });
  if (!ok) return;
  busy.value = `${scope}:${id ?? ''}`;
  try {
    const res = await api.resetProgress(scope, id);
    // El historial de la consola vive en el navegador: se borra con el resto.
    clearConsoleLogs((p.value?.labs ?? []).filter((l) => scope === 'all' || (scope === 'lab' ? l.id === id : l.subjectId === id)).map((l) => l.id));
    toast(`Progreso reiniciado${res.environmentRestored ? '. El entorno de prácticas ha vuelto a su estado inicial.' : '.'}`);
    await reload();
  } catch (err) {
    toast(err instanceof ApiError ? err.message : 'No se pudo reiniciar el progreso.', 'error');
  } finally {
    busy.value = null;
  }
}
</script>

<template>
  <div>
    <PageHeader eyebrow="Seguimiento" title="Tu progreso" lead="Solo cuenta lo que has hecho de verdad: secciones marcadas como leídas, ejercicios resueltos, evaluaciones superadas y laboratorios verificados. Se guarda en el servidor y se conserva al recargar o reiniciar los contenedores.">
      <p v-if="p" class="text-small text-fg-subtle">{{ p.profile.name }} · creado el {{ formatDate(p.profile.createdAt) }}<template v-if="p.lastActivity"> · última actividad: {{ formatDate(p.lastActivity.at) }}</template></p>
    </PageHeader>
    <LoadingState v-if="loading && !p" />
    <ErrorState v-else-if="error" :error="error" :retry="reload" />
    <template v-else-if="p">
      <section aria-labelledby="global-h" class="surface mb-10 grid grid-cols-[minmax(0,1fr)] gap-6 p-5 md:grid-cols-[16rem_1fr] md:items-center">
        <div>
          <h2 id="global-h" class="eyebrow">Progreso global</h2>
          <p class="mt-1 font-mono text-display font-medium tabular-nums text-fg" data-testid="progress-percent">{{ p.totals.percent }}<span class="text-h2 text-fg-subtle">%</span></p>
          <ProgressBar :value="p.totals.percent" label="Progreso global" size="md" class="mt-2" />
          <p class="mt-2 text-caption text-fg-subtle" data-testid="progress-basis">Sobre todo el ciclo: las seis asignaturas ponderadas por sus horas (RD 479/2020); lo aún no publicado cuenta como pendiente. Sobre lo publicado: <span class="font-mono text-fg-muted">{{ p.totals.publishedPercent }} %</span>.</p>
        </div>
        <dl class="grid grid-cols-2 gap-px overflow-hidden rounded-md border border-line bg-line lg:grid-cols-4">
          <div v-for="m in metrics" :key="m.label" class="bg-panel px-4 py-3">
            <dt class="text-caption text-fg-subtle">{{ m.label }}</dt>
            <dd class="mt-1 font-mono text-h2 tabular-nums text-fg">{{ m.value }}<span class="text-ui text-fg-subtle"> / {{ m.total }}</span></dd>
          </div>
        </dl>
      </section>

      <section aria-labelledby="subjects-h" class="mb-10">
        <h2 id="subjects-h" class="mb-3 text-h2 font-semibold">Asignaturas y temas</h2>
        <div class="table-scroll surface">
          <table class="data-table" data-testid="subjects-table">
            <thead>
              <tr><th scope="col">Asignatura / tema</th><th scope="col">Estado</th><th scope="col">Teoría</th><th scope="col">Ejercicios</th><th scope="col">Evaluación</th><th scope="col">Lab.</th><th scope="col" class="w-36">Progreso</th></tr>
            </thead>
            <tbody>
              <template v-for="s in p.subjects" :key="s.id">
                <tr class="subject-row">
                  <th scope="row"><RouterLink :to="`/asignaturas/${s.id}`" class="font-semibold text-fg hover:text-accent">{{ s.title }}</RouterLink><span v-if="s.progress.visited" class="block text-caption font-normal text-fg-subtle">Consultada</span></th>
                  <td><StatusBadge :status="s.progress.status" /></td>
                  <td colspan="4" class="text-small text-fg-subtle">{{ s.topics.length ? `${s.progress.topicsCompleted} de ${plural(s.topics.length, 'tema completado', 'temas completados')} · ${s.progress.unitsAvailable} de ${s.progress.unitsTotal} unidades publicadas · ${s.progress.publishedPercent} % de lo publicado` : 'Sin temas publicados' }}</td>
                  <td class="text-right font-mono text-caption tabular-nums text-fg">{{ s.progress.percent === null ? '—' : `${s.progress.percent}%` }}</td>
                </tr>
                <tr v-for="t in s.topics" :key="t.id">
                  <th scope="row" class="font-normal">
                    <span class="flex items-start gap-1.5 pl-2"><CornerDownRight class="mt-0.5 size-3.5 shrink-0 text-fg-subtle" aria-hidden="true" />
                      <span><RouterLink :to="`/asignaturas/${s.id}/temas/${t.id}`" class="text-fg hover:text-accent">{{ t.title }}</RouterLink>
                        <span v-if="t.progress.visited && t.progress.lastVisit" class="block text-caption text-fg-subtle">Última visita: {{ formatDate(t.progress.lastVisit) }}</span></span>
                    </span>
                  </th>
                  <td><StatusBadge :status="t.progress.status" /></td>
                  <td class="font-mono tabular-nums">{{ t.progress.sectionsRead }}/{{ t.progress.sectionsTotal }}</td>
                  <td class="font-mono tabular-nums">{{ t.progress.exercisesSolved }}/{{ t.progress.exercisesTotal }}<span v-if="t.progress.exercisesAttempted > t.progress.exercisesSolved" class="block font-sans text-caption text-fg-subtle">{{ t.progress.exercisesAttempted - t.progress.exercisesSolved }} con fallos</span><span v-if="t.progress.exercisesWithSolution" class="block font-sans text-caption text-warning" title="Resueltos después de consultar la solución: cuentan la mitad">{{ t.progress.exercisesWithSolution }} con solución</span></td>
                  <td>
                    <span v-if="t.progress.assessmentBest === null" class="text-fg-subtle">—</span>
                    <Badge v-else :tone="t.progress.assessmentPassed ? 'accent' : 'warning'" mono>{{ t.progress.assessmentPassed ? '✓' : '✗' }} {{ t.progress.assessmentBest }}%</Badge>
                  </td>
                  <td class="font-mono tabular-nums">
                    <template v-for="b in t.progress.blocks.filter((x) => x.id === 'labs')" :key="b.id">{{ b.done }}/{{ b.total }}</template>
                    <span v-if="!t.progress.blocks.some((x) => x.id === 'labs')" class="text-fg-subtle">—</span>
                  </td>
                  <td>
                    <span class="mb-1 block text-right font-mono text-caption tabular-nums text-fg-muted">{{ t.progress.percent }}%</span>
                    <ProgressBar :value="t.progress.percent" :label="`Progreso de ${t.title}`" :complete="t.progress.completed" />
                  </td>
                </tr>
              </template>
            </tbody>
          </table>
        </div>
      </section>

      <section aria-labelledby="labs-h" class="mb-10">
        <h2 id="labs-h" class="mb-3 text-h2 font-semibold">Laboratorios</h2>
        <div class="table-scroll surface">
          <table class="data-table" data-testid="labs-table">
            <thead>
              <tr><th scope="col">Laboratorio</th><th scope="col">Estado</th><th scope="col">Comprobaciones (sesión actual)</th><th scope="col">Evaluaciones</th><th scope="col">Reinicios</th><th scope="col">Mejor resultado</th></tr>
            </thead>
            <tbody>
              <tr v-for="l in p.labs" :key="l.id">
                <th scope="row"><RouterLink :to="`/laboratorios/${l.id}`" class="font-semibold text-fg hover:text-accent">{{ l.title }}</RouterLink><span v-if="l.progress.startedAt" class="block text-caption font-normal text-fg-subtle">Iniciado: {{ formatDate(l.progress.startedAt) }}</span></th>
                <td><StatusBadge :status="l.progress.status" /><span v-if="l.progress.completedAt" class="mt-1 block text-caption text-fg-subtle">{{ formatDate(l.progress.completedAt) }}</span></td>
                <td class="font-mono tabular-nums">{{ l.progress.checksPassed }}/{{ l.progress.activityCount }}</td>
                <td class="font-mono tabular-nums">{{ l.progress.attempts }}</td>
                <td class="font-mono tabular-nums">{{ l.progress.resets }}</td>
                <td class="font-mono tabular-nums">{{ l.progress.bestScore === null ? '—' : `${l.progress.bestScore}%` }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <div class="mb-10 grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-2">
        <section aria-labelledby="labatt-h">
          <h2 id="labatt-h" class="mb-3 text-h3 font-semibold">Evaluaciones de laboratorio</h2>
          <ul v-if="labAttempts.length" class="divided surface" data-testid="lab-attempts">
            <li v-for="a in labAttempts" :key="`${a.labId}-${a.finishedAt}`" class="flex items-start gap-3 px-4 py-3">
              <component :is="a.passed ? Check : X" class="mt-0.5 size-4 shrink-0" :class="a.passed ? 'text-accent' : 'text-danger'" aria-hidden="true" />
              <div class="min-w-0">
                <p class="text-ui font-medium text-fg">{{ a.title }} <span class="sr-only">{{ a.passed ? '(superada)' : '(no superada)' }}</span></p>
                <p class="text-small text-fg-subtle">{{ formatDate(a.finishedAt) }} · {{ a.passedCount }}/{{ a.total }} comprobaciones · <span class="font-mono">{{ a.score }}%</span></p>
              </div>
            </li>
          </ul>
          <p v-else class="text-small text-fg-subtle">Aún no has finalizado ningún laboratorio.</p>
        </section>
        <section aria-labelledby="topatt-h">
          <h2 id="topatt-h" class="mb-3 text-h3 font-semibold">Evaluaciones de temas</h2>
          <ul v-if="assessmentAttempts.length" class="divided surface" data-testid="assessment-attempts">
            <li v-for="a in assessmentAttempts" :key="`${a.key}-${a.at}`" class="flex items-start gap-3 px-4 py-3">
              <component :is="a.passed ? Check : X" class="mt-0.5 size-4 shrink-0" :class="a.passed ? 'text-accent' : 'text-danger'" aria-hidden="true" />
              <div class="min-w-0">
                <p class="text-ui font-medium text-fg">{{ topicTitles[a.key] }} <span class="sr-only">{{ a.passed ? '(superada)' : '(no superada)' }}</span></p>
                <p class="text-small text-fg-subtle">{{ formatDate(a.at) }} · <span class="font-mono">{{ a.score }}%</span></p>
              </div>
            </li>
          </ul>
          <p v-else class="text-small text-fg-subtle">Aún no has entregado ninguna evaluación.</p>
        </section>
      </div>

      <Collapsible class="surface mb-10" trigger-class="rounded-lg px-4 py-3 transition-colors hover:bg-raised/60" data-testid="how-progress">
        <template #trigger><span class="text-ui font-medium">¿Cómo se calcula el progreso?</span></template>
        <div class="prose px-4 pb-4">
          <ul>
            <li><strong>Tema</strong>: media de sus bloques obligatorios, todos con el mismo peso: <em>Teoría</em> (secciones marcadas como leídas), <em>Ejercicios</em> (resueltos correctamente), <em>Evaluación</em> (superada o no) y <em>Laboratorio</em> (completado, o las comprobaciones verificadas en la sesión actual). Abrir un tema no suma nada. Un tema está completado cuando todos sus bloques están al 100 %.</li>
            <li><strong>Laboratorio</strong>: completado solo cuando una evaluación final verifica <em>todas</em> sus comprobaciones a la vez sobre el entorno real. Las comprobaciones de un entorno que ya no existe (reiniciado o recreado) dejan de contar.</li>
            <li><strong>Asignatura</strong>: media de sus temas publicados. Las asignaturas sin temas no tienen porcentaje y nunca aparecen como completadas.</li>
            <li><strong>Estados</strong>: <em>No iniciado</em> (sin ninguna acción), <em>En progreso</em> (al menos una acción real) y <em>Completado</em>.</li>
          </ul>
        </div>
      </Collapsible>

      <section aria-labelledby="reset-h" class="rounded-lg border border-danger/30 p-5" data-testid="reset-section">
        <h2 id="reset-h" class="text-h3 font-semibold">Reiniciar el progreso</h2>
        <p class="mt-1 text-small text-fg-muted">Borra los datos de aprendizaje guardados en el servidor. El contenido educativo y la configuración no se tocan. Se pedirá confirmación.</p>
        <div class="mt-5 grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-3">
          <div>
            <h3 class="eyebrow mb-2">Una asignatura</h3>
            <div v-if="subjectsWithProgress.length" class="flex flex-col items-start gap-1.5">
              <Button v-for="s in subjectsWithProgress" :key="s.id" variant="danger" size="sm" class="h-auto min-h-8 max-w-full whitespace-normal py-1.5 text-left" :loading="busy === `subject:${s.id}`" loading-text="Reiniciando…" :data-reset="`subject:${s.id}`" @click="reset('subject', s.id, s.title)"><RotateCcw aria-hidden="true" />{{ s.title }}</Button>
            </div>
            <p v-else class="text-small text-fg-subtle">Ninguna asignatura tiene progreso registrado.</p>
          </div>
          <div>
            <h3 class="eyebrow mb-2">Un laboratorio</h3>
            <div v-if="labsWithProgress.length" class="flex flex-col items-start gap-1.5">
              <Button v-for="l in labsWithProgress" :key="l.id" variant="danger" size="sm" class="h-auto min-h-8 max-w-full whitespace-normal py-1.5 text-left" :loading="busy === `lab:${l.id}`" loading-text="Reiniciando…" :data-reset="`lab:${l.id}`" @click="reset('lab', l.id, l.title)"><RotateCcw aria-hidden="true" />{{ l.title }}</Button>
            </div>
            <p v-else class="text-small text-fg-subtle">Ningún laboratorio tiene progreso registrado.</p>
          </div>
          <div>
            <h3 class="eyebrow mb-2">Todo</h3>
            <Button variant="danger-solid" size="sm" :loading="busy === 'all:'" loading-text="Reiniciando…" data-reset="all" @click="reset('all')"><Trash2 aria-hidden="true" />Reiniciar todo el progreso</Button>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>
