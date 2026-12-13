<script setup lang="ts">
import { DialogRoot, DialogTrigger, DialogPortal, DialogOverlay, DialogContent, DialogTitle, DialogClose, VisuallyHidden } from 'reka-ui';
import { Menu, X } from '@lucide/vue';
import { ref } from 'vue';
import BrandMark from './BrandMark.vue';
import NavList from './NavList.vue';
import EnvStatus from './EnvStatus.vue';

const open = ref(false);
</script>

<template>
  <DialogRoot v-model:open="open">
    <DialogTrigger class="-ml-1.5 inline-flex size-9 items-center justify-center rounded-md text-fg-muted hover:bg-hover hover:text-fg lg:hidden" aria-label="Abrir menú">
      <Menu class="size-5" />
    </DialogTrigger>
    <DialogPortal>
      <DialogOverlay class="fixed inset-0 z-[var(--z-overlay)] bg-black/60 data-[state=open]:animate-fade-in" />
      <DialogContent class="drawer fixed inset-y-0 left-0 z-[var(--z-overlay)] flex w-[min(84vw,300px)] flex-col border-r border-line-strong bg-panel">
        <VisuallyHidden><DialogTitle>Menú</DialogTitle></VisuallyHidden>
        <div class="flex h-(--topbar-h) items-center justify-between px-4">
          <BrandMark />
          <DialogClose class="inline-flex size-9 items-center justify-center rounded-md text-fg-muted hover:bg-hover hover:text-fg" aria-label="Cerrar menú"><X class="size-5" /></DialogClose>
        </div>
        <div class="grow overflow-y-auto px-3 pt-3"><NavList @navigate="open = false" /></div>
        <div class="border-t border-line px-4 py-4"><EnvStatus /></div>
      </DialogContent>
    </DialogPortal>
  </DialogRoot>
</template>

<style>
.drawer[data-state='open'] { animation: drawer-in 220ms var(--ease-out-quint); }
.drawer[data-state='closed'] { animation: drawer-out 150ms ease-in; }
@keyframes drawer-in { from { transform: translateX(-100%); } to { transform: none; } }
@keyframes drawer-out { from { transform: none; } to { transform: translateX(-100%); } }
</style>
