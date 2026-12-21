<script setup lang="ts">
import { computed } from 'vue';
import { Medal, RefreshCw, Trophy } from '@lucide/vue';
import { api } from '@/api/client';
import type { RankingEntry, Role } from '@/api/types';
import { useAsync } from '@/composables/useAsync';
import { useAuth } from '@/composables/useAuth';
import { usePage } from '@/composables/usePage';
import { formatDate, relative } from '@/lib/utils';
import PageHeader from '@/components/PageHeader.vue';
import ProgressBar from '@/components/ui/ProgressBar.vue';
import Badge from '@/components/ui/Badge.vue';
import Button from '@/components/ui/Button.vue';
import EmptyState from '@/components/ui/EmptyState.vue';
import LoadingState from '@/components/ui/LoadingState.vue';
import ErrorState from '@/components/ui/ErrorState.vue';

usePage({ title: 'Ranking', crumbs: [{ label: 'Administración' }, { label: 'Ranking' }] });
const { profile } = useAuth();
const { data, error, loading, reload } = useAsync(() => api.adminRanking());

const items = computed(() => data.value?.items ?? []);
const podium = computed(() => items.value.filter((u) => u.position <= 3).slice(0, 3));

const ROLE_LABEL: Record<Role, string> = { STUDENT: 'Estudiante', TEACHER: 'Docente', ADMIN: 'Administración' };
const medalClass = (position: number) =>
  position === 1 ? 'text-warning' : position === 2 ? 'text-fg-muted' : 'text-info';
const isMe = (u: RankingEntry) => u.id === profile.value?.id;
</script>

<template>
  <div>
    <PageHeader
      eyebrow="Administración" title="Ranking de usuarios"
      lead="Todas las cuentas (salvo las dadas de baja), ordenadas por su progreso global: el mismo porcentaje que cada persona ve en su página de progreso. Los empates se deshacen, por este orden, con el progreso sobre lo publicado, los temas completados, los laboratorios completados, los ejercicios resueltos y las secciones de teoría leídas; quien empata en todo comparte puesto."
    >
      <template #actions>
        <Button :loading="loading && Boolean(data)" loading-text="Actualizando…" @click="reload"><RefreshCw class="size-4" aria-hidden="true" />Actualizar</Button>
      </template>
      <p v-if="data" class="text-small text-fg-subtle" data-testid="ranking-generated">{{ items.length }} {{ items.length === 1 ? 'cuenta' : 'cuentas' }} · calculado el {{ formatDate(data.generatedAt) }}</p>
    </PageHeader>

    <LoadingState v-if="loading && !data" />
    <ErrorState v-else-if="error" :error="error" :retry="reload" />
    <EmptyState v-else-if="data && !items.length" title="No hay cuentas" description="Cuando alguien se registre aparecerá aquí con su progreso." />
    <template v-else-if="data">
      <section aria-labelledby="podium-h" class="mb-10">
        <h2 id="podium-h" class="sr-only">Primeros puestos</h2>
        <ol class="grid grid-cols-1 gap-3 sm:grid-cols-3" data-testid="ranking-podium">
          <li v-for="u in podium" :key="u.id" class="surface flex flex-col gap-3 p-4" :class="u.position === 1 && 'border-accent/40'">
            <div class="flex items-center justify-between gap-2">
              <span class="inline-flex items-center gap-1.5 font-mono text-caption text-fg-subtle">
                <component :is="u.position === 1 ? Trophy : Medal" class="size-4" :class="medalClass(u.position)" aria-hidden="true" />{{ u.position }}.º puesto
              </span>
              <Badge v-if="isMe(u)" tone="accent">Tú</Badge>
            </div>
            <div class="min-w-0">
              <p class="truncate font-semibold text-fg" :title="u.name">{{ u.name }}</p>
              <p class="truncate font-mono text-caption text-fg-subtle">@{{ u.username }}</p>
            </div>
            <div>
              <p class="font-mono text-h2 font-medium tabular-nums text-fg">{{ u.percent }}<span class="text-ui text-fg-subtle">%</span></p>
              <ProgressBar :value="u.percent" :label="`Progreso global de ${u.name}`" size="md" class="mt-1.5" />
            </div>
          </li>
        </ol>
      </section>

      <section aria-labelledby="ranking-h">
        <h2 id="ranking-h" class="mb-3 text-h2 font-semibold">Clasificación completa</h2>
        <div class="table-scroll surface">
          <table class="data-table" data-testid="ranking-table">
            <thead>
              <tr>
                <th scope="col" class="w-16">Puesto</th>
                <th scope="col">Usuario</th>
                <th scope="col" class="w-40">Progreso</th>
                <th scope="col">Temas</th>
                <th scope="col">Ejercicios</th>
                <th scope="col">Lab.</th>
                <th scope="col">Teoría</th>
                <th scope="col">Última actividad</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="u in items" :key="u.id" :class="isMe(u) && 'bg-accent-soft/40'" :data-username="u.username">
                <td class="font-mono tabular-nums text-fg">
                  <span class="inline-flex items-center gap-1">
                    <component :is="u.position === 1 ? Trophy : Medal" v-if="u.position <= 3" class="size-3.5" :class="medalClass(u.position)" aria-hidden="true" />{{ u.position }}
                  </span>
                </td>
                <th scope="row" class="font-normal">
                  <span class="block font-medium text-fg">{{ u.name }}</span>
                  <span class="block font-mono text-caption text-fg-subtle">@{{ u.username }}</span>
                  <span class="mt-1 flex flex-wrap gap-1">
                    <Badge v-if="u.role !== 'STUDENT'" tone="outline">{{ ROLE_LABEL[u.role] }}</Badge>
                    <Badge v-if="u.status === 'DISABLED'" tone="danger">Desactivada</Badge>
                    <Badge v-if="isMe(u)" tone="accent">Tú</Badge>
                  </span>
                </th>
                <td>
                  <span class="mb-1 block text-right font-mono text-caption tabular-nums text-fg">{{ u.percent }}%</span>
                  <ProgressBar :value="u.percent" :label="`Progreso global de ${u.name}`" />
                  <span class="mt-1 block text-right font-mono text-caption tabular-nums text-fg-subtle" title="Sobre lo publicado">{{ u.publishedPercent }}% publ.</span>
                </td>
                <td class="font-mono tabular-nums">{{ u.topicsCompleted }}/{{ u.topicsTotal }}</td>
                <td class="font-mono tabular-nums">{{ u.exercisesSolved }}/{{ u.exercisesTotal }}</td>
                <td class="font-mono tabular-nums">{{ u.labsCompleted }}/{{ u.labsTotal }}</td>
                <td class="font-mono tabular-nums">{{ u.sectionsRead }}/{{ u.sectionsTotal }}</td>
                <td class="whitespace-nowrap text-small">
                  <span v-if="u.lastActivityAt" :title="formatDate(u.lastActivityAt)">{{ relative(u.lastActivityAt) }}</span>
                  <span v-else class="text-fg-subtle">Sin actividad</span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>
    </template>
  </div>
</template>
