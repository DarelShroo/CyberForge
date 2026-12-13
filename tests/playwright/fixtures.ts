import { test as base, expect, type Page, type ConsoleMessage } from '@playwright/test';

/**
 * Fixture común: recoge errores de consola, errores no capturados y
 * violaciones de CSP de cada página. Al acabar la prueba deben estar vacíos
 * (una prueba que espera errores concretos puede vaciar `issues`).
 */
export const test = base.extend<{ issues: string[] }>({
  issues: [async ({ page }, use) => {
    const issues: string[] = [];
    page.on('console', (m: ConsoleMessage) => {
      if (m.type() === 'error') issues.push(`console: ${m.text()}`);
    });
    page.on('pageerror', (e) => issues.push(`pageerror: ${e.message}`));
    await use(issues);
    expect(issues, 'errores de consola / CSP en la página').toEqual([]);
  }, { auto: true }],
});
export { expect };

export const IDS = {
  subject: 'network-system-hardening',
  topic: 'linux-service-hardening',
  lab: 'linux-service-hardening',
  concept: 'cve',
  category: 'gestion-vulnerabilidades',
} as const;

/** Espera a que la vista haya cargado (sin indicadores de carga visibles). */
export async function settled(page: Page) {
  await page.waitForLoadState('networkidle');
  await expect(page.locator('[data-loading]')).toHaveCount(0);
  await page.evaluate(() => document.fonts.ready);
}

/** Ninguna fila del documento provoca desplazamiento horizontal. */
export async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(overflow, 'desplazamiento horizontal de la página').toBeLessThanOrEqual(0);
}

/** Ejecuta una orden en el laboratorio a través de la plataforma (igual que la consola). */
export async function labSh(page: Page, lab: string, command: string) {
  const r = await api<{ stdout: string; stderr: string; exitCode: number }>(page, 'POST', `/labs/${lab}/exec`, { command });
  return `${r.stdout}${r.stderr}`.trim();
}

/** Deja el perfil en blanco (solo en la pila aislada de pruebas). */
export async function resetAll(page: Page) {
  await api(page, 'POST', '/progress/reset', { scope: 'all' });
  const lib = await api<{ favorites: string[] }>(page, 'GET', '/concepts');
  for (const id of lib.favorites) await api(page, 'PUT', `/concepts/${id}/favorite`, { favorite: false });
}

export async function api<T = unknown>(page: Page, method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = body ? { 'content-type': 'application/json' } : {};
  if (method !== 'GET') headers['x-csrf-token'] = (await (await page.request.get('/api/v1/auth/status')).json()).csrfToken;
  const res = await page.request.fetch(`/api/v1${path}`, { method, data: body, headers });
  expect(res.ok(), `${method} ${path} → ${res.status()}`).toBeTruthy();
  return res.json() as Promise<T>;
}
