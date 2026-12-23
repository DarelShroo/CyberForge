<script setup lang="ts">
import { reactive, ref } from 'vue';
import { FileUp, Send, Check, X } from '@lucide/vue';
import type { ActivityEvidence } from '@/api/types';
import { initialAnswer, isEmptyAnswer, type Answer } from '@/lib/answers';
import { inline } from '@/lib/utils';
import { toast } from '@/composables/useToast';
import AnswerControl from '@/components/topic/AnswerControl.vue';
import Badge from '@/components/ui/Badge.vue';
import Button from '@/components/ui/Button.vue';

/** Evidencias de una fase hecha en el equipo del alumno. El texto se queda aquí hasta que se envía. */
const props = defineProps<{ activityId: string; evidence: ActivityEvidence; maxLength: number; marks?: Record<string, boolean>; sending: boolean }>();
const emit = defineEmits<{ send: [payload: { fields: Record<string, string>; answers: Record<string, Answer> }] }>();

const fields = reactive<Record<string, string>>(Object.fromEntries(props.evidence.fields.map((f) => [f.id, ''])));
const answers = reactive<Record<string, Answer>>(Object.fromEntries(props.evidence.questions.map((q) => [q.id, initialAnswer(q)])));
/** Preguntas cuya respuesta cambió desde la última entrega: su marca ya no vale. */
const edited = reactive<Record<string, boolean>>({});
const fileNames = reactive<Record<string, string>>({});
const pickers = ref<Record<string, HTMLInputElement | null>>({});

async function load(id: string, event: Event) {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = '';
  if (!file) return;
  // Se lee aquí: a CyberForge solo llega el texto que queda en el campo.
  if (file.size > props.maxLength * 4) return toast('El archivo es demasiado grande: guarda en otro solo la parte que se pide.', 'error');
  const text = await file.text().catch(() => null);
  if (text === null || text.includes('\u0000')) return toast('Solo se admiten archivos de texto.', 'error');
  fields[id] = text;
  fileNames[id] = file.name;
}

function submit() {
  const missing = props.evidence.fields.find((f) => !f.optional && !fields[f.id].trim());
  if (missing) return toast(`Falta «${missing.label}».`);
  if (props.evidence.questions.some((q) => isEmptyAnswer(q, answers[q.id]))) return toast('Responde también las preguntas de la fase.');
  for (const k of Object.keys(edited)) delete edited[k];
  emit('send', { fields: { ...fields }, answers: { ...answers } });
}
</script>

<template>
  <form class="space-y-5 border-t border-line pt-4" :aria-label="'Entrega de evidencias'" @submit.prevent="submit">
    <div v-for="f in evidence.fields" :key="f.id">
      <div class="mb-1.5 flex flex-wrap items-center gap-2">
        <label :for="`ev-${activityId}-${f.id}`" class="font-medium text-fg">{{ f.label }}</label>
        <Badge v-if="f.optional" tone="outline">opcional</Badge>
        <Badge v-if="f.code" tone="outline">con tu código</Badge>
      </div>
      <p v-if="f.help" :id="`ev-${activityId}-${f.id}-help`" class="mb-2 text-small text-fg-muted" v-html="inline(f.help)" />
      <textarea
        :id="`ev-${activityId}-${f.id}`" v-model="fields[f.id]" rows="7" spellcheck="false" autocomplete="off" :maxlength="maxLength" :placeholder="f.placeholder ?? 'Pega aquí la salida completa, tal como aparece en tu terminal'"
        :aria-describedby="f.help ? `ev-${activityId}-${f.id}-help` : undefined" :data-field="f.id"
        class="block w-full resize-y rounded-md border border-line-strong bg-term px-3 py-2 font-mono text-small text-term-fg placeholder:text-fg-subtle"
      />
      <div class="mt-1.5 flex flex-wrap items-center gap-3 text-caption text-fg-subtle">
        <input :ref="(el) => { pickers[f.id] = el as HTMLInputElement | null; }" type="file" class="hidden" accept=".txt,.log,.json,.xml,.md,.conf,.nmap,text/*" tabindex="-1" aria-hidden="true" @change="load(f.id, $event)" />
        <Button variant="ghost" size="sm" type="button" @click="pickers[f.id]?.click()"><FileUp aria-hidden="true" />Cargar desde un archivo de texto</Button>
        <span v-if="fileNames[f.id]">{{ fileNames[f.id] }}</span>
        <span class="ml-auto font-mono">{{ fields[f.id].length }} / {{ maxLength }}</span>
      </div>
    </div>

    <fieldset v-if="evidence.questions.length" class="space-y-5">
      <legend class="eyebrow mb-3">Interpreta lo que has obtenido</legend>
      <div v-for="(q, i) in evidence.questions" :key="q.id" :data-sub="q.id">
        <p class="mb-2 flex items-start gap-2 text-ui text-fg">
          <span class="font-mono text-fg-subtle">{{ i + 1 }}.</span><span v-html="inline(q.prompt)" />
          <Badge v-if="marks && q.id in marks && !edited[q.id]" :tone="marks[q.id] ? 'accent' : 'danger'" class="ml-auto">
            <Check v-if="marks[q.id]" aria-hidden="true" /><X v-else aria-hidden="true" />{{ marks[q.id] ? 'Correcta' : 'Incorrecta' }}
          </Badge>
        </p>
        <AnswerControl v-model="answers[q.id]" :question="q" :name="`ev-${activityId}-${q.id}`" :label="`Respuesta a la pregunta ${i + 1}`" @update:model-value="edited[q.id] = true" />
      </div>
    </fieldset>

    <p class="text-caption text-fg-subtle">No pegues contraseñas, claves ni datos personales. CyberForge evalúa el texto y no lo guarda.</p>
    <Button variant="primary" size="sm" type="submit" :loading="sending" loading-text="Evaluando…" data-send-evidence><Send aria-hidden="true" />Entregar evidencias</Button>
  </form>
</template>
