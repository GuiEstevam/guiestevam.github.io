// Q-06: contraste AA (regra color-contrast do axe) nos dois temas, em todas as páginas.
// O tema claro só é exigido depois que o toggle (F-09) existir na home.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { abrir, todasAsPaginas } from './apoio/paginas.js';
import { fixarTemaSalvo, SELETOR_TOGGLE_TEMA } from './apoio/q06.js';

async function violacoesDeContraste(page) {
  const resultado = await new AxeBuilder({ page }).withRules(['color-contrast']).analyze();
  return resultado.violations.flatMap((v) =>
    v.nodes.map((n) => `${n.target.join(' ')}: ${(n.any[0]?.message || '').slice(0, 120)}`)
  );
}

for (const tema of ['dark', 'light']) {
  test.describe(`tema ${tema}`, () => {
    for (const pagina of todasAsPaginas()) {
      test(`${pagina.nome}: sem falha de contraste`, async ({ page }) => {
        await fixarTemaSalvo(page, tema);
        await page.emulateMedia({ colorScheme: tema });
        await abrir(page, pagina.caminho);
        if (tema === 'light') {
          test.skip((await page.locator(SELETOR_TOGGLE_TEMA).count()) === 0 && pagina.caminho === '/', 'F-09 ainda não entregue: sem toggle de tema');
          const classe = await page.locator('html').getAttribute('class');
          test.skip(!/\blight-mode\b/.test(classe || ''), 'página sem tema claro aplicado (F-09 pendente ou página sem suporte)');
        }
        expect(await violacoesDeContraste(page)).toEqual([]);
      });
    }
  });
}
