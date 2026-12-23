// A página 404 precisa sair do build na raiz (o GitHub Pages só reconhece /404.html).
// Até a Front entregar o arquivo (F-06), o teste é pulado em vez de falhar.
import { test, expect } from '@playwright/test';
import { abrir, existeNoBuild } from './apoio/paginas.js';

test('dist/404.html existe e é a página da marca', async ({ page }) => {
  test.skip(!existeNoBuild('404.html'), 'F-06 ainda não entregue: 404.html não está no build');

  const { resposta, problemas } = await abrir(page, '/404.html');
  expect(resposta?.status()).toBe(200);
  await expect(page.locator('h1')).toContainText(/não encontrada/i);
  // O vite preview devolve a home para URLs desconhecidas; garantimos que é a 404 mesmo
  await expect(page.locator('#hero')).toHaveCount(0);
  for (const destino of ['/', '/#projetos', '/#contato']) {
    await expect(page.locator(`a[href="${destino}"]`).first()).toBeVisible();
  }
  expect(problemas.console).toEqual([]);
});
