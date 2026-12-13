<script setup lang="ts">
import { RouterLink } from 'vue-router';
import BrandMark from './BrandMark.vue';
import NavList from './NavList.vue';
import EnvStatus from './EnvStatus.vue';
</script>

<template>
  <aside class="fixed inset-y-0 left-0 z-[var(--z-nav)] hidden w-(--sidebar-w) flex-col border-r border-line bg-panel lg:flex">
    <div class="flex h-(--topbar-h) items-center px-5">
      <RouterLink to="/" aria-label="CyberForge, ir al panel"><BrandMark /></RouterLink>
    </div>
    <div class="grow overflow-y-auto px-3 pt-3 pb-6"><NavList /></div>
    <div class="space-y-2 border-t border-line px-5 py-4">
      <EnvStatus />
      <p class="text-caption text-fg-subtle">Curso de especialización en Ciberseguridad en Entornos de las TI</p>
    </div>
  </aside>
</template>
