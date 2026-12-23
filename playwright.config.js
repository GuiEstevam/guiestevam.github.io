// Configuração do Playwright (só Chromium).
// Os testes rodam contra o build em dist/, servido pelo `vite preview` na porta
// PORTA_PREVIEW (3113 por padrão; mude com a variável de ambiente PORTA_PREVIEW).
// `npm run check` faz o build antes; `npm test` sozinho assume que dist/ já existe.
//
// ATENÇÃO, vários worktrees na mesma máquina: o Playwright sobe o próprio
// preview e nunca reaproveita um servidor que já esteja na porta. Com outro
// preview aberto em 3113 (de outro worktree, por exemplo) o `--strictPort` faz o
// Vite falhar alto, em vez de testar em silêncio o dist/ de outro branch.
// Feche o outro preview ou rode com `PORTA_PREVIEW=3123 npm test`.
import { defineConfig, devices } from '@playwright/test';

export const PORTA_PREVIEW = Number(process.env.PORTA_PREVIEW) || 3113;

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
    // Nunca reaproveitar: um servidor alheio na porta testaria o build errado
    reuseExistingServer: false,
    timeout: 30_000,
  },
});
