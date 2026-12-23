# Portfólio guiestevam.com.br — análise técnica e backlog de produção

Data: 23/12/2026. Autor: sessão coordenadora (Claude, papel de scrum master).
Este arquivo é a fonte única de verdade para as sessões Front, Back, QA e Orquestração.
Caminho absoluto: `C:\Cursor\guiestevam.github.io\docs\producao-2026-12\00-analise-e-backlog.md`

---

## 1. Situação atual (auditada)

- **Stack real:** HTML + CSS puro + JS ES6 (módulos), Vite 5, Font Awesome local (subset), GitHub Pages via Actions. **Não existe backend, SASS, Ionicons, Vue nem chamada à API do GitHub.** O arquivo `.cursor/rules/rules.mdc` ainda cita tudo isso: está desatualizado e precisa ser reescrito (tarefa B-01).
- **Build:** `npx vite build` passa (28 módulos, CSS 74 kB / JS 31 kB gzip 10 kB). O deploy no ar (hashes `main-BdglXVYB.css` / `main-ytx5Mrsm.js`) é idêntico ao build local do `master` (`dd373ac`).
- **Páginas:** home (`index.html`) + 4 estudos de caso em `projetos/<slug>/index.html`. Dados em `assets/js/data/*.js`.
- **Working tree:** limpo, exceto `docs/` e `.claude/` não rastreados.
- **Ferramentas Python disponíveis na máquina:** Python 3.12, Pillow 12.3, fontTools.

### Problemas encontrados

| # | Severidade | Onde | Problema |
|---|---|---|---|
| 1 | Alta | `public/` | **Não existe `404.html`.** GitHub Pages mostra a página padrão feia e fora da marca em qualquer URL errada. |
| 2 | Alta | `.cursor/rules/rules.mdc` | Regras citam SASS, Ionicons, GitHub API, Vue, `main.js`, `github.js`: nada disso existe. Agentes e editores seguem regras erradas. Não há `CLAUDE.md`. |
| 3 | Média | `assets/css/custom.css` | **78 `!important`** (regra do projeto proíbe), tokens de light mode em `:root` duplicando os de `dev-theme.css`, aliases "deprecar gradualmente" (`--bg-white`, `--text-dark`…), regras mortas (`#dark-mode-toggle`, `skeleton-pulse`, `.technology-card`). |
| 4 | Média | `assets/css/*.css` | Seletores por ID para estilo (`#hero` 32×, `#projetos`, `#main-navigation`, `#main`, `#contato`, `#footer`): regra do projeto proíbe. Tokens espalhados entre `custom.css`, `dev-theme.css` e `case-page.css`. |
| 5 | Média | `assets/js/mobile-menu.js:282` | Referência a `#dark-mode-toggle`, que não existe no HTML. |
| 6 | Média | `index.html` head | Google Fonts externo (2 famílias, 8 pesos) bloqueia render; sem `preload` do CSS crítico nem da fonte. Oportunidade clara de LCP. |
| 7 | Média | Estudos de caso | Sem `BreadcrumbList`/`CreativeWork` em JSON-LD; `og:image` em WebP (LinkedIn/WhatsApp preferem JPG 1200×630); sitemap sem `lastmod`. |
| 8 | Média | Home a 1024px | **Contato:** lista de canais colide com o botão "voltar ao topo" (visto no site no ar). **Sobre:** coluna de texto termina com vazio abaixo enquanto o painel de stack é alto (o dono do site já pediu que a coluna preencha o espaço). |
| 9 | Média | Projeto inteiro | **Zero testes automatizados e zero verificação no CI.** `deploy.yml` só faz build e publica; nada roda em pull request. |
| 10 | Baixa | `index.html` | 9 atributos `style="--enter-delay: …"` no hero (permitido "quando necessário", mas dá para virar classes `hero-enter--1…`). |
| 11 | Baixa | Regras de dark mode | Regra pede `prefers-color-scheme`, mas o tema é dark fixo (`darkmode.js` só adiciona a classe). Tokens light existem sem uso. Decisão pendente do dono do site (ver seção 5). |
| 12 | Baixa | `assets/js/back-to-top.js` | 298 linhas com retry de init, try/catch em volta de tudo e `console.warn`: simplificar. |
| 13 | Baixa | `assets/js/scroll-animations.js` | Nome não corresponde mais ao conteúdo (hoje é navegação/scroll). Renomear para `navigation.js` e ajustar o import em `app.js`. |

### Pontos fortes (manter)

Hero com ficha objetiva, mosaico de projetos (Nerdola em destaque), estudos de caso com antes/depois e bastidores, timeline da trajetória, copy direta em pt-BR, acessibilidade básica boa (skip link, aria, foco, `visually-hidden`), imagens WebP com dimensões, Web Analytics sem cookies.

---

## 2. Concorrência e tendências (resumo da pesquisa de 23/12/2026)

Fontes: guias Wix/Platzi/TabNews (BR), dev.to, Scrimba, Fueler, Elementor, Twine, Contra, Webflow.

O que os melhores portfólios de dev/freelancer fazem e o site já faz: domínio próprio, poucos projetos com estudo de caso (problema → decisões → resultado), link para site no ar, mobile primeiro, CTA claro.

O que eles fazem e aqui falta ou está fraco:

1. **Prova social com especificidade** (depoimento curto de cliente citando um resultado). Exige frases reais dos clientes. Decisão do dono do site.
2. **Caminho de contato sem atrito**: formulário curto além do WhatsApp/e-mail. Hoje só há links externos. Decisão do dono do site (precisa de um endpoint).
3. **Navegação entre estudos de caso** (próximo/anterior, breadcrumb) e volta rápida para a lista.
4. **Filtro dos "Outros projetos"** por tipo (E-commerce, Operação, Institucional, Acadêmico) quando a lista passa de 6 itens.
5. **Página 404 com personalidade** e links de saída.
6. **Imagens Open Graph por página** (prévia bonita ao compartilhar um estudo de caso no LinkedIn/WhatsApp).
7. **Velocidade**: fontes auto-hospedadas, preload do LCP, sem CSS bloqueante de terceiros.
8. **Alternância light/dark** respeitando `prefers-color-scheme` (decisão do dono do site).
9. **Versão em inglês**: comum em portfólios que miram vagas internacionais. Decisão do dono do site; recomendação: não agora.
10. **Processo de trabalho** ("como funciona contratar"): conversa → proposta → desenvolvimento → publicação → suporte. Reforça confiança para cliente PJ sem dizer "PJ". Vale como proposta de melhoria, mas o dono aprova o visual antes de entrar.

---

## 3. Regras obrigatórias para todas as sessões

1. Ler `.cursor/rules/rules.mdc`, `responsive-layout.mdc` e `section-composition.mdc` **sabendo que a parte de stack está errada** (não há SASS, Ionicons, Vue, API do GitHub). As regras de CSS/JS/a11y/responsividade/commits valem.
2. **Idioma:** pt-BR em código (nomes descritivos), comentários, commits e documentos. Sem travessão (—) em copy visível.
3. **Copy visível:** frases curtas e diretas; cada informação em um lugar só; sem "CLT/PJ"; sem repetir "em produção" fora do hero; cards com uma frase. O dono do site rejeita layouts "secos" só com filetes e rejeita faixa colorida na borda esquerda de callouts ("padrão de IA").
4. **CSS:** arquivos em `assets/css/`, mobile-first com `min-width`, tokens/`clamp` em vez de números mágicos, sem `!important` novo, sem ID em seletor novo, dark mode pelos tokens. Breakpoints: 320, 390, 768, 1024, 1280, 1440, **1920** (em FHD escalar tipografia e espaçamento, não só `max-width`).
5. **JS:** ES6 módulos, `const`/`let`, sem `alert/confirm/prompt`, notificações só com `window.showToast()`. Novos arquivos: conferir se precisam entrar no `vite.config.js` e importar em `app.js`.
6. **Links externos:** `target="_blank" rel="noopener noreferrer"` + aviso "(abre em nova aba)" para leitor de tela (já há o padrão `externalLink()` em `projects-grid.js`).
7. **Ícones:** só Font Awesome local. Depois de usar um ícone novo rodar `python scripts/build-icons.py` (recorta o subset em `assets/fonts/`).
8. **Git:** cada sessão trabalha **no seu próprio worktree e branch**. Commits pequenos com Conventional Commits em pt-BR (`feat:`, `fix:`, `refactor:`, `style:`, `docs:`, `test:`, `chore:`), `git add` por arquivo (nunca `git add .`). **Ninguém faz push, ninguém mexe em `master`.** A sessão de Orquestração integra os branches num branch `integracao/producao`; só o dono do site decide o merge em `master` (que dispara o deploy).
9. **Dev server e build:** o dono do site pode estar com `npm run dev` na porta 3000 no checkout principal. Em cada worktree: `npm install`, depois `npx vite --port <porta da sessão>` e `npx vite build` (o `dist/` do worktree é ignorado pelo git). Portas: Front 3101, Back 3102, QA 3103, Orquestração 3104.
10. **Não inventar dados** (números de clientes, depoimentos, resultados). O que precisar de dado real vira pergunta para a Orquestração, que repassa à sessão coordenadora.
11. **Propriedade de arquivos (evita conflito de merge):** ver seção 4. Quem precisar mexer em arquivo de outra sessão pede à Orquestração.

---

## 4. Divisão de trabalho e propriedade de arquivos

### FRONT (branch `front/producao`, worktree próprio)
**Dona de:** `assets/css/**` (exceto `fonts.css`), `assets/js/*.js` de interface (`projects-grid.js`, `scroll-animations.js`→`navigation.js`, `mobile-menu.js`, `back-to-top.js`, `experience.js`, `toast.js`, `app.js`), `index.html` **somente dentro de `<body>`**, `projetos/*/index.html` **somente dentro de `<body>`**, `docs/design-system.md` (novo).

| ID | Tarefa | Critério de aceite |
|---|---|---|
| F-01 | **Design system consolidado:** criar `assets/css/tokens.css` com tokens semânticos (cor, superfície, borda, texto, acento, espaçamento, escala tipográfica com `clamp`, raio, sombra, movimento, z-index). Migrar `custom.css`/`dev-theme.css`/`case-page.css`/`hero.css`/`projects.css`/`sections.css`/`about.css` para usar só esses tokens. Remover aliases legados e CSS morto (`#dark-mode-toggle`, `skeleton-pulse`, `.technology-card`, tokens light duplicados em `custom.css`). Reduzir `!important` ao mínimo (meta: ≤ 5 no total, cada um comentado). Trocar seletores por ID por classes. | Visual idêntico ao atual (comparar screenshots antes/depois em 390/768/1024/1440/1920). `grep -c '!important'` ≤ 5. Zero ID em seletor novo. Build passa. |
| F-02 | **Documentar o design system** em `docs/design-system.md`: tokens, tipografia, espaçamento, componentes (botões, chips, cards, timeline, toast, nav), estados (hover/focus/disabled), dark/light, breakpoints, regras de copy. | Documento que um dev novo consegue seguir sem perguntar. |
| F-03 | **Correções visuais:** Contato a 1024px (canais × botão voltar ao topo), Sobre (coluna de texto preenchendo a altura do painel de stack sem alongar a seção), hero sem `style=""` inline (classes de delay). Validar 320/390/768/1024/1280/1440/1920. | Sem sobreposição; sem overflow-x; FHD escalado. |
| F-04 | **Filtro em "Outros projetos":** chips (Todos, E-commerce, Operação, Institucional, Acadêmico) acima do carrossel, filtrando `OTHER_PROJECTS` por `category` (mapear TCC/Extensão/Open source → Acadêmico). Acessível (`role="group"`, `aria-pressed`), sem JS inline, estado vazio com texto. | Filtro funciona com teclado; carrossel recalcula setas após filtrar. |
| F-05 | **Navegação entre estudos de caso:** no fim de cada página de caso, bloco "Próximo estudo de caso" (e anterior) com capa e uma frase, e breadcrumb visual no topo (Início › Projetos › Nome). Ordem: Nerdola → PontoCorte → Frota Segura → Pequeno Universo. | Links corretos nas 4 páginas; breadcrumb também em JSON-LD (coordenar com Back, que escreve o JSON-LD no `<head>`). |
| F-06 | **Página `404.html`** (arquivo novo na raiz; Back registra no `vite.config.js`): título "Página não encontrada", uma frase, links para Início, Projetos e Contato, mesmo tema da home. | Renderiza no build em `dist/404.html`. |
| F-07 | **Folha de impressão** (`@media print`) para home e casos: esconder nav/CTAs/orbs, fundo claro, links com URL ao lado. | `Ctrl+P` da home gera 2 a 3 páginas legíveis. |
| F-08 | **Simplificar `back-to-top.js`** (remover retry de init, `console.warn`, try/catch desnecessários) e renomear `scroll-animations.js` → `navigation.js`. | Comportamento igual; arquivo < 120 linhas. |
| F-09 | **Light mode (SÓ se o dono do site aprovar; a Orquestração avisa):** toggle na nav, `prefers-color-scheme` como padrão, persistência em `localStorage`, sem flash (script mínimo antes do CSS, único `<script>` inline permitido, com comentário). | Contraste AA nos dois temas em todas as seções. |

### BACK (branch `back/producao`, worktree próprio)
Não há servidor. "Back" aqui é **build, deploy, SEO, performance de entrega, dados e scripts.**
**Dona de:** `vite.config.js`, `.github/workflows/deploy.yml`, `public/**` (menos imagens de projeto), `scripts/**`, `assets/fonts/**` + `assets/css/fonts.css` (novo), `<head>` de `index.html` e de `projetos/*/index.html`, `assets/js/data/**`, `.cursor/rules/**`, `CLAUDE.md` (novo), `README.md`.

| ID | Tarefa | Critério de aceite |
|---|---|---|
| B-01 | **Reescrever `.cursor/rules/rules.mdc`** para a stack real e criar `CLAUDE.md` curto (como rodar, estrutura, regras críticas, link para o design system e para este backlog). Remover o que não existe (SASS, Ionicons, GitHub API, Vue, `github.js`, `main.js`). Manter as regras de toast, CSS/JS externo, pt-BR, commits, responsividade. | Nenhuma referência a tecnologia inexistente. |
| B-02 | **Fontes auto-hospedadas:** baixar Plus Jakarta Sans (400, 500, 600, 700, 800 + 400 itálico) e JetBrains Mono (400, 500, 600) em WOFF2 subset latin, em `assets/fonts/`; `assets/css/fonts.css` com `@font-face` + `font-display: swap`; `<link rel="preload">` da fonte do título; remover Google Fonts e os `preconnect`. Registrar o script de download/subset em `scripts/` (Python + fontTools, já instalado). | Zero requisição a `fonts.googleapis.com`/`gstatic`. Visual igual. Licença OFL copiada junto. |
| B-03 | **Performance de entrega:** `preload` da foto do hero (`fetchpriority` já existe), `modulepreload` conferido, `<meta name="theme-color">` ok, verificar ordem de CSS no build, `vite.config.js` com `build.target` moderno e `cssCodeSplit` adequado às 5+1 páginas. Medir com Lighthouse antes/depois (QA ajuda). | LCP home < 2,0 s em mobile simulado; sem CSS externo bloqueante. |
| B-04 | **SEO dos estudos de caso:** JSON-LD `BreadcrumbList` + `CreativeWork`/`Article` (autor Person) em cada caso; `og:image` JPG 1200×630 gerado por script (`scripts/build-og-images.py`, Pillow) a partir da capa de cada projeto com o nome e uma frase; `sitemap.xml` com `lastmod` (gerado no build ou por script a partir do git). `og:image` da home também regenerada pelo mesmo script. | Validar com o Rich Results Test e com um validador de OG (QA). |
| B-05 | **`404.html` no build:** registrar `404.html` (Front escreve o HTML) como entrada no `vite.config.js`; conferir que `dist/404.html` sai na raiz. | `dist/404.html` existe após build. |
| B-06 | **Deploy e CI:** manter `deploy.yml`; garantir que o job de build falha se o `npm run check` (QA cria) falhar; usar `concurrency` já existente; adicionar `workflow_dispatch` já existe. Documentar no README como rodar tudo (dev, build, check, scripts Python, requisitos). | Push em `master` sem build quebrado nunca publica. |
| B-07 | **Dados:** revisar `assets/js/data/projects.js` (campos não usados como `highlights`/`highlightIcons`/`stats` em casos que não os exibem: documentar ou remover), `updatedAt` coerentes, `countLiveProjects` com comentário dos critérios. Nada de inventar dados. | Catálogo limpo e comentado; número do hero continua 8. |
| B-08 | **Scripts:** `scripts/*.py` com docstring, `requirements.txt` (Pillow, fontTools) e atalhos em `package.json` **via QA** (ex.: `npm run icons`, `npm run images`, `npm run og`). | README cobre cada script. |

### QA (branch `qa/producao`, worktree próprio)
**Dona de:** `tests/**`, `playwright.config.js`, `.github/workflows/ci.yml` (novo), `package.json` e `package-lock.json` (única sessão que adiciona dependências e scripts), `docs/producao-2026-12/qa/**` (relatórios).

| ID | Tarefa | Critério de aceite |
|---|---|---|
| Q-01 | **Auditoria inicial do `master`** (antes de qualquer merge): Lighthouse (mobile e desktop) da home e de 1 caso, axe-core em todas as páginas, screenshots em 320/390/768/1024/1280/1440/1920, checagem de links (internos e externos), validação HTML, contraste. Relatório em `docs/producao-2026-12/qa/01-baseline.md` com números. | Relatório com tabela de métricas e lista de defeitos priorizada, enviada à Orquestração. |
| Q-02 | **Testes automatizados com Playwright** (`@playwright/test`, só Chromium): home e 4 casos carregam sem erro de console; nav âncora e menu mobile funcionam; carrossel e (depois) filtro; links externos com `rel="noopener"`; `404.html` no preview do build; sem overflow-x nos 7 breakpoints; axe sem violações sérias. Scripts: `npm run test`, `npm run check` (= build + test). | `npm run check` verde no worktree. |
| Q-03 | **`ci.yml`:** roda `npm ci`, `npm run check` em pull request e push em branches que não são `master`. Cache do Playwright. | Workflow válido (`actionlint` ou revisão). |
| Q-04 | **Re-auditoria do branch `integracao/producao`** quando a Orquestração pedir: mesmos testes do Q-01, comparação antes/depois, regressões visuais (screenshots lado a lado), lista do que ainda falha. Relatório `docs/producao-2026-12/qa/02-integracao.md`. | Relatório comparativo enviado à Orquestração. |
| Q-05 | **Checklist de produção** em `docs/producao-2026-12/qa/03-checklist-producao.md`: o que conferir antes de cada deploy (build, check, Lighthouse, OG, sitemap, 404). | Checklist usável pelo dono do site. |

### ORQUESTRAÇÃO (branch `integracao/producao`, worktree próprio)
**Dona de:** o branch de integração e de `docs/producao-2026-12/01-status.md` (status vivo).

1. Ler este arquivo, as regras e o código. Montar `01-status.md` com a tabela de tarefas por sessão e estado.
2. Acompanhar Front, Back e QA por mensagem (`SendMessage`): cobrar relatórios curtos a cada entrega, responder dúvidas, decidir conflitos de arquivo, repassar à sessão coordenadora apenas o que precisar de decisão do dono do site.
3. Quando um branch estiver pronto: fazer **revisão de código** contra as regras (seção 3) e os critérios de aceite; devolver com lista objetiva de correções se algo falhar.
4. Integrar em `integracao/producao` (merge dos três branches, resolver conflitos), rodar `npm install`, `npm run check`, build, abrir o preview na porta 3104 e conferir visualmente. Pedir a re-auditoria ao QA (Q-04).
5. Propor melhorias com justificativa (UX, copy, design system, performance), separando "faço agora" de "precisa do dono do site".
6. Relatório final para a sessão coordenadora: o que foi feito, evidências (métricas antes/depois, screenshots), o que ficou pendente e as decisões em aberto. **Nunca fazer push nem merge em `master`.**

---

## 5. Decisões do dono do site (respondidas em 23/12/2026)

| # | Decisão | Resposta | Consequência |
|---|---|---|---|
| D-1 | Formulário de contato | **Sim**, com Cloudflare Worker + Turnstile | Tarefas F-10 (interface) e B-09 (Worker) abaixo. O dono do site cria o Worker/Turnstile na conta dele e cola as chaves; a Back deixa tudo pronto e documentado. |
| D-2 | Alternância light/dark | **Sim**, toggle na nav, dark como padrão | F-09 liberada. |
| D-3 | Depoimentos | **Ainda não** | Fora desta rodada. Não criar componente. |
| D-4 | Versão em inglês | **Sim**, home em `/en/` | Tarefas F-11, B-10 e Q-06 abaixo. Entra por último, depois de tudo o mais integrado. Estudos de caso continuam só em pt-BR. |

### Tarefas adicionais decorrentes das decisões

| ID | Sessão | Tarefa | Critério de aceite |
|---|---|---|---|
| F-09 | Front | Light mode (liberada): toggle sol/lua na nav (desktop e menu mobile), `prefers-color-scheme` como padrão quando não houver escolha salva, **dark como padrão** quando o sistema não indicar nada, persistência em `localStorage`, sem flash (único `<script>` inline permitido, no `<head>`, mínimo e comentado; a Back insere o script no `<head>`, a Front escreve o conteúdo e manda à Orquestração). Revisar contraste AA de todas as seções e dos 4 casos nos dois temas. | Toggle acessível (`aria-pressed`, rótulo), sem flash ao recarregar, contraste AA nos dois temas (QA confere com axe). |
| F-10 | Front | **Formulário de contato** na seção Contato (nome, e-mail, mensagem, honeypot, widget Turnstile): validação client-side com mensagens em pt-BR, botão desabilitado durante envio, `window.showToast` para sucesso/erro, `aria-live` para erros, sem `alert`. Envia `POST` JSON para a URL do Worker definida em um único lugar (`assets/js/config.js`, exportando `CONTACT_ENDPOINT` e `TURNSTILE_SITE_KEY`, com valores vazios e comentário de onde pegar). Se a URL estiver vazia, o formulário fica oculto e só aparecem WhatsApp/e-mail (não quebrar o site antes do Worker existir). | Fluxo completo testável contra o Worker em `wrangler dev`; estados loading/sucesso/erro; acessível por teclado. |
| F-11 | Front | **Home em inglês** `en/index.html` (`lang="en"`): mesma estrutura e CSS da home, copy traduzida com naturalidade (não literal), link "PT" / "EN" discreto na nav das duas versões, links para os estudos de caso com aviso "(in Portuguese)". A renderização via JS (projetos, trajetória) deve usar os textos em inglês do catálogo (ver B-10). Entra **por último**. | Página completa, sem texto em português fora dos nomes próprios; mesma nota de acessibilidade da home. |
| B-09 | Back | **Worker de contato** em `worker/contato/` (`wrangler.jsonc`, `src/index.js`): recebe JSON, valida campos, verifica Turnstile no servidor (`siteverify`), limita taxa por IP (KV ou Rate Limiting binding), envia e-mail para o dono do site (Cloudflare Email Sending ou outro serviço gratuito; justificar a escolha) e responde JSON com CORS restrito a `https://guiestevam.com.br`. Segredos só em `wrangler secret`. `README` do worker com passo a passo de deploy e de criação do Turnstile. **Não fazer deploy** na conta do dono: ele faz. | `wrangler dev` funciona localmente com variáveis de teste; testes de validação; nada de segredo no repositório. |
| B-10 | Back | **Suporte a inglês nos dados e no head:** campos `en` (ou estrutura equivalente, decidir com a Front via Orquestração) em `projects.js`, `experience.js`, `education.js` para nome/tagline/summary/descrição/períodos; `<head>` de `en/index.html` (meta, OG, JSON-LD em inglês), `hreflang` pt-BR/en/x-default nas duas homes, `en/` no `sitemap.xml`, entrada `en` no `vite.config.js`. Entra por último, junto com F-11. | `npx vite build` gera `dist/en/index.html`; hreflang válido. |
| Q-06 | QA | Testes para: toggle de tema (persistência e ausência de flash), formulário (validação, estados, mock do endpoint), `en/index.html` (carrega, sem console error, hreflang presente), contraste nos dois temas. | Incluídos em `npm run check`. |
