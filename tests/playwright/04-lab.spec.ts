import { test, expect, IDS, settled, resetAll, labSh } from './fixtures';

const LAB_URL = `/#/laboratorios/${IDS.lab}`;
const PROMPT = 'root@srv-intranet-01:~#';

test.describe.configure({ mode: 'serial' });
test.setTimeout(120_000);
test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage();
  await resetAll(page);
  await page.close();
});

test('listado: cada laboratorio con nivel, duración, actividades y estado textual', async ({ page }) => {
  await page.goto('/#/laboratorios');
  await settled(page);
  const items = page.locator('main').getByRole('link', { name: /Bastionado de srv-intranet-01/ });
  await expect(items).toBeVisible();
  await expect(page.locator('main')).toContainText(/No iniciado/);
  await items.click();
  await expect(page).toHaveURL(new RegExp(`#/laboratorios/${IDS.lab}$`));
});

test('iniciar el laboratorio, ejecutar en la consola y comprobar una actividad', async ({ page }) => {
  await page.goto(LAB_URL);
  await settled(page);
  await page.locator('[data-action="start"]').click();
  const input = page.getByRole('textbox', { name: 'Orden para la consola' });
  await expect(input).toBeVisible({ timeout: 60_000 });
  await input.fill('hostname');
  await input.press('Enter');
  const out = page.getByTestId('console-output');
  await expect(out).toContainText(/\bsrv-intranet-01\b[\s\S]*$/);
  await expect(out.locator('pre').last()).toHaveText('srv-intranet-01');
  // Historial con ↑.
  await input.press('ArrowUp');
  await expect(input).toHaveValue('hostname');
  await input.fill('');
  const activity = page.locator('[data-activity="legacy-service"]');
  await activity.locator('[data-check]').click();
  await expect(activity.getByTestId('check-result')).toContainText('No superado');
  await expect(page.getByTestId('pending-hint')).toContainText('Pendientes');
});

test('terminal interactiva: shell, nano desde la consola y guardado real, sin errores de CSP', async ({ page }) => {
  await page.goto(LAB_URL);
  await settled(page);
  const ws = page.getByTestId('workspace');
  await ws.getByRole('tab', { name: 'Terminal' }).click();
  await expect(ws).toHaveAttribute('data-pane', 'terminal');
  await expect(page.getByTestId('term-status')).toContainText('Sesión interactiva abierta', { timeout: 30_000 });
  const rows = page.locator('.term-slot .xterm-rows');
  await expect.poll(() => rows.innerText(), { timeout: 15_000 }).toContain(PROMPT);
  expect(await page.evaluate(() => document.adoptedStyleSheets.length)).toBeGreaterThan(0);
  await expect(page.locator('.xterm-helper-textarea')).toHaveCSS('opacity', '0');

  await page.locator('.xterm-helper-textarea').focus();
  await page.keyboard.type('echo hola-$((6*7))');
  await page.keyboard.press('Enter');
  await expect.poll(() => rows.innerText(), { timeout: 15_000 }).toContain('hola-42');

  // Una orden interactiva escrita en la Consola se abre en la Terminal.
  await ws.getByRole('tab', { name: 'Consola' }).click();
  const input = page.getByRole('textbox', { name: 'Orden para la consola' });
  await input.fill('nano /root/nota-ui.txt');
  await input.press('Enter');
  await expect(ws).toHaveAttribute('data-pane', 'terminal');
  await expect.poll(() => rows.innerText(), { timeout: 15_000 }).toContain('GNU nano');
  await expect(page.getByTestId('console-output')).toContainText('es interactiva: se ha abierto en la pestaña Terminal');
  await page.locator('.xterm-helper-textarea').focus();
  await page.keyboard.type('escrito desde el navegador');
  await page.keyboard.press('Control+o');
  await expect.poll(() => rows.innerText(), { timeout: 5_000 }).toMatch(/File Name to Write/i);
  await page.keyboard.press('Enter');
  await expect.poll(() => rows.innerText(), { timeout: 5_000 }).toMatch(/Wrote 1 line/i);
  await page.keyboard.press('Control+x');
  await expect.poll(async () => { const t = await rows.innerText(); return !t.includes('GNU nano') && t.includes(PROMPT); }, { timeout: 10_000 }).toBe(true);
  expect(await labSh(page, IDS.lab, 'cat /root/nota-ui.txt')).toBe('escrito desde el navegador');
  await page.screenshot({ path: 'test-results/screenshots/lab-terminal-desktop.png' });
  await ws.getByRole('tab', { name: 'Consola' }).click();
});

test('reiniciar el laboratorio pide confirmación; cancelar no cambia nada', async ({ page }) => {
  await page.goto(LAB_URL);
  await settled(page);
  await page.getByRole('button', { name: 'Reiniciar laboratorio' }).click();
  const dialog = page.getByRole('alertdialog');
  await expect(dialog).toBeVisible();
  await expect(dialog.getByRole('button', { name: 'Cancelar' })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(page.getByRole('button', { name: 'Reiniciar laboratorio' })).toBeFocused();
  expect(await labSh(page, IDS.lab, 'cat /root/nota-ui.txt')).toBe('escrito desde el navegador');
});
