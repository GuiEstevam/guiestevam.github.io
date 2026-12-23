# Q-04. Re-auditoria do branch de integração

Data: 23/12/2026. Sessão QA. Branch `claude/integracao-producao-e6c047`.
Medições feitas no commit `9fe5dce` (build local, `vite preview` na porta 3113). O commit final apontado pela Orquestração é `3205bfa`; a diferença entre os dois é só testes da QA, o `sitemap.xml` com a `/en/` e um `span` oculto no link da capa dos cards, nada que mude performance, acessibilidade ou visual. Baseline de comparação: `01-baseline.md` (master `dd373ac`).

Mesmo método do Q-01: Lighthouse 13.9 com o script do Kaspersky bloqueado (ele aparece em `network-requests` com status -1 e 0 bytes, ou seja, bloqueado de fato), axe-core 4.11 (WCAG 2.1 A/AA + best-practice), Playwright nas 7 larguras, links por HEAD/GET, html-validate, contagem de CSS. Novidades: `/en/`, `/404.html` e passagem em tema claro (`localStorage.tema = light`) em todas as páginas.

## 1. Antes × depois (preview local, mesma máquina)

| Página | Modo | Perf antes → depois | A11y | Best Pr.* | SEO | FCP | LCP | TBT** | CLS |
|---|---|---|---|---|---|---|---|---|---|
| Home | mobile | 63 → **71** | 99 → **100** | 77 → 77 | 100 | 1,6 s → **1,4 s** | 3,4 s → **2,3 s** | 1,8 s → 1,8 s | 0 → 0 |
| Home | desktop | 96 → **99** | 99 → **100** | 77 → 77 | 100 | 0,5 s → **0,4 s** | 0,9 s → **0,4 s** | 130 ms → **60 ms** | 0,016 → **0** |
| Nerdola Miner | mobile | 98 → **99** | 100 | 77 → 77 | 100 | 1,6 s → **1,4 s** | 2,1 s → **2,0 s** | 60 ms → **0 ms** | 0 |
| Nerdola Miner | desktop | 100 → 100 | 100 | 77 → 77 | 100 | 0,5 s → **0,4 s** | 0,5 s → 0,5 s | 0 ms | 0,001 → **0** |
| Home em inglês (nova) | mobile | 71 | 100 | 77 | 100 | 1,4 s | 1,4 s | 2,2 s | 0 |

\* Best Practices 77 no preview é artefato do `http://` + beacon do Cloudflare em `localhost` (no ar a baseline deu 96).
\*\* TBT no mobile simulado desta máquina não é comparável: nos dois lados a tarefa longa é "Unattributable" (~1,8 s a 2 s), fora do código do site. O que é do site caiu: tempo de script do bundle 941 ms (`main.js`) → 225 ms (`app.js`); maior tarefa longa do bundle 415 ms → 108 ms. No site no ar a baseline tinha TBT 780 ms; vale medir de novo depois do deploy.

Transferência da home mobile: 559 kB → **393 kB** (24 requisições nas duas). Requisições a `fonts.googleapis.com`/`gstatic`: 2 → **0**. Render-blocking: Google Fonts 855 ms + CSS 317 ms → só CSS próprio (`app.css` 320 ms + `fonts.css` 320 ms). Imagens maiores que o exibido: 358 KiB → **81 KiB** (as 3 capas dos cases em destaque continuam 1280 px para ~630 px exibidos; o carrossel já usa variantes de 640 px).

## 2. Acessibilidade e contraste

| Página | axe antes | axe depois (dark) | axe depois (light) |
|---|---|---|---|
| Home | 2 (serious + moderate) | **0** | **0** |
| Nerdola, PontoCorte, Pequeno Universo, Frota Segura | 0 | **0** | **0** |
| Home em inglês | (não existia) | **0** | **0** |
| 404 | (não existia) | **0** | **0** |

Contraste AA (`color-contrast`): nenhuma falha em nenhuma página nos dois temas. D-03 (`<main>`) e D-04 (nomes acessíveis) resolvidos.

## 3. Estrutura, links, HTML e CSS

| Item | Antes | Depois |
|---|---|---|
| Overflow-x (páginas × larguras) | 0 em 35 | **0 em 49** dark + **0 em 14** light |
| Erros de console do site | 0 | 0 |
| Requisições com falha (sem terceiros) | 0 | 0 |
| Links | 24 internos OK, 23/24 externos OK | 22 internos OK, 24/25 externos OK (LinkedIn 999 anti-bot, igual) |
| `target="_blank"` sem `noopener` | 0 | 0 |
| html-validate (`recommended`, regras de estilo desligadas) | 3 erros reais | **0** (7 arquivos, incluindo `404.html` e `en/index.html`) |
| `!important` | 106 | **3** (todos em `base.css`, no bloco `prefers-reduced-motion`, comentados) |
| Regras com ID em seletor | 72 | **0** |
| `style=""` inline na home | 9 | **0** |
| Google Fonts | 2 arquivos | 0; fontes locais em `fonts.css` com preload |
| `dist/404.html` | não existia | existe, 0 violações, tema claro ok |
| `og:image` dos casos | WebP 1280×800 | JPG 1200×630 em `images/og/` |
| `hreflang` | não | pt-BR / en / x-default nas duas homes |
| `sitemap.xml` | 5 URLs | 5 em `9fe5dce`; 6 (com `/en/`) em `3205bfa` |
| Script inline | 0 | 1 (anti-flash do tema no `<head>`, antes do CSS) |

`CONTACT_ENDPOINT` está vazio em `assets/js/config.js`: formulário oculto em produção, como decidido; canais WhatsApp/e-mail visíveis (conferido a 1024 e 390).

## 4. Regressões

Nenhuma encontrada. Tudo que a baseline media está igual ou melhor.

## 5. O que ainda falha ou merece atenção

| ID | Sev. | Página | Observação | Dono sugerido |
|---|---|---|---|---|
| D-16 | Baixa | Home, /en/ | As 3 capas dos cases em destaque (`nerdolaminer.webp`, `pontocorte.webp`, `frota-segura.webp`, 1280 px) são exibidas a ~630 px: 81 KiB a mais no mobile. O carrossel já tem variantes de 640 px; falta `srcset` nas capas em destaque (ou variante de 960 px). | Front (`projects-grid.js`) + Back (variante) |
| D-17 | Baixa | Nerdola Miner | Galeria (`loja.webp` 52 kB, `produto.webp` 47 kB) acima do necessário no mobile; `image-delivery` aponta 101 KiB. Variantes menores para a galeria dos casos. | Back |
| D-05 | Média (reavaliar no ar) | Home | TBT: não medível com confiança nesta máquina. Medir no site no ar depois do deploy (baseline no ar: 780 ms). | QA, pós-deploy |
| D-13 | Baixa | PontoCorte, Nerdola a 768 | Grade 3 + 2 dos "cinco momentos": conferir se a Front tratou (não re-inspecionado neste ciclo). | Front |

## 6. Testes automatizados no commit final

Segundo a Orquestração, em `3205bfa`: build, `lint:html` 0 erros, Worker 18 testes, Playwright **85 ok, 0 falhas, 0 pulados** (com `PORTA_PREVIEW=3123`). Não repeti o `npm run check` aqui por falta de tempo nesta rodada.

## 7. Pendências desta re-auditoria

- Comparativos lado a lado (baseline × integração) ainda não foram montados; os screenshots estão em `...\side-session-notes\local_c4bc5e07...\qa\screenshots\integracao\` (49 dark + 14 light + menu aberto + contato a 1024) ao lado de `baseline\`.
- Repetir Lighthouse e axe em `3205bfa` (diferença esperada: nenhuma) e no site no ar após o deploy.
