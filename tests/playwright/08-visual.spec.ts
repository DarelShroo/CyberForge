import { test, expect, settled } from './fixtures';

/**
 * Regresión visual con líneas base revisadas a mano
 * (tests/playwright/__screenshots__/). Solo páginas cuyo contenido no depende
 * del progreso ni de la hora. Si un cambio de diseño es intencionado, revisa
 * el diff en playwright-report y regenera con:
 *   REUSE=1 scripts/test-ui.sh tests/playwright/08-visual.spec.ts --update-snapshots
 */
const PAGES = [
  { name: 'concept-cve', path: '/biblioteca/conceptos/cve' },
  { name: 'category-gestion-vulnerabilidades', path: '/biblioteca/categorias/gestion-vulnerabilidades' },
  { name: 'not-found', path: '/no-existe' },
];

for (const vp of [{ label: 'desktop', width: 1440, height: 900 }, { label: 'mobile', width: 390, height: 844 }]) {
  for (const p of PAGES) {
    test(`visual ${p.name} ${vp.label}`, async ({ page }) => {
      await page.setViewportSize({ width: vp.width, height: vp.height });
      await page.goto(`/#${p.path}`);
      await settled(page);
      // El indicador del entorno cambia con el estado del laboratorio: se enmascara.
      await expect(page).toHaveScreenshot(`${p.name}-${vp.label}.png`, { fullPage: true, mask: [page.getByTestId('env-status')] });
    });
  }
}
