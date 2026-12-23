# Status da produção (dezembro/2026)

Documento vivo mantido pela sessão de Orquestração. Fonte das tarefas: [00-analise-e-backlog.md](./00-analise-e-backlog.md).

Última atualização: 23/12/2026 (criação).

## Branches

| Sessão | Branch | Worktree | Porta |
|---|---|---|---|
| Front | `claude/front-producao-bee5af` | `.claude/worktrees/front-producao-bee5af` | 3101 |
| Back | `claude/back-producao-69cfd2` | `.claude/worktrees/back-producao-69cfd2` | 3102 |
| QA | `claude/qa-producao-98f5e4` | `.claude/worktrees/qa-producao-98f5e4` | 3103 |
| Orquestração (integração) | `claude/integracao-producao-e6c047` | `.claude/worktrees/integracao-producao-e6c047` | 3104 |

Base de todos: `master` em `dd373ac`. Ninguém faz push; só o dono do site decide o merge em `master`.

## Estados

`pendente` → `em andamento` → `em revisão` (Orquestração revisando o diff) → `integrado` (no branch de integração) · `bloqueado` (depende de decisão do dono ou de outra sessão).

## Front

| ID | Tarefa | Estado | Observações |
|---|---|---|---|
| F-01 | Design system consolidado (`tokens.css`, migração, `!important` ≤ 5, sem ID) | integrado | Commit `d049b0e`. Base: 108 `!important` (78 em `custom.css`); depois: 3, todos no bloco `prefers-reduced-motion` de `base.css`, comentados; zero seletor por ID. `tokens.css` (dark em `:root`/`.dark-mode`, light em `.light-mode`, pronto para F-09), `nav.css` e `layout.css` novos; `custom.css` e `dev-theme.css` viram shims de `@import` até o Back trocar os `<link>` do head. Trouxe junto D-04, D-06 (`srcset`) e o `aria` do hero. Breakpoint 480 de `hero.css` corrigido para 768 em `5d4279a`. Shims trocados no head pelo Back (`4a49b46`); Front ainda apaga `custom.css` e `dev-theme.css` |
| F-02 | `docs/design-system.md` | integrado | Commit `727833d` |
| F-03 | Correções visuais (Contato 1024, Sobre, hero sem `style=""`) | integrado | Commit `41ffee9`. Conferido no build: Sobre preenche a altura em 1024/1920 (cards em linha), Contato em 1024 com lista até 897 px e botão em 929, zero `style=""`, sem overflow em 390. `h1` do hero entra sem passar por `opacity: 0` (LCP) | |
| F-04 | Filtro em "Outros projetos" | integrado | Commit `f35ef58`. Chips Todos / E-commerce / Operação / Institucional / Acadêmico (TCC, Extensão, Open source) em `role="group"` com `aria-pressed`; SaaS e Integração só em "Todos"; estado vazio `aria-live`; setas do carrossel recalculam. Atenção na F-11: o filtro compara `item.category` em pt-BR, não o texto `en` |
| F-05 | Navegação entre estudos de caso + breadcrumb visual | integrado | Commit `77feb68`. `nav.cp-crumbs` (Início › Projetos › nome, `aria-current`), `nav.cp-neighbors` anterior/próximo em ordem circular com capas `-640`, `fetchpriority="high"` na primeira capa, D-12 e D-13. Conferido em 390/768/1280 |
| F-06 | `404.html` | integrado | Commit `32eff19`. `404.html` na raiz + `assets/css/not-found.css`; caminhos absolutos; `noindex`; sem JS. Sai em `dist/404.html` pela entrada condicional (B-05). `<!DOCTYPE html>` corrigido em `5d4279a`. Anti-flash entra no head com F-09 |
| F-07 | Folha de impressão | integrado | Commit `c393ce8`. `@media print` na home (7 blocos) e nos casos (2); conferido só no bundle e pela Front (sem emulação de impressão no painel). Trouxe a correção final do D-10: `dl` puro dentro de `div.hero-facts-group[role="group"]` |
| F-08 | Simplificar `back-to-top.js`; `scroll-animations.js` → `navigation.js` | integrado | Commit `3575f07`. `navigation.js` (155 linhas) no lugar de `scroll-animations.js`, `back-to-top.js` de 350 para 68 linhas, leituras de layout só em `requestAnimationFrame` (D-05), também no carrossel. Import atualizado em `app.js` |
| F-09 | Light mode (toggle na nav, dark padrão, sem flash) | integrado | Liberada por D-2. Anti-flash: Front escreveu `assets/js/theme-init.js`; Back colou inline nos heads da home e dos 4 casos (`93d1ed8`, integrado) e no `back-en-head.html`; a 404 recebeu o mesmo bloco pela Front. Toggle sol/lua (`7d8837a`): botão na barra a partir de 1024 e outro no pé da gaveta, `data-theme-toggle` + `aria-pressed`, `darkmode.js` sincroniza `meta theme-color` e segue o sistema sem escolha salva. Shims apagados em `713f044`. Conferido no browser a 1280 e 390 (light mode legível, gaveta com botão de 44 px). 2 testes de `tema.spec.js` falham por defeito do teste (ver "Decisões da Orquestração") |
| F-10 | Formulário de contato (Turnstile, `assets/js/config.js`, oculto sem endpoint) | integrado | Commit `ab5c11c`. `config.js` (`CONTACT_ENDPOINT = ''`, site key do Turnstile, `window.CONTATO_CONFIG` tem prioridade), `contact-form.js` (validação pt-BR com `aria-invalid` e `aria-live`, honeypot `site`, POST JSON, botão travado, toasts por status 200/400/403/429/500/503/rede, Turnstile só com site key e quando Contato entra na tela). Em produção o formulário fica oculto e nenhum script do Turnstile é carregado (conferido no build). 11 dos 12 testes do QA passam; o do honeypot depende de ajuste na asserção (ver "Decisões da Orquestração") |
| F-11 | Home em inglês `en/index.html` | integrado | Commit `6bf030a`. `en/index.html` com o head do Back (`back-en-head.html`) e body traduzido; `assets/js/utils/i18n.js` (`emIngles`, `textoDoItem`, `objetoDoItem`, `t`); durações em inglês em `formatters.js`; `data-category` segue em pt; capas por `fromRoot()`; link EN/PT na nav e na gaveta. Entradas do Vite fixas em `9fe5dce`. Conferido a 1280 e 390: lang, título, chips, Journey, zero imagem quebrada, sem overflow. Link de imagem `a.case-shot` com nome acessível e aviso "(in Portuguese)" em `de6054b` (`tabindex="-1"`, alt vazio dentro do link) |

## Back

| ID | Tarefa | Estado | Observações |
|---|---|---|---|
| B-01 | Reescrever `rules.mdc` + `CLAUDE.md` | integrado | Commit `46a9af4`. Pendente: atualizar o trecho de tema (D-2) e a localização do backlog no `CLAUDE.md` | |
| B-02 | Fontes auto-hospedadas | integrado | Commit `a00a6fa`. 3 WOFF2 variáveis (66 kB), `scripts/build-fonts.py`, OFL junto. Verificado: zero `googleapis` no `dist`, preload com o mesmo hash do CSS | |
| B-03 | Performance de entrega | integrado | Commit `8ecb64b`. Preload das imagens de LCP (35 a 40 kB cada), `target: es2022`, polyfill de modulepreload desligado (JS 31,5 → 30,6 kB). Lighthouse antes/depois: aguardando números do Back e do QA | Lighthouse antes/depois com o QA |
| B-04 | SEO dos casos (JSON-LD, OG JPG, sitemap `lastmod`) | integrado | Commit `92f192b`. `scripts/build-og-images.py` (5 JPG 1200×630, 55 a 64 kB), `scripts/build-sitemap.py` (`lastmod` do git), JSON-LD `BreadcrumbList` + `CreativeWork` validado (JSON parseável nas 4 páginas). Pendente no B-06: `fetch-depth: 0` no `deploy.yml` para o sitemap ter datas reais; validação externa (Rich Results/OG) com o QA | |
| B-05 | `404.html` no build | integrado | Commit `d2f1ede`. Entrada `naoEncontrada` condicional a `existsSync`; vira fixa quando o F-06 chegar. `dist/404.html` ainda não existe |
| B-06 | Deploy e CI (`check` no `deploy.yml`, README) | integrado | Commit `edd1619`. `fetch-depth: 0`, Playwright condicional, sitemap gerado antes do check, `npm run check --if-present`, README reescrito, docs de tema corrigidas. Observação: build roda duas vezes no job (dentro do `check` e no passo Build) |
| B-07 | Dados (`projects.js`) | integrado | Commit `7f562d5`. Campos sem uso removidos (`outcome`, `updatedAt`, `mobileImage`, `highlights`, `highlightIcons`, `stats`); `featuredOrder` 1 a 14 na mesma ordem; `countLiveProjects()` comentado, conferido em 8 |
| B-08 | Scripts (`requirements.txt`, docstrings) | integrado | Commit `1a12496`. Atalhos npm pedidos ao QA: `icons`, `fonts`, `images`, `og`, `sitemap`, `resume` |
| B-09 | Worker de contato em `worker/contato/` (sem deploy) | integrado | Commit `1ae15f5`. Arquivo único sem dependências, 17 testes `node:test` passando na integração, README com contrato e passo a passo. Limite real: 5 envios por IP por minuto. Ajustes pedidos (não bloqueiam): envelope do `EmailMessage` com endereço puro e `From:` codificado. Publicação pela coordenadora |
| B-10 | Inglês nos dados e no `<head>` (`hreflang`, sitemap, `vite.config.js`) | integrado (base) | Commits `4978175`, `884403d`. Campos `en` nos 3 arquivos de dados, `hreflang` na home pt, `/en/` no sitemap e entrada `en` condicional no Vite, `og/home-en.jpg`. `<head>` da `en/index.html` pronto em `back-en-head.html` na pasta de notas; falta a Front criar a página (F-11) |
| D-06/D-10/D-11 (QA) | Variantes `-640`/`-320`, título sem `&`, head sem travessão | integrado | Commits `d16dbb3`, `31a92bc`. Também `0575fb8` (envelope do Email Sending) e `2603fbd` (README do worker). Back ficou sem pendências próprias; aguarda o script anti-flash (F-09) |

## QA

| ID | Tarefa | Estado | Observações |
|---|---|---|---|
| Q-01 | Auditoria inicial do `master` | integrado | Commit `37eeff3` (refeito sem os 8,5 MB de screenshots, que ficaram na pasta de notas compartilhada). Números no ar: home mobile perf 73, LCP 3,1 s, TBT 780 ms; Nerdola mobile 97; a11y 99/100; SEO 100; 15 defeitos (ver "Defeitos do Q-01"). Commit `5678814` acrescenta a dívida de CSS do `master`: 106 `!important` fora de comentário e 72 regras com seletor por ID (10 IDs distintos), base para medir a F-01 |
| Q-02 | Testes Playwright + `npm run check` | integrado | Commits `8e7fcd4`, `66cab87`. 30 testes Chromium (páginas, nav, menu, carrossel, links, 404 condicional, overflow em 7 larguras, axe), `.htmlvalidate.js`, scripts `test`, `check` (= build + lint:html + test:worker + playwright), atalhos Python. Commit `71b8673` acrescenta `tests/seo.spec.js` (description, canonical, OG com imagem JPG 1200×630 carregada do build, JSON-LD válido, `hreflang`, sitemap × build): 38 testes. Na integração, em porta livre: lint para em 2 erros da Front; Playwright 34 ok, 3 pulados (404 e 2 de `hreflang`, até a `/en/` existir), 1 falha (D-04). Os 5 testes de SEO passam com o B-04 |
| Q-03 | `ci.yml` | integrado | Commit `57e18da`. PR + push fora de `master`, cache npm e Playwright, relatório só em falha; actionlint sem avisos |
| Q-04 | Re-auditoria do branch de integração | integrado | Commit `2c792f9`, `qa/02-integracao.md` (medido em `9fe5dce`; `3205bfa` difere só em testes, sitemap e um span oculto). Home mobile perf 63 → 71, a11y 99 → 100, LCP 3,4 → 2,3 s, transferência 559 → 393 kB, Google Fonts 0; desktop 96 → 99, CLS 0. axe 0 violações em 7 páginas × 2 temas; `!important` 106 → 3, ID em seletor 72 → 0, `style=""` 9 → 0. Sem regressão. Novos: D-16 e D-17 (baixa). Pendente da QA: comparativos lado a lado e Lighthouse no ar depois do deploy |
| Q-05 | Checklist de produção | integrado | Commit `97b5aee`, `qa/03-checklist-producao.md` |
| Q-06 | Testes de tema, formulário e `/en/` | integrado | Commit `c66a7c5`: `tests/apoio/q06.js` + `tema`, `formulario-contato`, `ingles` e `contraste` (28 testes, pulados com motivo até F-09/F-10/F-11). Seletores e contratos repassados à Front. Commit `ec6a7d3`: `PORTA_PREVIEW` por variável de ambiente, `reuseExistingServer: false`, sitemap pela `baseURL`. Commits `383833f` (tema sem init script no caso nulo; toggle pelo botão visível) e `1e9f3c7` (honeypot conferido como invisível para pessoas): tema 6/6, contraste 12/12, formulário 12/12 na integração |

## Integração

| Branch | Revisão | Merge | `npm run check` | Build | Visual (390/1024/1440/1920) |
|---|---|---|---|---|---|
| Back (B-01, B-02) | ok | 23/12 | n/a (ainda não existe) | ok | ok em 1024 (fontes iguais) |
| Back (B-03) | ok | 23/12 | n/a | ok | preloads conferidos no `dist` |
| Back (B-04) | ok | 23/12 | n/a | ok | OG `home.jpg` e `nerdola-miner.jpg` conferidas |
| Back (B-05, B-06, B-07, B-08) | ok | 23/12 | n/a | ok | seção Projetos conferida após o catálogo novo |
| Front (F-03) | ok | 23/12 | n/a | ok | 390, 1024, 1920 conferidos (Sobre, Contato) |
| Back (B-09) | ok | 23/12 | `node --test`: 17 ok | ok | n/a (sem interface) |
| Back (D-06, D-10, D-11, ajuste do Worker) | ok | 23/12 | `node --test`: 18 ok | ok | título conferido no `dist`; 15 variantes `-640` + `-320` |
| QA (Q-01, Q-02, Q-03, Q-05) | ok | 23/12 | lint: 2 erros da Front; Playwright 28 ok / 1 pulado / 1 falha (D-04) | ok | n/a |
| Back (B-10 base, README do worker) | ok | 23/12 | `node --test`: 18 ok | ok | `hreflang` no `dist` |
| QA (dívida de CSS no baseline, testes de SEO) | ok | 23/12 | Playwright 34 ok / 3 pulados / 1 falha (D-04), rodado em porta livre; lint: 2 erros da Front | ok | n/a |
| Back (`if` do passo Build no `deploy.yml`) | ok | 23/12 | n/a | ok | n/a |
| Front (F-01, F-02) | ok | 23/12 | Playwright 35 ok / 3 pulados / 0 falhas; lint: 1 erro (`aria-labelledby` em `dl`) | ok | 390, 1024, 1440, 1920 conferidos (hero, Projetos, Sobre, Contato, caso Nerdola em 390); sem overflow; Contato a 1024 ok (897 < 929); `h1` 100 px e título de seção 56 px em 1920 |
| Front (F-06) | ok | 23/12 | Playwright 41 ok / 2 pulados / 0 falhas (404 entra em 6 testes); lint: 2 erros da Front (`dl`, `doctype`) | ok | 404 em 390 e 1024: fontes locais, 3 links certos, sem overflow |
| Back (head com `nav.css` e `layout.css`) | ok | 23/12 | n/a | ok | bundle `main-*.css` contém `.site-nav`; shims fora do HTML gerado |
| QA (Q-06, porta do Playwright) | ok | 23/12 | Playwright 49 ok / 28 pulados / 0 falhas, subindo o próprio preview | ok | n/a |
| Front (F-04, F-07, F-08, `dl` do hero) | ok | 23/12 | **verde completo**: build, lint:html 0 erros, worker 18 ok, Playwright 49 ok / 28 pulados (Q-06) / 0 falhas | ok | 1024: chips com `aria-pressed`, "Operação" mostra 3, "Acadêmico" 3 e esconde as setas, `[hidden]` respeitado; botão voltar ao topo aparece após 300 px, sem `tabindex`, sobe 92 px acima do rodapé; nav `scrolled` e link ativo "Projetos". 390: chips em duas linhas, sem overflow. Impressão só conferida no bundle |
| Back (anti-flash nos 5 heads) | ok | 23/12 | lint 0 erros; `tema.spec` 1 ok / 5 pulados (toggle) | ok | script nas 5 páginas do `dist` |
| Front (F-09, shims removidos) | ok | 23/12 | lint 0; worker 18; Playwright 58 ok / 17 pulados / 2 falhas (ambas defeito do teste `tema.spec`) | ok | 1280 e 390 em light mode: barra, hero, Contato, gaveta com botão de 44 px |
| Front (F-10) | ok | 23/12 | Playwright 67 ok / 7 pulados / 3 falhas (2 tema + honeypot, todas do teste) | ok | formulário oculto no build de produção; nenhum script do Turnstile carregado |
| Front (F-11) + Vite com entradas fixas | ok | 23/12 | Playwright 80 ok / 0 pulados / 5 falhas (2 tema, honeypot, sitemap sem `/en/` [Back], `a.case-shot` sem aviso [Front]) | ok | `/en/` a 1280 e 390: lang, título, chips em inglês, Journey, link PT, sem overflow; `dist/en/index.html` com 3 `hreflang` |
| QA (ajustes de tema e honeypot) | ok | 23/12 | tema, contraste e formulário: 31 ok / 0 falhas; restam sitemap (Back) e `a.case-shot` (Front) | ok | n/a |
| Back (sitemap com `/en/`, `cb48c97`) | ok | 23/12 | n/a | ok | 6 `<loc>` no sitemap; OG regenerado sem mudança |
| Back (CLAUDE.md `67c6dfe`, D-17 `7201486`) + Front (D-16 `6e360db`, D-17 `7209092`, rel `06db99f`) | ok | 23/12 | **verde total no `9d18b7e`**: build, lint:html 0, worker 18, Playwright 85 ok / 0 pulados / 0 falhas (`PORTA_PREVIEW=3123`) | ok | 0 links sem `noreferrer`; 10 variantes 640 das galerias no `dist` |
| Front (`design-system.md`, `ab305d1`) + QA (Q-04, `2c792f9`) | ok | 23/12 | só documentação; build e lint verdes | ok | n/a |
| Front (link da capa com nome acessível, `de6054b`) | ok | 23/12 | **verde total no `3205bfa`**: build, lint:html 0, worker 18, Playwright 85 ok / 0 pulados / 0 falhas (rodado com `PORTA_PREVIEW=3123`, 3113 ocupada pela QA) | ok | n/a |
| Front (F-05, correções do lint) | ok | 23/12 | lint:html 0 erros; worker 18 ok; Playwright 48 ok / 28 pulados / 1 falha (axe `dlitem` por `role="group"` no `dl` do hero, pedido à Front) | ok | caso Nerdola em 390 e 768, PontoCorte em 1280: breadcrumb, vizinhos, 2 colunas nos momentos a 768, sem overflow |

## Pendências do dono do site

| # | Item | Origem |
|---|---|---|
| P-1 | `images-src/comanda.png` não corresponde à capa `public/images/comanda.webp` publicada: a próxima rodada de `npm run images` trocaria a capa. Atualizar a captura em `images-src/` com a que gerou a capa atual (o Back restaurou a publicada e derivou a `-640` dela). | Back, D-06 |
| P-2 | Provedor de e-mail do Worker de contato (Resend ou DNS na Cloudflare para Email Sending). Até lá o formulário fica oculto (`CONTACT_ENDPOINT` vazio). | Decisão D-1 |

## Defeitos do Q-01 (baseline do `master`) e encaminhamento

| ID | Sev. | Defeito | Encaminhado para | Estado |
|---|---|---|---|---|
| D-01 | Alta | Sem `404.html` | F-06 + B-05 | integrado |
| D-02 | Alta | Google Fonts bloqueia render (~830 ms) | B-02 | integrado |
| D-03 | Média | Sem landmark `<main>` | Front (`index.html`) | integrado (F-01) |
| D-04 | Média | 5 links com nome acessível diferente do texto visível | Front (`index.html`, `projects-grid.js`, `experience.js`) | integrado (F-01): texto visível + `visually-hidden`; axe da home passa |
| D-05 | Média | TBT 780 ms: reflow forçado em `projects-grid.js`, `scroll-animations.js`, `back-to-top.js` | Front (F-08) | integrado; efeito no TBT a medir no Lighthouse da integração |
| D-06 | Média | Imagens do carrossel e avatar sem `srcset` (358 KiB a mais no mobile) | Back (variantes `-640`/`-320`) + Front (`srcset`) | integrado (Back + F-01); `srcset` do avatar e das capas conferido no build |
| D-07 | Média | Sobre a 1024 com vazio | F-03 | integrado |
| D-08 | Média | Contato a 1024 × botão voltar ao topo | F-03 | integrado |
| D-09 | Média | Zero testes e zero verificação em PR | Q-02, Q-03, B-06 | B-06, Q-02 e Q-03 integrados; `npm run check` fica verde quando a Front corrigir D-04 e D-10 |
| D-10 | Baixa | `div.about-stack` com `aria-labelledby`; `dl.hero-facts` com `aria-label`; `&` cru no `<title>` | Front (`section`, `dl`) + Back (`<head>`) | integrado. Lint ok desde `5d4279a`; o `role="group"` no `dl` (sugestão errada da Orquestração) derrubou o axe com `dlitem` e foi corrigido em `c393ce8` (`dl` puro dentro de `div[role="group"]`) |
| D-11 | Baixa | Travessão em `<title>`, `og:title`, description | Back (`<head>`) | integrado |
| D-12 | Baixa | Nerdola em 320/390: maquete cobre o título da capa | Front (F-05, `case-page.css`) | integrado |
| D-13 | Baixa | Grade 3+2 em 768 nos "cinco momentos" | Front (F-05) | integrado (2 colunas de 768 a 1023) |
| D-14 | Baixa | 108 `!important`, IDs em seletor, `#dark-mode-toggle` morto | F-01, F-08 | integrado (3 `!important`, zero ID, `#dark-mode-toggle` some com F-09) |
| D-15 | Baixa | Sem preload da fonte do título | B-02 | integrado |
| D-16 | Baixa | Capas dos 3 cases em destaque sem `srcset` (1280 px exibidas a ~630 px, 81 KiB a mais no mobile). Achado do Q-04 | Front (`srcset` + `sizes` em `projects-grid.js`, variantes 640 já existem) | integrado (`6e360db`; a 768 e 1920 a capa passa de 640 px CSS e o browser pega a 1280, variante 960 dispensada) |
| D-17 | Baixa | Galeria do Nerdola Miner com imagens grandes para o mobile (101 KiB). Achado do Q-04 | Back (`<nome>-640.webp` das galerias via `convert-project-images.py`) + Front (`srcset` nos `projetos/*/index.html`) | Back integrada (`7201486`: 10 variantes em nerdola, pequeno-universo e frota-segura; PontoCorte fica só com o original, prints de 600 px). Front integrada (`7209092`, `srcset` 640/1280 e `sizes` por grade nas 3 galerias) |
| D-18 | Baixa | 14 links externos nos 4 casos com `rel="noopener"` sem `noreferrer` (herdado do `master`; apontado pela coordenação na revisão final) | Front | integrado (`06db99f`, só a troca) |

## Decisões em aberto (dono do site)

| # | Decisão | Estado |
|---|---|---|
| D-1 | Formulário de contato | **Sim** (Cloudflare Worker + Turnstile; o dono cria Worker e Turnstile na conta dele) → F-10, B-09 |
| D-2 | Light/dark | **Sim** (toggle na nav, dark como padrão) → F-09 |
| D-3 | Depoimentos | **Ainda não** (fora desta rodada) |
| D-4 | Versão em inglês | **Sim** (home em `/en/`, por último; casos só em pt-BR) → F-11, B-10, Q-06 |

Ordem de entrada: backlog original → F-09 e F-10/B-09 → F-11/B-10 por último.

## Decisões da Orquestração

| Data | Tema | Decisão |
|---|---|---|
| 23/12 | Infraestrutura do formulário (D-1) | Criada pela coordenadora na conta do dono: Turnstile (site key pública `0x4AAAAAAG9nvg2IKWzyUgEB`, domínios guiestevam.com.br, www e localhost) e Worker `contato-portfolio` em `https://contato-portfolio.guiestevam.workers.dev`. Back escreve o código, a coordenadora publica. Front preenche `config.js` com esses valores e carrega o script do Turnstile só quando a seção Contato entra na tela. **Decisão do dono (23/12): provedor de e-mail fica para depois.** O Worker é publicado com Turnstile e sem provedor (responde `503 { ok:false, erro:"envio" }`); a Front entrega o F-10 completo com `CONTACT_ENDPOINT = ''` (formulário oculto em produção); o QA testa com endpoint mockado. Para ativar depois: escolher o provedor, configurar o segredo no Worker e preencher a URL no `config.js`. |
| 23/12 | Breadcrumb dos casos (F-05 visual = B-04 JSON-LD) | Três níveis: "Início" → `/`, "Projetos" → `/#projetos`, nome do projeto (`Nerdola Miner`, `PontoCorte`, `Frota Segura`, `Pequeno Universo`) → `/projetos/<slug>/`. Separador visual `›`. |
| 23/12 | Lighthouse mobile (medição do Back, máquina local com script do Kaspersky injetado) | Site no ar: score 51, FCP 4,0 s, LCP 8,2 s, TBT 540 ms. Branch do Back após B-03: home 77, FCP 2,6 s, LCP 4,9 s, TBT 70 ms, CLS 0; caso Nerdola 93, LCP 2,7 s. Meta de LCP < 2,0 s ainda não atingida; o que resta é CSS de 74 kB na cadeia crítica (F-01) e o `h1` do hero nascendo com `opacity: 0` (animação `hero-enter`). **Ressalva para o dono do site: não comparar números do Lighthouse rodado nesta máquina com os do site no ar.** O Kaspersky injeta um script de 220 kB (`gc.kis.v2.scr.kaspersky-labs.com`) em toda página, inclusive no Chrome do Lighthouse, o que piora TBT e LCP. Número confiável só no PageSpeed Insights depois do deploy, ou com "Injetar script no tráfego" desligado na proteção web do antivírus. |
| 23/12 | Contrato do Worker de contato (B-09/F-10/Q-06) | `POST` JSON `{ nome (2-80), email (válido, ≤120), mensagem (10-2000), turnstileToken, site (honeypot vazio) }`. Respostas sempre JSON com `ok`: `200 {ok:true}`; `400 {ok:false, erro:"validacao", campos:{...}}` com mensagens em pt-BR; `403 erro:"turnstile"`; `429 erro:"limite"` (5 envios/IP/min); `500 erro:"envio"` (provedor falhou); `503 erro:"envio"` (sem provedor); `403 erro:"origem"`; `405 erro:"metodo"`. CORS só `https://guiestevam.com.br` (`ORIGENS_EXTRA` em `wrangler dev`). Toasts: 200 "Mensagem enviada. Respondo em breve."; 403 "Confirme que você não é um robô."; 429 "Muitas tentativas. Tente de novo em alguns minutos."; 500/rede "Não consegui enviar. Use o WhatsApp ou o e-mail." |
| 23/12 | Campos em inglês nos dados (B-10/F-11) | Objeto `en: { ... }` dentro de cada item dos arquivos existentes (`projects.js`, `experience.js`, `education.js`), só com os campos que têm texto visível (`name` quando muda, `tagline`, `summary`, `description`, `outcome`, `status`, `period`, `role`, `title`, etc.). Sem arquivos `*.en.js`: evita duplicar ordem, `featuredOrder`, `ready` e `production` em dois lugares. A Front lê com um helper único (`textoDoItem(item, campo)`), que devolve `item.en?.[campo] ?? item[campo]` quando `document.documentElement.lang` começa com `en`. |
| 23/12 | Script anti-flash do tema (F-09) | A Front escreve o script como arquivo-fonte `assets/js/theme-init.js` (não importado pelo Vite; é a fonte do que vai inline) e me manda o conteúdo final; a Back cola o mesmo conteúdo em `<script>` no `<head>` das 5 páginas (e da `en/` depois), logo após `<meta name="color-scheme">` e antes do primeiro `<link rel="stylesheet">`, com comentário apontando para o arquivo-fonte. Contrato: chave `localStorage` `tema` com valores `light`/`dark`; sem valor salvo, usa `prefers-color-scheme: light` quando o sistema indicar, senão `dark`; o HTML continua com `class="dark-mode"` fixo e o script só troca para `light-mode` quando for o caso; `try/catch` em volta do `localStorage`; no máximo ~12 linhas. |
| 23/12 | Formulário testável sem Worker (F-10/Q-06) | `assets/js/config.js` exporta `CONTACT_ENDPOINT` e `TURNSTILE_SITE_KEY` vazios. O módulo do formulário lê primeiro `window.CONTATO_CONFIG` (`{ endpoint, turnstileSiteKey }`), se existir, e só então as constantes; o QA injeta esse objeto com `page.addInitScript` e intercepta o `POST` com `page.route`. O script do Turnstile só é carregado quando há site key. |
| 23/12 | Porta do Playwright com vários worktrees (Q-02) | `playwright.config.js` fixa a porta 3113 e reaproveita servidor existente fora do CI. Com o preview do worktree da QA escutando nessa porta, a suíte rodada no branch de integração testou o `dist` da QA em silêncio (os testes de SEO falharam com `og:image` WebP, que não existe no build da integração). Verificação refeita com a porta trocada localmente (sem commit): 34 ok. Pedido à QA: porta sobrescrevível por variável de ambiente, teste do sitemap usando a `baseURL` e, de preferência, `reuseExistingServer: false` também fora do CI, para falhar alto em vez de testar o build errado; registrar no checklist. Regra prática até lá: antes de `npm test`, conferir que nada escuta em 3113. |
| 23/12 | Falhas em `tests/tema.spec.js` após F-09 (Q-06) | Apurado com cópias instrumentadas do teste: o toggle funciona; as duas falhas são do teste. (1) `fixarTemaSalvo(page, null)` usa `addInitScript`, que roda de novo no `page.reload()` do próprio teste e apaga o `tema` salvo antes do anti-flash, então "persiste" nunca passa; corrigir limpando uma vez só (contexto novo já nasce vazio). (2) `.first()` do seletor do toggle resolve para o botão da barra, `display: none` abaixo de 1024; usar `filter({ visible: true })`. Correções pedidas à QA. |
| 23/12 | Honeypot do formulário × `toBeHidden` (F-10/Q-06) | A Front esconde o honeypot com `position: absolute; left: -9999px` + `aria-hidden` + `tabindex="-1"`, técnica clássica que bots simples não detectam. Para o Playwright, elemento fora da tela com caixa não vazia é "visible", e `toBeHidden()` falha. Decisão: manter o CSS e ajustar a asserção (wrapper `aria-hidden="true"`, `tabindex="-1"`, caixa fora da viewport). Pedido à QA. |

## Pedidos de arquivo entre sessões

| Data | Pedido | Decisão |
|---|---|---|
| 23/12 | Back cria `assets/css/fonts.css` e o linka no `<head>` antes dos demais CSS; tokens `--font-sans`/`--font-mono` ficam com a Front (podem ir para `tokens.css`, mesmos nomes). | Aprovado; Front avisada. |
| 23/12 | Front entra com `tokens.css` por `@import` em `base.css` (sem mexer no `<head>`). | Aprovado. |
| 23/12 | Back registra `404.html` no `vite.config.js` de forma condicional até o HTML da Front existir. | Aprovado com ressalva: vira entrada fixa na integração. |
| 23/12 | Front entrega texto e URLs do breadcrumb (F-05); Orquestração repassa ao Back para o JSON-LD (B-04). | Combinado. |
| 23/12 | QA quer versionar 39 screenshots (8,5 MB) em `docs/producao-2026-12/qa/screenshots/`. | Negado: ficam na pasta de notas compartilhada; pasta entra no `.gitignore` (QA autorizada a editá-lo). |
| 23/12 | Variantes de imagem para `srcset` (D-06): Back gera `public/images/<nome>-640.webp` e `guilherme-estevam-320.webp`; Front usa em `projects-grid.js` e no hero. | Combinado, nomes fixos. |

## Melhorias propostas

Feitas nesta rodada (além do backlog original):

| Área | Melhoria | Onde |
|---|---|---|
| Performance | Fontes locais, sem Google Fonts; bundle de script de 941 ms para 225 ms; `srcset` nos tiles e avatar; `fetchpriority` na primeira captura dos casos | B-03, F-01, F-05, F-08 |
| A11y | Nome acessível em todo link de imagem; `aria-pressed` nos chips e no toggle; `aria-live` no estado vazio do filtro e nos erros do formulário; contraste AA nos dois temas | F-01, F-04, F-09, F-10, Q-06 |
| UX | Filtro por categoria; breadcrumb e vizinhos nos casos; 404 com rotas úteis; light mode sem flash; link EN/PT | F-04, F-05, F-06, F-09, F-11 |
| Design system | `tokens.css` como fonte única; zero `!important` fora de reduced-motion; zero ID em seletor; `docs/design-system.md` atualizado | F-01, F-02, ab305d1 |
| Qualidade | `npm run check` (build, html-validate, testes do Worker, 85 testes Playwright) e `ci.yml` em PR | Q-02, Q-03, Q-06 |

Precisam do dono do site:

| # | Melhoria | Por quê |
|---|---|---|
| M-1 | Escolher o provedor de e-mail e preencher `CONTACT_ENDPOINT` em `assets/js/config.js` | Liga o formulário (P-2). Sem isso ele fica oculto e só WhatsApp/e-mail aparecem |
| M-2 | Atualizar `images-src/comanda.png` com a captura que gerou a capa atual | Senão o próximo `npm run images` troca a capa (P-1) |
| M-3 | Medir Lighthouse e TBT no site no ar (PageSpeed Insights) depois do deploy | O TBT local não é comparável (tarefa longa fora do site); a baseline no ar era 780 ms |
| M-4 | Aprovar D-16 e D-17 para a próxima rodada (variantes menores das capas em destaque e da galeria) | Ganho de ~180 KiB no mobile; baixa prioridade |
| M-5 | Depoimentos (D-3) e tradução dos casos para `/en/` | Fora desta rodada por decisão; a estrutura `en: {}` dos dados já suporta |

## Relatório final da integração

- **Branch**: `claude/integracao-producao-e6c047`, commit final com tudo integrado: `9d18b7e` (código) mais o commit de documentação seguinte. Inclui D-16, D-17 e D-18 e o `CLAUDE.md` idêntico ao do checkout do dono. Nada foi enviado ao remoto nem a `master`.
- **Sessões**: Front F-01 a F-11 (11 tarefas + 3 correções), Back B-01 a B-10 (+ anti-flash, head e sitemap), QA Q-01 a Q-06 (+ 3 ajustes de teste e Q-04). Todas integradas; nenhuma pendência nas três.
- **Evidências**: antes × depois em `qa/02-integracao.md`; baseline em `qa/01-auditoria.md`; screenshots na pasta de notas compartilhada (`qa/screenshots/baseline` e `integracao`). `npm run check` verde em `3205bfa`: build, html-validate 0, worker 18, Playwright 85 ok / 0 falhas / 0 pulados.
- **Defeitos**: D-01 a D-18 integrados (D-05 com TBT a confirmar no ar).
- **Decisões em aberto**: P-1 e P-2 (acima), M-1 a M-5.
- **Como o dono verifica**: `git checkout claude/integracao-producao-e6c047`, `npm install`, `npm run check`, `npx vite preview` e abrir `/`, `/en/`, `/projetos/nerdola-miner/` e `/404.html` nos dois temas. Para ligar o formulário, preencher `CONTACT_ENDPOINT` e publicar o Worker (`worker/contato/README.md`).
- **Deploy**: merge em `master` publica o site pelo `deploy.yml`. Fica a cargo do dono.

## Diário

- 23/12/2026: branch de integração criado; backlog copiado para o repositório; sessões contatadas.
- 23/12/2026: fechamento. CLAUDE.md com as seções do dono (Back), D-16 e D-17 (Back + Front) e D-18 rel (Front) integrados em `9d18b7e`; `npm run check` verde (85 testes). Rodada fechada; hash enviado à coordenação.
- 23/12/2026: Q-04 entregue (`2c792f9`) e integrado com a documentação da Front (`ab305d1`) em `8ed1b58`. Sem regressão; D-16 e D-17 propostos. Relatório final e melhorias propostas registrados. Branch pronto para a revisão final da coordenação; `docs/handoff.md` escrito.
- 23/12/2026: sitemap com `/en/` (Back, `cb48c97`) e link da capa (Front, `de6054b`) integrados. **`npm run check` totalmente verde no `3205bfa`: 85 testes, 0 falhas, 0 pulados.** Resta o Q-04 (em andamento na QA) e o relatório final.
- 23/12/2026: QA corrigiu os 3 testes (tema e honeypot); integrado em `a673025`. Faltam só o sitemap com a `/en/` (Back) e o aviso no link de imagem (Front) para o check ficar verde.
- 23/12/2026: Front F-09, F-10 e F-11 integradas; shims removidos; entradas do Vite fixas (`9fe5dce`). Todas as tarefas F, B e Q-01 a Q-06 integradas. Playwright 80 ok / 5 falhas com dono (3 ajustes de teste da QA, sitemap do Back, 1 span da Front). Q-04 pedido à QA; Back regenera sitemap/OG; Front ajusta o link de imagem.
- 23/12/2026: Back colou o anti-flash nos 5 heads (`93d1ed8`, integrado em `c4436dc`); Front cola na 404 junto com o toggle.
- 23/12/2026: Front F-04, F-07 e F-08 integradas (merge `08e7264`); `npm run check` verde pela primeira vez na integração. Script anti-flash (F-09) recebido da Front e repassado ao Back para colar nos 6 heads. Faltam F-09 (toggle), F-10, F-11 e a exclusão dos shims.
- 23/12/2026: Back 4a49b46 (head sem shims), QA Q-06 + porta e Front F-05 + correções do lint integrados. `npm run check`: build, lint e worker verdes; Playwright 48 ok / 28 pulados (Q-06) / 1 falha (axe `dlitem`, correção pedida à Front). Faltam F-04, F-07, F-08, F-09, F-10, F-11.
- 23/12/2026: Front F-01, F-02 e F-06 integradas; Back c8f2367 integrado. Playwright 41 ok / 2 pulados / 0 falhas na integração; `lint:html` com 2 erros da Front (`aria-labelledby` no `dl` do hero e `doctype` minúsculo na 404). Pedido da Front repassado ao Back: trocar `custom.css`/`dev-theme.css` por `nav.css`/`layout.css` no head.
- 23/12/2026: QA integrou a dívida de CSS do baseline e os testes de SEO (38 testes). Descoberto que a porta fixa 3113 fazia a suíte testar o build de outro worktree; verificação refeita em porta livre (34 ok, 3 pulados, 1 falha D-04). Back autorizado a commitar o `if` do passo Build no `deploy.yml`. Tudo o que resta depende da Front (F-01, F-02, F-04 a F-11 e os defeitos D-03, D-04, D-10).
- 23/12/2026: Back fechou B-01 a B-10 (B-10 na parte que não depende da Front) e os defeitos D-06/D-10/D-11; QA integrou Q-01, Q-02, Q-03 e Q-05. `npm run check` roda na integração e fica vermelho só por itens da Front (D-04, D-10). Worker publicado pela coordenadora.
- 23/12/2026: F-03 (Front) e B-05 a B-08 (Back) revisadas e integradas; Q-01 recebido (merge aguarda o commit sem screenshots); 15 defeitos da baseline encaminhados.
- 23/12/2026: dono decidiu adiar o provedor de e-mail: formulário entra oculto (`CONTACT_ENDPOINT` vazio); sessões avisadas.
- 23/12/2026: B-04 revisada e integrada; contrato do breadcrumb repassado à Front; Lighthouse parcial do Back registrado.
- 23/12/2026: B-03 revisada e integrada. Infraestrutura Cloudflare do formulário criada pela coordenadora; valores repassados à Front, caso 503 à Front e ao QA.
- 23/12/2026: B-01 e B-02 revisadas e integradas (merge do branch do Back); contrato do Worker aprovado e repassado à Front e ao QA.
- 23/12/2026: decisões do dono do site (D-1 sim, D-2 sim, D-3 não, D-4 sim) e tarefas F-09, F-10, F-11, B-09, B-10, Q-06 repassadas às sessões; backlog atualizado copiado.
- 23/12/2026: as três sessões confirmaram branch e ordem de trabalho. Front: F-03 → F-01 → F-02 → F-06 → F-05 → F-04 → F-07 → F-08. Back: B-01 → B-02 → B-03 → B-04 → B-05 → B-07 → B-08 → B-06. QA: Q-01 → Q-02 → Q-03 → Q-05 → Q-04.
