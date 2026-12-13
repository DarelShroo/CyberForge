<script setup lang="ts">
import { CollapsibleRoot, CollapsibleTrigger, CollapsibleContent } from 'reka-ui';
import { ChevronDown } from '@lucide/vue';
import { cn } from '@/lib/utils';

const open = defineModel<boolean>('open', { default: false });
defineProps<{ triggerClass?: string; contentClass?: string; class?: string }>();
</script>

<template>
  <CollapsibleRoot v-model:open="open" :class="$props.class">
    <CollapsibleTrigger :class="cn('group flex w-full items-center gap-3 text-left', triggerClass)">
      <slot name="trigger" :open="open" />
      <ChevronDown class="ml-auto size-4 shrink-0 text-fg-subtle transition-transform duration-200 group-data-[state=open]:rotate-180" aria-hidden="true" />
    </CollapsibleTrigger>
    <CollapsibleContent :class="cn('collapsible-content overflow-hidden', contentClass)">
      <slot />
    </CollapsibleContent>
  </CollapsibleRoot>
</template>

<style>
.collapsible-content[data-state='open'] { animation: collapsible-down 200ms var(--ease-out-quint); }
.collapsible-content[data-state='closed'] { animation: collapsible-up 160ms ease-in; }
@keyframes collapsible-down { from { height: 0; opacity: 0; } to { height: var(--reka-collapsible-content-height); opacity: 1; } }
@keyframes collapsible-up { from { height: var(--reka-collapsible-content-height); opacity: 1; } to { height: 0; opacity: 0; } }
</style>
