<script setup lang="ts">
import { computed, ref } from 'vue';
import { Check, X, Lightbulb, CornerDownLeft, Copy, Lock } from '@lucide/vue';
import type { Activity, CheckRecord } from '@/api/types';
import type { Answer } from '@/lib/answers';
import { inline } from '@/lib/utils';
import { toast } from '@/composables/useToast';
import ProseContent from '@/components/ProseContent.vue';
import Button from '@/components/ui/Button.vue';
import Collapsible from '@/components/ui/Collapsible.vue';
import EvidenceForm from './EvidenceForm.vue';

const props = defineProps<{ activity: Activity; index: number; check?: CheckRecord; details?: string[]; checking: boolean; startOpen: boolean; locked?: boolean; maxEvidence?: number; marks?: Record<string, boolean> }>();
const emit = defineEmits<{ check: []; insert: [command: string]; evidence: [payload: { fields: Record<string, string>; answers: Record<string, Answer> }] }>();
const open = ref(props.startOpen);
const hintsShown = ref(0);
const outcomes = { correct: 'Correcta', incomplete: 'Incompleta', incorrect: 'Incorrecta', unverifiable: 'No verificable' };
const state = computed(() => (!props.check ? 'pending' : props.check.passed ? 'passed' : 'failed'));

/** En una práctica externa no hay consola a la que llevar la orden: se copia. */
async function useCommand(command: string) {
  if (!props.activity.evidence) return emit('insert', command);
  try {
    await navigator.clipboard.writeText(command);
    toast('Orden copiada.');
  } catch {
    toast('No se pudo copiar: selecciona el texto de la orden.', 'error');
  }
}
</script>

<template>
  <Collapsible v-model:open="open" :data-activity="activity.id" trigger-class="px-4 py-3.5 hover:bg-raised/60 transition-colors" class="group/act">
    <template #trigger>
      <span
        class="flex size-6 shrink-0 items-center justify-center rounded-full border font-mono text-caption"
        :class="state === 'passed' ? 'border-accent bg-accent text-accent-ink' : state === 'failed' ? 'border-danger/60 bg-danger-soft text-danger' : 'border-line-strong text-fg-subtle'"
      >
        <Check v-if="state === 'passed'" class="size-3.5" aria-hidden="true" /><X v-else-if="state === 'failed'" class="size-3.5" aria-hidden="true" /><template v-else>{{ index + 1 }}</template>
      </span>
      <span class="min-w-0 grow">
        <span class="block font-medium text-fg">{{ activity.title }}</span>
        <span class="sr-only">{{ state === 'passed' ? 'Verificada' : state === 'failed' ? 'No superada' : 'Sin comprobar' }}</span>
      </span>
    </template>

    <div class="space-y-4 px-4 pb-5 pl-[3.25rem]">
      <ProseContent :html="activity.descriptionHtml" class="text-ui" />

      <div v-if="activity.suggestedCommands.length">
        <p class="eyebrow mb-1.5">Órdenes de partida</p>
        <ul class="space-y-1">
          <li v-for="c in activity.suggestedCommands" :key="c">
            <button
              type="button" class="group/cmd flex w-full items-center gap-2 rounded-md border border-line bg-term px-3 py-1.5 text-left font-mono text-small text-term-fg transition-colors hover:border-accent/40"
              :title="activity.evidence ? 'Copiar la orden' : `Llevar «${c}» a la consola`" @click="useCommand(c)"
            >
              <span class="text-accent/80 select-none" aria-hidden="true">$</span><span class="min-w-0 grow" :class="activity.evidence ? 'break-all whitespace-pre-wrap' : 'truncate'">{{ c }}</span>
              <component :is="activity.evidence ? Copy : CornerDownLeft" class="size-3.5 shrink-0 text-fg-subtle opacity-0 transition-opacity group-hover/cmd:opacity-100" aria-hidden="true" />
            </button>
          </li>
        </ul>
      </div>

      <ol v-if="hintsShown" class="space-y-2">
        <li v-for="(h, i) in activity.hints.slice(0, hintsShown)" :key="i" class="flex gap-2.5 rounded-md border border-warning/25 bg-warning-soft px-3.5 py-2.5 text-ui text-fg">
          <Lightbulb class="mt-0.5 size-4 shrink-0 text-warning" aria-hidden="true" /><span v-html="inline(h)" />
        </li>
      </ol>

      <div class="flex flex-wrap gap-2">
        <Button v-if="!activity.evidence" variant="primary" size="sm" :loading="checking" loading-text="Comprobando…" data-check @click="emit('check')"><Check aria-hidden="true" />Comprobar</Button>
        <Button v-if="activity.hints.length" variant="ghost" size="sm" :disabled="hintsShown >= activity.hints.length" @click="hintsShown++">
          <Lightbulb aria-hidden="true" />Pista ({{ Math.min(hintsShown + 1, activity.hints.length) }}/{{ activity.hints.length }})
        </Button>
      </div>

      <div v-if="check" role="status" class="rounded-md border px-3.5 py-2.5 text-ui" :class="check.passed ? 'border-accent/30 bg-accent-soft' : 'border-danger/30 bg-danger-soft'" data-testid="check-result">
        <p v-if="check.outcome" class="eyebrow mb-1" data-testid="evidence-outcome">{{ outcomes[check.outcome] }}</p>
        <p class="flex gap-2.5 text-fg">
          <Check v-if="check.passed" class="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" /><X v-else class="mt-0.5 size-4 shrink-0 text-danger" aria-hidden="true" />
          <span><span class="sr-only">{{ check.passed ? 'Verificado: ' : 'No superado: ' }}</span><span v-html="inline(check.message)" /></span>
        </p>
        <ul v-if="details?.length" class="mt-2 space-y-0.5 pl-6 font-mono text-caption text-fg-muted"><li v-for="(d, i) in details" :key="i" v-html="inline(d)" /></ul>
      </div>

      <p v-if="activity.evidence && locked" class="flex gap-2.5 border-t border-line pt-4 text-ui text-fg-muted"><Lock class="mt-0.5 size-4 shrink-0" aria-hidden="true" />Puedes leer esta fase, pero la entrega se abre al superar la anterior.</p>
      <EvidenceForm v-else-if="activity.evidence" :activity-id="activity.id" :evidence="activity.evidence" :max-length="maxEvidence ?? 16000" :marks="marks" :sending="checking" @send="emit('evidence', $event)" />
    </div>
  </Collapsible>
</template>
