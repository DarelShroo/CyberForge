import { test, expect, IDS, settled, expectNoHorizontalOverflow } from './fixtures';

const VIEWPORTS = [
  { width: 1440, height: 900 }, { width: 1366, height: 768 }, { width: 768, height: 1024 },
  { width: 390, height: 844 }, { width: 360, height: 740 },
];
const ROUTES = [
  '/', `/asignaturas/${IDS.subject}`, `/asignaturas/${IDS.subject}/temas/${IDS.topic}`,
  `/asignaturas/${IDS.subject}/temas/${IDS.topic}?tab=ejercicios`, '/laboratorios', `/laboratorios/${IDS.lab}`, '/progreso',
  '/biblioteca', '/biblioteca/categorias/redes-protocolos', '/biblioteca/conceptos/vector-cvss', '/cuenta', '/restablecer',
];

for (const vp of VIEWPORTS) {
  test(`sin desbordamiento horizontal a ${vp.width}px`, async ({ page }) => {
    await page.setViewportSize(vp);
    for (const r of ROUTES) {
      await page.goto(`/#${r}`);
      await settled(page);
      // Se abren todos los desplegables para medir el contenido completo.
      for (const t of await page.locator('main button[aria-expanded="false"]').all()) await t.click().catch(() => {});
      await expectNoHorizontalOverflow(page);
    }
  });
}

test('móvil: barra superior visible, menú lateral accesible y búsqueda', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/#/');
  await settled(page);
  await expect(page.getByTestId('topbar')).toBeVisible();
  await expect(page.getByRole('navigation', { name: 'Navegación principal' })).toBeHidden();
  await page.getByRole('button', { name: 'Abrir menú' }).click();
  const drawer = page.getByRole('dialog');
  await expect(drawer).toBeVisible();
  await drawer.getByRole('link', { name: 'Progreso' }).click();
  await expect(page).toHaveURL(/#\/progreso$/);
  await expect(drawer).toBeHidden();
  await page.getByRole('button', { name: /^Buscar/ }).first().click();
  await expect(page.getByRole('combobox', { name: 'Buscar en CyberForge' })).toBeFocused();
});
