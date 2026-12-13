<script setup lang="ts">
import { useRoute } from 'vue-router';
import { usePage } from '@/composables/usePage';
import Button from '@/components/ui/Button.vue';

usePage({ title: 'Página no encontrada', crumbs: [{ label: 'No encontrada' }] });
const route = useRoute();
</script>

<template>
  <section class="mx-auto max-w-xl py-16" aria-labelledby="nf-h">
    <p class="eyebrow mb-2">Error 404</p>
    <h1 id="nf-h" class="text-h1 font-semibold tracking-tight">Página no encontrada</h1>
    <p class="mt-3 text-fg-muted">No existe ninguna página en <code class="tech break-all">#{{ route.fullPath }}</code>. Puede que el enlace sea antiguo o que el contenido se haya movido.</p>
    <div class="mt-6 flex flex-wrap gap-2">
      <Button to="/">Ir al panel</Button>
      <Button to="/biblioteca" variant="secondary">Abrir la biblioteca</Button>
    </div>
  </section>
</template>
