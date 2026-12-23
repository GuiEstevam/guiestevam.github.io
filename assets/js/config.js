/**
 * Configuração do formulário de contato.
 *
 * CONTACT_ENDPOINT vazio = formulário oculto (estado de produção enquanto o
 * Worker não envia e-mail). Para ativar, preencha com
 * 'https://contato-portfolio.guiestevam.workers.dev' quando o e-mail do
 * Worker estiver configurado.
 *
 * Se window.CONTATO_CONFIG ({ endpoint, turnstileSiteKey }) existir antes
 * deste módulo rodar (os testes do QA injetam assim), ele tem prioridade
 * sobre as constantes abaixo.
 */

export const CONTACT_ENDPOINT = '';

/** Chave pública (site key) do Cloudflare Turnstile. */
export const TURNSTILE_SITE_KEY = '0x4AAAAAAG9nvg2IKWzyUgEB';

export function contatoConfig() {
  const externo = window.CONTATO_CONFIG || {};
  return {
    endpoint: typeof externo.endpoint === 'string' ? externo.endpoint : CONTACT_ENDPOINT,
    turnstileSiteKey:
      typeof externo.turnstileSiteKey === 'string' ? externo.turnstileSiteKey : TURNSTILE_SITE_KEY,
  };
}
