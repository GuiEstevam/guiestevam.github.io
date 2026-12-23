/**
 * Worker de contato do portfólio (guiestevam.com.br).
 *
 * Recebe o formulário da seção Contato em JSON, valida os campos, confere o
 * token do Turnstile no servidor, limita a taxa por IP e envia um e-mail ao
 * dono do site. Arquivo único, sem dependências: roda como ES module direto
 * na Cloudflare (publicado pela API ou por `wrangler deploy`).
 *
 * Contrato (também no README):
 *   POST { nome, email, mensagem, turnstileToken, site }
 *   200 { ok: true }
 *   400 { ok: false, erro: "validacao", campos: { nome?, email?, mensagem? } }
 *   403 { ok: false, erro: "turnstile" } | { ok: false, erro: "origem" }
 *   405 { ok: false, erro: "metodo" }
 *   429 { ok: false, erro: "limite" }
 *   500 { ok: false, erro: "envio" }   falha ao enviar
 *   503 { ok: false, erro: "envio" }   nenhum provedor de e-mail configurado
 *
 * Bindings e variáveis (wrangler.jsonc): LIMITE (Rate Limiting), EMAIL
 * (Email Sending, opcional), AMBIENTE, EMAIL_DESTINO, EMAIL_REMETENTE,
 * ORIGENS_EXTRA. Segredos: TURNSTILE_SECRET_KEY, RESEND_API_KEY (opcional).
 */

const ORIGEM_SITE = 'https://guiestevam.com.br';
const ORIGEM_DEV = 'http://localhost:3000';
const TURNSTILE_SITEVERIFY = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';
const RESEND_API = 'https://api.resend.com/emails';

const LIMITES = {
 nome: { min: 2, max: 80 },
 email: { max: 120 },
 mensagem: { min: 10, max: 2000 },
};

// Validação simples e suficiente: algo@algo.algo, sem espaços.
const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Origens que podem chamar o Worker (CORS). */
export function origensPermitidas(env) {
 const origens = [ORIGEM_SITE];
 if (env.AMBIENTE === 'dev') origens.push(ORIGEM_DEV);
 for (const extra of String(env.ORIGENS_EXTRA || '').split(',')) {
  const origem = extra.trim();
  if (origem) origens.push(origem);
 }
 return origens;
}

/**
 * Valida os campos do formulário.
 * Devolve { dados, erros }: erros tem uma mensagem em pt-BR por campo inválido.
 */
export function validarCampos(corpo) {
 const texto = (valor) => (typeof valor === 'string' ? valor.trim() : '');
 const dados = {
  nome: texto(corpo?.nome),
  email: texto(corpo?.email),
  mensagem: texto(corpo?.mensagem),
  turnstileToken: texto(corpo?.turnstileToken),
  site: texto(corpo?.site),
 };
 const erros = {};

 if (dados.nome.length < LIMITES.nome.min || dados.nome.length > LIMITES.nome.max) {
  erros.nome = `Digite seu nome, de ${LIMITES.nome.min} a ${LIMITES.nome.max} caracteres.`;
 }
 if (!EMAIL_VALIDO.test(dados.email) || dados.email.length > LIMITES.email.max) {
  erros.email = 'Digite um e-mail válido, para eu poder responder.';
 }
 if (dados.mensagem.length < LIMITES.mensagem.min || dados.mensagem.length > LIMITES.mensagem.max) {
  erros.mensagem = `Conte um pouco do que precisa, de ${LIMITES.mensagem.min} a ${LIMITES.mensagem.max} caracteres.`;
 }
 return { dados, erros };
}

function respostaJson(status, corpo, cabecalhosCors) {
 return new Response(JSON.stringify(corpo), {
  status,
  headers: {
   'Content-Type': 'application/json; charset=utf-8',
   'Cache-Control': 'no-store',
   ...cabecalhosCors,
  },
 });
}

function cabecalhosCors(origem) {
 return {
  'Access-Control-Allow-Origin': origem,
  'Access-Control-Allow-Methods': 'POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type',
  'Access-Control-Max-Age': '86400',
  Vary: 'Origin',
 };
}

/** Confere o token do Turnstile no servidor da Cloudflare. */
async function verificarTurnstile(token, ip, env) {
 if (!token) return false;
 if (!env.TURNSTILE_SECRET_KEY) {
  console.error('TURNSTILE_SECRET_KEY não definida: use wrangler secret put TURNSTILE_SECRET_KEY');
  return false;
 }
 const formulario = new URLSearchParams({ secret: env.TURNSTILE_SECRET_KEY, response: token });
 if (ip) formulario.set('remoteip', ip);
 try {
  const resposta = await fetch(TURNSTILE_SITEVERIFY, { method: 'POST', body: formulario });
  const resultado = await resposta.json();
  if (!resultado.success) console.warn('Turnstile reprovou o token:', resultado['error-codes']);
  return resultado.success === true;
 } catch (erro) {
  console.error('Falha ao consultar o Turnstile:', erro);
  return false;
 }
}

/** Limita a taxa por IP com o binding de Rate Limiting (5 por minuto). */
async function dentroDoLimite(ip, env) {
 if (!env.LIMITE) {
  console.warn('Binding LIMITE ausente: sem limite de taxa neste ambiente.');
  return true;
 }
 const { success } = await env.LIMITE.limit({ key: ip || 'sem-ip' });
 return success;
}

function dataPtBr() {
 return new Intl.DateTimeFormat('pt-BR', {
  dateStyle: 'short',
  timeStyle: 'short',
  timeZone: 'America/Sao_Paulo',
 }).format(new Date());
}

/** Monta assunto e corpo do e-mail a partir dos dados validados. */
export function montarEmail(dados, ip) {
 return {
  assunto: `Contato pelo portfólio: ${dados.nome}`,
  texto: [
   `Nome: ${dados.nome}`,
   `E-mail: ${dados.email}`,
   `Enviado em: ${dataPtBr()} (horário de Brasília)`,
   `IP: ${ip || 'desconhecido'}`,
   '',
   'Mensagem:',
   dados.mensagem,
   '',
   'Responda direto a este e-mail: o Reply-To é o endereço de quem escreveu.',
  ].join('\n'),
 };
}

function base64Utf8(texto) {
 const bytes = new TextEncoder().encode(texto);
 let binario = '';
 for (const byte of bytes) binario += String.fromCharCode(byte);
 return btoa(binario);
}

/** Separa "Nome <endereco>" em { nome, endereco }; aceita endereço puro. */
export function extrairEndereco(remetente) {
 const texto = String(remetente || '').trim();
 const combinado = texto.match(/^(.*?)\s*<([^>]+)>$/);
 if (combinado) return { nome: combinado[1].trim().replace(/^"|"$/g, ''), endereco: combinado[2].trim() };
 return { nome: '', endereco: texto };
}

/** Cabeçalho de endereço com o nome codificado (RFC 2047) quando houver nome. */
function cabecalhoEndereco(remetente) {
 const { nome, endereco } = extrairEndereco(remetente);
 return nome ? `=?UTF-8?B?${base64Utf8(nome)}?= <${endereco}>` : endereco;
}

/** Mensagem MIME mínima (texto puro, UTF-8) para o binding de Email Sending. */
export function montarMime({ de, para, responderPara, assunto, texto }) {
 return [
  `From: ${cabecalhoEndereco(de)}`,
  `To: ${para}`,
  `Reply-To: ${responderPara}`,
  `Subject: =?UTF-8?B?${base64Utf8(assunto)}?=`,
  'MIME-Version: 1.0',
  'Content-Type: text/plain; charset=UTF-8',
  'Content-Transfer-Encoding: base64',
  '',
  base64Utf8(texto),
 ].join('\r\n');
}

/**
 * Envia o e-mail pelo provedor disponível no ambiente, nesta ordem:
 *   1. binding EMAIL (Cloudflare Email Sending; exige domínio no DNS da Cloudflare);
 *   2. RESEND_API_KEY (Resend, API HTTP);
 *   3. nenhum: devolve { enviado: false, configurado: false }.
 * Trocar de provedor é só mexer aqui.
 */
export async function enviarEmail(payload, env) {
 const { assunto, texto } = montarEmail(payload.dados, payload.ip);
 const para = env.EMAIL_DESTINO;
 const de = env.EMAIL_REMETENTE;
 if (!para) {
  console.error('EMAIL_DESTINO não definido em wrangler.jsonc (vars).');
  return { enviado: false, configurado: false };
 }

 if (env.EMAIL) {
  try {
   const { EmailMessage } = await import('cloudflare:email');
   const mime = montarMime({ de, para, responderPara: payload.dados.email, assunto, texto });
   // O envelope leva só os endereços; o nome do remetente fica no cabeçalho From do MIME.
   await env.EMAIL.send(new EmailMessage(extrairEndereco(de).endereco, extrairEndereco(para).endereco, mime));
   return { enviado: true, configurado: true, provedor: 'email-sending' };
  } catch (erro) {
   console.error('Email Sending falhou:', erro);
   return { enviado: false, configurado: true, provedor: 'email-sending' };
  }
 }

 if (env.RESEND_API_KEY) {
  try {
   const resposta = await fetch(RESEND_API, {
    method: 'POST',
    headers: {
     Authorization: `Bearer ${env.RESEND_API_KEY}`,
     'Content-Type': 'application/json',
    },
    body: JSON.stringify({
     from: de || 'Portfólio <onboarding@resend.dev>',
     to: [para],
     reply_to: payload.dados.email,
     subject: assunto,
     text: texto,
    }),
   });
   if (!resposta.ok) {
    console.error('Resend respondeu', resposta.status, await resposta.text());
    return { enviado: false, configurado: true, provedor: 'resend' };
   }
   return { enviado: true, configurado: true, provedor: 'resend' };
  } catch (erro) {
   console.error('Resend falhou:', erro);
   return { enviado: false, configurado: true, provedor: 'resend' };
  }
 }

 console.error('Envio ainda não configurado: defina o binding EMAIL (Email Sending) ou o secret RESEND_API_KEY.');
 return { enviado: false, configurado: false };
}

export default {
 async fetch(request, env) {
  const origem = request.headers.get('Origin') || '';
  const origemPermitida = origensPermitidas(env).includes(origem);
  const cors = origemPermitida ? cabecalhosCors(origem) : { Vary: 'Origin' };

  if (request.method === 'OPTIONS') {
   return new Response(null, { status: origemPermitida ? 204 : 403, headers: cors });
  }
  if (request.method !== 'POST') {
   return respostaJson(405, { ok: false, erro: 'metodo' }, { ...cors, Allow: 'POST, OPTIONS' });
  }
  if (origem && !origemPermitida) {
   return respostaJson(403, { ok: false, erro: 'origem' }, cors);
  }

  let corpo;
  try {
   corpo = await request.json();
  } catch {
   return respostaJson(400, { ok: false, erro: 'validacao', campos: {} }, cors);
  }

  const { dados, erros } = validarCampos(corpo);
  // Honeypot: campo "site" é invisível no formulário; robô preenche, gente não.
  if (dados.site) {
   console.warn('Honeypot preenchido; envio ignorado.');
   return respostaJson(200, { ok: true }, cors);
  }
  if (Object.keys(erros).length > 0) {
   return respostaJson(400, { ok: false, erro: 'validacao', campos: erros }, cors);
  }

  const ip = request.headers.get('CF-Connecting-IP') || '';
  if (!(await dentroDoLimite(ip, env))) {
   return respostaJson(429, { ok: false, erro: 'limite' }, cors);
  }
  if (!(await verificarTurnstile(dados.turnstileToken, ip, env))) {
   return respostaJson(403, { ok: false, erro: 'turnstile' }, cors);
  }

  const resultado = await enviarEmail({ dados, ip }, env);
  if (resultado.enviado) return respostaJson(200, { ok: true }, cors);
  return respostaJson(resultado.configurado ? 500 : 503, { ok: false, erro: 'envio' }, cors);
 },
};
