import { defineConfig, devices } from '@playwright/test';

// Tests end-to-end contra el build estático servido con `astro preview`.
// Uso: npm run test:e2e   (hace `astro build` y después corre Playwright).
// El CI se agrega en la Fase 4.
const PORT = 4322;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: `http://127.0.0.1:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'escritorio', use: { ...devices['Desktop Chrome'] } },
    { name: 'celular', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    // Un solo proceso (ver scripts/preview-e2e.mjs): Playwright lo cierra al terminar.
    command: `node scripts/preview-e2e.mjs ${PORT}`,
    url: `http://127.0.0.1:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
