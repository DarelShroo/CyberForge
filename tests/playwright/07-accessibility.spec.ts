import AxeBuilder from '@axe-core/playwright';
import { test, expect, IDS, settled } from './fixtures';

const ROUTES = [
  '/', '/asignaturas', `/asignaturas/${IDS.subject}`, `/asignaturas/${IDS.subject}/temas/${IDS.topic}`,
  `/asignaturas/${IDS.subject}/temas/${IDS.topic}?tab=evaluacion`, '/laboratorios', `/laboratorios/${IDS.lab}`,
  '/progreso', '/biblioteca', `/biblioteca/categorias/${IDS.category}`, `/biblioteca/conceptos/${IDS.concept}`, '/biblioteca/favoritos', '/cuenta', '/restablecer',
];

for (const r of ROUTES) {
  test(`axe (WCAG 2.1 AA) sin infracciones: ${r}`, async ({ page }) => {
    await page.goto(`/#${r}`);
    await settled(page);
    const res = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).exclude('.xterm').analyze();
    const summary = res.violations.map((v) => `${v.id} (${v.impact}): ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`);
    expect(summary).toEqual([]);
  });
}

test('los botones primarios tienen texto oscuro sobre el acento (contraste)', async ({ page }) => {
  await page.goto(`/#/asignaturas/${IDS.subject}/temas/${IDS.topic}`);
  await settled(page);
  await expect(page.getByTestId('read-next')).toHaveCSS('color', 'rgb(20, 26, 7)');
});

test('el diálogo de confirmación atrapa el foco y lo devuelve al cerrar', async ({ page }) => {
  await page.goto('/#/progreso');
  await settled(page);
  const trigger = page.locator('[data-reset="all"]');
  await trigger.focus();
  await page.keyboard.press('Enter');
  const dialog = page.getByRole('alertdialog');
  await expect(dialog).toBeVisible();
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Tab');
    expect(await dialog.evaluate((d) => d.contains(document.activeElement))).toBe(true);
  }
  await page.keyboard.press('Escape');
  await expect(dialog).toBeHidden();
  await expect(trigger).toBeFocused();
});
