// Navegação âncora no desktop, menu mobile e carrossel de "Outros projetos".
import { test, expect } from '@playwright/test';
import { abrir } from './apoio/paginas.js';

async function secaoVisivel(page, id) {
  return page.evaluate((idSecao) => {
    const r = document.getElementById(idSecao).getBoundingClientRect();
    return r.top < window.innerHeight * 0.6 && r.bottom > 0;
  }, id);
}

test.describe('nav âncora (desktop)', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('clicar em Sobre rola até a seção e marca o link como ativo', async ({ page }) => {
    await abrir(page, '/');
    await expect(page.locator('.menu-toggle')).toBeHidden();

    await page.locator('.nav-link[href="#sobre"]').click();
    await expect.poll(() => secaoVisivel(page, 'sobre')).toBe(true);
    await expect(page.locator('.nav-link[href="#sobre"]')).toHaveClass(/active/);
  });

  test('o skip link leva o foco ao conteúdo', async ({ page }) => {
    await abrir(page, '/');
    await page.keyboard.press('Tab');
    const skip = page.locator('.skip-link');
    await expect(skip).toBeFocused();
    const alvo = (await skip.getAttribute('href')).slice(1);
    await expect(page.locator(`#${alvo}`)).toHaveCount(1);
  });
});

test.describe('menu mobile', () => {
  test.use({ viewport: { width: 390, height: 844 } });

  test('abre pelo botão, fecha com Escape e navega para a seção', async ({ page }) => {
    await abrir(page, '/');
    const botao = page.locator('.menu-toggle');
    const menu = page.locator('#nav-menu');
    await expect(botao).toBeVisible();
    await expect(botao).toHaveAttribute('aria-expanded', 'false');

    await botao.click();
    await expect(botao).toHaveAttribute('aria-expanded', 'true');
    await expect(menu).toHaveClass(/active/);
    await expect(page.locator('#nav-overlay')).toHaveAttribute('aria-hidden', 'false');

    await page.keyboard.press('Escape');
    await expect(botao).toHaveAttribute('aria-expanded', 'false');
    await expect(botao).toBeFocused();

    await botao.click();
    await menu.locator('.nav-link[href="#contato"]').click();
    await expect(botao).toHaveAttribute('aria-expanded', 'false');
    await expect.poll(() => secaoVisivel(page, 'contato')).toBe(true);
  });
});

test.describe('carrossel de outros projetos', () => {
  test.use({ viewport: { width: 1280, height: 800 } });

  test('as setas avançam, voltam e desativam nas pontas', async ({ page }) => {
    await abrir(page, '/');
    const lista = page.locator('#projects-list');
    const anterior = page.locator('.projects-carousel-btn[data-dir="-1"]');
    const proximo = page.locator('.projects-carousel-btn[data-dir="1"]');

    await expect(lista.locator('.project-tile')).not.toHaveCount(0);
    await expect(anterior).toBeDisabled();
    await expect(proximo).toBeEnabled();

    await proximo.click();
    await expect.poll(() => lista.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
    await expect(anterior).toBeEnabled();

    // Vai até o fim: a seta "próximo" precisa desativar
    await lista.evaluate((el) => el.scrollTo({ left: el.scrollWidth, behavior: 'instant' }));
    await expect(proximo).toBeDisabled();

    await anterior.click();
    await expect(proximo).toBeEnabled();
  });
});
