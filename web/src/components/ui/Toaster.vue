<script setup lang="ts">
import { AnimatePresence, motion } from 'motion-v';
import { Check, CircleAlert, X } from '@lucide/vue';
import { toasts, dismiss } from '@/composables/useToast';
</script>

<template>
  <div class="pointer-events-none fixed right-4 bottom-4 z-[var(--z-toast)] flex w-[min(92vw,22rem)] flex-col gap-2" role="status" aria-live="polite" data-testid="toasts">
    <AnimatePresence>
      <motion.div
        v-for="t in toasts" :key="t.id" layout
        :initial="{ opacity: 0, y: 8, scale: 0.98 }" :animate="{ opacity: 1, y: 0, scale: 1 }" :exit="{ opacity: 0, y: 4, transition: { duration: 0.12 } }"
        :transition="{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }"
        class="pointer-events-auto flex items-start gap-2.5 rounded-md border bg-overlay px-3.5 py-2.5 text-ui shadow-overlay"
        :class="t.kind === 'error' ? 'border-danger/40' : 'border-line-strong'"
      >
        <CircleAlert v-if="t.kind === 'error'" class="mt-0.5 size-4 shrink-0 text-danger" aria-hidden="true" />
        <Check v-else class="mt-0.5 size-4 shrink-0 text-accent" aria-hidden="true" />
        <p class="grow text-fg">{{ t.message }}</p>
        <button type="button" class="text-fg-subtle hover:text-fg" aria-label="Cerrar aviso" @click="dismiss(t.id)"><X class="size-4" /></button>
      </motion.div>
    </AnimatePresence>
  </div>
</template>
