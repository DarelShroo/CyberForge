/**
 * Shared helpers for the end-to-end suite. The suite always runs against a
 * separate Compose project (its own containers, network and volume), started
 * by scripts/test-e2e.sh, so it can never touch the learner's real progress.
 */
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');

const ROOT = path.join(__dirname, '..', '..');
const PROJECT = process.env.CYBERFORGE_E2E_PROJECT;
const BASE = process.env.CYBERFORGE_E2E_URL;
const LAB = 'linux-service-hardening';

if (!PROJECT || !BASE || PROJECT === 'cyberforge') {
  throw new Error('Ejecuta las pruebas e2e con scripts/test-e2e.sh, en un equipo desechable.');
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/**
 * Cada cliente es un alumno distinto: en su primera petición crea su propio
 * perfil (usuario aleatorio) y guarda la cookie de sesión cf_session. Cada
 * perfil tiene su progreso y su propia máquina de laboratorio. Las pruebas
 * usan uno por defecto; client() crea otro.
 */
function client({ username } = {}) {
  const jar = { auth: null, csrf: null, username: username || `e2e-${Math.random().toString(36).slice(2, 10)}`, password: 'clave-de-pruebas-e2e' };
  async function raw(method, route, body) {
    const headers = {};
    if (body !== undefined) headers['Content-Type'] = 'application/json';
    if (jar.auth) headers.Cookie = `cf_session=${jar.auth}`;
    if (jar.csrf) headers['X-CSRF-Token'] = jar.csrf;
    const res = await fetch(`${BASE}/api/v1${route}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: AbortSignal.timeout(90000),
    });
    const m = (res.headers.get('set-cookie') || '').match(/cf_session=([a-f0-9]*)/);
    if (m) jar.auth = m[1] || null;
    const data = await res.json().catch(() => ({}));
    if (data && 'csrfToken' in data) jar.csrf = data.csrfToken;
    return { status: res.status, data };
  }
  async function login() {
    let r = await raw('POST', '/auth/login', { username: jar.username, password: jar.password });
    if (r.status === 401) r = await raw('POST', '/auth/register', { username: jar.username, password: jar.password, name: 'Alumno de pruebas' });
    if (!jar.auth) throw new Error(`No se pudo crear el perfil de pruebas: ${r.status} ${JSON.stringify(r.data)}`);
  }
  async function api(method, route, body) {
    if (!jar.auth && !route.startsWith('/auth/')) await login();
    return raw(method, route, body);
  }
  return { jar, api, raw, login, get: (r) => api('GET', r), post: (r, b = {}) => api('POST', r, b), del: (r) => api('DELETE', r) };
}
const browser = client();
const api = browser.api;
const get = (r) => api('GET', r);
const post = (r, b = {}) => api('POST', r, b);

/** Runs a command in the lab through the platform, exactly like the learner's console. */
async function sh(command, lab = LAB) {
  const { status, data } = await post(`/labs/${lab}/exec`, { command });
  if (status !== 200) throw new Error(`exec ${status}: ${data.message}`);
  return { ...data, out: `${data.stdout}${data.stderr}`.trim() };
}

async function check(activity) {
  const { status, data } = await post(`/labs/${LAB}/activities/${activity}/check`);
  if (status !== 200) throw new Error(`check ${status}: ${data.message}`);
  return data;
}

function compose(...args) {
  return execFileSync('docker', ['compose', '-p', PROJECT, ...args], {
    cwd: ROOT,
    env: { ...process.env },
    encoding: 'utf-8',
    stdio: ['ignore', 'pipe', 'pipe'],
    timeout: 300000,
  });
}

// --------------------------- el equipo, visto desde fuera de los laboratorios

/** Ejecuta como root en el equipo de pruebas (desechable: scripts/kata/test-vm.sh). */
function root(...args) {
  return execFileSync('sudo', ['-n', ...args], { encoding: 'utf-8', stdio: ['ignore', 'pipe', 'pipe'], timeout: 120000 }).trim();
}
/** Petición directa a lab-runner por su socket, como la haría la API. */
function runner(method, route, { owner, body, token } = {}) {
  const env = fs.readFileSync(process.env.COMPOSE_ENV_FILES, 'utf-8');
  const secret = token ?? env.match(/^CYBERFORGE_LAB_MANAGER_TOKEN=(.+)$/m)[1];
  const out = root('curl', '-s', '--path-as-is', '-X', method, '--unix-socket', '/run/cyberforge/api/runner.sock', '-w', '\n%{http_code}',
    '-H', `Authorization: Bearer ${secret}`, '-H', `X-Lab-Owner: ${owner ?? ''}`,
    ...(body === undefined ? [] : ['--data-binary', typeof body === 'string' ? body : JSON.stringify(body)]), `http://runner${route}`);
  const at = out.lastIndexOf('\n');
  let data = out.slice(0, at);
  try { data = JSON.parse(data); } catch { /* texto */ }
  return { status: Number(out.slice(at + 1)), data };
}
/** Máquinas que el gestor dice tener. */
const machines = () => runner('GET', '/v1/labs').data;
/** Procesos de microVM que existen DE VERDAD en el equipo. */
const vmms = () => {
  try { return root('pgrep', '-f', '^/opt/kata/bin/qemu-system').split('\n').filter(Boolean).map(Number); } catch { return []; }
};
const namespaces = () => root('ip', 'netns', 'list').split('\n').filter((l) => /^cf/.test(l));
/** Reinicia el gestor, opcionalmente con otros ajustes (se quitan con `{}`). */
function restartRunner(settings = {}) {
  const dir = '/run/systemd/system/cyberforge-lab-runner.service.d';
  root('mkdir', '-p', dir);
  const lines = Object.entries(settings).map(([k, v]) => `Environment=${k}=${v}`).join('\n');
  // EnvironmentFile gana a Environment: los ajustes de prueba van en otro fichero, posterior.
  root('sh', '-c', `printf '%s\n' "$1" > ${dir}/prueba.env && printf '[Service]\nEnvironmentFile=${dir}/prueba.env\n' > ${dir}/prueba.conf`, 'sh',
    lines.replaceAll('Environment=', ''));
  root('systemctl', 'daemon-reload');
  root('systemctl', 'restart', 'cyberforge-lab-runner');
  root('sh', '-c', 'for i in $(seq 100); do curl -s --unix-socket /run/cyberforge/api/runner.sock http://x/health && exit 0; sleep 0.1; done; exit 1');
}
async function destroyAll() {
  for (const m of machines()) runner('DELETE', `/v1/labs/${m.id}`, { owner: m.owner });
}

async function waitFor(fn, { timeout = 90000, interval = 1000 } = {}) {
  const start = Date.now();
  let last;
  while (Date.now() - start < timeout) {
    try {
      last = await fn();
      if (last) return last;
    } catch (err) {
      last = err;
    }
    await sleep(interval);
  }
  throw new Error(`Tiempo de espera agotado (${last?.message || last})`);
}

const webUp = () => waitFor(async () => (await fetch(`${BASE}/health`)).ok);

// ANSI/VT secuencias de control: se quitan para buscar texto en la salida.
const ANSI = /\x1b\[[0-9;?]*[ -\/]*[@-~]|\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)|\x1b[()][0-9A-Za-z]|\x1b[=>78DEHMNOZc]/g;

/**
 * Cliente de la terminal interactiva, igual que el navegador: abre la sesión,
 * sondea la salida en segundo plano (lo que además confirma los cambios de
 * cortafuegos) y teclea como el alumno.
 */
async function openTerminal(lab, { cols = 120, rows = 34 } = {}) {
  const opened = await post(`/labs/${lab}/terminal`, { cols, rows });
  if (opened.status !== 200) throw new Error(`terminal ${opened.status}: ${opened.data.message}`);
  const id = opened.data.id;
  const t = { id, raw: '', closed: null, firewall: [], errors: [] };
  let stop = false;
  t.done = (async () => {
    let since = 0;
    while (!stop) {
      const r = await get(`/terminal/${id}/output?since=${since}`).catch((e) => ({ status: 0, data: { message: e.message } }));
      if (r.status === 404) { t.closed = 'gone'; return; }
      if (r.status !== 200) { t.errors.push(`${r.status} ${r.data.message}`); await sleep(500); continue; }
      t.raw += Buffer.from(r.data.data, 'base64').toString('utf-8');
      since = r.data.next;
      if (r.data.firewall_pending) t.firewall.push(r.data.firewall_confirmed);
      if (r.data.closed) { t.closed = r.data.reason; return; }
    }
  })();
  t.text = () => t.raw.replace(ANSI, '').replace(/\r/g, '');
  t.mark = () => t.raw.length;
  t.send = async (data) => {
    const r = await post(`/terminal/${id}/input`, { data });
    if (r.status !== 200) throw new Error(`input ${r.status}: ${r.data.message}`);
  };
  /** Espera a que aparezca `pattern` en la salida posterior a `from`. */
  t.waitFor = async (pattern, { from = 0, timeout = 15000 } = {}) => {
    const deadline = Date.now() + timeout;
    const test = (s) => (typeof pattern === 'string' ? s.includes(pattern) : pattern.test(s));
    while (Date.now() < deadline) {
      const seen = t.raw.slice(from).replace(ANSI, '').replace(/\r/g, '');
      if (test(seen)) return seen;
      if (t.closed) break;
      await sleep(100);
    }
    throw new Error(`terminal: no apareció ${pattern} en ${timeout} ms. Salida:\n${t.raw.slice(from).replace(ANSI, '').slice(-1500)}`);
  };
  /**
   * Espera a que el programa responda a lo tecleado después de `from` y deje de
   * redibujar. Para nano y vim, que no escriben ningún texto que se pueda buscar.
   */
  t.settle = async ({ from, quiet = 300, timeout = 15000 }) => {
    const deadline = Date.now() + timeout;
    let size = from;
    let since = Date.now();
    while (Date.now() < deadline) {
      if (t.raw.length !== size) { size = t.raw.length; since = Date.now(); }
      if (size > from && Date.now() - since >= quiet) return;
      await sleep(50);
    }
    throw new Error(`terminal: no se estabilizó en ${timeout} ms`);
  };
  /** Prepara la shell para automatizarla: marca de fin de orden con su código. */
  t.instrument = async () => {
    const m = t.mark();
    await t.send("set +H; PROMPT_COMMAND='printf \"\\n__CF_READY__%s__\\n\" $?'\r");
    await t.waitFor(/__CF_READY__\d+__/, { from: m });
  };
  /** Teclea una orden completa y espera a que la shell vuelva al prompt. */
  t.run = async (command, { timeout = 30000 } = {}) => {
    const m = t.mark();
    await t.send(`${command.replace(/\n/g, '\r')}\r`);
    const seen = await t.waitFor(/__CF_READY__(\d+)__/, { from: m, timeout });
    const code = Number(seen.match(/__CF_READY__(\d+)__/)[1]);
    return { code, out: seen.slice(0, seen.indexOf('__CF_READY__')) };
  };
  t.resize = (c, r) => post(`/terminal/${id}/resize`, { cols: c, rows: r });
  t.close = async () => { stop = true; await post(`/terminal/${id}/close`); };
  return t;
}

module.exports = { root, runner, machines, vmms, namespaces, restartRunner, destroyAll, BASE, PROJECT, LAB, client, browser, api, get, post, sh, check, compose, waitFor, webUp, sleep, openTerminal, ANSI };
