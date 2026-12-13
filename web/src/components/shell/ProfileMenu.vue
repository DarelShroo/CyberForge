<script setup lang="ts">
import { computed } from 'vue';
import { useRouter } from 'vue-router';
import { DropdownMenuRoot, DropdownMenuTrigger, DropdownMenuPortal, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator } from 'reka-ui';
import { CircleUser, LogOut, ChartNoAxesColumn, Settings2 } from '@lucide/vue';
import { useAuth } from '@/composables/useAuth';
import { toast } from '@/composables/useToast';

const auth = useAuth();
const router = useRouter();
const initials = computed(() => (auth.profile.value?.name || '?').split(/\s+/).map((w) => w[0]).join('').slice(0, 2).toUpperCase());

async function logout() {
  await auth.logout().catch(() => {});
  toast('Sesión cerrada.');
  await router.replace('/acceso');
}
const item = 'flex cursor-default select-none items-center gap-2 rounded-sm px-2 py-1.5 text-small text-fg-muted outline-none data-[highlighted]:bg-hover data-[highlighted]:text-fg [&>svg]:size-4';
</script>

<template>
  <DropdownMenuRoot v-if="auth.profile.value">
    <DropdownMenuTrigger
      class="flex h-8 shrink-0 items-center gap-2 rounded-md border border-line-strong bg-panel px-1.5 text-small text-fg-muted transition-colors hover:border-fg-subtle/50 hover:text-fg sm:pr-2.5"
      data-testid="profile-menu"
    >
      <span class="grid size-5 place-items-center rounded-sm bg-accent-soft font-mono text-[0.65rem] font-semibold text-accent" aria-hidden="true">{{ initials }}</span>
      <span class="sr-only">Menú del perfil </span><span class="sr-only max-w-[12ch] truncate sm:not-sr-only">{{ auth.profile.value.name }}</span>
    </DropdownMenuTrigger>
    <DropdownMenuPortal>
      <DropdownMenuContent align="end" :side-offset="6" class="z-[var(--z-overlay)] min-w-52 rounded-md border border-line-strong bg-overlay p-1 shadow-pop">
        <DropdownMenuLabel class="flex items-center gap-2 px-2 py-1.5 text-small text-fg">
          <CircleUser class="size-4 text-fg-subtle" aria-hidden="true" />
          <span class="min-w-0"><span class="block truncate">{{ auth.profile.value.name }}</span><span class="block truncate font-mono text-caption text-fg-subtle">@{{ auth.profile.value.username }}</span></span>
        </DropdownMenuLabel>
        <DropdownMenuSeparator class="my-1 h-px bg-line" />
        <DropdownMenuItem :class="item" @select="router.push('/progreso')"><ChartNoAxesColumn aria-hidden="true" />Mi progreso</DropdownMenuItem>
        <DropdownMenuItem :class="item" data-testid="account" @select="router.push('/cuenta')"><Settings2 aria-hidden="true" />Mi cuenta</DropdownMenuItem>
        <DropdownMenuItem :class="item" data-testid="logout" @select="logout"><LogOut aria-hidden="true" />Cerrar sesión</DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenuPortal>
  </DropdownMenuRoot>
</template>
