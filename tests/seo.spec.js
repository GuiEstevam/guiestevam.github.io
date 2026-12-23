// Metadados de SEO e compartilhamento: canonical, Open Graph, imagem OG 1200×630,
// JSON-LD válido, hreflang (quando houver /en/) e sitemap cobrindo as páginas.
import { test, expect } from '@playwright/test';
import { abrir, existeNoBuild, PAGINAS, PAGINAS_OPCIONAIS } from './apoio/paginas.js';

const ORIGEM_PUBLICA = 'https://guiestevam.com.br';

/** Troca a origem pública pela do preview para buscar o arquivo localmente. */
function localizar(url, baseURL) {
  return url.replace(ORIGEM_PUBLICA, baseURL.replace(/\/$/, ''));
}

const paginasIndexaveis = [...PAGINAS, ...PAGINAS_OPCIONAIS.filter((p) => p.arquivo !== '404.html' && existeNoBuild(p.arquivo))];

for (const pagina of paginasIndexaveis) {
  test(`${pagina.nome}: metadados de SEO e Open Graph`, async ({ page, baseURL }) => {
    await abrir(page, pagina.caminho);
    const meta = (seletor) => page.locator(`head ${seletor}`).first().getAttribute('content');

    const descricao = (await page.locator('head meta[name="description"]').first().getAttribute('content')) || '';
    expect(descricao.trim().length, 'meta description com pelo menos 50 caracteres').toBeGreaterThanOrEqual(50);
    // O Google corta por volta de 160 caracteres: acima disso é aviso, acima de 200 é erro
    if (descricao.trim().length > 160) {
      test.info().annotations.push({ type: 'aviso', description: `meta description com ${descricao.trim().length} caracteres (recomendado até 160)` });
    }
    expect(descricao.trim().length, 'meta description longa demais').toBeLessThanOrEqual(200);

    const canonical = await page.locator('head link[rel="canonical"]').getAttribute('href');
    expect(canonical, 'canonical absoluta e apontando para a própria página').toBe(`${ORIGEM_PUBLICA}${pagina.caminho}`);

    expect(await meta('meta[property="og:title"]'), 'og:title').toMatch(/\S/);
    expect(await meta('meta[property="og:description"]'), 'og:description').toMatch(/\S/);
    expect(await meta('meta[property="og:url"]'), 'og:url igual à canonical').toBe(canonical);

    const ogImage = await meta('meta[property="og:image"]');
    expect(ogImage, 'og:image absoluta').toMatch(new RegExp(`^${ORIGEM_PUBLICA}/`));
    expect(ogImage, 'og:image em JPG ou PNG (WebP não aparece no LinkedIn/WhatsApp)').toMatch(/\.(jpe?g|png)$/i);

    // A imagem precisa existir no build e ter 1200×630
    const dimensoes = await page.evaluate(
      (src) =>
        new Promise((resolve) => {
          const img = new Image();
          img.onload = () => resolve({ ok: true, w: img.naturalWidth, h: img.naturalHeight });
          img.onerror = () => resolve({ ok: false });
          img.src = src;
        }),
      localizar(ogImage, baseURL)
    );
    expect(dimensoes.ok, `og:image ${ogImage} não carrega no build`).toBe(true);
    expect({ w: dimensoes.w, h: dimensoes.h }, 'og:image 1200×630').toEqual({ w: 1200, h: 630 });

    // Todo JSON-LD precisa ser JSON válido com @context schema.org
    const blocos = await page.locator('script[type="application/ld+json"]').allTextContents();
    for (const bloco of blocos) {
      const dados = JSON.parse(bloco);
      expect(dados['@context']).toMatch(/schema\.org/);
    }
  });
}

test.describe('hreflang entre / e /en/', () => {
  const temIngles = existeNoBuild('en/index.html');
  for (const caminho of ['/', '/en/']) {
    test(`${caminho} declara pt-BR, en e x-default`, async ({ page }) => {
      test.skip(!temIngles, 'F-11 ainda não entregue: en/index.html não está no build');
      await abrir(page, caminho);
      const alternates = await page.$$eval('head link[rel="alternate"][hreflang]', (links) =>
        Object.fromEntries(links.map((l) => [l.hreflang, l.href]))
      );
      expect(alternates).toEqual({
        'pt-BR': `${ORIGEM_PUBLICA}/`,
        en: `${ORIGEM_PUBLICA}/en/`,
        'x-default': `${ORIGEM_PUBLICA}/`,
      });
    });
  }
});

test('sitemap.xml lista todas as páginas indexáveis', async ({ request }) => {
  const resposta = await request.get('/sitemap.xml');
  expect(resposta.status()).toBe(200);
  const xml = await resposta.text();
  const locs = [...xml.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]);
  for (const pagina of paginasIndexaveis) {
    expect(locs, `sitemap sem ${pagina.caminho}`).toContain(`${ORIGEM_PUBLICA}${pagina.caminho}`);
  }
  // Nada no sitemap pode apontar para página que não existe no build
  for (const loc of locs) {
    const local = await request.get(localizar(loc, process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:3113'));
    expect(local.status(), `${loc} do sitemap não responde`).toBe(200);
  }
});
