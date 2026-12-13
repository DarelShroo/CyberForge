<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { onKeyStroke, refDebounced } from '@vueuse/core';
import { Search, Star, X, ArrowRight } from '@lucide/vue';
import { api } from '@/api/client';
import { useAsync } from '@/composables/useAsync';
import { usePage } from '@/composables/usePage';
import { useFavorites } from '@/composables/useFavorites';
import { buildIndex, search } from '@/lib/concept-search.mjs';
import { formatDay, plainText, plural } from '@/lib/utils';
import { iconFor } from '@/lib/icons';
import ConceptRow from '@/components/library/ConceptRow.vue';
import TextInput from '@/components/ui/TextInput.vue';
import Kbd from '@/components/ui/Kbd.vue';
import Button from '@/components/ui/Button.vue';
import EmptyState from '@/components/ui/EmptyState.vue';
import LoadingState from '@/components/ui/LoadingState.vue';
import ErrorState from '@/components/ui/ErrorState.vue';

usePage({ title: 'Biblioteca', crumbs: [{ label: 'Biblioteca' }] });
const route = useRoute();
const router = useRouter();
const fav = useFavorites();
const { data: lib, error, loading, reload } = useAsync(() => api.concepts());
watch(lib, (l) => { if (l) fav.set(l.favorites); });

const index = computed(() => (lib.value ? buildIndex(lib.value.concepts) : null));
const byId = computed(() => Object.fromEntries((lib.value?.concepts ?? []).map((c) => [c.id, c])));
const categoriesById = computed(() => Object.fromEntries((lib.value?.categories ?? []).map((c) => [c.id, c])));

const query = ref((route.query.q as string) ?? '');
const debounced = refDebounced(query, 60);
const trimmed = computed(() => debounced.value.trim());
const results = computed(() => (index.value && trimmed.value ? search(index.value, trimmed.value) : []));
watch(trimmed, (q) => { void router.replace({ query: q ? { q } : {} }); });

const input = ref<InstanceType<typeof TextInput> | null>(null);
onMounted(() => {
  // Solo en escritorio: en el móvil abriría el teclado sobre la página.
  if (!query.value && matchMedia('(min-width: 1024px)').matches) setTimeout(() => input.value?.focus(), 50);
});
onKeyStroke('/', (e) => {
  const el = document.activeElement as HTMLElement | null;
  if (e.ctrlKey || e.metaKey || e.altKey || (el && /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName))) return;
  e.preventDefault();
  input.value?.focus();
  input.value?.select();
});

function openFirst() {
  const q = query.value.trim();
  if (!index.value || !q) return;
  const first = search(index.value, q)[0];
  if (first) void router.push(`/biblioteca/conceptos/${first.concept.id}`);
}
function clear() { query.value = ''; input.value?.focus(); }

const featured = computed(() => lib.value?.concepts.filter((c) => c.featured) ?? []);
const latestDate = computed(() => (lib.value?.concepts ?? []).reduce((max, c) => (c.added > max ? c.added : max), ''));
const latest = computed(() => (lib.value?.concepts ?? []).filter((c) => c.added === latestDate.value).sort((a, b) => b.position - a.position).slice(0, 6));
const favList = computed(() => fav.order.value.map((id) => byId.value[id]).filter(Boolean));
</script>

<template>
  <LoadingState v-if="loading && !lib" />
  <ErrorState v-else-if="error" :error="error" :retry="reload" />
  <div v-else-if="lib">
    <header class="mb-8 max-w-3xl">
      <p class="eyebrow mb-2">Enciclopedia técnica del curso</p>
      <h1 class="text-h1 font-semibold tracking-tight">{{ lib.title }}</h1>
      <p class="mt-2 text-body text-fg-muted">{{ lib.description }}</p>
      <form role="search" class="mt-6" data-page-search @submit.prevent="openFirst">
        <TextInput
          ref="input" v-model="query" type="search" class="h-11 px-3.5" input-class="text-body"
          placeholder="Busca por nombre, sigla, definición o etiqueta: RPO, firma digital, ransomware…" aria-label="Buscar conceptos"
          autocomplete="off" spellcheck="false" @keydown.esc="clear"
        >
          <template #icon><Search aria-hidden="true" /></template>
          <template #end><Kbd>/</Kbd></template>
        </TextInput>
      </form>
      <p class="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-small text-fg-subtle" data-testid="library-stats">
        <span><span class="font-mono text-fg">{{ lib.concepts.length }}</span> conceptos</span>
        <span><span class="font-mono text-fg">{{ lib.categories.length }}</span> categorías</span>
        <RouterLink to="/biblioteca/favoritos" class="hover:text-fg"><span class="font-mono text-fg">{{ fav.order.value.length }}</span> {{ fav.order.value.length === 1 ? 'favorito' : 'favoritos' }}</RouterLink>
      </p>
    </header>

    <!-- Resultados -->
    <section v-if="trimmed" aria-live="polite" aria-labelledby="results-h" data-testid="search-results">
      <div class="mb-3 flex items-center justify-between gap-3">
        <h2 id="results-h" class="text-h3 font-semibold">{{ results.length ? `${plural(results.length, 'resultado', 'resultados')} para «${trimmed}»` : `Sin resultados para «${trimmed}»` }}</h2>
        <Button variant="ghost" size="sm" @click="clear"><X aria-hidden="true" />Limpiar</Button>
      </div>
      <div v-if="results.length" class="divided surface overflow-hidden">
        <ConceptRow v-for="r in results" :key="r.concept.id" :concept="r.concept" :query="trimmed" :match="r" :category="categoriesById[r.concept.category]" />
      </div>
      <EmptyState v-else title="Ningún concepto coincide" description="Prueba con la sigla (p. ej. CVE), el nombre completo o una palabra de la definición." />
    </section>

    <!-- Exploración -->
    <div v-else class="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[17rem_minmax(0,1fr)]">
      <nav aria-labelledby="cats-h" class="lg:sticky lg:top-[calc(var(--topbar-h)+1.5rem)] lg:self-start">
        <h2 id="cats-h" class="eyebrow mb-2">Categorías</h2>
        <ol class="grid grid-cols-[minmax(0,1fr)] gap-0.5 sm:grid-cols-2 lg:grid-cols-1" data-testid="category-list">
          <li v-for="(c, i) in lib.categories" :key="c.id">
            <RouterLink :to="`/biblioteca/categorias/${c.id}`" class="group flex items-center gap-2.5 rounded-md px-2.5 py-1.5 text-ui text-fg-muted transition-colors hover:bg-panel hover:text-fg" :title="c.description">
              <span class="w-5 shrink-0 font-mono text-caption text-fg-subtle">{{ String(i + 1).padStart(2, '0') }}</span>
              <component :is="iconFor(c.icon)" class="size-4 shrink-0 text-fg-subtle group-hover:text-accent" aria-hidden="true" />
              <span class="min-w-0 grow truncate">{{ c.title }}</span>
              <span class="shrink-0 font-mono text-caption text-fg-subtle">{{ c.count }}</span>
            </RouterLink>
          </li>
        </ol>
      </nav>

      <div class="min-w-0 space-y-10">
        <section aria-labelledby="fav-h" data-testid="favorites-preview">
          <div class="mb-3 flex items-baseline justify-between gap-3">
            <h2 id="fav-h" class="flex items-center gap-2 text-h3 font-semibold"><Star class="size-4 text-warning" aria-hidden="true" />Tus favoritos</h2>
            <RouterLink v-if="favList.length" to="/biblioteca/favoritos" class="text-small text-fg-muted hover:text-fg">Ver todos ({{ favList.length }})</RouterLink>
          </div>
          <ul v-if="favList.length" class="flex flex-wrap gap-1.5">
            <li v-for="c in favList.slice(0, 12)" :key="c.id">
              <RouterLink :to="`/biblioteca/conceptos/${c.id}`" :title="plainText(c.definition)" class="inline-flex h-8 items-center rounded-md border border-line-strong bg-panel px-2.5 font-mono text-small text-fg transition-colors hover:border-accent/50 hover:text-accent">{{ c.acronym || c.name }}</RouterLink>
            </li>
          </ul>
          <p v-else class="text-small text-fg-subtle">Marca un concepto con la estrella para tenerlo a mano aquí. Los favoritos se guardan con tu progreso.</p>
        </section>

        <section v-if="featured.length" aria-labelledby="featured-h">
          <div class="mb-3 flex items-baseline justify-between gap-3">
            <h2 id="featured-h" class="text-h3 font-semibold">Conceptos destacados</h2>
            <span class="text-small text-fg-subtle">Ideas que vertebran el curso</span>
          </div>
          <div class="grid grid-cols-[minmax(0,1fr)] gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-2">
            <RouterLink v-for="c in featured" :key="c.id" :to="`/biblioteca/conceptos/${c.id}`" class="group bg-panel px-4 py-3.5 transition-colors hover:bg-raised">
              <span class="block font-mono text-[0.95rem] font-medium text-fg group-hover:text-accent-strong">{{ c.acronym || c.name }}<span v-if="c.acronym" class="ml-2 font-sans text-small font-normal text-fg-subtle">{{ c.name }}</span></span>
              <span class="mt-1 line-clamp-2 block text-small text-fg-muted">{{ plainText(c.definition) }}</span>
            </RouterLink>
          </div>
        </section>

        <section aria-labelledby="latest-h">
          <div class="mb-3 flex items-baseline justify-between gap-3">
            <h2 id="latest-h" class="text-h3 font-semibold">Últimas incorporaciones</h2>
            <span v-if="latestDate" class="text-small text-fg-subtle">Añadidos el {{ formatDay(`${latestDate}T00:00:00`) }}</span>
          </div>
          <div class="divided surface overflow-hidden">
            <ConceptRow v-for="c in latest" :key="c.id" :concept="c" :category="categoriesById[c.category]" />
          </div>
          <RouterLink to="/biblioteca/categorias/fundamentos" class="mt-3 inline-flex items-center gap-1.5 text-small text-fg-muted hover:text-fg">Empezar por los fundamentos <ArrowRight class="size-3.5" aria-hidden="true" /></RouterLink>
        </section>
      </div>
    </div>
  </div>
</template>
