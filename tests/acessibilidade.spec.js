// axe-core (WCAG 2.1 A/AA + boas práticas): nenhuma violação serious ou critical.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { abrir, todasAsPaginas } from './apoio/paginas.js';

const TAGS = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'best-practice'];

function resumir(violacoes) {
  return violacoes.map(
    (v) => `${v.impact}: ${v.id} (${v.nodes.length} nó(s)) ${v.nodes.slice(0, 3).map((n) => n.target.join(' ')).join(' | ')}`
  );
}

for (const pagina of todasAsPaginas()) {
  test(`${pagina.nome}: axe sem violações serious/critical`, async ({ page }) => {
    await abrir(page, pagina.caminho);
    const resultado = await new AxeBuilder({ page }).withTags(TAGS).analyze();
    const graves = resultado.violations.filter((v) => ['serious', 'critical'].includes(v.impact));
    const leves = resultado.violations.filter((v) => !['serious', 'critical'].includes(v.impact));
    if (leves.length) test.info().annotations.push({ type: 'axe (moderate/minor)', description: resumir(leves).join('\n') });
    expect(resumir(graves)).toEqual([]);
  });
}
