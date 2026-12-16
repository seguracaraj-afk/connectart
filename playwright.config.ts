import { defineConfig, devices } from '@playwright/test';

// Pruebas de recorrido (end-to-end) sobre la web ya compilada en out/.
// Se ejecutan con: npm run build:pages && npm run test:e2e
const PORT = 4173;
const BASE = process.env.NEXT_PUBLIC_BASE_PATH || '/connectart';

export default defineConfig({
  testDir: 'tests/e2e',
  testMatch: '**/*.spec.ts',
  timeout: 30_000,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: {
    baseURL: `http://localhost:${PORT}${BASE}/`,
    trace: 'off',
    locale: 'es-ES',
    // En el entorno de Claude el navegador ya está instalado en otra ruta
    launchOptions: process.env.PW_CHROMIUM_PATH ? { executablePath: process.env.PW_CHROMIUM_PATH } : {},
  },
  projects: [
    { name: 'movil', use: { ...devices['Pixel 7'] } },
    { name: 'escritorio', use: { ...devices['Desktop Chrome'] } },
  ],
  webServer: {
    command: `node tests/e2e/servidor.mjs ${PORT} ${BASE}`,
    url: `http://localhost:${PORT}${BASE}/`,
    reuseExistingServer: !process.env.CI,
  },
});
