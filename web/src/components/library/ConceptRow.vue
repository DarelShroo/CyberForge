<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { Tag } from '@lucide/vue';
import type { ConceptCategory, ConceptSummary } from '@/api/types';
import { esc, plainText } from '@/lib/utils';
import { highlight } from '@/lib/concept-search.mjs';
import FavoriteButton from './FavoriteButton.vue';
import LevelBadge from './LevelBadge.vue';

const props = defineProps<{ concept: ConceptSummary; query?: string; match?: { field: string | null; detail?: string | null } | null; category?: ConceptCategory | null }>();
const FIELD_LABEL: Record<string, string> = { alias: 'también llamado', tag: 'etiqueta' };
const hl = (text: string) => highlight(text, props.query ?? '', esc) as string;
</script>

<template>
  <article class="group relative flex gap-3 px-4 py-3.5 transition-colors hover:bg-raised" :data-concept="concept.id">
    <div class="min-w-0 grow">
      <h3 class="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
        <RouterLink :to="`/biblioteca/conceptos/${concept.id}`" class="after:absolute after:inset-0 font-mono text-[0.95rem] font-medium text-fg group-hover:text-accent-strong">
          <span v-html="hl(concept.acronym || concept.name)" />
        </RouterLink>
        <span v-if="concept.acronym" class="text-ui text-fg-muted" v-html="hl(concept.name)" />
      </h3>
      <p class="mt-1 line-clamp-2 text-ui text-fg-muted" v-html="hl(plainText(concept.definition))" />
      <p v-if="match?.field && FIELD_LABEL[match.field] && match.detail" class="mt-1 flex items-center gap-1.5 text-small text-fg-subtle">
        <Tag class="size-3.5" aria-hidden="true" />Coincide: {{ FIELD_LABEL[match.field!] }} «<span v-html="hl(match.detail)" />»
      </p>
      <p class="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-caption text-fg-subtle">
        <LevelBadge :level="concept.level" />
        <span v-if="category">{{ category.title }}</span>
        <span v-for="t in concept.tags.slice(0, 4)" :key="t" class="font-mono">#{{ t }}</span>
      </p>
    </div>
    <FavoriteButton :id="concept.id" class="relative z-10" />
  </article>
</template>

<style>
mark { background: rgb(184 227 90 / 0.22); color: inherit; border-radius: 2px; padding: 0; }
</style>
