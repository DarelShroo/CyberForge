<script setup lang="ts">
import { RouterView, useRoute } from 'vue-router';
import { TooltipProvider } from 'reka-ui';
import { onKeyStroke } from '@vueuse/core';
import AppSidebar from '@/components/shell/AppSidebar.vue';
import AppTopbar from '@/components/shell/AppTopbar.vue';
import CommandPalette from '@/components/shell/CommandPalette.vue';
import Toaster from '@/components/ui/Toaster.vue';
import ConfirmHost from '@/components/ui/ConfirmHost.vue';
import { searchOpen } from '@/composables/useSearch';

const route = useRoute();


// «/» abre la búsqueda global salvo que la página tenga su propio buscador o se esté escribiendo.
onKeyStroke('/', (e) => {
  const el = document.activeElement as HTMLElement | null;
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  if (el && (/^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName) || el.isContentEditable || el.closest('.term-host'))) return;
  if (document.querySelector('[data-page-search]')) return;
  e.preventDefault();
  searchOpen.value = true;
});
</script>

<template>
  <TooltipProvider>
    <template v-if="route.meta.public">
      <RouterView />
      <Toaster />
    </template>
    <template v-else>
      <a href="#main" class="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[var(--z-toast)] focus:rounded-md focus:bg-accent focus:px-3 focus:py-2 focus:text-accent-ink" @click.prevent="($refs.main as HTMLElement)?.focus()">Saltar al contenido</a>
      <AppSidebar />
      <div class="min-h-dvh lg:pl-(--sidebar-w)">
        <AppTopbar @search="searchOpen = true" />
        <main id="main" ref="main" tabindex="-1" class="mx-auto w-full max-w-(--content-max) px-4 pt-6 pb-20 outline-none sm:px-6 lg:px-8 lg:pt-8">
          <RouterView v-slot="{ Component }">
            <Transition name="page" mode="out-in">
              <component :is="Component" :key="route.path" />
            </Transition>
          </RouterView>
        </main>
      </div>
      <CommandPalette v-model:open="searchOpen" />
      <Toaster />
      <ConfirmHost />
    </template>
  </TooltipProvider>
</template>

<style>
.page-enter-active { transition: opacity 160ms var(--ease-out-quint), transform 200ms var(--ease-out-quint); }
.page-leave-active { transition: opacity 90ms ease-in; }
.page-enter-from { opacity: 0; transform: translateY(4px); }
.page-leave-to { opacity: 0; }
</style>
