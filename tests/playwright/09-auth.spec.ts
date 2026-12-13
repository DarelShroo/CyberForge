import { execFileSync } from 'node:child_process';
import type { Page } from '@playwright/test';
import { test, expect, settled } from './fixtures';

const PASSWORD = 'una-clave-segura-123';
const newUser = () => `ui-${Date.now().toString(36)}`;
async function register(page: Page, user: string, next = '/cuenta') {
  await page.goto(`/#/acceso?next=${next}`);
  await page.locator('[data-level="register"]').click();
  await page.getByTestId('login-username').fill(user);
  await page.getByTestId('login-password').fill(PASSWORD);
  await page.getByTestId('login-password2').fill(PASSWORD);
  await page.getByTestId('login-submit').click();
  await expect(page).toHaveURL(new RegExp(`#${next}$`));
  await settled(page);
}
/** Descarta los errores de consola que la prueba provoca a propósito. */
const expectOnly = (issues: string[], status: number) =>
  issues.splice(0, issues.length, ...issues.filter((i) => !i.includes(`status of ${status}`)));

/** Acceso: sin sesión, la plataforma lleva a la pantalla de acceso y vuelve al destino. */
test.describe('acceso con perfil', () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test('sin sesión redirige al acceso; crear perfil entra y vuelve al destino', async ({ page, issues }) => {
    await page.goto('/#/progreso');
    await expect(page).toHaveURL(/#\/acceso\?next=/);
    await expect(page.getByTestId('login')).toBeVisible();

    await page.locator('[data-level="register"]').click();
    const user = `ui-${Date.now().toString(36)}`;
    await page.getByTestId('login-username').fill(user);
    await page.getByTestId('login-password').fill('una-clave-segura-123');
    await page.getByTestId('login-password2').fill('una-clave-segura-123');
    await page.getByTestId('login-submit').click();
    await expect(page).toHaveURL(/#\/progreso$/);
    await settled(page);
    await expect(page.getByTestId('profile-menu')).toContainText(user);

    // Cerrar sesión y volver a entrar con las mismas credenciales.
    await page.getByTestId('profile-menu').click();
    await page.getByTestId('logout').click();
    await expect(page).toHaveURL(/#\/acceso/);
    await page.goto('/#/asignaturas');
    await expect(page).toHaveURL(/#\/acceso\?next=/);
    await page.getByTestId('login-username').fill(user);
    await page.getByTestId('login-password').fill('contraseña-equivocada');
    await page.getByTestId('login-submit').click();
    await expect(page.getByTestId('login-error')).toContainText('incorrectos');
    await page.getByTestId('login-password').fill('una-clave-segura-123');
    await page.getByTestId('login-submit').click();
    await expect(page).toHaveURL(/#\/asignaturas$/);
    // El 401 de la contraseña equivocada es el esperado; ningún otro error.
    const unexpected = issues.filter((i) => !i.includes('status of 401'));
    expect(issues.length - unexpected.length).toBe(1);
    issues.splice(0, issues.length, ...unexpected);
  });

  test('mi cuenta: nombre, contraseña y sesiones abiertas', async ({ page, browser, baseURL, issues }) => {
    const user = newUser();
    await register(page, user);
    await page.getByTestId('account-name').fill('Nombre nuevo');
    await page.getByTestId('account-name-save').click();
    await expect(page.getByTestId('profile-menu')).toContainText('Nombre nuevo');

    // Otra sesión de la misma cuenta: aparece en la lista y se puede cerrar.
    const other = await browser.newContext({ baseURL, storageState: { cookies: [], origins: [] } });
    const login = () => other.request.post('/api/v1/auth/login', { data: { username: user, password: PASSWORD } });
    expect((await login()).ok()).toBe(true);
    await page.reload();
    await settled(page);
    await expect(page.getByTestId('account-sessions').getByRole('listitem')).toHaveCount(2);
    await page.getByTestId('account-close-others').click();
    await expect(page.getByTestId('account-sessions').getByRole('listitem')).toHaveCount(1);
    expect((await other.request.get('/api/v1/progress')).status()).toBe(401);

    await page.getByTestId('account-current').fill('no-es-mi-clave');
    await page.getByTestId('account-password').fill('otra-clave-segura-456');
    await page.getByTestId('account-password2').fill('otra-clave-segura-456');
    await page.getByTestId('account-password-save').click();
    await expect(page.getByTestId('account-password-error')).toBeVisible();
    await page.getByTestId('account-current').fill(PASSWORD);
    await page.getByTestId('account-password-save').click();
    await expect(page.getByTestId('account-current')).toHaveValue('');
    expect((await login()).status(), 'la contraseña anterior ya no vale').toBe(401);
    // La sesión sigue abierta con su token CSRF nuevo.
    await page.getByTestId('account-name').fill('Otro nombre');
    await page.getByTestId('account-name-save').click();
    await expect(page.getByTestId('profile-menu')).toContainText('Otro nombre');
    await other.close();
    issues.splice(0, issues.length, ...issues.filter((i) => !/status of 403/.test(i)));
  });

  test('volver a entrar en otra pestaña no deja inservible la primera', async ({ page, context, issues }) => {
    const user = newUser();
    await register(page, user);
    const token = async () => (await (await context.request.get('/api/v1/auth/status')).json()).csrfToken as string;
    const again = await context.request.post('/api/v1/auth/login', { headers: { 'x-csrf-token': await token() }, data: { username: user, password: PASSWORD } });
    expect(again.ok()).toBe(true);
    await page.getByTestId('account-name').fill('Tras el cambio');
    await page.getByTestId('account-name-save').click();
    await expect(page.getByTestId('profile-menu')).toContainText('Tras el cambio');
    expectOnly(issues, 403);
  });

  test('restablecer la contraseña con el enlace de un administrador; un enlace usado no vale', async ({ page, issues }) => {
    const user = newUser();
    await register(page, user);
    const out = execFileSync('docker', ['compose', '-p', process.env.CYBERFORGE_E2E_PROJECT!, 'run', '--rm', '-T', 'tools', 'node', 'dist/cli.js', 'user:reset-link', user], { encoding: 'utf-8' });
    const link = out.match(/#\/restablecer\?token=[a-f0-9]{64}/)![0];
    for (const valid of [true, false]) {
      await page.goto('about:blank');
      await page.goto(`/${link}`);
      await page.getByTestId('reset-password').fill('clave-recuperada-789');
      await page.getByTestId('reset-password2').fill('clave-recuperada-789');
      await page.getByTestId('reset-submit').click();
      if (valid) await expect(page).toHaveURL(/#\/acceso/);
      else await expect(page.getByTestId('reset-error')).toBeVisible();
    }
    await page.goto('/#/acceso');
    await page.getByTestId('login-username').fill(user);
    await page.getByTestId('login-password').fill('clave-recuperada-789');
    await page.getByTestId('login-submit').click();
    await expect(page.getByTestId('profile-menu')).toBeVisible();
    expectOnly(issues, 400);
  });
});
