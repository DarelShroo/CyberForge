import { test, expect, IDS, settled, resetAll } from './fixtures';

const ROUTES = [
  '/', '/asignaturas', `/asignaturas/${IDS.subject}`, '/asignaturas/digital-forensics',
  `/asignaturas/${IDS.subject}/temas/${IDS.topic}`, '/laboratorios', `/laboratorios/${IDS.lab}`, '/progreso',
  '/biblioteca', '/biblioteca/categorias/malware', '/biblioteca/conceptos/rpo', '/biblioteca/favoritos',
];

test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage();
  await resetAll(page);
  await page.close();
});

test('todas las secciones cargan con contenido, un único h1 y sin errores', async ({ page }) => {
  for (const r of ROUTES) {
    await page.goto(`/#${r}`);
    await settled(page);
    await expect(page.getByRole('alert')).toHaveCount(0);
    await expect(page.locator('main h1'), r).toHaveCount(1);
    // Navegación por hash dentro de la SPA: el contenido puede llegar justo después.
    await expect.poll(async () => (await page.locator('main').innerText()).length, { message: `${r} sin contenido` }).toBeGreaterThan(200);
  }
});

test('la navegación lateral marca la sección activa y funciona con atrás/adelante', async ({ page }) => {
  await page.goto('/#/');
  const nav = page.getByRole('navigation', { name: 'Navegación principal' });
  await expect(nav.getByRole('link', { name: 'Panel' })).toHaveAttribute('aria-current', 'page');
  await nav.getByRole('link', { name: 'Biblioteca' }).click();
  await expect(page).toHaveURL(/#\/biblioteca$/);
  await expect(page.getByRole('heading', { level: 1, name: 'Biblioteca de conceptos' })).toBeVisible();
  await expect(nav.getByRole('link', { name: 'Biblioteca' })).toHaveAttribute('aria-current', 'page');
  await nav.getByRole('link', { name: 'Laboratorios' }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Laboratorios' })).toBeVisible();
  await page.goBack();
  await expect(page.getByRole('heading', { level: 1, name: 'Biblioteca de conceptos' })).toBeVisible();
  await page.goForward();
  await expect(page.getByRole('heading', { level: 1, name: 'Laboratorios' })).toBeVisible();
  expect(await page.title()).toMatch(/Laboratorios/);
});

test('migas de pan y enlace para saltar al contenido', async ({ page }) => {
  await page.goto(`/#/asignaturas/${IDS.subject}/temas/${IDS.topic}`);
  await settled(page);
  const crumbs = page.getByRole('navigation', { name: 'Ruta de navegación' });
  await expect(crumbs).toContainText('BRS09');
  await crumbs.getByRole('link', { name: /Bastionado de redes/ }).click();
  await expect(page).toHaveURL(new RegExp(`#/asignaturas/${IDS.subject}`));
  await page.reload();
  await settled(page);
  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Saltar al contenido' });
  await expect(skip).toBeFocused();
  await skip.press('Enter');
  await expect(page.locator('main#main')).toBeFocused();
});

test('paleta de órdenes: Ctrl+K busca conceptos, temas y laboratorios y abre el resultado con Intro', async ({ page }) => {
  await page.goto('/#/');
  await settled(page);
  await page.keyboard.press('Control+k');
  const dialog = page.getByRole('dialog');
  await expect(dialog).toBeVisible();
  const box = dialog.getByRole('combobox');
  await expect(box).toBeFocused();
  await box.fill('cortafuegos');
  await expect(dialog.getByRole('option').first()).toBeVisible();
  await expect(dialog.getByRole('group', { name: 'Laboratorios' })).toContainText('Cortafuegos');
  await box.fill('rpo');
  await expect(dialog.getByRole('option').first()).toContainText('RPO');
  await box.press('Enter');
  await expect(page).toHaveURL(/#\/biblioteca\/conceptos\/rpo/);
  await expect(dialog).toBeHidden();
  await page.keyboard.press('Control+k');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
});

test('ruta inexistente: página 404 con salida', async ({ page }) => {
  await page.goto('/#/no-existe/de-verdad');
  await expect(page.getByRole('heading', { level: 1, name: 'Página no encontrada' })).toBeVisible();
  await page.getByRole('link', { name: 'Ir al panel', exact: true }).click();
  await expect(page).toHaveURL(/#\/$/);
});
