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
| F-01 | Design system consolidado (`tokens.css`, migração, `!important` ≤ 5, sem ID) | pendente | Base: 108 `!important` hoje (78 em `custom.css`) |
| F-02 | `docs/design-system.md` | pendente | |
| F-03 | Correções visuais (Contato 1024, Sobre, hero sem `style=""`) | em andamento | |
| F-04 | Filtro em "Outros projetos" | pendente | |
| F-05 | Navegação entre estudos de caso + breadcrumb visual | pendente | JSON-LD do breadcrumb é do Back (B-04) |
| F-06 | `404.html` | pendente | Back registra no `vite.config.js` (B-05) |
| F-07 | Folha de impressão | pendente | |
| F-08 | Simplificar `back-to-top.js`; `scroll-animations.js` → `navigation.js` | pendente | |
| F-09 | Light mode | bloqueado | Aguarda D-2 |

## Back

| ID | Tarefa | Estado | Observações |
|---|---|---|---|
| B-01 | Reescrever `rules.mdc` + `CLAUDE.md` | em andamento | |
| B-02 | Fontes auto-hospedadas | pendente | |
| B-03 | Performance de entrega | pendente | Lighthouse antes/depois com o QA |
| B-04 | SEO dos casos (JSON-LD, OG JPG, sitemap `lastmod`) | pendente | |
| B-05 | `404.html` no build | pendente | Depende do HTML do Front (F-06) |
| B-06 | Deploy e CI (`check` no `deploy.yml`, README) | pendente | Depende do `npm run check` (Q-02) |
| B-07 | Dados (`projects.js`) | pendente | |
| B-08 | Scripts (`requirements.txt`, docstrings) | pendente | Atalhos em `package.json` via QA |

## QA

| ID | Tarefa | Estado | Observações |
|---|---|---|---|
| Q-01 | Auditoria inicial do `master` | em andamento | Preview do QA na porta 3113 (não 3103) |
| Q-02 | Testes Playwright + `npm run check` | pendente | |
| Q-03 | `ci.yml` | pendente | |
| Q-04 | Re-auditoria do branch de integração | pendente | Só quando Front e Back estiverem integrados |
| Q-05 | Checklist de produção | pendente | |

## Integração

| Branch | Revisão | Merge | `npm run check` | Build | Visual (390/1024/1440/1920) |
|---|---|---|---|---|---|
| Front | | | | | |
| Back | | | | | |
| QA | | | | | |

## Decisões em aberto (dono do site)

| # | Decisão | Estado |
|---|---|---|
| D-1 | Formulário de contato | aguardando |
| D-2 | Light/dark | aguardando (bloqueia F-09) |
| D-3 | Depoimentos | aguardando |
| D-4 | Versão em inglês | aguardando |

## Pedidos de arquivo entre sessões

| Data | Pedido | Decisão |
|---|---|---|
| 23/12 | Back cria `assets/css/fonts.css` e o linka no `<head>` antes dos demais CSS; tokens `--font-sans`/`--font-mono` ficam com a Front (podem ir para `tokens.css`, mesmos nomes). | Aprovado; Front avisada. |
| 23/12 | Front entra com `tokens.css` por `@import` em `base.css` (sem mexer no `<head>`). | Aprovado. |
| 23/12 | Back registra `404.html` no `vite.config.js` de forma condicional até o HTML da Front existir. | Aprovado com ressalva: vira entrada fixa na integração. |
| 23/12 | Front entrega texto e URLs do breadcrumb (F-05); Orquestração repassa ao Back para o JSON-LD (B-04). | Combinado. |

## Melhorias propostas

Preenchido ao fim da integração (feito × precisa do dono do site).

## Diário

- 23/12/2026: branch de integração criado; backlog copiado para o repositório; sessões contatadas.
- 23/12/2026: as três sessões confirmaram branch e ordem de trabalho. Front: F-03 → F-01 → F-02 → F-06 → F-05 → F-04 → F-07 → F-08. Back: B-01 → B-02 → B-03 → B-04 → B-05 → B-07 → B-08 → B-06. QA: Q-01 → Q-02 → Q-03 → Q-05 → Q-04.
