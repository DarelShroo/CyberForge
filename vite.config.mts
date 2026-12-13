import { fileURLToPath, URL } from 'node:url';
import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';
import tailwindcss from '@tailwindcss/vite';

// Frontend de CyberForge (Vue 3 + Vite). La API de NestJS sirve web/dist;
// en desarrollo, Vite (5173) le reenvía /api
// (CYBERFORGE_API, por defecto http://127.0.0.1:3000).
const API = process.env.CYBERFORGE_API ?? 'http://127.0.0.1:3000';
export default defineConfig({
  root: 'web',
  plugins: [vue(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./web/src', import.meta.url)) } },
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    // La CSP solo admite recursos propios: nada de fuentes ni scripts en data: URIs.
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 700,
  },
  server: {
    port: 5173,
    proxy: { '/api': API, '/health': API },
  },
});
