<script setup lang="ts">
import { TooltipRoot, TooltipTrigger, TooltipPortal, TooltipContent } from 'reka-ui';

withDefaults(defineProps<{ text: string; side?: 'top' | 'bottom' | 'left' | 'right' }>(), { side: 'top' });
</script>

<template>
  <TooltipRoot :delay-duration="350">
    <TooltipTrigger as-child><slot /></TooltipTrigger>
    <TooltipPortal>
      <TooltipContent
        :side="side" :side-offset="6"
        class="z-[var(--z-overlay)] max-w-xs rounded-sm border border-line-strong bg-overlay px-2 py-1 text-caption text-fg shadow-pop data-[state=delayed-open]:animate-fade-in"
      >{{ text }}</TooltipContent>
    </TooltipPortal>
  </TooltipRoot>
</template>
