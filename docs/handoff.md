# Handoff da rodada de produção (dezembro/2026)

Escrito pela sessão de Orquestração em 23/12/2026. Serve para abrir a próxima sessão
com contexto limpo. O detalhe por tarefa está em
[producao-2026-12/01-status.md](./producao-2026-12/01-status.md).

## Onde está o trabalho

- Branch de integração: `claude/integracao-producao-e6c047`, código final em `9d18b7e`
  (depois só documentação). Worktree em `.claude/worktrees/integracao-producao-e6c047`.
  O `CLAUDE.md` do branch é idêntico ao do checkout do dono.
- Branches de origem, todos já integrados: `claude/front-producao-bee5af`,
  `claude/back-producao-69cfd2`, `claude/qa-producao-98f5e4`.
- Nada foi enviado ao remoto. `master` não foi tocado. O merge em `master` publica o
  site pelo `deploy.yml` e é decisão do dono.

## Estado verificado

- `npm run check` verde em `9d18b7e`: build, html-validate 0 erros, 18 testes do Worker,
  85 testes Playwright (0 falhas, 0 pulados). Com outro worktree ocupando a porta 3113,
  rodar `PORTA_PREVIEW=3123 npm run check`.
- Re-auditoria (Q-04) em `producao-2026-12/qa/02-integracao.md`: home mobile perf
  63 → 71, LCP 3,4 → 2,3 s, transferência 559 → 393 kB; axe 0 violações em 7 páginas
  nos dois temas; sem regressão.

## Decisões tomadas na integração

- `404.html` e `en/index.html` são entradas fixas do Vite (sem `existsSync`).
- Honeypot do formulário fica com `position: absolute` fora da tela; o teste confere
  `aria-hidden`, `tabindex="-1"` e caixa fora da viewport, não `display: none`.
- Link da capa dos cards em destaque tem nome oculto próprio e `tabindex="-1"` (o botão
  ao lado já leva ao mesmo destino); o alt da imagem dentro do link é vazio.
- `data-category` dos cards fica em pt-BR também na `/en/`; só os rótulos mudam.
- Script anti-flash do tema: fonte em `assets/js/theme-init.js`, colado inline no head
  das 6 páginas com comentário indicando a origem.
- Formulário de contato oculto em produção (`CONTACT_ENDPOINT = ''`); testes injetam
  `window.CONTATO_CONFIG`.

## Arquivos principais alterados

- Novos: `assets/css/tokens.css`, `nav.css`, `layout.css`, `not-found.css`;
  `assets/js/navigation.js`, `theme-init.js`, `config.js`, `contact-form.js`,
  `utils/i18n.js`; `404.html`; `en/index.html`; `worker/contato/`; `tests/` (11 specs
  e `apoio/`); `playwright.config.js`; `.github/workflows/ci.yml`;
  `scripts/build-fonts.py`, `build-og-images.py`, `build-sitemap.py`.
- Removidos: `scroll-animations.js`, `custom.css`, `dev-theme.css`, Google Fonts.
- Reescritos: `index.html` (head, `<main>`, filtros, formulário, link EN), os 4 casos
  (head, breadcrumb, vizinhos, impressão), `projects-grid.js`, `experience.js`,
  `darkmode.js`, `back-to-top.js`, `mobile-menu.js`, `base.css`, `sections.css`,
  `case-page.css`, `vite.config.js`, `deploy.yml`, `README.md`, `.cursor/rules/`,
  `docs/design-system.md`.

## Pendências

Do dono do site:

1. P-2 / M-1: provedor de e-mail do Worker e `CONTACT_ENDPOINT` em `assets/js/config.js`.
2. P-1 / M-2: atualizar `images-src/comanda.png` antes de rodar `npm run images`.
3. M-3: Lighthouse no ar (PageSpeed Insights) depois do deploy; TBT local não é
   comparável. Nesta máquina o Kaspersky injeta script nas medições.
4. Revisar o branch, mesclar em `master` e acompanhar o deploy.

Feitos no fechamento (23/12): D-16 (`srcset` nas capas em destaque), D-17 (variantes
640 e `srcset` nas galerias; PontoCorte usa prints de 600 px, sem variante) e D-18
(`rel="noopener noreferrer"` nos 14 links externos dos casos).

Próxima rodada (baixa prioridade, aprovadas pelo dono antes):

- M-5: depoimentos (D-3) e casos em inglês; os dados já têm o objeto `en`.
- Variante de 960 px para as capas em destaque, se quiser poupar a 1280 em 768 e 1920.

Da QA, se voltar: comparativos lado a lado dos screenshots (pasta de notas
compartilhada, `qa/screenshots/`).

## Como retomar

No checkout do dono, com o branch de integração mesclado:

```powershell
claude --agent orquestrador
```

Os subagentes `orquestrador`, `front`, `back` e `qa` ficam em `.claude/agents/` no
checkout do dono, fora deste branch. O `CLAUDE.md` traz as regras de economia de
contexto (uma sessão por sprint, `docs/handoff.md` ao validar, `/clear`).

## Infraestrutura já criada (conta Cloudflare do dono)

Registrado a partir do relato da sessão de coordenação em 23/12/2026.

- **Worker `contato-portfolio`** em `https://contato-portfolio.guiestevam.workers.dev`,
  publicado pela API a partir de `worker/contato/src/index.js` (commit `0575fb8`).
  Binding de rate limit 5 por minuto por IP; vars `AMBIENTE`, `EMAIL_DESTINO`,
  `EMAIL_REMETENTE`, `ORIGENS_EXTRA`; secret `TURNSTILE_SECRET_KEY`. Responde 503 em
  envio real até haver provedor de e-mail.
- **Turnstile**: site key `0x4AAAAAAG9nvg2IKWzyUgEB`, domínios `guiestevam.com.br`,
  `www` e `localhost`. Já preenchida em `assets/js/config.js`.
- **Para ligar o e-mail** (P-2 / M-1), uma das duas:
  1. Resend: o dono cola `RESEND_API_KEY` como secret no painel do Worker e troca
     `EMAIL_REMETENTE` para `Portfólio <onboarding@resend.dev>`.
  2. Migrar o DNS para a Cloudflare e ativar `send_email` no `wrangler.jsonc`.
  Depois, preencher `CONTACT_ENDPOINT` em `assets/js/config.js` com a URL do Worker.

## Como verificar

```powershell
git checkout claude/integracao-producao-e6c047
```

```powershell
npm install
```

```powershell
npm run check
```

```powershell
npx vite preview
```

Abrir `/`, `/en/`, `/projetos/nerdola-miner/` e `/404.html` nos dois temas, em 390,
768, 1024 e 1440 px.
