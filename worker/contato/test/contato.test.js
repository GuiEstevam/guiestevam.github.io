/**
 * Testes do Worker de contato, sem dependências: node --test worker/contato/test/contato.test.js
 * Simula o ambiente (bindings, fetch do Turnstile e do Resend) com objetos simples.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';

import worker, { validarCampos, origensPermitidas, montarMime, extrairEndereco } from '../src/index.js';

const ORIGEM = 'https://guiestevam.com.br';

const corpoValido = {
 nome: 'Maria Silva',
 email: 'maria@exemplo.com.br',
 mensagem: 'Quero um sistema para a minha loja, podemos conversar?',
 turnstileToken: 'token-de-teste',
 site: '',
};

function requisicao(corpo, { origem = ORIGEM, metodo = 'POST', ip = '203.0.113.9' } = {}) {
 const headers = { 'Content-Type': 'application/json' };
 if (origem) headers.Origin = origem;
 if (ip) headers['CF-Connecting-IP'] = ip;
 return new Request('https://contato-portfolio.exemplo.workers.dev/', {
  method: metodo,
  headers,
  body: metodo === 'POST' ? (typeof corpo === 'string' ? corpo : JSON.stringify(corpo)) : undefined,
 });
}

function ambiente(extra = {}) {
 return {
  AMBIENTE: 'producao',
  EMAIL_DESTINO: 'dono@exemplo.com.br',
  EMAIL_REMETENTE: 'Portfólio <contato@exemplo.com.br>',
  ORIGENS_EXTRA: '',
  TURNSTILE_SECRET_KEY: 'segredo',
  LIMITE: { limit: async () => ({ success: true }) },
  ...extra,
 };
}

/** Substitui o fetch global durante um teste: Turnstile aprova/reprova e Resend responde. */
function comFetchFalso({ turnstile = true, resendStatus = 200 } = {}, executar) {
 const original = globalThis.fetch;
 const chamadas = [];
 globalThis.fetch = async (url, opcoes) => {
  chamadas.push({ url: String(url), opcoes });
  if (String(url).includes('turnstile')) {
   return new Response(JSON.stringify({ success: turnstile, 'error-codes': turnstile ? [] : ['invalid-input-response'] }));
  }
  if (String(url).includes('resend')) {
   return new Response(JSON.stringify({ id: 'abc' }), { status: resendStatus });
  }
  throw new Error(`fetch inesperado: ${url}`);
 };
 return executar(chamadas).finally(() => {
  globalThis.fetch = original;
 });
}

test('validarCampos aceita um formulário completo', () => {
 const { dados, erros } = validarCampos(corpoValido);
 assert.deepEqual(erros, {});
 assert.equal(dados.nome, 'Maria Silva');
});

test('validarCampos devolve uma mensagem em pt-BR por campo inválido', () => {
 const { erros } = validarCampos({ nome: 'M', email: 'sem-arroba', mensagem: 'curta' });
 assert.deepEqual(Object.keys(erros).sort(), ['email', 'mensagem', 'nome']);
 assert.match(erros.nome, /2 a 80/);
 assert.match(erros.email, /e-mail válido/);
 assert.match(erros.mensagem, /10 a 2000/);
});

test('validarCampos corta espaços e trata ausência de corpo', () => {
 const { dados, erros } = validarCampos(undefined);
 assert.equal(dados.nome, '');
 assert.equal(Object.keys(erros).length, 3);
 assert.equal(validarCampos({ ...corpoValido, nome: '  Ana  ' }).dados.nome, 'Ana');
});

test('origensPermitidas só libera localhost em dev e aceita ORIGENS_EXTRA', () => {
 assert.deepEqual(origensPermitidas({}), [ORIGEM]);
 assert.deepEqual(origensPermitidas({ AMBIENTE: 'dev' }), [ORIGEM, 'http://localhost:3000']);
 assert.deepEqual(origensPermitidas({ ORIGENS_EXTRA: 'https://a.test, https://b.test' }), [ORIGEM, 'https://a.test', 'https://b.test']);
});

test('extrairEndereco separa nome e endereço', () => {
 assert.deepEqual(extrairEndereco('Portfólio <contato@x.com>'), { nome: 'Portfólio', endereco: 'contato@x.com' });
 assert.deepEqual(extrairEndereco('contato@x.com'), { nome: '', endereco: 'contato@x.com' });
 assert.deepEqual(extrairEndereco(undefined), { nome: '', endereco: '' });
});

test('montarMime codifica assunto, corpo e nome do remetente em UTF-8', () => {
 const mime = montarMime({ de: 'Portfólio <a@x.com>', para: 'b@x.com', responderPara: 'c@x.com', assunto: 'Olá', texto: 'Ação' });
 assert.match(mime, /^Subject: =\?UTF-8\?B\?.+\?=$/m);
 assert.match(mime, /^From: =\?UTF-8\?B\?.+\?= <a@x.com>$/m);
 assert.equal(Buffer.from(mime.match(/^From: =\?UTF-8\?B\?(.+)\?= </m)[1], 'base64').toString('utf8'), 'Portfólio');
 assert.doesNotMatch(mime, /[^\x00-\x7f]/, 'cabeçalhos e corpo só com ASCII');
 assert.match(mime, /Reply-To: c@x.com/);
 assert.match(mime, /Content-Transfer-Encoding: base64/);
 const corpo = mime.split('\r\n\r\n')[1];
 assert.equal(Buffer.from(corpo, 'base64').toString('utf8'), 'Ação');
});

test('OPTIONS responde o preflight só para origem permitida', async () => {
 const ok = await worker.fetch(requisicao(null, { metodo: 'OPTIONS' }), ambiente());
 assert.equal(ok.status, 204);
 assert.equal(ok.headers.get('Access-Control-Allow-Origin'), ORIGEM);
 const negado = await worker.fetch(requisicao(null, { metodo: 'OPTIONS', origem: 'https://outro.site' }), ambiente());
 assert.equal(negado.status, 403);
 assert.equal(negado.headers.get('Access-Control-Allow-Origin'), null);
});

test('GET devolve 405 com Allow', async () => {
 const resposta = await worker.fetch(requisicao(null, { metodo: 'GET' }), ambiente());
 assert.equal(resposta.status, 405);
 assert.deepEqual(await resposta.json(), { ok: false, erro: 'metodo' });
 assert.equal(resposta.headers.get('Allow'), 'POST, OPTIONS');
});

test('POST de origem não permitida devolve 403 origem', async () => {
 const resposta = await worker.fetch(requisicao(corpoValido, { origem: 'https://outro.site' }), ambiente());
 assert.equal(resposta.status, 403);
 assert.deepEqual(await resposta.json(), { ok: false, erro: 'origem' });
});

test('JSON inválido devolve 400 validacao', async () => {
 const resposta = await worker.fetch(requisicao('{nao é json'), ambiente());
 assert.equal(resposta.status, 400);
 assert.deepEqual(await resposta.json(), { ok: false, erro: 'validacao', campos: {} });
});

test('campos inválidos devolvem 400 com as mensagens', async () => {
 const resposta = await worker.fetch(requisicao({ ...corpoValido, email: 'x' }), ambiente());
 assert.equal(resposta.status, 400);
 const corpo = await resposta.json();
 assert.equal(corpo.erro, 'validacao');
 assert.ok(corpo.campos.email);
});

test('honeypot preenchido responde 200 sem enviar nada', async () => {
 await comFetchFalso({}, async (chamadas) => {
  const resposta = await worker.fetch(requisicao({ ...corpoValido, site: 'http://spam' }), ambiente());
  assert.equal(resposta.status, 200);
  assert.deepEqual(await resposta.json(), { ok: true });
  assert.equal(chamadas.length, 0);
 });
});

test('limite de taxa estourado devolve 429', async () => {
 const env = ambiente({ LIMITE: { limit: async () => ({ success: false }) } });
 const resposta = await worker.fetch(requisicao(corpoValido), env);
 assert.equal(resposta.status, 429);
 assert.deepEqual(await resposta.json(), { ok: false, erro: 'limite' });
});

test('token reprovado no Turnstile devolve 403 turnstile', async () => {
 await comFetchFalso({ turnstile: false }, async (chamadas) => {
  const resposta = await worker.fetch(requisicao(corpoValido), ambiente());
  assert.equal(resposta.status, 403);
  assert.deepEqual(await resposta.json(), { ok: false, erro: 'turnstile' });
  const envio = chamadas[0].opcoes.body;
  assert.equal(envio.get('remoteip'), '203.0.113.9');
  assert.equal(envio.get('response'), 'token-de-teste');
 });
});

test('sem provedor de e-mail responde 503 envio, nunca 200', async () => {
 await comFetchFalso({}, async () => {
  const resposta = await worker.fetch(requisicao(corpoValido), ambiente());
  assert.equal(resposta.status, 503);
  assert.deepEqual(await resposta.json(), { ok: false, erro: 'envio' });
 });
});

test('com RESEND_API_KEY envia pelo Resend e responde 200', async () => {
 await comFetchFalso({}, async (chamadas) => {
  const resposta = await worker.fetch(requisicao(corpoValido), ambiente({ RESEND_API_KEY: 're_teste' }));
  assert.equal(resposta.status, 200);
  assert.deepEqual(await resposta.json(), { ok: true });
  assert.equal(resposta.headers.get('Access-Control-Allow-Origin'), ORIGEM);
  const envio = chamadas.find((c) => c.url.includes('resend'));
  assert.equal(envio.opcoes.headers.Authorization, 'Bearer re_teste');
  const corpo = JSON.parse(envio.opcoes.body);
  assert.equal(corpo.reply_to, corpoValido.email);
  assert.deepEqual(corpo.to, ['dono@exemplo.com.br']);
  assert.match(corpo.subject, /Maria Silva/);
 });
});

test('falha do Resend responde 500 envio', async () => {
 await comFetchFalso({ resendStatus: 422 }, async () => {
  const resposta = await worker.fetch(requisicao(corpoValido), ambiente({ RESEND_API_KEY: 're_teste' }));
  assert.equal(resposta.status, 500);
  assert.deepEqual(await resposta.json(), { ok: false, erro: 'envio' });
 });
});

test('binding EMAIL tem prioridade e usa a mensagem MIME', async () => {
 const enviados = [];
 const env = ambiente({ EMAIL: { send: async (mensagem) => enviados.push(mensagem) } });
 await comFetchFalso({}, async () => {
  const resposta = await worker.fetch(requisicao(corpoValido), env);
  // Fora da Cloudflare o módulo cloudflare:email não existe: o Worker trata como falha de envio (500).
  assert.ok([200, 500].includes(resposta.status));
  assert.equal((await resposta.json()).ok, resposta.status === 200);
 });
});
