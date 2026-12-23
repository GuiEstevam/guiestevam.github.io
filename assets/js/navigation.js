/**
 * Navegação da home:
 * - abre no topo quando não há hash (evita a restauração do navegador)
 * - rolagem suave nas âncoras, descontando a barra fixa
 * - link ativo conforme a seção que cruza o meio da tela
 * - barra que escurece ao rolar e se esconde ao rolar para baixo
 *
 * Leituras de layout acontecem só dentro de requestAnimationFrame; a altura
 * da barra é lida uma vez e refeita no resize.
 */

const nav = document.querySelector('.site-nav');
let navHeight = 0;

const readNavHeight = () => {
  navHeight = nav ? nav.offsetHeight : 0;
};

/* ---------- Abrir no topo ---------- */

function initScrollReset() {
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';

  const resetToTop = () => {
    const { hash } = window.location;
    if (!hash || hash === '#hero') window.scrollTo(0, 0);
  };

  resetToTop();
  window.addEventListener('load', resetToTop);
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) resetToTop();
  });
}

/* ---------- Rolagem suave nas âncoras ---------- */

function initSmoothScroll() {
  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link) return;

    // Com o menu mobile aberto, mobile-menu.js fecha o menu e rola
    if (window.mobileMenu?.isOpen?.()) return;

    const href = link.getAttribute('href');
    const target = document.getElementById(href.slice(1));
    if (!target) return;

    event.preventDefault();
    const top = Math.max(0, target.getBoundingClientRect().top + window.scrollY - navHeight);
    window.scrollTo({ top, behavior: 'smooth' });
    history.pushState(null, '', href);
  });
}

/* ---------- Link ativo ---------- */

function initActiveSection() {
  const sections = Array.from(document.querySelectorAll('[data-section]'));
  const links = Array.from(document.querySelectorAll('.nav-link'));
  if (!sections.length || !links.length) return;

  let current = null;
  let frame = 0;

  const setActive = (id) => {
    if (id === current) return;
    current = id;
    links.forEach((link) => link.classList.toggle('active', link.getAttribute('href') === `#${id}`));
  };

  const detect = () => {
    frame = 0;
    const viewport = window.innerHeight;
    const docHeight = document.documentElement.scrollHeight;

    // No fim da página vale a última seção (Contato em telas altas)
    if (window.scrollY + viewport >= docHeight - 4) {
      setActive(sections[sections.length - 1].dataset.section);
      return;
    }

    const probe = navHeight + (viewport - navHeight) * 0.45;
    let active = sections[0].dataset.section;
    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= probe) {
        active = section.dataset.section;
        if (rect.bottom > probe) break;
      }
    }
    setActive(active);
  };

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(detect);
  };

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  detect();
}

/* ---------- Barra: fundo ao rolar e auto-hide ---------- */

function initNavScrollEffect() {
  if (!nav) return;

  const delta = 4;
  const hideAfter = 48;
  let last = window.scrollY;
  let frame = 0;

  const update = () => {
    frame = 0;
    const y = Math.max(0, window.scrollY);

    nav.classList.toggle('scrolled', y > 24);

    if (y > hideAfter && y > last + delta) {
      nav.classList.add('nav--hidden');
      window.mobileMenu?.close?.();
    } else if (y <= hideAfter || y < last - delta) {
      nav.classList.remove('nav--hidden');
    }

    last = y;
  };

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  window.addEventListener('scroll', schedule, { passive: true });
  update();
}

/* ---------- Início ---------- */

initScrollReset();

const init = () => {
  readNavHeight();
  window.addEventListener('resize', readNavHeight, { passive: true });
  initSmoothScroll();
  initActiveSection();
  initNavScrollEffect();
};

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
