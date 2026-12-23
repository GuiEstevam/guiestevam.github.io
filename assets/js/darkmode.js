/**
 * Alternância de tema (sol/lua). O anti-flash (theme-init.js, inline no head)
 * já aplicou a classe certa no <html>; aqui só o botão e a persistência.
 * Chave do localStorage: "tema" = "light" | "dark".
 */

const KEY = 'tema';
const root = document.documentElement;
const META_COLOR = { dark: '#0a0f16', light: '#ffffff' };

const isLight = () => root.classList.contains('light-mode');

function readSaved() {
  try {
    const value = localStorage.getItem(KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

function apply(theme, { save = true } = {}) {
  root.classList.toggle('light-mode', theme === 'light');
  root.classList.toggle('dark-mode', theme !== 'light');
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META_COLOR[theme]);
  document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
    button.setAttribute('aria-pressed', String(theme === 'light'));
  });
  if (save) {
    try {
      localStorage.setItem(KEY, theme);
    } catch {
      /* armazenamento indisponível: o tema vale só nesta visita */
    }
  }
}

function init() {
  // Sincroniza botões e meta com a classe que o anti-flash já aplicou
  apply(isLight() ? 'light' : 'dark', { save: false });

  document.querySelectorAll('[data-theme-toggle]').forEach((button) => {
    button.addEventListener('click', () => apply(isLight() ? 'dark' : 'light'));
  });

  // Sem escolha salva, acompanha o sistema
  matchMedia('(prefers-color-scheme: light)').addEventListener('change', (event) => {
    if (!readSaved()) apply(event.matches ? 'light' : 'dark', { save: false });
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
