<script setup lang="ts">
import { TabsList, TabsTrigger, TabsIndicator } from 'reka-ui';
import type { Component } from 'vue';

defineProps<{ label: string; tabs: { value: string; label: string; icon?: Component; count?: string | number }[] }>();
</script>

<template>
  <TabsList :aria-label="label" class="relative flex gap-1 overflow-x-auto border-b border-line">
    <TabsTrigger
      v-for="t in tabs" :key="t.value" :value="t.value" :data-tab="t.value"
      class="inline-flex h-10 shrink-0 items-center gap-2 px-3 text-ui text-fg-muted transition-colors hover:text-fg data-[state=active]:text-fg [&_svg]:size-4"
    >
      <component :is="t.icon" v-if="t.icon" aria-hidden="true" />{{ t.label }}
      <span v-if="t.count !== undefined && t.count !== ''" class="font-mono text-caption text-fg-subtle">{{ t.count }}</span>
    </TabsTrigger>
    <TabsIndicator class="absolute bottom-0 left-0 h-0.5 w-(--reka-tabs-indicator-size) translate-x-(--reka-tabs-indicator-position) rounded-full bg-accent transition-[width,translate] duration-200" />
  </TabsList>
</template>
