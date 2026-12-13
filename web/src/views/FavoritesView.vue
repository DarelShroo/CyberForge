<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { RouterLink } from 'vue-router';
import { api } from '@/api/client';
import { useAsync } from '@/composables/useAsync';
import { usePage } from '@/composables/usePage';
import { useFavorites } from '@/composables/useFavorites';
import PageHeader from '@/components/PageHeader.vue';
import ConceptRow from '@/components/library/ConceptRow.vue';
import EmptyState from '@/components/ui/EmptyState.vue';
import LoadingState from '@/components/ui/LoadingState.vue';
import ErrorState from '@/components/ui/ErrorState.vue';

usePage({ title: 'Favoritos', crumbs: [{ label: 'Biblioteca', to: '/biblioteca' }, { label: 'Favoritos' }] });
const fav = useFavorites();
const { data: lib, error, loading, reload } = useAsync(() => api.concepts());
// Un concepto quitado aquí sigue visible hasta recargar, para poder deshacer un clic accidental.
const shownIds = ref<string[]>([]);
watch(lib, (l) => { if (l) { fav.set(l.favorites); shownIds.value = [...l.favorites]; } });
const byId = computed(() => Object.fromEntries((lib.value?.concepts ?? []).map((c) => [c.id, c])));
const categoriesById = computed(() => Object.fromEntries((lib.value?.categories ?? []).map((c) => [c.id, c])));
const list = computed(() => shownIds.value.map((id) => byId.value[id]).filter(Boolean));
</script>

<template>
  <div>
    <PageHeader eyebrow="Biblioteca de conceptos" title="Tus favoritos" lead="Los conceptos que has marcado, del más reciente al más antiguo. Se guardan con tu progreso y no se borran al reiniciarlo." />
    <LoadingState v-if="loading && !lib" />
    <ErrorState v-else-if="error" :error="error" :retry="reload" />
    <div v-else-if="list.length" class="divided surface overflow-hidden" data-testid="favorites-list">
      <ConceptRow v-for="c in list" :key="c.id" :concept="c" :category="categoriesById[c.category]" />
    </div>
    <EmptyState v-else-if="lib" title="Todavía no tienes favoritos." description="Pulsa la estrella de cualquier concepto para guardarlo aquí.">
      <RouterLink to="/biblioteca" class="link text-small">Explorar la biblioteca</RouterLink>
    </EmptyState>
  </div>
</template>
