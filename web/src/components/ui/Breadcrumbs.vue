<script setup lang="ts">
import { RouterLink } from 'vue-router';
import type { Crumb } from '@/composables/usePage';

defineProps<{ crumbs: Crumb[] }>();
</script>

<template>
  <nav aria-label="Ruta de navegación" class="min-w-0">
    <ol class="flex min-w-0 items-center gap-1.5 text-small">
      <li v-for="(c, i) in crumbs" :key="i" class="flex min-w-0 items-center gap-1.5" :class="i < crumbs.length - 2 ? 'max-md:hidden' : ''">
        <span v-if="i > 0" class="text-fg-subtle/70" aria-hidden="true">/</span>
        <RouterLink v-if="c.to && i < crumbs.length - 1" :to="c.to" class="truncate text-fg-muted transition-colors hover:text-fg">{{ c.label }}</RouterLink>
        <span v-else class="truncate text-fg" :aria-current="i === crumbs.length - 1 ? 'page' : undefined">{{ c.label }}</span>
      </li>
    </ol>
  </nav>
</template>
