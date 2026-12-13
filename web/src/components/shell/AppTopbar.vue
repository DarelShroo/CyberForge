<script setup lang="ts">
import { RouterLink } from 'vue-router';
import { Search } from '@lucide/vue';
import { pageState } from '@/composables/usePage';
import Breadcrumbs from '@/components/ui/Breadcrumbs.vue';
import Kbd from '@/components/ui/Kbd.vue';
import MobileNav from './MobileNav.vue';
import BrandMark from './BrandMark.vue';
import ProfileMenu from './ProfileMenu.vue';

defineEmits<{ search: [] }>();
</script>

<template>
  <header class="sticky top-0 z-[var(--z-sticky)] flex h-(--topbar-h) items-center gap-3 border-b border-line bg-canvas/90 px-4 backdrop-blur-md sm:px-6 lg:px-8" data-testid="topbar">
    <MobileNav />
    <RouterLink to="/" class="lg:hidden" aria-label="CyberForge, ir al panel"><BrandMark /></RouterLink>
    <div class="hidden min-w-0 grow md:block"><Breadcrumbs v-if="pageState.crumbs.length" :crumbs="pageState.crumbs" /></div>
    <div class="grow md:hidden" />
    <button
      type="button"
      class="flex h-8 shrink-0 items-center gap-2 rounded-md border border-line-strong bg-panel px-2.5 text-small text-fg-subtle transition-colors hover:border-fg-subtle/50 hover:text-fg-muted"
      title="Buscar en CyberForge (Ctrl+K)" aria-keyshortcuts="Control+K" @click="$emit('search')"
    >
      <Search class="size-4" aria-hidden="true" />
      <span class="sr-only sm:not-sr-only">Buscar</span>
      <span class="hidden items-center gap-0.5 sm:flex"><Kbd>Ctrl</Kbd><Kbd>K</Kbd></span>
    </button>
    <ProfileMenu />
  </header>
</template>
