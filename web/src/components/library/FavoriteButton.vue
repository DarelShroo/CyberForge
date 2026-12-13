<script setup lang="ts">
import { computed } from 'vue';
import { Star } from '@lucide/vue';
import { useFavorites } from '@/composables/useFavorites';
import { cn } from '@/lib/utils';

const props = defineProps<{ id: string; withLabel?: boolean; class?: string }>();
const { isFav, toggle, busy } = useFavorites();
const on = computed(() => isFav(props.id));
const label = computed(() => (on.value ? 'Quitar de favoritos' : 'Añadir a favoritos'));
</script>

<template>
  <button
    type="button" :aria-pressed="on" :aria-label="withLabel ? undefined : label" :title="label" :disabled="busy.has(id)"
    :data-fav="id"
    :class="cn(
      'inline-flex shrink-0 items-center justify-center gap-2 rounded-md transition-colors disabled:opacity-60',
      withLabel ? 'h-8 border border-line-strong px-3 text-small hover:bg-hover' : 'size-8 hover:bg-hover',
      on ? 'text-warning' : 'text-fg-subtle hover:text-fg',
      props.class,
    )"
    @click.prevent.stop="toggle(id)"
  >
    <Star class="size-4" :fill="on ? 'currentColor' : 'none'" aria-hidden="true" />
    <span v-if="withLabel" :class="on ? 'text-fg' : 'text-fg-muted'">{{ on ? 'En favoritos' : 'Añadir a favoritos' }}</span>
  </button>
</template>
