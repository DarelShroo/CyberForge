<script setup lang="ts">
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '@/lib/utils';

const badge = cva('inline-flex items-center gap-1.5 whitespace-nowrap rounded-sm px-1.5 py-0.5 text-caption font-medium [&_svg]:size-3.5', {
  variants: {
    tone: {
      neutral: 'bg-overlay text-fg-muted',
      accent: 'bg-accent-soft text-accent',
      info: 'bg-info-soft text-info',
      warning: 'bg-warning-soft text-warning',
      danger: 'bg-danger-soft text-danger',
      outline: 'border border-line-strong text-fg-muted',
    },
    mono: { true: 'font-mono tracking-tight', false: '' },
  },
  defaultVariants: { tone: 'neutral', mono: false },
});
type BadgeProps = VariantProps<typeof badge>;
const props = defineProps<{ tone?: BadgeProps['tone']; mono?: boolean; class?: string }>();
</script>

<template>
  <span :class="cn(badge({ tone: props.tone, mono: props.mono }), props.class)"><slot /></span>
</template>
