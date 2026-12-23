/**
 * Seção Projetos
 * - Estudos de caso: os projetos com `caseStudy` no catálogo (Nerdola Miner primeiro)
 * - Lista compacta: o restante do catálogo, na ordem definida em data/projects.js
 *
 * Tudo vem do catálogo local: só aparece no site o que estiver listado lá.
 */

import { CASE_STUDIES, OTHER_PROJECTS } from './data/projects.js';

/* ---------- Utilidades ---------- */

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

/**
 * Link externo. O texto visível vem primeiro; `context` (ex.: nome do projeto)
 * entra só para leitores de tela, junto com o aviso de nova aba.
 */
function externalLink(href, className, label, context) {
  const link = el('a', className);
  link.href = href;
  link.target = '_blank';
  link.rel = 'noopener noreferrer';
  link.append(el('span', null, label));
  link.append(el('span', 'visually-hidden', `${context ? ` ${context}` : ''} (abre em nova aba)`));
  const icon = el('i', 'icon solid fa-external-link-alt');
  icon.setAttribute('aria-hidden', 'true');
  link.append(icon);
  return link;
}

// Ícone de cada tecnologia nas etiquetas de stack (o resto usa um ícone genérico)
const STACK_ICONS = {
  PHP: 'brands fa-php',
  Laravel: 'brands fa-laravel',
  Python: 'brands fa-python',
  'Vue.js': 'brands fa-vuejs',
  React: 'brands fa-react',
  Docker: 'brands fa-docker',
  MySQL: 'solid fa-database',
  PostgreSQL: 'solid fa-database',
  Flask: 'solid fa-flask',
  Livewire: 'solid fa-bolt',
  TailwindCSS: 'solid fa-wind',
  Blade: 'solid fa-code',
};

function iconEl(classes) {
  const icon = el('i', `icon ${classes}`);
  icon.setAttribute('aria-hidden', 'true');
  return icon;
}

function truncate(text, max = 90) {
  if (!text || text.length <= max) return text || '';
  return `${text.slice(0, max).replace(/\s+\S*$/, '')}…`;
}

/* ---------- Estudos de caso ---------- */

function createCaseMedia(project, index) {
  const media = el('div', 'case-media');

  // A imagem leva ao estudo de caso (ou ao site, sem estudo); fica fora da
  // ordem de tab porque os botões já cumprem isso
  const target = project.caseUrl || project.demoUrl;
  const shot = el(target ? 'a' : 'div', 'case-shot');
  if (target) {
    shot.href = target;
    if (!project.caseUrl) {
      shot.target = '_blank';
      shot.rel = 'noopener noreferrer';
    }
    shot.tabIndex = -1;
    shot.setAttribute('aria-hidden', 'true');
  }
  const img = document.createElement('img');
  img.src = project.image;
  img.alt = `Tela do ${project.name}`;
  img.width = 1280;
  img.height = 800;
  img.decoding = 'async';
  img.loading = index === 0 ? 'eager' : 'lazy';
  shot.append(img);
  media.append(shot);


  return media;
}

function createCaseStudy(project, index) {
  // O primeiro (Nerdola Miner) é o card grande do mosaico
  const article = el('article', index === 0 ? 'case case--featured' : 'case');
  article.dataset.project = project.id;
  const headingId = `case-${project.id}`;
  article.setAttribute('aria-labelledby', headingId);

  const meta = el('p', 'case-meta');
  meta.append(
    el('span', 'case-index', String(index + 1).padStart(2, '0')),
    el('span', 'case-category', project.category)
  );

  const title = el('h3', 'case-title', project.name);
  title.id = headingId;

  const summary = el('p', 'case-summary', project.summary || project.description);

  const body = el('div', 'case-body');
  body.append(meta, title, summary);

  if (project.stack?.length) {
    const stack = el('ul', 'case-chips');
    stack.setAttribute('aria-label', 'Stack');
    project.stack.forEach((name) => {
      const li = el('li');
      li.append(iconEl(STACK_ICONS[name] || 'solid fa-code'), document.createTextNode(name));
      stack.append(li);
    });
    body.append(stack);
  }

  if (project.demoUrl) {
    // Botões lado a lado: o estudo de caso é o principal (cheio) e o site,
    // o secundário (contorno). Aviso de login ao lado, se houver.
    const actions = el('div', 'case-actions');
    const buttons = el('div', 'case-buttons');
    if (project.caseUrl) {
      // Nome acessível = texto visível + complemento oculto (axe label-content-name-mismatch)
      const caseLink = el('a', 'case-button case-button--primary', 'Ler estudo de caso');
      caseLink.href = project.caseUrl;
      caseLink.append(el('span', 'visually-hidden', ` do ${project.name}`), document.createTextNode(' '));
      const arrow = el('i', 'icon solid fa-arrow-right');
      arrow.setAttribute('aria-hidden', 'true');
      caseLink.append(arrow);
      buttons.append(caseLink);
    }
    const visit = externalLink(
      project.demoUrl,
      !project.caseUrl && index === 0 ? 'case-button case-button--primary' : 'case-button case-button--ghost',
      project.linkLabel || 'Visitar site',
      `do ${project.name}`
    );
    buttons.append(visit);
    actions.append(buttons);
    if (project.linkNote) {
      const note = el('span', 'case-link-note');
      const lock = el('i', 'icon solid fa-lock');
      lock.setAttribute('aria-hidden', 'true');
      note.append(lock, document.createTextNode(` ${project.linkNote}`));
      actions.append(note);
    }
    body.append(actions);
  }

  article.append(createCaseMedia(project, index), body);
  return article;
}

function renderCaseStudies(container) {
  container.textContent = '';
  CASE_STUDIES.forEach((project, index) => {
    container.append(createCaseStudy(project, index));
  });
}

/* ---------- Lista compacta ---------- */

function toListItem(project) {
  return {
    name: project.name,
    category: project.category,
    status: project.status || '',
    tagline: project.tagline || truncate(project.description),
    stack: (project.stack || []).slice(0, 3),
    image: project.image || '',
    demoUrl: project.demoUrl || '',
    repoUrl: project.repoUrl || '',
    caseUrl: project.caseUrl || '',
  };
}

function createProjectThumb(item) {
  const thumb = el('div', 'project-tile-thumb');

  if (item.image) {
    const img = document.createElement('img');
    img.src = item.image;
    // Variante 640x400 gerada por scripts/ (Back): public/images/<nome>-640.webp
    img.srcset = `${item.image.replace(/\.webp$/, '-640.webp')} 640w, ${item.image} 1280w`;
    img.sizes = '(min-width: 1280px) 25vw, (min-width: 1024px) 33vw, (min-width: 640px) 50vw, 80vw';
    img.alt = `Tela do ${item.name}`;
    img.width = 640;
    img.height = 400;
    img.loading = 'lazy';
    img.decoding = 'async';
    thumb.append(img);
  } else {
    // Sem captura pública (ex.: sistema interno): bloco neutro com o nome
    thumb.classList.add('project-tile-thumb--empty');
    thumb.setAttribute('aria-hidden', 'true');
    const icon = el('i', 'icon solid fa-lock');
    thumb.append(icon, el('span', null, item.name));
  }

  return thumb;
}

function createProjectTile(item) {
  const tile = el('li', 'project-tile');
  tile.dataset.category = item.category;

  const body = el('div', 'project-tile-body');

  const head = el('div', 'project-tile-head');
  head.append(el('h4', 'project-tile-title', item.name), el('span', 'project-tile-category', item.category));
  if (item.status) head.append(el('span', 'project-tile-status', item.status));

  const desc = el('p', 'project-tile-desc', item.tagline);
  const stack = el('p', 'project-tile-stack', item.stack.join(' · '));

  const actions = el('div', 'project-tile-actions');
  if (item.demoUrl) {
    actions.append(externalLink(item.demoUrl, 'project-tile-link', 'Ver site', `do ${item.name}`));
  }
  if (item.repoUrl) {
    actions.append(externalLink(item.repoUrl, 'project-tile-link', 'Código', `do ${item.name}`));
  }
  if (item.caseUrl) {
    // Página própria do estudo de caso (mesma aba)
    const caseLink = el('a', 'project-tile-link', 'Estudo de caso');
    caseLink.href = item.caseUrl;
    caseLink.append(el('span', 'visually-hidden', ` do ${item.name}`), document.createTextNode(' '));
    const arrow = el('i', 'icon solid fa-arrow-right');
    arrow.setAttribute('aria-hidden', 'true');
    caseLink.append(arrow);
    actions.append(caseLink);
  }
  if (!item.demoUrl && !item.repoUrl) {
    // Sem link público: aviso com cadeado, para não parecer link quebrado
    const note = el('span', 'project-tile-note');
    const lock = el('i', 'icon solid fa-lock');
    lock.setAttribute('aria-hidden', 'true');
    note.append(lock, document.createTextNode('Uso interno, sem link público'));
    actions.append(note);
  }

  body.append(head, desc, stack, actions);
  tile.append(createProjectThumb(item), body);
  return tile;
}

function renderOtherProjects(list) {
  const items = OTHER_PROJECTS.map(toListItem);
  list.textContent = '';
  items.forEach((item) => list.append(createProjectTile(item)));
  list.closest('.projects-more')?.toggleAttribute('hidden', items.length === 0);
  setupCarousel(list);
  setupFilters(list);
  list._updateCarousel?.();
}

/* ---------- Filtro por categoria ---------- */

/**
 * Grupos do filtro. Uma categoria do catálogo que não esteja aqui
 * (ex.: SaaS, Integração) só aparece em "Todos".
 */
const FILTER_GROUPS = [
  { label: 'Todos' },
  { label: 'E-commerce', categories: ['E-commerce'] },
  { label: 'Operação', categories: ['Operação'] },
  { label: 'Institucional', categories: ['Institucional'] },
  { label: 'Acadêmico', categories: ['TCC', 'Extensão', 'Open source'] },
];

function setupFilters(list) {
  const wrap = list.closest('.projects-more')?.querySelector('.projects-filters');
  const empty = list.closest('.projects-more')?.querySelector('.projects-empty');
  if (!wrap || wrap.childElementCount) return;

  const tiles = () => list.querySelectorAll('.project-tile');

  const apply = (group) => {
    let visible = 0;
    tiles().forEach((tile) => {
      const show = !group.categories || group.categories.includes(tile.dataset.category);
      tile.hidden = !show;
      if (show) visible += 1;
    });
    if (empty) empty.hidden = visible > 0;
    list.scrollTo({ left: 0, behavior: 'auto' });
    list._updateCarousel?.();
  };

  FILTER_GROUPS.forEach((group, index) => {
    const btn = el('button', 'projects-filter', group.label);
    btn.type = 'button';
    btn.setAttribute('aria-pressed', String(index === 0));
    btn.addEventListener('click', () => {
      wrap.querySelectorAll('.projects-filter').forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      apply(group);
    });
    wrap.append(btn);
  });
}

/* ---------- Carrossel dos outros projetos ---------- */

/**
 * Rolagem nativa (touch, trackpad, teclado) com scroll-snap no CSS;
 * as setas só avançam uma "página" e são desativadas nas pontas.
 */
function setupCarousel(list) {
  const nav = list.closest('.projects-more')?.querySelector('.projects-carousel-nav');
  if (!nav || list.dataset.carousel) return;
  list.dataset.carousel = 'true';

  const buttons = nav.querySelectorAll('.projects-carousel-btn');
  let frame = 0;

  // Leituras de layout só dentro de requestAnimationFrame (uma por quadro)
  const update = () => {
    frame = 0;
    const max = list.scrollWidth - list.clientWidth;
    nav.hidden = max <= 4;
    buttons.forEach((btn) => {
      const dir = Number(btn.dataset.dir);
      btn.disabled = dir < 0 ? list.scrollLeft <= 4 : list.scrollLeft >= max - 4;
    });
  };

  buttons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const dir = Number(btn.dataset.dir);
      list.scrollBy({ left: dir * list.clientWidth * 0.9, behavior: 'smooth' });
    });
  });

  const schedule = () => {
    if (!frame) frame = requestAnimationFrame(update);
  };

  list.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', schedule, { passive: true });
  list._updateCarousel = update;
  update();
}

/* ---------- Init ---------- */

export function initProjectsSection() {
  const cases = document.getElementById('projects-cases');
  const list = document.getElementById('projects-list');

  if (cases) renderCaseStudies(cases);
  if (list) renderOtherProjects(list);
}
