<script setup lang="ts">
import {
  AlertDialogRoot, AlertDialogPortal, AlertDialogOverlay, AlertDialogContent, AlertDialogTitle,
  AlertDialogDescription, AlertDialogCancel, AlertDialogAction,
} from 'reka-ui';
import { confirmState, settleConfirm } from '@/composables/useConfirm';
import { buttonVariants } from './button-variants';

// Reka cierra el diálogo (update:open=false) ANTES de que se ejecute el @click
// de la acción: si se resolviera aquí en el acto, la confirmación siempre
// llegaría como «cancelar». Se difiere para que la acción resuelva primero.
function onOpenChange(open: boolean) {
  if (!open) queueMicrotask(() => settleConfirm(false));
}
</script>

<template>
  <AlertDialogRoot :open="confirmState.open" @update:open="onOpenChange">
    <AlertDialogPortal>
      <AlertDialogOverlay class="fixed inset-0 z-[var(--z-overlay)] bg-black/60 data-[state=open]:animate-fade-in" />
      <AlertDialogContent
        v-if="confirmState.request"
        class="fixed top-1/2 left-1/2 z-[var(--z-overlay)] w-[min(92vw,30rem)] -translate-x-1/2 -translate-y-1/2 rounded-lg border border-line-strong bg-raised p-5 shadow-overlay data-[state=open]:animate-rise"
      >
        <AlertDialogTitle class="text-h3 font-semibold text-fg">{{ confirmState.request.title }}</AlertDialogTitle>
        <AlertDialogDescription as="div" class="mt-3 space-y-3 text-ui text-fg-muted">
          <p v-for="(p, i) in confirmState.request.body" :key="i">{{ p }}</p>
          <ul v-if="confirmState.request.bullets?.length" class="space-y-1.5 border-l border-line-strong pl-3">
            <li v-for="(b, i) in confirmState.request.bullets" :key="i">{{ b }}</li>
          </ul>
          <p v-if="confirmState.request.note" class="text-small text-fg-subtle">{{ confirmState.request.note }}</p>
        </AlertDialogDescription>
        <div class="mt-5 flex justify-end gap-2">
          <AlertDialogCancel :class="buttonVariants({ variant: 'ghost' })">Cancelar</AlertDialogCancel>
          <AlertDialogAction
            :class="buttonVariants({ variant: confirmState.request.danger ? 'danger-solid' : 'primary' })"
            @click="settleConfirm(true)"
          >{{ confirmState.request.confirmLabel ?? 'Confirmar' }}</AlertDialogAction>
        </div>
      </AlertDialogContent>
    </AlertDialogPortal>
  </AlertDialogRoot>
</template>
