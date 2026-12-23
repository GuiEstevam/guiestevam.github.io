// Cada página publicada carrega sem erro de console e sem requisição falhando.
import { test, expect } from '@playwright/test';
import { abrir, todasAsPaginas } from './apoio/paginas.js';

for (const pagina of todasAsPaginas()) {
  test(`${pagina.nome} (${pagina.caminho}) carrega limpa`, async ({ page }) => {
    const { resposta, problemas } = await abrir(page, pagina.caminho);

    expect(resposta?.status(), 'status HTTP da página').toBe(200);
    await expect(page).toHaveTitle(/\S/);
    await expect(page.locator('html')).toHaveAttribute('lang', /^(pt-BR|en)$/);
    await expect(page.locator('h1')).toHaveCount(1);

    expect(problemas.console, 'erros de console').toEqual([]);
    expect(problemas.requisicoes, 'requisições com falha').toEqual([]);
  });
}
