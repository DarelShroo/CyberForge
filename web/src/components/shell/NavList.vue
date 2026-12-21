<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router';
import { computed } from 'vue';
import { navFor } from './nav';
import { useAuth } from '@/composables/useAuth';

const route = useRoute();
const { profile } = useAuth();
const groups = computed(() => navFor(profile.value?.role));
const active = computed(() => route.meta.nav as string | undefined);
defineEmits<{ navigate: [] }>();
</script>

<template>
  <nav aria-label="Navegación principal" class="flex flex-col gap-5">
    <div v-for="(g, gi) in groups" :key="gi">
      <p v-if="g.label" class="eyebrow mb-1.5 px-2.5">{{ g.label }}</p>
      <ul class="flex flex-col gap-0.5">
        <li v-for="item in g.items" :key="item.id">
          <RouterLink
            :to="item.to" :data-nav="item.id" :aria-current="active === item.id ? 'page' : undefined"
            class="group relative flex h-9 items-center gap-3 rounded-md px-2.5 text-ui transition-colors"
            :class="active === item.id ? 'bg-overlay text-fg' : 'text-fg-muted hover:bg-hover/60 hover:text-fg'"
            @click="$emit('navigate')"
          >
            <span v-if="active === item.id" class="absolute top-2 bottom-2 -left-3 w-0.5 rounded-full bg-accent" aria-hidden="true" />
            <component :is="item.icon" class="size-4 shrink-0" :class="active === item.id ? 'text-accent' : 'text-fg-subtle group-hover:text-fg-muted'" aria-hidden="true" />
            {{ item.label }}
          </RouterLink>
        </li>
      </ul>
    </div>
  </nav>
</template>
