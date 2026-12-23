// Links externos seguros e links internos que respondem.
import { test, expect } from '@playwright/test';
import { abrir, todasAsPaginas } from './apoio/paginas.js';

for (const pagina of todasAsPaginas()) {
  test(`${pagina.nome}: links externos com rel="noopener noreferrer"`, async ({ page }) => {
    await abrir(page, pagina.caminho);
    // Externo em nova aba: noopener e noreferrer. Mesma origem em nova aba (galeria): basta noopener.
    const semProtecao = await page.$$eval('a[target="_blank"]', (links) =>
      links
        .filter((a) => {
          const externo = a.host !== location.host;
          return !/\bnoopener\b/.test(a.rel) || (externo && !/\bnoreferrer\b/.test(a.rel));
        })
        .map((a) => a.href)
    );
    expect(semProtecao).toEqual([]);

    const externosSemNovaAba = await page.$$eval('a[href^="http"]', (links) =>
      links.filter((a) => a.host !== location.host && a.target !== '_blank').map((a) => a.href)
    );
    expect(externosSemNovaAba, 'links externos devem abrir em nova aba').toEqual([]);
  });

  test(`${pagina.nome}: links internos respondem 200`, async ({ page, request }) => {
    await abrir(page, pagina.caminho);
    const internos = await page.$$eval('a[href]', (links) =>
      [...new Set(links.filter((a) => a.host === location.host).map((a) => a.href.split('#')[0]))]
    );
    const quebrados = [];
    for (const url of internos) {
      const resposta = await request.get(url);
      if (resposta.status() !== 200) quebrados.push(`${url} (${resposta.status()})`);
    }
    expect(quebrados).toEqual([]);
  });
}
