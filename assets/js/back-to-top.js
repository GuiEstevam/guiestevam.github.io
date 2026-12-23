/**
 * Botão "voltar ao topo": aparece depois de 300px de rolagem e sobe quando
 * o rodapé entra na tela, para não cobrir os links dele. Com o menu mobile
 * aberto, o CSS (.nav-menu-open) o esconde.
 */

const THRESHOLD = 300;

function createButton() {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'back-to-top-button';
  button.setAttribute('aria-label', 'Voltar ao topo da página');
  button.setAttribute('aria-hidden', 'true');
  button.tabIndex = -1;
  button.innerHTML = '<i class="icon solid fa-chevron-up" aria-hidden="true"></i>';
  return button;
}

function init() {
  if (document.querySelector('.back-to-top-button')) return;

  const button = createButton();
  document.body.append(button);

  const footer = document.querySelector('.site-footer');
  let frame = 0;

  const update = () => {
    frame = 0;
    const visible = window.scrollY > THRESHOLD;
    button.classList.toggle('visible', visible);
    button.setAttribute('aria-hidden', String(!visible));
    if (visible) button.removeAttribute('tabindex');
    else button.tabIndex = -1;

    if (footer) {
      const overlap = window.innerHeight - footer.getBoundingClientRect().top;
      button.style.setProperty('--btt-lift', `${Math.max(0, overlap)}px`);
    }
  };

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  button.addEventListener('click', () => {
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });

    // Devolve o foco ao início da página
    const hero = document.getElementById('hero');
    if (hero) {
      hero.tabIndex = -1;
      setTimeout(() => hero.focus({ preventScroll: true }), reduce ? 0 : 500);
    }
  });

  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  update();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init, { once: true });
} else {
  init();
}
