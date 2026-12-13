<script setup lang="ts">
/**
 * Espacio de trabajo del laboratorio: Consola (órdenes sueltas, sin TTY, con
 * su salida e historial) y Terminal (shell interactiva real para nano, vim,
 * less, top, su, ssh…). Las órdenes interactivas escritas en la Consola se
 * abren en la Terminal.
 */
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue';
import { TabsRoot, TabsList, TabsTrigger, TabsContent } from 'reka-ui';
import { Terminal, Trash2, RotateCcw, SquareTerminal } from '@lucide/vue';
import { api, ApiError } from '@/api/client';
import type { LabDetail } from '@/api/types';
import { needsTerminal } from '@/lib/terminal-commands.mjs';
import { createLabTerminal, type LabTerminal, type TermStatusKind } from '@/lib/lab-terminal';
import { loadLog, saveLog, type ConsoleEntry } from '@/lib/console-log';
import Button from '@/components/ui/Button.vue';
import Tooltip from '@/components/ui/Tooltip.vue';
import Spinner from '@/components/ui/Spinner.vue';

const props = defineProps<{ lab: LabDetail; resetSignal: number }>();
const emit = defineEmits<{ unready: [] }>();

const PANE_KEY = `cf-pane-${props.lab.id}`;
const prompt = `root@${props.lab.environment.hostname || 'lab'}:~#`;
const pane = ref<'console' | 'terminal'>(sessionStorage.getItem(PANE_KEY) === 'terminal' ? 'terminal' : 'console');
const log = ref<ConsoleEntry[]>(loadLog(props.lab.id));
const command = ref('');
const busy = ref(false);
const history: string[] = [];
let historyPos = -1;
const output = ref<HTMLElement | null>(null);
const input = ref<HTMLInputElement | null>(null);
const termSlot = ref<HTMLElement | null>(null);
const termStatus = ref<{ text: string; kind: TermStatusKind } | null>(null);
let terminal: LabTerminal | null = null;
let opening: Promise<void> | null = null;
const termOpen = ref(false);

function scrollDown() {
  void nextTick(() => { if (output.value) output.value.scrollTop = output.value.scrollHeight; });
}
function persist() { saveLog(props.lab.id, log.value); }
function system(text: string) { log.value.push({ system: text }); persist(); scrollDown(); }

async function run(cmd: string) {
  if (busy.value) return;
  busy.value = true;
  history.push(cmd);
  historyPos = -1;
  const entry: ConsoleEntry = { command: cmd, pending: true };
  log.value.push(entry);
  const idx = log.value.length - 1;
  scrollDown();
  try {
    log.value[idx] = { command: cmd, result: await api.exec(props.lab.id, cmd) };
  } catch (err) {
    log.value[idx] = { command: cmd, error: (err as Error).message };
    if (err instanceof ApiError && (err.status === 409 || err.status === 503)) emit('unready');
  } finally {
    busy.value = false;
    persist();
    scrollDown();
    void nextTick(() => input.value?.focus());
  }
}

function submit() {
  const cmd = command.value.trim();
  if (!cmd) return;
  command.value = '';
  if (needsTerminal(cmd)) void runInTerminal(cmd);
  else void run(cmd);
}

function onHistory(e: KeyboardEvent) {
  if (!history.length) return;
  e.preventDefault();
  if (historyPos === -1) historyPos = history.length;
  historyPos = Math.max(0, Math.min(history.length, historyPos + (e.key === 'ArrowUp' ? -1 : 1)));
  command.value = history[historyPos] ?? '';
}

function clear() { log.value = []; persist(); }

// ---------------------------------------------------------------- terminal
function setTermStatus(text: string, kind: TermStatusKind) { termStatus.value = { text, kind }; }

async function openTerminal() {
  if (!terminal) {
    terminal = createLabTerminal(props.lab.id, setTermStatus);
    terminal.onChange((e) => { termOpen.value = e.open; });
  }
  if (termSlot.value && terminal.host.parentElement !== termSlot.value) termSlot.value.append(terminal.host);
  if (opening) return opening;
  opening = terminal.open()
    .catch((err) => {
      setTermStatus(`No se pudo abrir la terminal: ${(err as Error).message}`, 'error');
      if (err instanceof ApiError && err.status === 409) emit('unready');
    })
    .finally(() => { opening = null; });
  return opening;
}

async function showTerminal() {
  if (!terminal || (!terminal.isOpen && !opening)) return openTerminal();
  if (opening) return opening;
  terminal.focus();
}

async function newSession() {
  pane.value = 'terminal';
  await terminal?.close();
  await openTerminal();
}

async function runInTerminal(cmd: string) {
  system(`«${cmd}» es interactiva: se ha abierto en la pestaña Terminal.`);
  pane.value = 'terminal';
  await showTerminal();
  terminal?.type(cmd, true);
}

/** Órdenes sugeridas: en la Terminal se pegan sin ejecutar; en la Consola se escriben en el campo. */
function insert(cmd: string) {
  if (pane.value === 'terminal' && terminal?.isOpen) {
    terminal.type(cmd);
    return;
  }
  pane.value = 'console';
  command.value = cmd;
  void nextTick(() => input.value?.focus());
}
defineExpose({ insert });

watch(pane, (p) => {
  try { sessionStorage.setItem(PANE_KEY, p); } catch { /* sin almacenamiento */ }
  if (p === 'terminal') void nextTick(showTerminal);
  else void nextTick(() => input.value?.focus());
});

// Reinicio del laboratorio: las shells del entorno anterior se cierran.
watch(() => props.resetSignal, () => {
  log.value = loadLog(props.lab.id);
  scrollDown();
  void terminal?.close().then(() => { if (pane.value === 'terminal') void openTerminal(); });
});

onMounted(() => {
  scrollDown();
  if (pane.value === 'terminal') void showTerminal();
});
onBeforeUnmount(() => { terminal?.dispose(); terminal = null; });

function meta(e: ConsoleEntry): { text: string; tone: 'muted' | 'danger' }[] {
  const r = e.result;
  if (!r) return [];
  const out: { text: string; tone: 'muted' | 'danger' }[] = [];
  const parts: string[] = [];
  if (r.timed_out) parts.push('tiempo agotado (límite 15 s): para órdenes interactivas o largas usa la pestaña Terminal');
  else if (r.exit_code !== 0) parts.push(`código de salida ${r.exit_code}`);
  if (r.truncated) parts.push('salida truncada');
  if (parts.length) out.push({ text: `[${parts.join(' · ')}]`, tone: 'muted' });
  if (r.firewall_changed) {
    out.push(r.firewall_confirmed
      ? { text: '[cortafuegos modificado · la plataforma sigue llegando al laboratorio: cambio confirmado]', tone: 'muted' }
      : { text: '[cortafuegos modificado · ¡la plataforma ha perdido el acceso al laboratorio (puerto 7070)! Las reglas anteriores se restaurarán automáticamente en unos 20 s]', tone: 'danger' });
  }
  return out;
}
</script>

<template>
  <TabsRoot v-model="pane" :unmount-on-hide="false" class="flex h-full flex-col overflow-hidden rounded-lg border border-line-strong bg-term" :data-pane="pane" data-testid="workspace">
    <div class="flex h-11 shrink-0 items-center gap-2 border-b border-line bg-panel px-3">
      <span class="hidden items-center gap-2 font-mono text-small text-fg-muted sm:flex"><Terminal class="size-4 text-accent" aria-hidden="true" />{{ lab.environment.hostname }}</span>
      <TabsList aria-label="Modo de trabajo" class="flex gap-0.5 rounded-md bg-sunken p-0.5 sm:ml-2">
        <TabsTrigger value="console" class="h-7 rounded-sm px-2.5 text-small text-fg-muted transition-colors hover:text-fg data-[state=active]:bg-overlay data-[state=active]:text-fg" title="Órdenes sueltas con su salida e historial">Consola</TabsTrigger>
        <TabsTrigger value="terminal" class="h-7 rounded-sm px-2.5 text-small text-fg-muted transition-colors hover:text-fg data-[state=active]:bg-overlay data-[state=active]:text-fg" title="Shell interactiva: nano, vim, less, top, su, ssh…">Terminal</TabsTrigger>
      </TabsList>
      <div class="ml-auto">
        <Tooltip v-if="pane === 'console'" text="Borra el historial de la consola (no afecta al servidor)">
          <Button variant="ghost" size="sm" @click="clear"><Trash2 aria-hidden="true" />Limpiar</Button>
        </Tooltip>
        <Tooltip v-else text="Cierra la sesión actual y abre una shell nueva">
          <Button variant="ghost" size="sm" @click="newSession"><RotateCcw aria-hidden="true" />Nueva sesión</Button>
        </Tooltip>
      </div>
    </div>

    <TabsContent value="console" class="flex min-h-0 grow flex-col data-[state=inactive]:hidden" force-mount>
      <div ref="output" class="min-h-0 grow overflow-y-auto px-4 py-3 font-mono text-[0.8rem] leading-relaxed text-term-fg" aria-live="polite" data-testid="console-output">
        <p class="text-fg-subtle">Consola conectada a {{ lab.environment.hostname }}. Cada orden se ejecuta como root, de forma no interactiva. Usa ↑/↓ para el historial. Para editores (nano, vim) y programas interactivos, usa la pestaña Terminal.</p>
        <div v-for="(e, i) in log" :key="i" class="mt-3">
          <p v-if="e.system" class="text-fg-subtle">— {{ e.system }}</p>
          <template v-else>
            <p class="break-words whitespace-pre-wrap text-accent"><span class="text-info select-none">{{ prompt }} </span>{{ e.command }}</p>
            <pre v-if="e.error" class="mt-0.5 break-words whitespace-pre-wrap text-danger">{{ e.error }}</pre>
            <pre v-if="e.result?.stdout" class="mt-0.5 break-words whitespace-pre-wrap">{{ e.result.stdout.replace(/\n$/, '') }}</pre>
            <pre v-if="e.result?.stderr" class="mt-0.5 break-words whitespace-pre-wrap text-danger/90">{{ e.result.stderr.replace(/\n$/, '') }}</pre>
            <p v-if="e.pending" class="mt-0.5 flex items-center gap-2 text-fg-subtle"><Spinner /> ejecutando…</p>
            <p v-for="(m, j) in meta(e)" :key="j" class="mt-0.5 text-[0.72rem]" :class="m.tone === 'danger' ? 'text-danger' : 'text-fg-subtle'">{{ m.text }}</p>
          </template>
        </div>
      </div>
      <form class="flex shrink-0 items-center gap-2 border-t border-line bg-panel px-3 py-2.5" autocomplete="off" @submit.prevent="submit">
        <label for="console-cmd" class="shrink-0 font-mono text-small text-info">{{ prompt }}</label>
        <input
          id="console-cmd" ref="input" v-model="command" name="command" spellcheck="false" maxlength="1000" :disabled="busy"
          placeholder="Escribe una orden y pulsa Intro" aria-label="Orden para la consola"
          class="h-8 min-w-0 grow bg-transparent font-mono text-ui text-fg outline-none placeholder:font-sans placeholder:text-fg-subtle"
          @keydown.up="onHistory" @keydown.down="onHistory"
        />
      </form>
    </TabsContent>

    <TabsContent value="terminal" class="flex min-h-0 grow flex-col data-[state=inactive]:hidden" force-mount>
      <div ref="termSlot" class="term-slot min-h-0 grow overflow-hidden py-1.5 pl-2" />
      <p class="shrink-0 border-t border-line bg-panel px-3 py-1.5 text-caption" role="status" :class="termStatus?.kind === 'error' ? 'text-danger' : termStatus?.kind === 'warning' ? 'text-warning' : 'text-fg-subtle'" data-testid="term-status">
        <SquareTerminal v-if="!termStatus" class="mr-1 inline size-3.5 align-[-2px]" aria-hidden="true" />{{ termStatus?.text ?? 'Shell interactiva como root: nano, vim, less, top, su o ssh. Copiar: selecciona con el ratón. Pegar: Ctrl+Mayús+V.' }}
      </p>
    </TabsContent>

    <div v-if="lab.suggestedCommands.length" class="shrink-0 border-t border-line bg-panel px-3 py-2.5">
      <p class="sr-only">Órdenes sugeridas</p>
      <div class="flex gap-1.5 overflow-x-auto">
        <button
          v-for="c in lab.suggestedCommands" :key="c.command" type="button" :title="c.command"
          class="h-7 shrink-0 rounded-sm border border-line-strong px-2 font-mono text-caption text-fg-muted transition-colors hover:border-accent/50 hover:text-accent"
          @click="insert(c.command)"
        >{{ c.label }}</button>
      </div>
    </div>
  </TabsRoot>
</template>

<style>
.term-host { width: 100%; height: 100%; }
.term-host .xterm { height: 100%; }
/* xterm 6 desplaza con su propio elemento; el viewport solo es el fondo. */
.term-host .xterm .xterm-viewport { overflow: hidden; background-color: var(--color-term); }
</style>
