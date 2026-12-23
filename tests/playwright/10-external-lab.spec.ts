import { test, expect, settled, resetAll, api } from './fixtures';

/** Práctica en el equipo del alumnado: sin máquina; guía, código personal y evidencias. */
const LAB = 'local-model-ssh-tunnel';
const URL = `/#/laboratorios/${LAB}`;
const SS = 'LISTEN 0      4096       127.0.0.1:11434      0.0.0.0:*';

test.describe.configure({ mode: 'serial' });
test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage();
  await resetAll(page);
  await page.close();
});

test('se presenta como práctica en tu equipo, sin consola ni terminal', async ({ page }) => {
  await page.goto('/#/laboratorios');
  await settled(page);
  await expect(page.locator('main')).toContainText('En tu equipo');
  await page.goto(URL);
  await settled(page);
  await expect(page.getByTestId('external-badge')).toBeVisible();
  await expect(page.getByTestId('workspace')).toHaveCount(0);
  await expect(page.locator('[data-send-evidence]')).toHaveCount(0);
});

test('empezar da un código; una afirmación no basta y la salida real supera la fase', async ({ page }) => {
  await page.goto(URL);
  await settled(page);
  await page.locator('[data-action="start"]').click();
  const code = (await page.getByTestId('evidence-code').textContent({ timeout: 15_000 }))!.trim();
  expect(code).toMatch(/^CF-[0-9A-F]{8}$/);

  const activity = page.locator('[data-activity="motor"]');
  await expect(activity).toContainText(`echo ${code};`);
  const field = activity.locator('textarea[data-field="escucha"]');
  const send = activity.locator('[data-send-evidence]');

  await field.fill(`${code}\nOllama escucha solo en localhost.`);
  await activity.getByText('Solo los programas del propio anfitrión').click();
  await send.click();
  await expect(activity.getByTestId('evidence-outcome')).toHaveText('No verificable');

  await field.fill(`${code}\nollama version is 0.40.21\n${SS}`);
  await send.click();
  await expect(activity.getByTestId('evidence-outcome')).toHaveText('Correcta');
  const detail = await api<{ progress: { checksPassed: number } }>(page, 'GET', `/labs/${LAB}`);
  expect(detail.progress.checksPassed).toBe(1);
});
