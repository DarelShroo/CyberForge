import { test, expect, settled } from './fixtures';

test('reiniciar todo pide confirmación, deja el perfil a 0 % y borra el historial de consola', async ({ page }) => {
  // Las pruebas anteriores dejaron progreso e historial de consola en este navegador.
  await page.goto('/#/progreso');
  await settled(page);
  await page.evaluate(() => sessionStorage.setItem('cf-console-linux-service-hardening', '[]'));
  await expect(page.getByTestId('subjects-table')).toBeVisible();
  await expect(page.getByRole('table')).toHaveCount(2);
  await page.getByRole('button', { name: '¿Cómo se calcula el progreso?' }).click();
  await expect(page.getByTestId('how-progress')).toContainText('Un tema está completado cuando');

  await page.locator('[data-reset="all"]').click();
  const dialog = page.getByRole('alertdialog');
  await expect(dialog).toBeVisible();
  await expect(dialog).toContainText('No se borra el contenido educativo');
  await dialog.getByRole('button', { name: 'Reiniciar definitivamente' }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByTestId('toasts')).toContainText('Progreso reiniciado', { timeout: 30_000 });
  await expect(page.getByTestId('progress-percent')).toHaveText(/^\s*0\s*%/);
  await expect(page.locator('main')).toContainText('Ejercicios resueltos');
  expect(await page.evaluate(() => Object.keys(sessionStorage).filter((k) => k.startsWith('cf-console-')).length)).toBe(0);
  await expect(page.locator('[data-reset^="lab:"]')).toHaveCount(0);
});
