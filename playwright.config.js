// Configuração do Playwright (só Chromium).
// Os testes rodam contra o build em dist/, servido pelo `vite preview` na porta 3113.
// `npm run check` faz o build antes; `npm test` sozinho assume que dist/ já existe.
import { defineConfig, devices } from '@playwright/test';

export const PORTA_PREVIEW = 3113;

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : [['list']],
  timeout: 30_000,
  expect: { timeout: 5_000 },
  use: {
    baseURL: `http://localhost:${PORTA_PREVIEW}`,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    // As animações de entrada (hero-enter) atrasam as asserções; sem elas o teste fica estável
    reducedMotion: 'reduce',
    locale: 'pt-BR',
    colorScheme: 'dark',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: `npx vite preview --port ${PORTA_PREVIEW} --strictPort`,
    url: `http://localhost:${PORTA_PREVIEW}/`,
    reuseExistingServer: !process.env.CI,
    timeout: 30_000,
  },
});
