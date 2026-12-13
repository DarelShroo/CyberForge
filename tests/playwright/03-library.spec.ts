import { test, expect, settled, resetAll } from './fixtures';

test.describe.configure({ mode: 'serial' });
test.beforeAll(async ({ browser }) => {
  const page = await browser.newPage();
  await resetAll(page);
  await page.close();
});

test('portada: estadísticas reales, índice de categorías y búsqueda en vivo sincronizada con la URL', async ({ page }) => {
  await page.goto('/#/biblioteca');
  await settled(page);
  await expect(page.getByTestId('library-stats')).toHaveText(/\d{3}\s*conceptos\s*20\s*categorías\s*0\s*favoritos/);
  await expect(page.getByTestId('category-list').getByRole('link')).toHaveCount(20);
  const search = page.getByRole('searchbox', { name: 'Buscar conceptos' });
  await search.fill('rpo');
  const results = page.getByTestId('search-results');
  await expect(results.locator('[data-concept]').first()).toContainText(/RPO\s*Recovery Point Objective/);
  await expect(page).toHaveURL(/q=rpo/);
  // Recargar conserva la búsqueda.
  await page.reload();
  await expect(search).toHaveValue('rpo');
  // Sin tildes y por nombre completo → MFA; Intro abre el primero.
  await search.fill('autenticacion multifactor');
  await expect(results.locator('[data-concept]').first()).toContainText('MFA');
  await search.press('Enter');
  await expect(page).toHaveURL(/#\/biblioteca\/conceptos\/mfa$/);
  await expect(page.getByTestId('concept-title')).toContainText('MFA');
});

test('«/» enfoca la búsqueda de la biblioteca y una búsqueda sin resultados lo explica', async ({ page }) => {
  await page.goto('/#/biblioteca');
  await settled(page);
  await page.locator('body').press('/');
  const search = page.getByRole('searchbox', { name: 'Buscar conceptos' });
  await expect(search).toBeFocused();
  await search.fill('zzzzqqq');
  await expect(page.getByTestId('search-results')).toContainText('Sin resultados');
});

test('ficha: estructura completa, favorito persistente y visible en favoritos y portada', async ({ page }) => {
  await page.goto('/#/biblioteca/conceptos/mfa');
  await settled(page);
  const main = page.locator('main');
  await expect(main).toContainText(/Definición[\s\S]*Explicación práctica[\s\S]*Conceptos relacionados[\s\S]*Dónde se estudia/i);
  const fav = page.getByRole('button', { name: /favoritos/ });
  await expect(fav).toHaveAttribute('aria-pressed', 'false');
  await fav.click();
  await expect(fav).toHaveAttribute('aria-pressed', 'true');
  await expect(page.getByTestId('toasts')).toContainText(/favoritos/i);
  await page.reload();
  await expect(page.getByRole('button', { name: /favoritos/ })).toHaveAttribute('aria-pressed', 'true');
  await page.goto('/#/biblioteca/favoritos');
  await expect(page.getByTestId('favorites-list')).toContainText('MFA');
  await page.goto('/#/biblioteca');
  await expect(page.getByTestId('favorites-preview')).toContainText('MFA');
  await expect(page.getByTestId('library-stats')).toContainText(/1\s*favorito\b/);
});

test('categoría: filtros por nivel y texto; relaciones navegables (CVE → CWE)', async ({ page }) => {
  await page.goto('/#/biblioteca/categorias/gestion-vulnerabilidades');
  await settled(page);
  const rows = page.getByTestId('category-concepts').locator('[data-concept]');
  const all = await rows.count();
  expect(all).toBeGreaterThanOrEqual(9);
  await page.getByRole('group', { name: 'Nivel' }).getByRole('button', { name: /Avanzado/ }).click();
  const adv = await rows.allInnerTexts();
  expect(adv.length).toBeGreaterThan(0);
  expect(adv.length).toBeLessThan(all);
  for (const t of adv) expect(t).toMatch(/Avanzado/);
  await page.getByRole('group', { name: 'Nivel' }).getByRole('button', { name: /Todos/ }).click();
  await page.getByRole('searchbox', { name: /Filtrar conceptos/ }).fill('epss');
  await expect(rows.first()).toContainText('EPSS');
  await page.goto('/#/biblioteca/conceptos/cve');
  await page.getByTestId('related').getByRole('link', { name: /^CWE/ }).click();
  await expect(page).toHaveURL(/#\/biblioteca\/conceptos\/cwe$/);
  await expect(page.getByTestId('concept-title')).toContainText('CWE');
});

test('biblioteca ↔ temas: la ficha abre la sección exacta y el tema enlaza sus conceptos', async ({ page }) => {
  await page.goto('/#/biblioteca/conceptos/regla-3-2-1-1-0');
  await settled(page);
  await page.getByTestId('topic-ref').first().click();
  await expect(page).toHaveURL(/\/temas\/risk-resilience\?seccion=ransomware-resilience/);
  const toc = page.getByRole('navigation', { name: 'Secciones del tema' });
  await expect(toc.locator('[aria-current="step"]')).toContainText(/ransomware/i);
  const aside = page.getByTestId('section-concepts');
  await expect(aside).toContainText(/Conceptos de esta sección[\s\S]*3-2-1-1-0/);
  await aside.locator('a.concept-chip').first().click();
  await expect(page).toHaveURL(/#\/biblioteca\/conceptos\//);
  await expect(page.getByTestId('concept-title')).toBeVisible();
  // Glosario del resumen: enlaces a la biblioteca.
  await page.goto('/#/asignaturas/secure-deployment/temas/vulnerability-management?seccion=summary');
  await settled(page);
  await expect(page.locator('.prose a[href="#/biblioteca/conceptos/sbom"]').first()).toBeVisible();
  await expect(page.getByTestId('section-concepts')).toContainText('Todos los conceptos del tema');
});

test('bloques de código: etiqueta de tipo y botón de copiar', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/#/asignaturas/network-system-hardening/temas/linux-service-hardening?seccion=ejemplos');
  await settled(page);
  const block = page.locator('figure.codeblock').first();
  await expect(block).toBeVisible();
  await expect(block.locator('.codeblock-kind')).toHaveText(/Terminal|JSON|Texto/);
  const copy = block.getByRole('button', { name: /^Copiar/ });
  await copy.click();
  await expect(copy).toContainText('Copiado');
  const clip = await page.evaluate(() => navigator.clipboard.readText());
  expect(clip.length).toBeGreaterThan(0);
});
