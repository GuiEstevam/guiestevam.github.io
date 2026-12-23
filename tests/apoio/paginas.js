// Dados e utilitários compartilhados pelos testes.
import fs from 'node:fs';
import path from 'node:path';

export const DIST = path.resolve('dist');

/** Páginas publicadas. `en/` e `404.html` entram quando existirem no build. */
export const PAGINAS = [
  { nome: 'Home', caminho: '/' },
  { nome: 'Nerdola Miner', caminho: '/projetos/nerdola-miner/' },
  { nome: 'PontoCorte', caminho: '/projetos/pontocorte/' },
  { nome: 'Pequeno Universo', caminho: '/projetos/pequeno-universo/' },
  { nome: 'Frota Segura', caminho: '/projetos/frota-segura/' },
];

export const PAGINAS_OPCIONAIS = [
  { nome: 'Home em inglês', caminho: '/en/', arquivo: 'en/index.html' },
  { nome: 'Página 404', caminho: '/404.html', arquivo: '404.html' },
];

export function existeNoBuild(arquivo) {
  return fs.existsSync(path.join(DIST, arquivo));
}

/** Páginas obrigatórias mais as opcionais que já estão no build. */
export function todasAsPaginas() {
  return [...PAGINAS, ...PAGINAS_OPCIONAIS.filter((p) => existeNoBuild(p.arquivo))];
}

/** Larguras obrigatórias do projeto (ver .cursor/rules/responsive-layout.mdc). */
export const LARGURAS = [320, 390, 768, 1024, 1280, 1440, 1920];

export function alturaPara(largura) {
  return largura < 768 ? 844 : 1080;
}

/**
 * Terceiros que não fazem parte do site: analytics e Turnstile.
 * Em localhost o beacon do Cloudflare falha por CORS, então respondemos vazio
 * para não gerar erro de console nem requisição falhando.
 */
const TERCEIROS_IGNORADOS = ['cloudflareinsights.com', 'challenges.cloudflare.com', 'kaspersky-labs.com'];

export async function silenciarTerceiros(page) {
  await page.route('**/*', (route) => {
    const url = route.request().url();
    if (TERCEIROS_IGNORADOS.some((host) => url.includes(host))) {
      return route.fulfill({ status: 204, body: '' });
    }
    return route.continue();
  });
}

/**
 * Registra erros de console, exceções e requisições com falha ou status >= 400.
 * Chamar antes do `goto`.
 */
export function coletarProblemas(page) {
  const problemas = { console: [], requisicoes: [] };
  page.on('console', (msg) => {
    if (msg.type() === 'error') problemas.console.push(msg.text());
  });
  page.on('pageerror', (erro) => problemas.console.push(`Exceção: ${erro.message}`));
  page.on('requestfailed', (req) => problemas.requisicoes.push(`${req.url()} (${req.failure()?.errorText})`));
  page.on('response', (res) => {
    if (res.status() >= 400) problemas.requisicoes.push(`${res.url()} (HTTP ${res.status()})`);
  });
  return problemas;
}

/** Abre a página com terceiros silenciados e coleta de problemas ligada. */
export async function abrir(page, caminho) {
  await silenciarTerceiros(page);
  const problemas = coletarProblemas(page);
  const resposta = await page.goto(caminho, { waitUntil: 'networkidle' });
  return { resposta, problemas };
}

/** Largura rolável da página comparada com a largura visível. */
export async function medirOverflow(page) {
  return page.evaluate(() => {
    const doc = document.documentElement;
    const culpados = [];
    for (const el of document.querySelectorAll('body *')) {
      const r = el.getBoundingClientRect();
      if (r.width > 0 && r.right > doc.clientWidth + 1) {
        culpados.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} (right=${Math.round(r.right)})`);
      }
      if (culpados.length >= 5) break;
    }
    return { scrollWidth: doc.scrollWidth, clientWidth: doc.clientWidth, culpados };
  });
}
