<script setup lang="ts">
/**
 * Búsqueda global (Ctrl/⌘+K o «/» fuera de un campo): conceptos de la
 * biblioteca, temas, laboratorios y asignaturas. Los datos se cargan la
 * primera vez que se abre, de la misma API que usa el resto de la app.
 */
import { computed, nextTick, ref, shallowRef, watch } from 'vue';
import { useRouter } from 'vue-router';
import { onKeyStroke } from '@vueuse/core';
import { DialogRoot, DialogPortal, DialogOverlay, DialogContent, DialogTitle, DialogDescription, VisuallyHidden } from 'reka-ui';
import { Search, BookOpen, FlaskConical, Library, GraduationCap, CornerDownLeft } from '@lucide/vue';
import { api } from '@/api/client';
import { buildIndex, search, normalize } from '@/lib/concept-search.mjs';
import { plainText } from '@/lib/utils';
import Kbd from '@/components/ui/Kbd.vue';
import Spinner from '@/components/ui/Spinner.vue';

interface Item { key: string; group: string; title: string; detail: string; to: string; mono?: string }

const open = defineModel<boolean>('open', { default: false });
const router = useRouter();
const query = ref('');
const active = ref(0);
const loading = ref(false);
const failed = ref(false);
const input = ref<HTMLInputElement | null>(null);
const data = shallowRef<{ conceptIndex: ReturnType<typeof buildIndex>; items: (Item & { norm: string })[] } | null>(null);

async function load() {
  if (data.value || loading.value) return;
  loading.value = true;
  failed.value = false;
  try {
    const [lib, labs, subjects] = await Promise.all([api.concepts(), api.labs(), api.subjects()]);
    const details = await Promise.all(subjects.filter((s) => s.topicCount > 0).map((s) => api.subject(s.id)));
    const items: Item[] = [
      ...subjects.map((s) => ({ key: `s-${s.id}`, group: 'Asignaturas', title: s.title, detail: s.description, to: `/asignaturas/${s.id}` })),
      ...details.flatMap((d) => [...d.topics, ...d.otherTopics].map((t) => {
        const unit = d.units.find((u) => u.id === t.unit);
        return { key: `t-${d.id}-${t.id}`, group: 'Temas', title: t.title, detail: `${d.title}${unit ? ` · ${unit.code}` : ''} — ${t.summary}`, to: `/asignaturas/${d.id}/temas/${t.id}`, mono: unit?.code };
      })),
      ...labs.map((l) => ({ key: `l-${l.id}`, group: 'Laboratorios', title: l.title, detail: l.summary, to: `/laboratorios/${l.id}` })),
    ];
    data.value = {
      conceptIndex: buildIndex(lib.concepts),
      items: items.map((i) => ({ ...i, norm: normalize(`${i.title} ${i.detail} ${i.mono ?? ''}`) })),
    };
  } catch {
    failed.value = true;
  } finally {
    loading.value = false;
  }
}

const results = computed<Item[]>(() => {
  const q = query.value.trim();
  if (!data.value || !q) return [];
  const words = normalize(q).split(' ').filter(Boolean);
  const others = data.value.items.filter((i) => words.every((w) => i.norm.includes(w))).slice(0, 8);
  const concepts = search(data.value.conceptIndex, q, 8).map((r) => ({
    key: `c-${r.concept.id}`, group: 'Conceptos', title: r.concept.acronym ? `${r.concept.acronym} · ${r.concept.name}` : r.concept.name,
    detail: plainText(r.concept.definition), to: `/biblioteca/conceptos/${r.concept.id}`,
  }));
  return [...concepts, ...others.filter((i) => i.group === 'Temas'), ...others.filter((i) => i.group === 'Laboratorios'), ...others.filter((i) => i.group === 'Asignaturas')];
});
const groups = computed(() => {
  const out: { name: string; items: { item: Item; index: number }[] }[] = [];
  results.value.forEach((item, index) => {
    let g = out.find((x) => x.name === item.group);
    if (!g) out.push((g = { name: item.group, items: [] }));
    g.items.push({ item, index });
  });
  return out;
});
const GROUP_ICON = { Conceptos: Library, Temas: BookOpen, Laboratorios: FlaskConical, Asignaturas: GraduationCap } as const;

watch(results, () => { active.value = 0; });
watch(open, async (v) => {
  if (!v) return;
  query.value = '';
  void load();
  await nextTick();
  input.value?.focus();
});

function go(item: Item | undefined) {
  if (!item) return;
  open.value = false;
  void router.push(item.to);
}

function onKey(e: KeyboardEvent) {
  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    const n = results.value.length;
    if (!n) return;
    active.value = (active.value + (e.key === 'ArrowDown' ? 1 : n - 1)) % n;
    document.getElementById(`cmd-opt-${active.value}`)?.scrollIntoView({ block: 'nearest' });
  } else if (e.key === 'Enter') {
    e.preventDefault();
    go(results.value[active.value]);
  }
}

onKeyStroke(['k', 'K'], (e) => {
  if (!(e.ctrlKey || e.metaKey)) return;
  e.preventDefault();
  open.value = !open.value;
});
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-[var(--z-overlay)] bg-black/55 data-[state=open]:animate-fade-in" />
      <DialogContent
        class="fixed top-[12vh] left-1/2 z-[var(--z-overlay)] flex max-h-[72vh] w-[min(94vw,40rem)] -translate-x-1/2 flex-col overflow-hidden rounded-lg border border-line-strong bg-raised shadow-overlay data-[state=open]:animate-rise"
      >
        <VisuallyHidden>
          <DialogTitle>Buscar en CyberForge</DialogTitle>
          <DialogDescription>Conceptos, temas, laboratorios y asignaturas. Flechas para moverte, Intro para abrir.</DialogDescription>
        </VisuallyHidden>
        <div class="flex h-12 items-center gap-3 border-b border-line px-4">
          <Search class="size-4 shrink-0 text-fg-subtle" aria-hidden="true" />
          <input
            ref="input" v-model="query" type="search" role="combobox" aria-expanded="true" aria-controls="cmd-results"
            :aria-activedescendant="results.length ? `cmd-opt-${active}` : undefined" aria-label="Buscar en CyberForge"
            placeholder="Busca un concepto, tema o laboratorio…" autocomplete="off" spellcheck="false"
            class="h-full grow bg-transparent text-body text-fg outline-none placeholder:text-fg-subtle [&::-webkit-search-cancel-button]:hidden"
            @keydown="onKey"
          />
          <Kbd>Esc</Kbd>
        </div>
        <div id="cmd-results" role="listbox" aria-label="Resultados" class="grow overflow-y-auto p-2">
          <p v-if="loading" class="flex items-center gap-2 px-3 py-6 text-small text-fg-subtle"><Spinner /> Cargando el índice…</p>
          <p v-else-if="failed" class="px-3 py-6 text-small text-danger">No se pudo cargar el índice de búsqueda.</p>
          <p v-else-if="!query.trim()" class="px-3 py-6 text-small text-fg-subtle">Escribe una sigla (<span class="tech">CVE</span>), un término o el título de un tema.</p>
          <p v-else-if="!results.length" class="px-3 py-6 text-small text-fg-muted">Sin resultados para «{{ query }}».</p>
          <div v-for="g in groups" :key="g.name" role="group" :aria-label="g.name" class="mb-1">
            <p class="eyebrow px-3 pt-2 pb-1">{{ g.name }}</p>
            <div
              v-for="{ item, index } in g.items" :id="`cmd-opt-${index}`" :key="item.key" role="option" :aria-selected="index === active"
              class="flex cursor-pointer items-start gap-3 rounded-md px-3 py-2"
              :class="index === active ? 'bg-overlay' : 'hover:bg-hover/50'"
              @mousemove="active = index" @click="go(item)"
            >
              <component :is="GROUP_ICON[g.name as keyof typeof GROUP_ICON]" class="mt-0.5 size-4 shrink-0 text-fg-subtle" aria-hidden="true" />
              <span class="min-w-0 grow">
                <span class="block truncate text-ui text-fg">{{ item.title }}</span>
                <span class="block truncate text-small text-fg-subtle">{{ item.detail }}</span>
              </span>
              <CornerDownLeft v-if="index === active" class="mt-1 size-3.5 shrink-0 text-fg-subtle" aria-hidden="true" />
            </div>
          </div>
        </div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>
