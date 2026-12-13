import { defineConfig, devices } from '@playwright/test';

// Las pruebas de interfaz se ejecutan SIEMPRE contra la pila aislada
// "cyberforge-e2e" (127.0.0.1:18080), nunca contra la instancia normal.
// Usa scripts/test-ui.sh, que la levanta y la destruye.
const baseURL = process.env.CYBERFORGE_E2E_URL ?? 'http://127.0.0.1:18080';
if (/:8080\b/.test(baseURL)) throw new Error('Negativa: las pruebas de interfaz no pueden apuntar a la instancia normal (8080).');

// Todas las pruebas actúan como UN mismo alumno: global-setup crea su
// perfil y guarda la sesión, que comparten (y con ella la misma máquina de
// laboratorio; cada perfil tiene la suya, ver 11-isolation.test.js).

export default defineConfig({
  testDir: 'tests/playwright',
  globalSetup: './tests/playwright/global-setup.ts',
  outputDir: 'test-results/artifacts',
  snapshotPathTemplate: '{testDir}/__screenshots__/{testFilePath}/{arg}{ext}',
  fullyParallel: false,
  workers: 1, // comparten una única máquina de laboratorio y un único perfil de progreso
  timeout: 60_000,
  expect: { timeout: 10_000, toHaveScreenshot: { maxDiffPixelRatio: 0.01, animations: 'disabled' } },
  reporter: [['list'], ['html', { outputFolder: 'playwright-report', open: 'never' }]],
  use: {
    baseURL,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    locale: 'es-ES',
    timezoneId: 'Europe/Madrid',
    colorScheme: 'dark',
    storageState: 'test-results/auth-state.json',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } } },
  ],
});
