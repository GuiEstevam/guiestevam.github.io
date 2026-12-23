/**
 * Formulário de contato (#contato form).
 * - Oculto enquanto não há endpoint configurado (config.js)
 * - Validação em pt-BR antes de enviar; erros no campo (aria-invalid) e em
 *   região aria-live
 * - Turnstile carregado só quando a seção entra na tela e há site key
 * - Envia JSON { nome, email, mensagem, turnstileToken, site } ao Worker
 */

import { contatoConfig } from './config.js';
import { t } from './utils/i18n.js';

const TURNSTILE_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js';

const TOASTS = {
  ok: () => t('Mensagem enviada. Respondo em breve.', 'Message sent. I will reply soon.'),
  turnstile: () => t('Confirme que você não é um robô.', 'Please confirm you are not a robot.'),
  limite: () => t('Muitas tentativas. Tente de novo em alguns minutos.', 'Too many attempts. Try again in a few minutes.'),
  envio: () => t('Não consegui enviar. Use o WhatsApp ou o e-mail.', 'Could not send. Use WhatsApp or e-mail.'),
};

const REGRAS = {
  nome: (v) =>
    v.length < 2 || v.length > 80 ? t('Informe seu nome, de 2 a 80 letras.', 'Enter your name, 2 to 80 letters.') : '',
  email: (v) =>
    v.length > 120 || !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? t('Informe um e-mail válido.', 'Enter a valid e-mail.') : '',
  mensagem: (v) =>
    v.length < 10 || v.length > 2000
      ? t('Escreva uma mensagem de 10 a 2000 caracteres.', 'Write a message of 10 to 2000 characters.')
      : '',
};

const toast = (texto, tipo) => window.showToast?.(texto, tipo);

function campo(form, nome) {
  return form.elements.namedItem(nome);
}

function mostrarErro(form, nome, texto) {
  const input = campo(form, nome);
  const erro = form.querySelector(`#erro-${nome}`);
  if (!input || !erro) return;
  erro.textContent = texto;
  if (texto) input.setAttribute('aria-invalid', 'true');
  else input.removeAttribute('aria-invalid');
}

function validar(form) {
  let primeiroInvalido = null;
  for (const nome of Object.keys(REGRAS)) {
    const input = campo(form, nome);
    const texto = REGRAS[nome](input.value.trim());
    mostrarErro(form, nome, texto);
    if (texto && !primeiroInvalido) primeiroInvalido = input;
  }
  primeiroInvalido?.focus();
  return !primeiroInvalido;
}

function carregarTurnstile(form, siteKey) {
  const alvo = form.querySelector('.cf-turnstile');
  if (!alvo || !siteKey) return;
  alvo.dataset.sitekey = siteKey;

  const carregar = () => {
    if (document.querySelector(`script[src^="${TURNSTILE_SRC}"]`)) return;
    const script = document.createElement('script');
    script.src = TURNSTILE_SRC;
    script.defer = true;
    document.head.append(script);
  };

  const secao = form.closest('section') || form;
  if (!('IntersectionObserver' in window)) {
    carregar();
    return;
  }
  const observer = new IntersectionObserver((entradas) => {
    if (entradas.some((e) => e.isIntersecting)) {
      observer.disconnect();
      carregar();
    }
  });
  observer.observe(secao);
}

async function enviar(form, config) {
  const botao = form.querySelector('[type="submit"]');
  const textoBotao = botao.textContent;
  const tokenInput = form.elements.namedItem('cf-turnstile-response');
  const turnstileToken = tokenInput ? tokenInput.value : '';

  if (config.turnstileSiteKey && !turnstileToken) {
    toast(TOASTS.turnstile(), 'warning');
    return;
  }

  const dados = {
    nome: campo(form, 'nome').value.trim(),
    email: campo(form, 'email').value.trim(),
    mensagem: campo(form, 'mensagem').value.trim(),
    turnstileToken,
    site: campo(form, 'site').value,
  };

  botao.disabled = true;
  botao.textContent = t('Enviando...', 'Sending...');

  try {
    const resposta = await fetch(config.endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(dados),
    });
    const corpo = await resposta.json().catch(() => ({}));

    if (resposta.ok && corpo.ok) {
      form.reset();
      window.turnstile?.reset?.();
      toast(TOASTS.ok(), 'success');
    } else if (resposta.status === 400 && corpo.campos) {
      Object.entries(corpo.campos).forEach(([nome, texto]) => mostrarErro(form, nome, String(texto)));
      form.querySelector('[aria-invalid="true"]')?.focus();
    } else if (resposta.status === 403) {
      window.turnstile?.reset?.();
      toast(TOASTS.turnstile(), 'warning');
    } else if (resposta.status === 429) {
      toast(TOASTS.limite(), 'warning');
    } else {
      toast(TOASTS.envio(), 'error');
    }
  } catch {
    toast(TOASTS.envio(), 'error');
  } finally {
    botao.disabled = false;
    botao.textContent = textoBotao;
  }
}

export function initContactForm() {
  const form = document.querySelector('#contato form');
  if (!form) return;

  const config = contatoConfig();
  if (!config.endpoint) return; // segue oculto (atributo hidden no HTML)

  form.hidden = false;
  carregarTurnstile(form, config.turnstileSiteKey);

  Object.keys(REGRAS).forEach((nome) => {
    campo(form, nome)?.addEventListener('input', () => mostrarErro(form, nome, ''));
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!validar(form)) return;
    enviar(form, config);
  });
}
