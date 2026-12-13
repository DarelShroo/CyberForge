<script setup lang="ts">
import { computed } from 'vue';
import { ArrowDown, ArrowUp, ChevronDown } from '@lucide/vue';
import type { Question } from '@/api/types';
import { inline, plainText } from '@/lib/utils';

/** Control de respuesta: opción única (radio), múltiple (casillas) o texto. */
const props = defineProps<{ question: Question; name: string; disabled?: boolean; label?: string }>();
const model = defineModel<number | number[] | string | undefined>();
const emit = defineEmits<{ submit: [] }>();

/* Ordenar: el modelo es la lista de índices (de la vista barajada) en el orden elegido. */
const order = computed<number[]>(() => (Array.isArray(model.value) && model.value.length === (props.question.items?.length ?? 0) ? model.value : (props.question.items ?? []).map((_, i) => i)));
function move(pos: number, delta: -1 | 1) {
  const next = [...order.value];
  const to = pos + delta;
  if (to < 0 || to >= next.length) return;
  [next[pos], next[to]] = [next[to], next[pos]];
  model.value = next;
}

/* Relacionar: para cada elemento de la izquierda, el índice de la opción elegida (-1 = sin elegir). */
const matches = computed<number[]>(() => (Array.isArray(model.value) ? model.value : (props.question.left ?? []).map(() => -1)));
function choose(i: number, value: string) {
  const next = [...matches.value];
  next[i] = Number(value);
  model.value = next;
}

function toggle(i: number, checked: boolean) {
  const cur = Array.isArray(model.value) ? model.value : [];
  model.value = checked ? [...cur, i].sort((a, b) => a - b) : cur.filter((x) => x !== i);
}
</script>

<template>
  <input
    v-if="question.type === 'input'" :name="name" type="text" autocomplete="off" spellcheck="false" :disabled="disabled"
    :aria-label="label ?? 'Tu respuesta'" :placeholder="question.placeholder || 'Tu respuesta'"
    :value="typeof model === 'string' ? model : ''"
    class="h-9 w-full max-w-md rounded-md border border-line-strong bg-sunken px-3 font-mono text-ui text-fg outline-none placeholder:font-sans placeholder:text-fg-subtle focus:border-accent/60 focus:ring-2 focus:ring-accent/15"
    @input="model = ($event.target as HTMLInputElement).value" @keydown.enter.prevent="emit('submit')"
  />
  <fieldset v-else-if="question.type === 'order'" class="space-y-1.5" :aria-label="label ?? 'Pasos'">
    <ol class="space-y-1.5" data-order>
      <li
        v-for="(idx, pos) in order" :key="idx"
        class="flex items-center gap-3 rounded-md border border-line bg-panel py-1.5 pr-1.5 pl-3 text-ui"
      >
        <span class="w-5 shrink-0 font-mono text-small text-fg-subtle" aria-hidden="true">{{ pos + 1 }}</span>
        <span class="min-w-0 grow text-fg" v-html="inline(question.items![idx])" />
        <span class="flex shrink-0 gap-0.5">
          <button
            type="button" class="inline-flex size-8 items-center justify-center rounded-sm text-fg-muted transition-colors hover:bg-hover hover:text-fg disabled:opacity-30"
            :disabled="disabled || pos === 0" :aria-label="`Subir «${plainText(question.items![idx])}» a la posición ${pos}`" @click="move(pos, -1)"
          ><ArrowUp class="size-4" aria-hidden="true" /></button>
          <button
            type="button" class="inline-flex size-8 items-center justify-center rounded-sm text-fg-muted transition-colors hover:bg-hover hover:text-fg disabled:opacity-30"
            :disabled="disabled || pos === order.length - 1" :aria-label="`Bajar «${plainText(question.items![idx])}» a la posición ${pos + 2}`" @click="move(pos, 1)"
          ><ArrowDown class="size-4" aria-hidden="true" /></button>
        </span>
      </li>
    </ol>
    <span class="block pt-1 text-caption text-fg-subtle">Usa las flechas para colocar los pasos en el orden correcto (el primero, arriba).</span>
  </fieldset>
  <fieldset v-else-if="question.type === 'match'" class="divide-y divide-line rounded-md border border-line" :aria-label="label ?? 'Relaciones'" data-match>
    <div v-for="(l, i) in question.left" :key="i" class="grid grid-cols-[minmax(0,1fr)] items-center gap-2 px-3 py-2.5 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] sm:gap-4">
      <label :for="`${name}-${i}`" class="text-ui text-fg" v-html="inline(l)" />
      <span class="relative flex">
        <select
          :id="`${name}-${i}`" :disabled="disabled" :value="String(matches[i] ?? -1)"
          class="h-9 w-full appearance-none truncate rounded-md border border-line-strong bg-sunken py-0 pr-8 pl-2.5 text-ui text-fg outline-none focus-visible:border-accent/60 focus-visible:ring-2 focus-visible:ring-accent/15"
          @change="choose(i, ($event.target as HTMLSelectElement).value)"
        >
          <option value="-1" disabled>Elige…</option>
          <option v-for="(o, j) in question.options" :key="j" :value="String(j)">{{ plainText(o) }}</option>
        </select>
        <ChevronDown class="pointer-events-none absolute top-1/2 right-2.5 size-4 -translate-y-1/2 text-fg-subtle" aria-hidden="true" />
      </span>
    </div>
    <span v-if="(question.options?.length ?? 0) > (question.left?.length ?? 0)" class="block px-3 py-2 text-caption text-fg-subtle">Sobran opciones: no todas tienen pareja.</span>
  </fieldset>
  <fieldset v-else class="space-y-1.5" :aria-label="label ?? 'Opciones'">
    <label
      v-for="(opt, i) in question.options" :key="i"
      class="flex cursor-pointer items-start gap-3 rounded-md border border-line px-3 py-2.5 text-ui transition-colors hover:border-line-strong hover:bg-raised has-[:checked]:border-accent/45 has-[:checked]:bg-accent-soft"
    >
      <input
        v-if="question.type === 'multi'" type="checkbox" :name="name" :value="i" :disabled="disabled"
        :checked="Array.isArray(model) && model.includes(i)" class="choice mt-0.5"
        @change="toggle(i, ($event.target as HTMLInputElement).checked)"
      />
      <input
        v-else type="radio" :name="name" :value="i" :disabled="disabled" :checked="model === i" class="choice choice-radio mt-0.5"
        @change="model = i"
      />
      <span class="text-fg" v-html="inline(opt)" />
    </label>
    <span v-if="props.question.type === 'multi'" class="block pt-1 text-caption text-fg-subtle">Puede haber varias respuestas correctas.</span>
  </fieldset>
</template>

<style>
.choice { appearance: none; flex-shrink: 0; width: 1rem; height: 1rem; border: 1.5px solid var(--color-fg-subtle); border-radius: 3px; display: grid; place-content: center; background: var(--color-sunken); }
.choice-radio { border-radius: 999px; }
.choice:checked { border-color: var(--color-accent); background: var(--color-accent); }
.choice:checked::after { content: ""; width: 0.45rem; height: 0.45rem; border-radius: 1px; background: var(--color-accent-ink); }
.choice-radio:checked::after { border-radius: 999px; }
.choice:focus-visible { outline: 2px solid var(--color-accent); outline-offset: 2px; }
</style>
