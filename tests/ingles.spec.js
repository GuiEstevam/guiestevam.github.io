// Q-06: home em inglês (F-11 + B-10). Carga limpa, hreflang e sitemap já estão
// em paginas.spec.js e seo.spec.js; aqui ficam os pontos específicos do idioma.
import { test, expect } from '@playwright/test';
import { abrir, existeNoBuild } from './apoio/paginas.js';
import { CASE_STUDIES } from '../assets/js/data/projects.js';

const temIngles = existeNoBuild('en/index.html');

test.describe('home em inglês', () => {
  test.skip(!temIngles, 'F-11 ainda não entregue: en/index.html não está no build');

  test('lang="en", título e descrição em inglês, link para a versão em português', async ({ page }) => {
    await abrir(page, '/en/');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    await expect(page).toHaveTitle(/Full Stack Developer|Developer/i);
    await expect(page.locator('a[href="/"][hreflang="pt-BR"], a[href="/"][lang="pt-BR"], nav a[href="/"]:has-text("PT")').first()).toBeVisible();
  });

  test('a home em português aponta para a versão em inglês', async ({ page }) => {
    await abrir(page, '/');
    await expect(page.locator('a[href="/en/"]').first()).toBeVisible();
  });

  test('os projetos renderizados usam os textos em inglês do catálogo', async ({ page }) => {
    await abrir(page, '/en/');
    const destaque = CASE_STUDIES[0];
    const esperado = destaque.en?.summary || destaque.summary || destaque.description;
    await expect(page.locator('.case--featured .case-summary')).toHaveText(esperado);
  });

  test('links para os estudos de caso avisam que estão em português', async ({ page }) => {
    await abrir(page, '/en/');
    const links = page.locator('a[href*="/projetos/"]');
    await expect(links).not.toHaveCount(0);
    const semAviso = await links.evaluateAll((as) =>
      as.filter((a) => !/in Portuguese/i.test(`${a.textContent} ${a.getAttribute('aria-label') || ''}`)).map((a) => a.href)
    );
    expect(semAviso).toEqual([]);
  });

  test('nenhuma palavra típica de pt-BR escapou na interface', async ({ page }) => {
    await abrir(page, '/en/');
    const texto = await page.locator('main, #main').first().innerText();
    const escapadas = ['Projetos', 'Sobre', 'Trajetória', 'Contato', 'Ver site', 'Ler estudo de caso', 'Disponível', 'Currículo'].filter((p) =>
      new RegExp(`(^|\\s)${p}(\\s|$)`, 'm').test(texto)
    );
    expect(escapadas).toEqual([]);
  });
});
