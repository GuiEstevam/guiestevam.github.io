// Apoio aos testes do Q-06 (tema, formulário de contato, home em inglês).
// Os seletores seguem o contrato combinado pela Orquestração com a Front; se a
// Front usar outro nome de classe, basta ajustar aqui.

/** Botão de alternar tema (desktop e menu mobile). */
export const SELETOR_TOGGLE_TEMA =
  '[data-theme-toggle], [data-tema-toggle], .theme-toggle, .tema-toggle, button[aria-label*="tema" i], button[aria-label*="theme" i]';

/** Formulário da seção Contato. */
export const SELETOR_FORMULARIO = '#contato form';

export const CHAVE_TEMA = 'tema';

export const TOASTS = {
  sucesso: 'Mensagem enviada. Respondo em breve.',
  turnstile: 'Confirme que você não é um robô.',
  limite: 'Muitas tentativas. Tente de novo em alguns minutos.',
  envio: 'Não consegui enviar. Use o WhatsApp ou o e-mail.',
};

export const ENDPOINT_FALSO = 'https://contato.teste.invalid/enviar';

/**
 * Fixa o tema salvo antes de qualquer script da página rodar.
 * Com `null` não faz nada: cada teste já nasce num contexto novo, com
 * localStorage vazio. (Um init script que apagasse a chave rodaria de novo a
 * cada navegação, inclusive no reload, e anularia o teste de persistência.)
 */
export async function fixarTemaSalvo(page, valor) {
  if (valor === null) return;
  await page.addInitScript(
    ({ chave, valor: v }) => localStorage.setItem(chave, v),
    { chave: CHAVE_TEMA, valor }
  );
}

/** O botão de tema que está visível no viewport atual (barra no desktop, gaveta no mobile). */
export function toggleTemaVisivel(page) {
  return page.locator(SELETOR_TOGGLE_TEMA).filter({ visible: true }).first();
}

/**
 * Observa a classe do <html> desde a criação do documento e anota, a cada
 * mudança, se o <body> já existia. Serve para provar que o tema é aplicado
 * pelo script inline do <head>, antes de qualquer pintura (sem flash).
 */
export async function observarClasseDoHtml(page) {
  await page.addInitScript(() => {
    window.__historicoTema = [];
    const anotar = () => {
      const html = document.documentElement;
      if (!html) return;
      window.__historicoTema.push({ classe: html.className, corpoExistia: !!document.body });
    };
    new MutationObserver(anotar).observe(document, { subtree: true, attributes: true, attributeFilter: ['class'], childList: true });
    anotar();
  });
}

/** Injeta a configuração do formulário (endpoint e site key) antes do app carregar. */
export async function configurarContato(page, { endpoint = ENDPOINT_FALSO, turnstileSiteKey = '' } = {}) {
  await page.addInitScript((config) => {
    window.CONTATO_CONFIG = config;
  }, { endpoint, turnstileSiteKey });
  // Garantia extra: o Turnstile nunca é carregado nos testes
  await page.route('**/challenges.cloudflare.com/**', (route) => route.fulfill({ status: 204, body: '' }));
}

/**
 * Responde ao POST do formulário com o status e o corpo dados.
 * Devolve a lista de requisições recebidas (com o JSON enviado).
 */
export async function simularWorker(page, { status = 200, corpo = { ok: true }, atrasoMs = 0, falhaDeRede = false } = {}) {
  const recebidas = [];
  await page.route(ENDPOINT_FALSO, async (route) => {
    const req = route.request();
    if (req.method() === 'OPTIONS') {
      return route.fulfill({ status: 204, headers: cabecalhosCors() });
    }
    recebidas.push({ metodo: req.method(), json: req.postDataJSON() });
    if (falhaDeRede) return route.abort('failed');
    if (atrasoMs) await new Promise((r) => setTimeout(r, atrasoMs));
    return route.fulfill({ status, headers: { ...cabecalhosCors(), 'content-type': 'application/json' }, body: JSON.stringify(corpo) });
  });
  return recebidas;
}

function cabecalhosCors() {
  return {
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'POST, OPTIONS',
    'access-control-allow-headers': 'content-type',
  };
}

export const DADOS_VALIDOS = {
  nome: 'Maria Teste',
  email: 'maria@exemplo.com.br',
  mensagem: 'Quero conversar sobre um sistema para a minha loja.',
};

/** Preenche nome, e-mail e mensagem (campos pelo atributo name). */
export async function preencher(form, dados = DADOS_VALIDOS) {
  for (const [campo, valor] of Object.entries(dados)) {
    const input = form.locator(`[name="${campo}"]`);
    await input.fill('');
    await input.fill(valor);
  }
}

/**
 * O honeypot precisa existir para os robôs e sumir para as pessoas: fora da
 * ordem de tab, fora da árvore de acessibilidade e fora da tela (ou com 1 px).
 * `display: none` enfraqueceria a armadilha, por isso não exigimos `toBeHidden`.
 */
export async function honeypotInvisivelParaPessoas(input) {
  const estado = await input.evaluate((el) => {
    const r = el.getBoundingClientRect();
    const cs = getComputedStyle(el);
    const escondidoParaLeitor = !!el.closest('[aria-hidden="true"]') || el.getAttribute('aria-hidden') === 'true';
    const foraDoTab = el.tabIndex < 0 || cs.display === 'none' || cs.visibility === 'hidden';
    const foraDaTela = cs.display === 'none' || cs.visibility === 'hidden' || r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || (r.width <= 1 && r.height <= 1) || cs.opacity === '0';
    return { escondidoParaLeitor, foraDoTab, foraDaTela, autocomplete: el.getAttribute('autocomplete') };
  });
  return estado;
}

/** Toast visível com o texto esperado (sistema global em toast.js). */
export function toast(page, texto) {
  return page.locator('#toast-container .toast', { hasText: texto });
}
