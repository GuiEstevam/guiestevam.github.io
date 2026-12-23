// Q-06: alternância de tema (F-09). Contrato: <html> nasce com class="dark-mode";
// o script inline do <head> troca para light-mode quando localStorage.tema === 'light'
// ou quando não há valor salvo e o sistema pede claro. Dark é o padrão.
import { test, expect } from '@playwright/test';
import { abrir } from './apoio/paginas.js';
import { CHAVE_TEMA, fixarTemaSalvo, observarClasseDoHtml, SELETOR_TOGGLE_TEMA, toggleTemaVisivel } from './apoio/q06.js';

const html = (page) => page.locator('html');

async function temToggle(page) {
  return (await page.locator(SELETOR_TOGGLE_TEMA).count()) > 0;
}

test.describe('tema', () => {
  test('sem escolha salva e sistema escuro: dark-mode', async ({ page }) => {
    await fixarTemaSalvo(page, null);
    await page.emulateMedia({ colorScheme: 'dark' });
    await abrir(page, '/');
    await expect(html(page)).toHaveClass(/\bdark-mode\b/);
    await expect(html(page)).not.toHaveClass(/\blight-mode\b/);
  });

  test('sem escolha salva e sistema claro: light-mode antes da pintura', async ({ page }) => {
    await fixarTemaSalvo(page, null);
    await page.emulateMedia({ colorScheme: 'light' });
    await observarClasseDoHtml(page);
    await abrir(page, '/');
    test.skip(!(await temToggle(page)), 'F-09 ainda não entregue: sem toggle de tema na página');

    await expect(html(page)).toHaveClass(/\blight-mode\b/);
    await expect(html(page)).not.toHaveClass(/\bdark-mode\b/);
    const historico = await page.evaluate(() => window.__historicoTema);
    const primeiraVezClaro = historico.find((h) => /\blight-mode\b/.test(h.classe));
    expect(primeiraVezClaro, 'light-mode precisa ser aplicado pelo script do <head>, antes do <body> existir').toMatchObject({ corpoExistia: false });
  });

  test('escolha salva vence o sistema e não pisca ao recarregar', async ({ page }) => {
    await fixarTemaSalvo(page, 'light');
    await page.emulateMedia({ colorScheme: 'dark' });
    await observarClasseDoHtml(page);
    await abrir(page, '/');
    test.skip(!(await temToggle(page)), 'F-09 ainda não entregue: sem toggle de tema na página');

    await expect(html(page)).toHaveClass(/\blight-mode\b/);
    const historico = await page.evaluate(() => window.__historicoTema);
    expect(historico.some((h) => /\bdark-mode\b/.test(h.classe) && h.corpoExistia), 'nunca deve pintar em dark-mode quando o salvo é light').toBe(false);

    await page.reload({ waitUntil: 'networkidle' });
    await expect(html(page)).toHaveClass(/\blight-mode\b/);
  });

  test('o botão alterna, persiste e expõe o estado com aria-pressed', async ({ page }) => {
    await fixarTemaSalvo(page, null);
    await page.emulateMedia({ colorScheme: 'dark' });
    await abrir(page, '/');
    test.skip(!(await temToggle(page)), 'F-09 ainda não entregue: sem toggle de tema na página');

    const botao = toggleTemaVisivel(page);
    await expect(botao).toBeVisible();
    await expect(botao).toHaveAttribute('aria-pressed', /true|false/);
    const nome = await botao.evaluate((el) => el.getAttribute('aria-label') || el.textContent.trim());
    expect(nome, 'o botão precisa de rótulo acessível').toMatch(/\S/);

    const antes = await botao.getAttribute('aria-pressed');
    await botao.click();
    await expect(html(page)).toHaveClass(/\blight-mode\b/);
    await expect(botao).toHaveAttribute('aria-pressed', antes === 'true' ? 'false' : 'true');
    expect(await page.evaluate((chave) => localStorage.getItem(chave), CHAVE_TEMA)).toBe('light');

    await page.reload({ waitUntil: 'networkidle' });
    await expect(html(page)).toHaveClass(/\blight-mode\b/);

    await toggleTemaVisivel(page).click();
    await expect(html(page)).toHaveClass(/\bdark-mode\b/);
    expect(await page.evaluate((chave) => localStorage.getItem(chave), CHAVE_TEMA)).toBe('dark');
  });

  test('o toggle também está no menu mobile', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await abrir(page, '/');
    test.skip(!(await temToggle(page)), 'F-09 ainda não entregue: sem toggle de tema na página');

    await page.locator('.menu-toggle').click();
    const botao = toggleTemaVisivel(page);
    await expect(botao).toBeVisible();
    await expect(botao).toHaveAttribute('aria-pressed', /true|false/);
  });

  test('o script do tema é o único inline e vem antes do primeiro CSS', async ({ page }) => {
    await abrir(page, '/');
    test.skip(!(await temToggle(page)), 'F-09 ainda não entregue: sem toggle de tema na página');

    const ordem = await page.evaluate(() =>
      [...document.head.children]
        .map((el) => (el.tagName === 'SCRIPT' && !el.src && el.type !== 'application/ld+json' ? 'script-inline' : el.tagName === 'LINK' && el.rel === 'stylesheet' ? 'css' : null))
        .filter(Boolean)
    );
    expect(ordem.filter((x) => x === 'script-inline')).toHaveLength(1);
    expect(ordem.indexOf('script-inline')).toBeLessThan(ordem.indexOf('css'));
  });
});
