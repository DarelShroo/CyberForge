<script setup lang="ts">
import { nextTick, onMounted, ref, watch } from 'vue';
import { enhanceContent } from '@/lib/code-blocks';

const props = defineProps<{ html: string }>();
const el = ref<HTMLElement | null>(null);
const enhance = () => nextTick(() => el.value && enhanceContent(el.value));
onMounted(enhance);
watch(() => props.html, enhance);
</script>

<template>
  <div ref="el" class="prose" v-html="html" />
</template>
