/**
 * Trajetória — linha do tempo de experiência + formação (com a publicação dentro da pós)
 * Sem animação de scroll: o conteúdo aparece assim que é montado.
 */

import { EXPERIENCE_ITEMS } from './data/experience.js';
import { EDUCATION_ITEMS } from './data/education.js';
import { formatDuration } from './utils/formatters.js';
import { emIngles, textoDoItem, objetoDoItem, t } from './utils/i18n.js';

export function renderExperienceTimeline() {
 const work = document.getElementById('experience-timeline');
 if (work) {
  work.replaceChildren(...EXPERIENCE_ITEMS.map(createExperienceItem));
 }

 const study = document.getElementById('education-list');
 if (study) {
  study.replaceChildren(...EDUCATION_ITEMS.map(createEducationItem));
 }
}

function el(tag, className, text) {
 const node = document.createElement(tag);
 if (className) node.className = className;
 if (text != null) node.textContent = text;
 return node;
}

/** Ícone do Font Awesome (ex.: 'solid fa-briefcase') */
function faIcon(classes) {
 const icon = el('i', `icon ${classes}`);
 icon.setAttribute('aria-hidden', 'true');
 return icon;
}

function createMarker(iconClasses) {
 const marker = el('span', 'journey-marker');
 marker.setAttribute('aria-hidden', 'true');
 marker.appendChild(faIcon(iconClasses));
 return marker;
}

function createMeta(period, extra, current) {
 const meta = el('p', 'journey-meta');
 meta.appendChild(el('span', 'journey-period', period));
 if (extra) meta.appendChild(el('span', 'journey-extra', extra));
 if (current) meta.appendChild(el('span', 'journey-badge', t('Atual', 'Current')));
 return meta;
}

function createShell(item, iconName) {
 const li = el('li', 'journey-item');
 if (item.current) li.classList.add('journey-item--current');
 if (item.compact) li.classList.add('journey-item--compact');
 li.appendChild(createMarker(iconName));

 const card = el('div', 'journey-card');
 li.appendChild(card);
 return { li, card };
}

function createExperienceItem(item) {
 const { li, card } = createShell(item, 'solid fa-briefcase');

 const duration = item.startDate
  ? formatDuration(item.startDate, item.endDate || null, emIngles() ? 'en' : 'pt')
  : '';
 card.appendChild(createMeta(textoDoItem(item, 'period'), duration, item.current));
 card.appendChild(el('h4', 'journey-title', textoDoItem(item, 'title')));
 card.appendChild(el('p', 'journey-org', textoDoItem(item, 'company')));

 const description = textoDoItem(item, 'description');
 if (description && !item.compact) {
  card.appendChild(el('p', 'journey-text', description));
 }

 const link = objetoDoItem(item, 'link');
 if (link) {
  const a = el('a', 'journey-link');
  a.href = link.href;
  a.appendChild(el('span', null, link.label));
  const icon = el('i', 'icon solid fa-arrow-up');
  icon.setAttribute('aria-hidden', 'true');
  a.appendChild(icon);
  card.appendChild(a);
 }

 return li;
}

function createEducationItem(item) {
 const { li, card } = createShell(item, item.current ? 'solid fa-graduation-cap' : 'solid fa-award');

 card.appendChild(createMeta(textoDoItem(item, 'period'), item.current ? '' : textoDoItem(item, 'status'), item.current));
 card.appendChild(el('h4', 'journey-title', textoDoItem(item, 'title')));
 card.appendChild(el('p', 'journey-org', textoDoItem(item, 'institution')));

 const publication = objetoDoItem(item, 'publication');
 if (publication) {
  card.appendChild(createPublication(publication));
 }

 return li;
}

function createPublication(pub) {
 const a = el('a', 'journey-publication');
 a.href = pub.href;
 a.target = '_blank';
 a.rel = 'noopener noreferrer';

 const iconWrap = el('span', 'journey-publication-icon');
 iconWrap.setAttribute('aria-hidden', 'true');
 iconWrap.appendChild(faIcon('fa-file-alt'));
 a.appendChild(iconWrap);

 const body = el('span', 'journey-publication-body');
 body.appendChild(el('span', 'journey-publication-kind', `${pub.kind} · ${pub.venue}`));
 body.appendChild(el('span', 'journey-publication-title', pub.title));

 const cta = el('span', 'journey-publication-cta', t('Ler artigo', 'Read the paper'));
 const icon = el('i', 'icon solid fa-external-link-alt');
 icon.setAttribute('aria-hidden', 'true');
 cta.appendChild(icon);
 body.appendChild(cta);
 a.appendChild(body);

 // Nome acessível: o texto visível do card mais o aviso de nova aba
 cta.append(el('span', 'visually-hidden', t(' (abre em nova aba)', ' (opens in a new tab)')));
 return a;
}
