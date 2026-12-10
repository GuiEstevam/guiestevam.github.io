/**
 * Mantém o número de projetos no ar igual ao catálogo
 * (o HTML já traz o valor estático, para quem abre sem JavaScript)
 */

import { countLiveProjects } from './data/projects.js';

export function renderPortfolioMetrics() {
 const liveProjects = String(countLiveProjects());
 document.querySelectorAll('[data-metric="live-sites"]').forEach((el) => {
  el.textContent = liveProjects;
 });
}
