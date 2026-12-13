<script setup lang="ts">
import { ref } from 'vue';
import { cn } from '@/lib/utils';

defineOptions({ inheritAttrs: false });
const model = defineModel<string>({ default: '' });
const props = defineProps<{ class?: string; inputClass?: string }>();
const el = ref<HTMLInputElement | null>(null);
defineExpose({ focus: () => el.value?.focus(), select: () => el.value?.select(), el });
</script>

<template>
  <div
    :class="cn('flex h-9 items-center gap-2 rounded-md border border-line-strong bg-sunken px-2.5 transition-colors focus-within:border-accent/60 focus-within:ring-2 focus-within:ring-accent/15 [&>svg]:size-4 [&>svg]:shrink-0 [&>svg]:text-fg-subtle', props.class)"
  >
    <slot name="icon" />
    <input ref="el" v-model="model" v-bind="$attrs" :class="cn('h-full min-w-0 grow bg-transparent text-ui text-fg outline-none placeholder:text-fg-subtle [&::-webkit-search-cancel-button]:hidden', inputClass)" />
    <slot name="end" />
  </div>
</template>
