<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import { Search } from '@lucide/vue';
import { api } from '@/api/client';
import { useAsync } from '@/composables/useAsync';
import { usePage } from '@/composables/usePage';
import { useFavorites } from '@/composables/useFavorites';
import { buildIndex, search, type SearchMatch } from '@/lib/concept-search.mjs';
import { plural } from '@/lib/utils';
import { iconFor } from '@/lib/icons';
import PageHeader from '@/components/PageHeader.vue';
import ConceptRow from '@/components/library/ConceptRow.vue';
import TextInput from '@/components/ui/TextInput.vue';
import SegmentedControl from '@/components/ui/SegmentedControl.vue';
import SelectField from '@/components/ui/SelectField.vue';
import EmptyState from '@/components/ui/EmptyState.vue';
import LoadingState from '@/components/ui/LoadingState.vue';
import ErrorState from '@/components/ui/ErrorState.vue';

const props = defineProps<{ categoryId: string }>();
const fav = useFavorites();
const { data: lib, error, loading, reload } = useAsync(() => api.concepts(), [() => props.categoryId]);
watch(lib, (l) => { if (l) fav.set(l.favorites); });

const cat = computed(() => lib.value?.categories.find((c) => c.id === props.categoryId) ?? null);
usePage(() => ({ title: cat.value?.title, crumbs: [{ label: 'Biblioteca', to: '/biblioteca' }, { label: cat.value?.title ?? '…' }] }));

const items = computed(() => lib.value?.concepts.filter((c) => c.category === props.categoryId) ?? []);
const level = ref('all');
const filter = ref('');
const sort = ref('order');
const levelOptions = computed(() => [
  { value: 'all', label: 'Todos', count: items.value.length },
  ...(lib.value?.levels ?? []).map((l) => ({ value: l, label: l, count: items.value.filter((c) => c.level === l).length })).filter((o) => o.count),
]);

const shown = computed(() => {
  let list = items.value.filter((c) => level.value === 'all' || c.level === level.value);
  let matches: Map<string, SearchMatch> | null = null;
  const q = filter.value.trim();
  if (q) {
    matches = new Map(search(buildIndex(list), q, 500).map((r) => [r.concept.id, r] as const));
    list = list.filter((c) => matches!.has(c.id));
  }
  if (sort.value === 'alpha') list = [...list].sort((a, b) => (a.acronym || a.name).localeCompare(b.acronym || b.name, 'es'));
  return list.map((c) => ({ concept: c, match: matches?.get(c.id) ?? null }));
});
</script>

<template>
  <LoadingState v-if="loading && !lib" />
  <ErrorState v-else-if="error" :error="error" :retry="reload" />
  <EmptyState v-else-if="lib && !cat" title="Categoría no encontrada"><RouterLink to="/biblioteca" class="link">Volver a la biblioteca</RouterLink></EmptyState>
  <div v-else-if="lib && cat">
    <PageHeader :title="cat.title" :lead="cat.description">
      <template #eyebrow><span class="inline-flex items-center gap-2"><component :is="iconFor(cat.icon)" class="size-3.5 text-accent" aria-hidden="true" />Categoría · {{ plural(items.length, 'concepto', 'conceptos') }}</span></template>
    </PageHeader>

    <div class="sticky top-(--topbar-h) z-10 -mx-4 mb-4 flex flex-wrap items-center gap-3 border-b border-line bg-canvas/95 px-4 py-3 backdrop-blur-md sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8">
      <TextInput v-model="filter" type="search" class="w-full sm:w-64" placeholder="Filtrar en esta categoría…" aria-label="Filtrar conceptos de la categoría" autocomplete="off">
        <template #icon><Search aria-hidden="true" /></template>
      </TextInput>
      <SegmentedControl v-model="level" label="Nivel" :options="levelOptions" />
      <SelectField v-model="sort" label="Orden" class="sm:ml-auto" :options="[{ value: 'order', label: 'Didáctico' }, { value: 'alpha', label: 'Alfabético' }]" />
    </div>

    <div v-if="shown.length" class="divided surface overflow-hidden" data-testid="category-concepts">
      <ConceptRow v-for="r in shown" :key="r.concept.id" :concept="r.concept" :query="filter.trim()" :match="r.match" />
    </div>
    <EmptyState v-else title="Ningún concepto de esta categoría coincide con el filtro." />

    <section class="mt-12" aria-labelledby="other-h">
      <h2 id="other-h" class="eyebrow mb-3">Otras categorías</h2>
      <ul class="flex flex-wrap gap-1.5">
        <li v-for="c in lib.categories.filter((x) => x.id !== cat!.id)" :key="c.id">
          <RouterLink :to="`/biblioteca/categorias/${c.id}`" class="inline-flex h-8 items-center gap-2 rounded-md border border-line px-2.5 text-small text-fg-muted transition-colors hover:border-line-strong hover:text-fg">
            <component :is="iconFor(c.icon)" class="size-3.5 text-fg-subtle" aria-hidden="true" />{{ c.title }}
          </RouterLink>
        </li>
      </ul>
    </section>
  </div>
</template>
