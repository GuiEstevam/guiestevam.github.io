# Q-01. Auditoria inicial do `master` (baseline)

Data: 23/12/2026. Sessão QA. Commit auditado: `dd373ac` (master), idêntico ao deploy no ar.

## 1. Como foi medido

| Item | Ferramenta | Alvo |
|---|---|---|
| Lighthouse 13.9 (mobile e desktop) | `npx lighthouse`, Chromium do Playwright, `--blocked-url-patterns="*kaspersky-labs.com*"` | `vite preview` local (porta 3113) e site no ar (`https://guiestevam.com.br`) |
| Acessibilidade | axe-core 4.11 via `@axe-core/playwright`, tags WCAG 2.0/2.1 A e AA + best-practice | 5 páginas, preview local |
| Screenshots, overflow-x, console, requisições, links | Playwright 1.66 (Chromium headless) | 5 páginas × 7 larguras (320, 390, 768, 1024, 1280, 1440, 1920) |
| Links internos e externos | `fetch` HEAD, com GET de fallback | 20 internos + 24 externos |
| Validação HTML | html-validate 11.30, preset `recommended` | 5 arquivos-fonte |
| Contraste | regra `color-contrast` do axe + leitura visual dos screenshots | 5 páginas |

Ressalvas de ambiente:

- O antivírus da máquina (Kaspersky) injeta um script de 215 kB em todas as páginas abertas pelo Chromium. A primeira rodada do Lighthouse saiu contaminada (home mobile: performance 51, LCP 5,5 s). Todos os números abaixo são de rodadas com esse domínio bloqueado. Na CI (Ubuntu) isso não acontece.
- No preview local a categoria Best Practices cai para 77 só porque o servidor é `http://` e o beacon do Cloudflare Web Analytics falha por CORS em `localhost`. No site no ar a mesma categoria dá 96. Os dois erros de console encontrados no preview (CORS do `cloudflareinsights.com/cdn-cgi/rum` e o `ERR_FAILED` dele) são o mesmo artefato; não há erro de JavaScript do site em nenhuma página.
- O `vite preview` serve `index.html` para qualquer URL desconhecida (fallback de SPA), então `GET /404.html` responde 200 com a home. O GitHub Pages não faz isso: sem `dist/404.html` ele mostra a página padrão. O teste do Q-02 vai conferir o arquivo em `dist/` e o conteúdo da resposta, não só o status.

## 2. Lighthouse

### 2.1 Site no ar (rede real, `https://guiestevam.com.br`)

| Página | Modo | Perf | A11y | Best Pr. | SEO | FCP | LCP | TBT | CLS | Speed Index |
|---|---|---|---|---|---|---|---|---|---|---|
| Home | mobile | **73** | 99 | 96 | 100 | 1,8 s | **3,1 s** | **780 ms** | 0 | 3,0 s |
| Home | desktop | 94 | 99 | 96 | 100 | 0,6 s | 1,0 s | 150 ms | 0,016 | 1,3 s |
| Nerdola Miner | mobile | 97 | 100 | 96 | 100 | 1,9 s | 2,3 s | 0 ms | 0 | 2,2 s |
| Nerdola Miner | desktop | 99 | 100 | 96 | 100 | 0,6 s | 0,6 s | 0 ms | 0,001 | 0,9 s |

### 2.2 Preview local do build (`vite preview`, porta 3113)

| Página | Modo | Perf | A11y | Best Pr.* | SEO | FCP | LCP | TBT | CLS | Speed Index |
|---|---|---|---|---|---|---|---|---|---|---|
| Home | mobile | 63 | 99 | 77* | 100 | 1,6 s | 3,4 s | 1.800 ms | 0 | 3,3 s |
| Home | desktop | 96 | 99 | 77* | 100 | 0,5 s | 0,9 s | 130 ms | 0,016 | 1,2 s |
| Nerdola Miner | mobile | 98 | 100 | 77* | 100 | 1,6 s | 2,1 s | 60 ms | 0 | 2,1 s |
| Nerdola Miner | desktop | 100 | 100 | 77* | 100 | 0,5 s | 0,5 s | 0 ms | 0,001 | 0,7 s |

\* ver ressalva sobre `http://` e beacon na seção 1.

### 2.3 O que o Lighthouse aponta (home, mobile, site no ar)

| Diagnóstico | Valor | Relacionado a |
|---|---|---|
| CSS do Google Fonts bloqueando render | 833 ms (mobile), 295 ms (desktop) | Backlog #6, B-02 |
| `main-*.css` bloqueando render | 325 ms | B-03 (preload/ordem) |
| Trabalho na thread principal | 3,3 s ("Other" 1,8 s, "Style & Layout" 1,2 s) | TBT 780 ms; ver defeito D-05 |
| Reflow forçado em `main-*.js` | 58 ms em um ponto (`line 0, col 14435`) + 2,8 ms | D-05 |
| Imagens maiores que o exibido | 358 KiB (mobile), 477 KiB (desktop): tiles do carrossel são 1280×796 exibidos a 497×311; avatar 640×640 exibido a 91×91 | D-06 |
| Cache do GitHub Pages | `max-age=600` em todos os assets (435 KiB "economizáveis") | Plataforma; não há o que fazer sem CDN própria |
| HTML sem compressão | 14,8 kB sem gzip, segundo o Lighthouse | A confirmar com `curl -I --compressed` no site no ar |
| CLS desktop 0,016 | `.hero-grid` (troca de fonte) | B-02 resolve ao auto-hospedar com `font-display: swap` + preload |
| Transferência total | Home mobile 562 kB em 24 requisições; Nerdola mobile 285 kB em 15 | |

## 3. Acessibilidade (axe-core)

| Página | Violações | Detalhe |
|---|---|---|
| Home | **2** | `label-content-name-mismatch` (serious, 5 nós) e `landmark-one-main` (moderate) |
| Nerdola Miner | 0 | |
| PontoCorte | 0 | |
| Pequeno Universo | 0 | |
| Frota Segura | 0 | |

Contraste: a regra `color-contrast` (AA) não acusou nenhum elemento em nenhuma página no tema escuro. O axe não avalia texto sobre gradiente ou imagem, então o hero (orbes) e as capas dos cases foram conferidos a olho nos screenshots: legíveis. O tema claro (F-09) ainda não existe e será auditado no Q-04/Q-06.

Nós do `label-content-name-mismatch` (texto visível precisa fazer parte do nome acessível):

1. `a.logo`: texto "Guilherme Estevam", `aria-label="Ir para início"`.
2. `a.case-button` × 3 (Nerdola, PontoCorte, Frota Segura): texto "Ler estudo de caso", `aria-label="Ler o estudo de caso do X"` (o "o" quebra a correspondência).
3. `a.journey-publication` (Trajetória, artigo publicado): texto "Ler artigo", `aria-label` diferente.

## 4. Validação HTML (html-validate, `recommended`)

173 ocorrências nos 5 arquivos, assim distribuídas:

| Regra | Qtde | Avaliação |
|---|---|---|
| `void-style` (`<meta … />`, `<img … />`) | 129 | Estilo, sem efeito no navegador. Desligar a regra na config do projeto. |
| `no-redundant-role` (`role="list"` em `ul`/`ol`) | 41 | Intencional: Safari/VoiceOver perdem a semântica de lista com `list-style: none`. Manter e desligar a regra. |
| `aria-label-misuse` | 2 | **Real.** `index.html:223` `<dl aria-label>` (tolerado) e `index.html:357` `<div class="about-stack" aria-labelledby>`: `div` sem `role` não aceita `aria-labelledby`. Trocar por `<section>` ou `role="region"`. |
| `no-raw-characters` | 1 | **Real.** `index.html:5`: `&` cru no `<title>` ("Laravel & Vue.js"); usar `&amp;`. |

Os estudos de caso só têm ocorrências das duas primeiras regras.

## 5. Responsividade, overflow e navegação

- **Overflow horizontal: nenhum** nas 35 combinações (5 páginas × 7 larguras). `scrollWidth == clientWidth` em todas.
- Menu mobile (390): abre com `aria-expanded="true"`, overlay com `aria-hidden="false"`, link ativo marcado. OK.
- Carrossel "Outros projetos": setas desativam nas pontas; a seta "anterior" nasce `disabled`. OK.
- Full HD (1920): tipografia, cards e espaçamentos escalam (hero preenche o viewport, cases em mosaico 2 colunas, 4 tiles no carrossel). OK.
- `target="_blank"` sem `rel="noopener"`: 0 em 83 links.

## 6. Links

| Grupo | Total | Resultado |
|---|---|---|
| Internos (páginas, imagens dos cases, PDF do currículo, sitemap, robots, favicon, OG) | 24 | Todos 200 |
| Externos | 24 | 23 com 200; LinkedIn responde **999** (bloqueio anti-bot do LinkedIn, esperado; o link está correto) |

Redirecionamentos (sem erro): `wa.me` → `api.whatsapp.com`; `bucka.ntinformatica.inf.br` → `/login`; artigo da SDC → `/pt_BR/article/view/1785`.

## 7. Defeitos priorizados

Severidade: **Alta** bloqueia produção ou afeta todo visitante; **Média** afeta parte dos visitantes ou métricas; **Baixa** cosmético ou dívida.

| ID | Sev. | Página | Largura | Defeito | Como reproduzir | Dono |
|---|---|---|---|---|---|---|
| D-01 | Alta | Todas | todas | **Não existe `404.html`.** Qualquer URL errada no GitHub Pages cai na página padrão do GitHub. | `ls dist/404.html` após `npx vite build`: não existe. No site no ar, abrir `https://guiestevam.com.br/qualquer-coisa`. | F-06 + B-05 |
| D-02 | Alta | Home, casos | mobile | **Google Fonts bloqueia render por ~830 ms** no mobile; LCP da home 3,1 s no ar (meta < 2,0 s). | Lighthouse mobile, "Render blocking requests". | B-02, B-03 |
| D-03 | Média | Home | todas | **Sem landmark `<main>`.** `#main` é `div`; o skip link aponta para ele, mas leitores de tela não encontram a região principal. | axe `landmark-one-main`. | Front (`index.html` body) |
| D-04 | Média | Home | todas | **5 links com nome acessível diferente do texto visível** (logo, 3 botões "Ler estudo de caso", "Ler artigo"). Usuário de comando de voz não consegue dizer o que vê. | axe `label-content-name-mismatch`; ver seção 3. | Front (`index.html`, `projects-grid.js`, `experience.js`) |
| D-05 | Média | Home | mobile | **TBT 780 ms no ar (1,8 s no preview)**: 1,2 s de Style & Layout e reflow forçado em `main-*.js`. Vem da home inteira ser renderizada por JS (cases, carrossel, timeline) com leituras de layout (`scrollWidth`, `offsetTop`, `getBoundingClientRect`) durante a animação `hero-enter`. | Lighthouse mobile, "Main-thread work" e "Forced reflow". | Front (F-08 e revisão de `projects-grid.js:276`, `scroll-animations.js:114-120`, `back-to-top.js:66`) |
| D-06 | Média | Home | todas | **Imagens do carrossel e avatar sem `srcset`**: 1280×796 exibidas a ~500×311 (358 KiB a mais no mobile, 477 KiB no desktop); avatar 640² exibido a 91². | Lighthouse "Improve image delivery". | Back (gerar variantes em `scripts/convert-project-images.py`) + Front (`srcset`/`sizes` em `projects-grid.js` e no `<img>` do hero) |
| D-07 | Média | Home | 1024 | **Sobre: coluna de texto flutua no meio com ~250 px de vazio acima e abaixo** enquanto o painel de stack é alto. | `qa/screenshots/baseline/home-1024.webp`, seção Sobre. | F-03 |
| D-08 | Média | Home | 1024, 1280 | **Contato: botão "voltar ao topo" encosta na lista de canais** (fica ~20 px abaixo da linha "GitHub", alinhado à direita dela). Em headless 1024×768 e 1024×900 não houve sobreposição geométrica, mas com zoom do navegador ou barra de rolagem visível ele cobre o último canal (relatado no site no ar). | `qa/screenshots/baseline/home-1024-contato-viewport.webp`. | F-03 |
| D-09 | Média | Todas | todas | **Zero testes e zero verificação em PR**; `deploy.yml` publica qualquer build que compile. | `.github/workflows/`. | Q-02, Q-03, B-06 |
| D-10 | Baixa | Home | todas | `<div class="about-stack" aria-labelledby>` inválido (`div` sem role) e `&` cru no `<title>`. | html-validate, seção 4. | Front / Back (`<head>`) |
| D-11 | Baixa | Home | todas | `<title>`, `og:title` e `meta description` usam travessão ("Guilherme Estevam — Desenvolvedor…"), que a regra de copy proíbe; aparece na aba e no Google. | `index.html:5,25,35`. | Back (`<head>`) |
| D-12 | Baixa | Nerdola Miner | 320, 390 | A maquete de celular sobrepõe o print desktop e cobre o fim do título "Comece hoje a minerar Bi…". Não quebra nada, mas esconde conteúdo da capa. | `qa/screenshots/baseline/nerdola-miner-320.webp`. | Front (`case-page.css`) |
| D-13 | Baixa | PontoCorte, Nerdola | 768 | Grade de "cinco momentos" fica 3 + 2 com um espaço vazio no fim. | `qa/screenshots/baseline/pontocorte-768.webp`. | Front |
| D-14 | Baixa | CSS | todas | **108 `!important`** (custom.css 78, dev-theme 13, hero 9, projects 3, sections 3, base 1, case-page 1); seletores por ID; `#dark-mode-toggle` morto em `mobile-menu.js:282`. | `grep -c '!important' assets/css/*.css`. | F-01, F-08 |
| D-15 | Baixa | Home | mobile | Avatar e capas usam `fetchpriority="high"` (avatar) mas o LCP mobile é texto do hero; sem `preload` da fonte do título. | Lighthouse "LCP request discovery". | B-02, B-03 |

## 8. Pontos conferidos e OK

Sem overflow-x; sem erro de JS; todos os links externos com `noopener noreferrer` e aviso de nova aba; `sitemap.xml`, `robots.txt`, `og-preview.jpg` (1200×630) e favicon respondendo; JSON-LD `Person` na home; `lang="pt-BR"`; skip link funcional; foco visível no toggle do menu; SEO 100 em todas as medições; A11y 99 a 100.

## 9. Arquivos

- Screenshots (fora do git, por decisão da Orquestração: 8,5 MB de binários não entram no histórico): pasta compartilhada das sessões, `C:\Users\Guilherme\AppData\Local\Claude-Data\claude_pzs8sxrjxfjjc\side-session-notes\local_c4bc5e07-3950-4be9-bbfd-92475635e203\qa\screenshots\baseline\`. Arquivos `<pagina>-<largura>.webp` (página inteira), mais `home-<largura>-contato-viewport.webp` e `home-390-menu-aberto.webp`. Para regerar: `npx vite build`, `npx vite preview --port 3113` e o script de auditoria da sessão QA.
- Relatórios JSON do Lighthouse e do axe ficaram fora do git (pasta temporária da sessão); os números estão nas tabelas acima.

## 10. Dívida de CSS (critérios de aceite do F-01, antes/depois no Q-04)

Contagem feita em 23/12/2026 no `master` (`dd373ac`). `!important` conta ocorrências fora de comentários; `grep -c '!important' assets/css/*.css` dá 108 linhas (2 estão em comentários). "Regras com ID" conta cada bloco cujo seletor usa `#id`.

| Arquivo | `!important` | Regras com ID | IDs usados |
|---|---|---|---|
| about.css | 0 | 0 | |
| base.css | 1 | 0 | |
| case-page.css | 1 | 0 | |
| custom.css | 78 | 16 | `#dark-mode-toggle` 8, `#main` 5, `#main-navigation` 1, `#wrapper` 1 |
| dev-theme.css | 13 | 29 | `#hero` 25, `#main-navigation` 8, `#projetos` 3, `#sobre` 3 |
| hero.css | 9 | 14 | `#hero` 15 |
| icons.css | 0 | 0 | |
| projects.css | 2 | 9 | `#projetos` 9 |
| sections.css | 2 | 4 | `#contato` 3, `#footer` 2 |
| toast.css | 0 | 0 | |
| **Total** | **106** | **72** | 10 IDs distintos: `#hero` 40, `#projetos` 12, `#main-navigation` 9, `#dark-mode-toggle` 8 (elemento não existe), `#contato` 7, `#main` 5, `#footer` 4, `#sobre` 3, `#wrapper` 1, `#header` 1 |

Metas do F-01: `!important` ≤ 5 (cada um comentado) e zero ID em seletor novo.
