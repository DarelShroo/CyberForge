<script setup lang="ts">
import { computed } from 'vue';
import { RouterLink } from 'vue-router';
import { buttonVariants, type ButtonVariants } from './button-variants';
import { cn } from '@/lib/utils';
import Spinner from './Spinner.vue';

const props = withDefaults(defineProps<{
  variant?: ButtonVariants['variant'];
  size?: ButtonVariants['size'];
  to?: string;
  href?: string;
  type?: 'button' | 'submit' | 'reset';
  loading?: boolean;
  loadingText?: string;
  disabled?: boolean;
  class?: string;
}>(), { type: 'button', variant: 'secondary', size: 'md', to: undefined, href: undefined, loadingText: undefined, class: undefined });

const classes = computed(() => cn(buttonVariants({ variant: props.variant, size: props.size }), props.class));
</script>

<template>
  <RouterLink v-if="to" :to="to" :class="classes"><slot /></RouterLink>
  <a v-else-if="href" :href="href" :class="classes"><slot /></a>
  <button v-else :type="type" :class="classes" :disabled="disabled || loading" :aria-busy="loading || undefined">
    <template v-if="loading"><Spinner />{{ loadingText ?? 'Procesando…' }}</template>
    <slot v-else />
  </button>
</template>
