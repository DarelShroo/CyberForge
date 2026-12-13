import { test, expect, IDS, settled, expectNoHorizontalOverflow } from './fixtures';

/**
 * Capturas de referencia de cada página en escritorio (1440) y móvil (390).
 * Se guardan en test-results/screenshots/<página>-<desktop|mobile>.png para
 * revisarlas a mano; no se comparan con una línea base (ver visual.spec.ts).
 */
const PAGES = [
  { name: 'dashboard', path: '/', heading: /Panel|Hola|Continúa/ },
  { name: 'subjects', path: '/asignaturas' },
  { name: 'units', path: `/asignaturas/${IDS.subject}` },
  { name: 'lesson', path: `/asignaturas/${IDS.subject}/temas/${IDS.topic}` },
  { name: 'exercises', path: `/asignaturas/${IDS.subject}/temas/${IDS.topic}?tab=ejercicios` },
  { name: 'library', path: '/biblioteca' },
  { name: 'category', path: `/biblioteca/categorias/${IDS.category}` },
  { name: 'concept-detail', path: `/biblioteca/conceptos/${IDS.concept}` },
  { name: 'favorites', path: '/biblioteca/favoritos' },
  { name: 'lab-overview', path: '/laboratorios' },
  { name: 'lab-detail', path: `/laboratorios/${IDS.lab}` },
  { name: 'progress', path: '/progreso' },
  { name: 'not-found', path: '/no-existe' },
];

const VIEWPORTS = [
  { label: 'desktop', width: 1440, height: 900 },
  { label: 'mobile', width: 390, height: 844 },
];

for (const vp of VIEWPORTS) {
  test.describe(`capturas ${vp.label}`, () => {
    test.use({ viewport: { width: vp.width, height: vp.height } });
    for (const p of PAGES) {
      test(`${p.name}`, async ({ page }) => {
        await page.goto(`/#${p.path}`);
        await settled(page);
        await expect(page.locator('h1').first()).toBeVisible();
        await expectNoHorizontalOverflow(page);
        await page.screenshot({ path: `test-results/screenshots/${p.name}-${vp.label}.png`, fullPage: true });
      });
    }
  });
}
