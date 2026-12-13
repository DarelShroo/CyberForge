<script setup lang="ts">
import { computed, watch } from 'vue';
import { RouterLink } from 'vue-router';
import { Lightbulb, ShieldCheck, Link2, BookOpen, ArrowLeft, ArrowRight, CornerDownRight, Cog, ListChecks, Scale, TriangleExclamationPoint, Wrench, FlaskConical } from '@lucide/vue';
import { api } from '@/api/client';
import { useAsync } from '@/composables/useAsync';
import { usePage } from '@/composables/usePage';
import { useFavorites } from '@/composables/useFavorites';
import { normalize } from '@/lib/concept-search.mjs';
import { formatDate, inline, paragraphs, plainText } from '@/lib/utils';
import { iconFor } from '@/lib/icons';
import FavoriteButton from '@/components/library/FavoriteButton.vue';
import LevelBadge from '@/components/library/LevelBadge.vue';
import LoadingState from '@/components/ui/LoadingState.vue';
import ErrorState from '@/components/ui/ErrorState.vue';

const props = defineProps<{ conceptId: string }>();
const fav = useFavorites();
const { data: c, error, loading, reload } = useAsync(() => api.concept(props.conceptId), [() => props.conceptId]);
watch(c, (x) => {
  if (!x) return;
  const set = new Set(fav.order.value);
  if (x.favorite) set.add(x.id); else set.delete(x.id);
  fav.set([...set]);
});
usePage(() => ({
  title: c.value ? `${c.value.acronym || c.value.name} — Biblioteca` : undefined,
  crumbs: [
    { label: 'Biblioteca', to: '/biblioteca' },
    { label: c.value?.category.title ?? '…', to: c.value ? `/biblioteca/categorias/${c.value.category.id}` : undefined },
    { label: c.value ? c.value.acronym || c.value.name : '…' },
  ],
}));

// Alias ya visibles en el título («3-2-1-1-0» en «Regla 3-2-1-1-0») no se repiten.
const aliases = computed(() => {
  if (!c.value) return [];
  const shown = normalize(`${c.value.name} ${c.value.acronym || ''}`);
  return c.value.aliases.filter((a) => !shown.includes(normalize(a)));
});
</script>

<template>
  <LoadingState v-if="loading && !c" />
  <ErrorState v-else-if="error" :error="error" :retry="reload" />
  <article v-else-if="c" :aria-labelledby="`concept-${c.id}`">
    <header class="mb-8 border-b border-line pb-6">
      <RouterLink :to="`/biblioteca/categorias/${c.category.id}`" class="eyebrow mb-3 inline-flex items-center gap-2 hover:text-fg">
        <component :is="iconFor(c.category.icon)" class="size-3.5 text-accent" aria-hidden="true" />{{ c.category.title }}
      </RouterLink>
      <h1 :id="`concept-${c.id}`" class="flex flex-wrap items-baseline gap-x-4 gap-y-1" data-testid="concept-title">
        <span class="font-mono text-display font-medium tracking-tight text-fg">{{ c.acronym || c.name }}</span>
        <span v-if="c.acronym" class="text-h2 font-normal text-fg-muted">{{ c.name }}</span>
      </h1>
      <p v-if="aliases.length" class="mt-2 text-small text-fg-subtle">También: <span v-for="(a, i) in aliases" :key="a"><span v-if="i">, </span><span class="text-fg-muted">{{ a }}</span></span></p>
      <div class="mt-4 flex flex-wrap items-center gap-2">
        <LevelBadge :level="c.level" />
        <RouterLink v-for="t in c.tags" :key="t" :to="{ path: '/biblioteca', query: { q: t } }" class="rounded-sm px-1.5 py-0.5 font-mono text-caption text-fg-subtle transition-colors hover:bg-overlay hover:text-fg">#{{ t }}</RouterLink>
        <FavoriteButton :id="c.id" with-label class="ml-auto" />
      </div>
    </header>

    <div class="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <div class="min-w-0 space-y-9">
        <section aria-labelledby="def-h">
          <h2 id="def-h" class="eyebrow mb-2">Definición</h2>
          <p class="max-w-(--reading-max) border-l-2 border-accent pl-4 text-[1.125rem] leading-relaxed text-fg" v-html="inline(c.definition)" />
        </section>
        <section v-if="c.explanation" aria-labelledby="exp-h">
          <h2 id="exp-h" class="eyebrow mb-2 flex items-center gap-2"><Lightbulb class="size-3.5" aria-hidden="true" />Explicación práctica</h2>
          <div class="prose" v-html="paragraphs(c.explanation)" />
        </section>
        <section v-if="c.howItWorks" aria-labelledby="how-h">
          <h2 id="how-h" class="eyebrow mb-2 flex items-center gap-2"><Cog class="size-3.5" aria-hidden="true" />Cómo funciona</h2>
          <div class="prose" v-html="paragraphs(c.howItWorks)" />
        </section>
        <section v-if="c.examples.length" aria-labelledby="ex-h">
          <h2 id="ex-h" class="eyebrow mb-2 flex items-center gap-2"><ListChecks class="size-3.5" aria-hidden="true" />Ejemplos y usos</h2>
          <ul class="prose"><li v-for="e in c.examples" :key="e" v-html="inline(e)" /></ul>
        </section>
        <section v-if="c.advantages.length || c.limitations.length" aria-labelledby="pros-h" class="grid grid-cols-[minmax(0,1fr)] gap-6 md:grid-cols-2">
          <h2 id="pros-h" class="sr-only">Ventajas y limitaciones</h2>
          <div v-if="c.advantages.length">
            <h3 class="eyebrow mb-2 flex items-center gap-2"><Scale class="size-3.5" aria-hidden="true" />Ventajas</h3>
            <ul class="prose"><li v-for="e in c.advantages" :key="e" v-html="inline(e)" /></ul>
          </div>
          <div v-if="c.limitations.length">
            <h3 class="eyebrow mb-2 flex items-center gap-2"><Scale class="size-3.5" aria-hidden="true" />Limitaciones</h3>
            <ul class="prose"><li v-for="e in c.limitations" :key="e" v-html="inline(e)" /></ul>
          </div>
        </section>
        <section v-if="c.risks" aria-labelledby="risk-h">
          <h2 id="risk-h" class="eyebrow mb-2 flex items-center gap-2"><TriangleExclamationPoint class="size-3.5" aria-hidden="true" />Riesgos y errores habituales</h2>
          <div class="prose" v-html="paragraphs(c.risks)" />
        </section>
        <section v-if="c.tools.length" aria-labelledby="tools-h">
          <h2 id="tools-h" class="eyebrow mb-2 flex items-center gap-2"><Wrench class="size-3.5" aria-hidden="true" />Herramientas relacionadas</h2>
          <ul class="prose"><li v-for="e in c.tools" :key="e" v-html="inline(e)" /></ul>
        </section>
        <section v-if="c.importance" aria-labelledby="imp-h">
          <h2 id="imp-h" class="eyebrow mb-2 flex items-center gap-2"><ShieldCheck class="size-3.5" aria-hidden="true" />Por qué importa en ciberseguridad</h2>
          <div class="prose" v-html="paragraphs(c.importance)" />
        </section>
        <section v-if="c.related.length" aria-labelledby="rel-h">
          <h2 id="rel-h" class="eyebrow mb-3 flex items-center gap-2"><Link2 class="size-3.5" aria-hidden="true" />Conceptos relacionados</h2>
          <ul class="divided surface overflow-hidden" data-testid="related">
            <li v-for="r in c.related" :key="r.id">
              <RouterLink :to="`/biblioteca/conceptos/${r.id}`" class="group flex flex-col gap-1 px-4 py-3 transition-colors hover:bg-raised sm:flex-row sm:gap-4">
                <span class="shrink-0 break-words font-mono sm:w-36 text-ui font-medium text-fg group-hover:text-accent-strong">{{ r.acronym || r.name }}</span>
                <span class="min-w-0 text-small text-fg-muted"><span v-if="r.acronym" class="text-fg">{{ r.name }}. </span>{{ plainText(r.definition) }}</span>
              </RouterLink>
            </li>
          </ul>
        </section>
        <section v-if="c.referencedBy.length" aria-labelledby="refby-h">
          <h2 id="refby-h" class="eyebrow mb-3">También aparece junto a</h2>
          <ul class="flex flex-wrap gap-1.5">
            <li v-for="r in c.referencedBy" :key="r.id">
              <RouterLink :to="`/biblioteca/conceptos/${r.id}`" :title="plainText(r.definition)" class="inline-flex h-7 items-center rounded-sm border border-line-strong px-2 font-mono text-small text-fg-muted transition-colors hover:border-accent/50 hover:text-accent">{{ r.acronym || r.name }}</RouterLink>
            </li>
          </ul>
        </section>
      </div>

      <aside class="space-y-6 lg:sticky lg:top-[calc(var(--topbar-h)+1.5rem)] lg:self-start">
        <section aria-labelledby="where-h">
          <h2 id="where-h" class="eyebrow mb-2 flex items-center gap-2"><BookOpen class="size-3.5" aria-hidden="true" />Dónde se estudia</h2>
          <ul v-if="c.topics.length" class="space-y-1">
            <li v-for="t in c.topics" :key="`${t.topicId}-${t.sectionId}`">
              <RouterLink
                :to="{ path: `/asignaturas/${t.subjectId}/temas/${t.topicId}`, query: t.sectionId ? { seccion: t.sectionId } : {} }"
                class="topic-ref block rounded-md border border-line px-3 py-2.5 transition-colors hover:border-line-strong hover:bg-panel" data-testid="topic-ref"
              >
                <span class="block text-caption text-fg-subtle">{{ t.subjectTitle }}<template v-if="t.unitCode"> · <span class="font-mono">{{ t.unitCode }}</span></template></span>
                <span class="block text-ui font-medium text-fg">{{ t.topicTitle }}</span>
                <span v-if="t.sectionTitle" class="mt-0.5 flex items-center gap-1.5 text-small text-fg-muted"><CornerDownRight class="size-3.5 text-accent" aria-hidden="true" />{{ t.sectionTitle }}</span>
              </RouterLink>
            </li>
          </ul>
          <p v-else class="text-small text-fg-subtle">Sin tema asociado.</p>
        </section>
        <section v-if="c.labs.length" aria-labelledby="labs-h">
          <h2 id="labs-h" class="eyebrow mb-2 flex items-center gap-2"><FlaskConical class="size-3.5" aria-hidden="true" />Dónde se practica</h2>
          <ul class="space-y-1">
            <li v-for="l in c.labs" :key="l.id">
              <RouterLink :to="`/laboratorios/${l.id}`" class="block rounded-md border border-line px-3 py-2 text-small text-fg transition-colors hover:border-line-strong hover:bg-panel" data-testid="lab-ref">{{ l.title }}</RouterLink>
            </li>
          </ul>
        </section>
        <p v-if="c.favoritedAt" class="text-small text-fg-subtle">En favoritos desde {{ formatDate(c.favoritedAt) }}.</p>
        <nav aria-label="Conceptos de la misma categoría" class="grid grid-cols-2 gap-2">
          <RouterLink v-if="c.prev" :to="`/biblioteca/conceptos/${c.prev.id}`" class="rounded-md border border-line px-3 py-2 transition-colors hover:border-line-strong hover:bg-panel">
            <span class="flex items-center gap-1 text-caption text-fg-subtle"><ArrowLeft class="size-3" aria-hidden="true" />Anterior</span>
            <span class="block truncate font-mono text-small text-fg">{{ c.prev.acronym || c.prev.name }}</span>
          </RouterLink>
          <span v-else />
          <RouterLink v-if="c.next" :to="`/biblioteca/conceptos/${c.next.id}`" class="rounded-md border border-line px-3 py-2 text-right transition-colors hover:border-line-strong hover:bg-panel">
            <span class="flex items-center justify-end gap-1 text-caption text-fg-subtle">Siguiente<ArrowRight class="size-3" aria-hidden="true" /></span>
            <span class="block truncate font-mono text-small text-fg">{{ c.next.acronym || c.next.name }}</span>
          </RouterLink>
        </nav>
      </aside>
    </div>
  </article>
</template>
