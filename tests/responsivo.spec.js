// Nenhuma página pode ter rolagem horizontal nas 7 larguras obrigatórias.
import { test, expect } from '@playwright/test';
import { abrir, alturaPara, LARGURAS, medirOverflow, todasAsPaginas } from './apoio/paginas.js';

for (const pagina of todasAsPaginas()) {
  test(`${pagina.nome}: sem overflow-x em ${LARGURAS.join('/')}`, async ({ page }) => {
    await abrir(page, pagina.caminho);
    for (const largura of LARGURAS) {
      await page.setViewportSize({ width: largura, height: alturaPara(largura) });
      await page.waitForTimeout(150);
      const medida = await medirOverflow(page);
      expect
        .soft(medida.scrollWidth, `${largura}px: scrollWidth ${medida.scrollWidth} > clientWidth ${medida.clientWidth}; culpados: ${medida.culpados.join(', ') || 'nenhum'}`)
        .toBeLessThanOrEqual(medida.clientWidth);
    }
  });
}
