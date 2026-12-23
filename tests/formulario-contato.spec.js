// Q-06: formulário de contato (F-10) contra um Worker simulado com page.route.
// Contrato: POST JSON { nome, email, mensagem, turnstileToken, site }; respostas
// 200 ok, 400 validacao (campos), 403 turnstile, 429 limite, 500/503 envio.
import { test, expect } from '@playwright/test';
import { abrir } from './apoio/paginas.js';
import { configurarContato, DADOS_VALIDOS, honeypotInvisivelParaPessoas, preencher, SELETOR_FORMULARIO, simularWorker, toast, TOASTS } from './apoio/q06.js';

async function abrirComFormulario(page, opcoes) {
  await configurarContato(page, opcoes);
  await abrir(page, '/');
  const form = page.locator(SELETOR_FORMULARIO);
  test.skip((await form.count()) === 0, 'F-10 ainda não entregue: sem formulário na seção Contato');
  return form;
}

test.describe('formulário de contato', () => {
  test('sem endpoint o formulário fica oculto e os canais continuam', async ({ page }) => {
    await abrir(page, '/');
    const form = page.locator(SELETOR_FORMULARIO);
    if (await form.count()) await expect(form).toBeHidden();
    await expect(page.locator('.contact-channels')).toBeVisible();
    await expect(page.locator('#contato a[href^="https://wa.me/"]').first()).toBeVisible();
  });

  test('com endpoint o formulário aparece com os campos e o honeypot escondido', async ({ page }) => {
    const form = await abrirComFormulario(page);
    await expect(form).toBeVisible();
    for (const campo of ['nome', 'email', 'mensagem']) {
      const input = form.locator(`[name="${campo}"]`);
      await expect(input).toBeVisible();
      const id = await input.getAttribute('id');
      expect(id, `campo ${campo} precisa de id para o <label>`).toBeTruthy();
      await expect(form.locator(`label[for="${id}"]`)).toHaveCount(1);
    }
    const honeypot = form.locator('[name="site"]');
    await expect(honeypot).toHaveCount(1);
    expect(await honeypotInvisivelParaPessoas(honeypot)).toMatchObject({ escondidoParaLeitor: true, foraDoTab: true, foraDaTela: true });
    await expect(form.locator('button[type="submit"]')).toBeEnabled();
  });

  test('validação no cliente impede o envio e explica em pt-BR', async ({ page }) => {
    const form = await abrirComFormulario(page);
    const recebidas = await simularWorker(page);

    await form.locator('button[type="submit"]').click();
    await expect(form.locator('[aria-invalid="true"]')).not.toHaveCount(0);
    await expect(form.locator('[aria-live], [role="alert"]').first()).toContainText(/\S/);
    expect(recebidas, 'nada deve ser enviado com o formulário vazio').toHaveLength(0);

    await preencher(form, { ...DADOS_VALIDOS, email: 'sem-arroba', mensagem: 'curta' });
    await form.locator('button[type="submit"]').click();
    await expect(form.locator('[name="email"]')).toHaveAttribute('aria-invalid', 'true');
    await expect(form.locator('[name="mensagem"]')).toHaveAttribute('aria-invalid', 'true');
    expect(recebidas).toHaveLength(0);
  });

  test('envio com sucesso: POST JSON, botão travado durante o envio e toast', async ({ page }) => {
    const form = await abrirComFormulario(page);
    const recebidas = await simularWorker(page, { status: 200, corpo: { ok: true }, atrasoMs: 600 });

    await preencher(form);
    const botao = form.locator('button[type="submit"]');
    await botao.click();
    await expect(botao).toBeDisabled();
    await expect(toast(page, TOASTS.sucesso)).toBeVisible();
    await expect(botao).toBeEnabled();

    expect(recebidas).toHaveLength(1);
    expect(recebidas[0].metodo).toBe('POST');
    expect(recebidas[0].json).toMatchObject({ ...DADOS_VALIDOS, site: '' });
    expect(Object.keys(recebidas[0].json).sort()).toEqual(['email', 'mensagem', 'nome', 'site', 'turnstileToken']);
    await expect(form.locator('[name="mensagem"]')).toHaveValue('');
  });

  test('400 do servidor mostra o erro no campo apontado', async ({ page }) => {
    const form = await abrirComFormulario(page);
    const mensagemDoServidor = 'Digite um e-mail válido, para eu poder responder.';
    await simularWorker(page, { status: 400, corpo: { ok: false, erro: 'validacao', campos: { email: mensagemDoServidor } } });

    await preencher(form);
    await form.locator('button[type="submit"]').click();
    await expect(form.locator('[name="email"]')).toHaveAttribute('aria-invalid', 'true');
    await expect(form).toContainText(mensagemDoServidor);
    await expect(form.locator('button[type="submit"]')).toBeEnabled();
  });

  for (const caso of [
    { status: 403, corpo: { ok: false, erro: 'turnstile' }, texto: TOASTS.turnstile },
    { status: 429, corpo: { ok: false, erro: 'limite' }, texto: TOASTS.limite },
    { status: 500, corpo: { ok: false, erro: 'envio' }, texto: TOASTS.envio },
    { status: 503, corpo: { ok: false, erro: 'envio' }, texto: TOASTS.envio },
    { falhaDeRede: true, texto: TOASTS.envio },
  ]) {
    const nome = caso.falhaDeRede ? 'falha de rede' : `resposta ${caso.status}`;
    test(`${nome}: toast "${caso.texto}" e formulário liberado para tentar de novo`, async ({ page }) => {
      const form = await abrirComFormulario(page);
      await simularWorker(page, caso);
      await preencher(form);
      await form.locator('button[type="submit"]').click();
      await expect(toast(page, caso.texto)).toBeVisible();
      await expect(form.locator('button[type="submit"]')).toBeEnabled();
      await expect(form.locator('[name="mensagem"]'), 'a mensagem não pode se perder quando o envio falha').toHaveValue(DADOS_VALIDOS.mensagem);
    });
  }

  test('o formulário funciona só com o teclado', async ({ page }) => {
    const form = await abrirComFormulario(page);
    const recebidas = await simularWorker(page);
    await form.locator('[name="nome"]').focus();
    await page.keyboard.type(DADOS_VALIDOS.nome);
    await page.keyboard.press('Tab');
    await page.keyboard.type(DADOS_VALIDOS.email);
    await page.keyboard.press('Tab');
    await page.keyboard.type(DADOS_VALIDOS.mensagem);
    await form.locator('button[type="submit"]').focus();
    await page.keyboard.press('Enter');
    await expect(toast(page, TOASTS.sucesso)).toBeVisible();
    expect(recebidas).toHaveLength(1);
  });
});
