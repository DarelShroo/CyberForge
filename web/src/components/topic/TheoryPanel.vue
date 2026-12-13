<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { Check, ArrowRight, ArrowLeft, Target, Library } from '@lucide/vue';
import { api } from '@/api/client';
import type { TopicDetail, TopicProgressDetail } from '@/api/types';
import { toast } from '@/composables/useToast';
import { pad2 } from '@/lib/utils';
import ProseContent from '@/components/ProseContent.vue';
import Button from '@/components/ui/Button.vue';

const props = defineProps<{ topic: TopicDetail; progress: TopicProgressDetail }>();
const emit = defineEmits<{ progress: [TopicProgressDetail]; goTo: [tab: string] }>();
const route = useRoute();
const router = useRouter();

const readIds = computed(() => new Set(props.progress.sectionsReadIds));
const linkedIndex = () => props.topic.sections.findIndex((s) => s.id === route.query.seccion);
const firstUnread = () => props.topic.sections.findIndex((s) => !readIds.value.has(s.id));
const index = ref(linkedIndex() !== -1 ? linkedIndex() : Math.max(0, firstUnread()));
watch(() => route.query.seccion, () => { if (linkedIndex() !== -1) index.value = linkedIndex(); });

const section = computed(() => props.topic.sections[index.value]);
const isLast = computed(() => index.value === props.topic.sections.length - 1);
const isRead = computed(() => readIds.value.has(section.value.id));
const saving = ref(false);
const article = ref<HTMLElement | null>(null);

function goto(i: number) {
  index.value = i;
  // La sección queda en la URL: se puede enlazar, recargar y compartir.
  void router.replace({ query: { ...route.query, seccion: props.topic.sections[i].id } });
  article.value?.scrollIntoView({ block: 'start', behavior: 'smooth' });
}

/** Conceptos de la biblioteca de esta sección (en la última, todos los del tema). */
const concepts = computed(() => {
  const own = props.topic.concepts.filter((c) => c.sections.includes(section.value.id));
  return { own: own.length > 0, list: own.length ? own : isLast.value ? props.topic.concepts : [] };
});

async function advance() {
  if (!isRead.value) {
    saving.value = true;
    try {
      const res = await api.markRead(props.topic.subjectId, props.topic.id, section.value.id);
      emit('progress', res.progress);
    } catch (err) {
      toast((err as Error).message, 'error');
      return;
    } finally {
      saving.value = false;
    }
    if (isLast.value) {
      toast('Teoría completada. Ahora, a practicar con los ejercicios.');
      return;
    }
  } else if (isLast.value) {
    emit('goTo', 'ejercicios');
    return;
  }
  goto(index.value + 1);
}

const nextLabel = computed(() => (isRead.value
  ? (isLast.value ? 'Ir a los ejercicios' : 'Siguiente sección')
  : (isLast.value ? 'Marcar como leída' : 'Marcar como leída y continuar')));
</script>

<template>
  <div class="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[15rem_minmax(0,1fr)]">
    <nav aria-label="Secciones del tema" class="lg:sticky lg:top-[calc(var(--topbar-h)+1.5rem)] lg:self-start">
      <p class="eyebrow mb-2 hidden lg:block">Secciones</p>
      <ol class="flex gap-1 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0">
        <li v-for="(s, i) in topic.sections" :key="s.id" class="shrink-0">
          <button
            type="button" class="toc-item flex w-full items-start gap-2.5 rounded-md px-2.5 py-2 text-left text-small transition-colors"
            :class="i === index ? 'bg-overlay text-fg' : 'text-fg-muted hover:bg-panel hover:text-fg'"
            :aria-current="i === index ? 'step' : undefined" @click="goto(i)"
          >
            <span
              class="mt-px flex size-4 shrink-0 items-center justify-center rounded-full border font-mono text-[0.6rem]"
              :class="readIds.has(s.id) ? 'border-accent bg-accent text-accent-ink' : 'border-line-strong text-fg-subtle'"
            >
              <Check v-if="readIds.has(s.id)" class="size-2.5" aria-hidden="true" /><template v-else>{{ i + 1 }}</template>
            </span>
            <span class="max-lg:whitespace-nowrap">{{ s.title }}<span v-if="readIds.has(s.id)" class="sr-only"> (leída)</span></span>
          </button>
        </li>
      </ol>
    </nav>

    <article ref="article" class="min-w-0 scroll-mt-[calc(var(--topbar-h)+1rem)]" :aria-labelledby="`sec-${section.id}`">
      <template v-if="index === 0">
        <section class="mb-6 rounded-lg border border-line bg-panel px-5 py-4" aria-labelledby="objectives-h">
          <h3 id="objectives-h" class="eyebrow mb-3">Objetivos del tema</h3>
          <ul class="space-y-2">
            <li v-for="o in topic.objectives" :key="o" class="flex gap-3 text-ui text-fg-muted"><Target class="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />{{ o }}</li>
          </ul>
        </section>
        <section v-if="topic.unit?.ra.length" class="mb-8 rounded-lg border border-line px-5 py-4 text-small" aria-labelledby="ra-h">
          <h3 id="ra-h" class="eyebrow mb-3">Resultados de aprendizaje · <span class="font-mono normal-case">{{ topic.unit.code }}</span></h3>
          <ul class="space-y-1.5 text-fg-muted">
            <li v-for="r in topic.unit.ra" :key="r.id" class="flex gap-3"><span class="w-9 shrink-0 font-mono text-fg">{{ r.id }}</span><span>{{ r.text ?? r.note }}</span></li>
          </ul>
        </section>
      </template>

      <p class="eyebrow mb-1">Sección {{ pad2(index + 1) }} de {{ pad2(topic.sections.length) }}</p>
      <h2 :id="`sec-${section.id}`" class="mb-6 text-h1 font-semibold tracking-tight" data-testid="section-title">{{ section.title }}</h2>
      <ProseContent :key="section.id" :html="section.html" />

      <aside v-if="concepts.list.length" class="mt-10 max-w-(--reading-max) rounded-lg border border-line bg-panel px-5 py-4" aria-label="Conceptos de la biblioteca" data-testid="section-concepts">
        <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 class="flex items-center gap-2 text-ui font-medium text-fg"><Library class="size-4 text-accent" aria-hidden="true" />{{ concepts.own ? 'Conceptos de esta sección' : `Todos los conceptos del tema (${concepts.list.length})` }}</h3>
          <RouterLink to="/biblioteca" class="text-small text-fg-muted hover:text-fg">Biblioteca de conceptos</RouterLink>
        </div>
        <ul class="flex flex-wrap gap-1.5">
          <li v-for="c in concepts.list" :key="c.id">
            <RouterLink :to="`/biblioteca/conceptos/${c.id}`" :title="c.definition" class="concept-chip inline-flex h-7 items-center rounded-sm border border-line-strong px-2 font-mono text-small text-fg-muted transition-colors hover:border-accent/50 hover:text-accent">{{ c.acronym || c.name }}</RouterLink>
          </li>
        </ul>
      </aside>

      <div class="mt-10 flex max-w-(--reading-max) items-center justify-between gap-3 border-t border-line pt-5">
        <Button variant="ghost" :disabled="index === 0" @click="goto(index - 1)"><ArrowLeft aria-hidden="true" />Anterior</Button>
        <Button variant="primary" :loading="saving" loading-text="Guardando…" data-testid="read-next" @click="advance">{{ nextLabel }}<ArrowRight aria-hidden="true" /></Button>
      </div>
    </article>
  </div>
</template>
