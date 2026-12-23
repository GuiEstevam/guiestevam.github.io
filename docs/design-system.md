# Design system do portfólio

Referência rápida do que já existe no CSS. Antes de criar um estilo novo, procure aqui. Fonte única dos valores: `assets/css/tokens.css`. Os outros arquivos só consomem tokens.

## Arquivos

| Arquivo | O que contém |
| --- | --- |
| `tokens.css` | Variáveis globais: fontes, tipo, espaço, raios, movimento, z-index, cores dos dois temas. |
| `base.css` | Reset, `html`/`body`, links, foco, `.visually-hidden`, `.skip-link`, `.logo-mark`, regra global de `prefers-reduced-motion`. Importa `tokens.css` e `icons.css`. |
| `nav.css` | Barra fixa `.site-nav`, logo, drawer mobile `.nav-menu`, `.nav-overlay`, `.menu-toggle`. |
| `layout.css` | `.site-main`, `.full-viewport-section`, `.section-content`, `.section-header`, `.section-title`, `.section-subtitle`, `.back-to-top-button`. |
| `hero.css` | Seção de abertura `.hero` e animação de entrada. |
| `projects.css` | Cards de estudo de caso `.case` e carrossel `.project-tile`. |
| `sections.css` | Trajetória `.journey-*`, Contato `.contact-*`, rodapé `.site-footer`, `.page-label`. |
| `about.css` | Seção Sobre: `.about-grid`, `.about-trait`, `.about-stack`. |
| `toast.css` | Avisos `.toast` criados por `toast.js`. |
| `case-page.css` | Páginas de estudo de caso (`.cp-*`). Importa só `base.css`. |
| `fonts.css` | `@font-face` das fontes locais (Plus Jakarta Sans e JetBrains Mono). Primeiro link do `<head>`. |
| `not-found.css` | Página 404 (`.nf-*`). Importa só `base.css`. |

Ordem no `<head>` da home: `fonts`, `base`, `toast`, `nav`, `layout`, `hero`, `projects`, `sections`, `about`.

## Regras gerais

- Mobile-first: estilos base para 320px, ajustes com `min-width`. Use `max-width` só para esconder algo em telas estreitas.
- Nada de seletor por ID. Classes em kebab-case, variantes com `--` (`.case--featured`, `.cp-button--primary`).
- `!important` só na regra global de movimento reduzido em `base.css`. Limite do projeto: 5 no total, cada um comentado.
- Nenhum valor de cor, raio ou sombra solto nos componentes. Se falta um token, crie em `tokens.css` com nome semântico.
- Z-index sempre por token (`--z-*`). Nunca número solto.
- Transições só em `opacity`, `transform`, `color`, `background`, `border-color` e `box-shadow`.

## Breakpoints

| Largura | Uso |
| --- | --- |
| 320 | Base. Tudo em uma coluna, `--gutter` fluido. |
| 390 | Celular comum. Sem regra própria, herda a base. |
| 768 | Tablet. Grades de 2 colunas, `--space-section` 4rem, botão voltar ao topo maior. |
| 1024 | Desktop. Menu horizontal, hero em 12 colunas, Sobre em 2 colunas, `--gutter` 4rem, `--space-section` 6rem. |
| 1280 | Desktop largo. `--gutter` 5rem, `--space-section` 8rem, carrossel com 4 cards. |
| 1440 | Hero com os fatos mais estreitos (colunas 9 a 12). |
| 1920 | Full HD. Só tipo e espaços crescem um pouco; largura do conteúdo trava em `--content-max` (110rem). |

Escreva as queries como `@media screen and (min-width: 768px)`. Faixas intermediárias (`max-width: 1023px`) existem só onde o tablet precisa de um layout que o desktop não herda.

## Tipografia

Fontes: `--font-sans` (Plus Jakarta Sans) para texto e `--font-mono` (JetBrains Mono) para rótulos, datas, números e código. Ambas locais, carregadas por `fonts.css`.

Escala fixa (`rem`): `--fs-11` a `--fs-20`. Use para legendas, chips, rótulos e corpo de card.

Escala fluida (`clamp`):

| Token | Onde |
| --- | --- |
| `--fs-display` | `h1` do hero |
| `--fs-section-title` | `h2` das seções da home (`.section-title`) |
| `--fs-page-title` | `h1` do estudo de caso (`.cp-title`) |
| `--fs-h2` | `h2` do estudo de caso (`.cp-h`) |
| `--fs-lead` / `--fs-lead-xl` | Frase de abertura do Sobre e do Contato |
| `--fs-body-fluid` / `--fs-body-fluid-sm` | Parágrafos de seção |
| `--fs-card-title` | Título de card |

Rótulos de seção (`.page-label`, `.hero-eyebrow-role`, `.cp-kicker`, `.cp-eyebrow`): mono, caixa alta, `letter-spacing` 0.12em a 0.18em, cor de destaque ou terciária.

Altura de linha: 1.65 no corpo, 1.1 a 1.2 em títulos, 1.4 em cards.

## Espaçamento

- `--space-1` (0.25rem) a `--space-16` (4rem) para margens e paddings internos.
- `--gutter`: margem lateral de seções, nav e rodapé. Muda por breakpoint.
- `--space-section`: distância entre seções da home (3, 4, 6 e 8rem).
- `--section-header-gap`: do título ao conteúdo da seção.
- `--content-max` e `--content-pad`: largura e respiro interno de `.section-content`.
- `--card-pad`: padding padrão de card.
- `--nav-height`: altura da barra fixa; use em `scroll-margin-top` e offsets.

## Cores

Tema escuro é o padrão (`:root` e `.dark-mode`). Tema claro ativa com `.light-mode` no `<html>`. Os componentes nunca sabem em que tema estão: só leem os tokens.

| Grupo | Tokens |
| --- | --- |
| Fundo | `--color-bg-primary`, `-secondary`, `-tertiary`, `-card` |
| Texto | `--color-text-primary`, `-secondary`, `-tertiary`, `-muted`, `-inverse` |
| Destaque | `--color-accent-primary`, `-secondary`, `-hover`, `-muted`, `-light`, `-medium` |
| Borda | `--color-border-primary`, `-secondary`, `-focus` |
| Estado | `--color-success`, `--color-error`, `--color-warning`, `--color-info` |
| Sombra | `--shadow-sm`, `-md`, `-lg`, `-float`, `-accent`, `-accent-strong` |
| Gradiente | `--gradient-accent` (botões), `--gradient-text` (texto com `background-clip`) |
| Navegação | `--nav-bg`, `--nav-bg-scrolled`, `--nav-border`, `--nav-border-scrolled`, `--nav-shadow-scrolled`, `--topbar-bg` |
| Hero | `--hero-dot`, `--hero-orb-1/2/3`, `--hero-orb-opacity` |
| Marca | `--brand-php`, `-laravel`, `-python`, `-vue`, `-react`, `-typescript`, `-javascript`, `-css`, `-docker`, `-git`; `--brand-python-chip` e `--brand-javascript-chip` escurecem no tema claro |
| Toast | `--toast-bg`, `--toast-success-bg`, `-error-bg`, `-warning-bg`, `-info-bg` |

Contraste: texto terciário tem ao menos 4.5:1 sobre o fundo nos dois temas. Texto `muted` é só decorativo (nunca informação única).

## Raios, movimento e camadas

Raios: `--radius-xs` (4px) a `--radius-3xl` (18px) e `--radius-pill`. Chips e botões pequenos usam `pill` ou `sm`; cards `xl` a `3xl`; capturas de tela `lg` a `2xl`.

Movimento: `--transition-fast` (0.2s), `--transition-normal` (0.3s), `--transition-slow` (0.5s); curvas `--ease-out` e `--ease-drawer`. A entrada do hero usa `.hero-enter` com `--enter-delay` em passos de 40 a 60ms. Com `prefers-reduced-motion: reduce` toda animação e transição cai para 0.01ms (regra global em `base.css`).

Camadas, de baixo para cima: `--z-content` (1), `--z-topbar` (5), `--z-overlay` (90), `--z-nav` (100), `--z-back-to-top` (110), `--z-drawer` (120), `--z-menu-toggle` (130), `--z-skip-link` (1000), `--z-toast` (99999999, regra do projeto).

## Componentes

### Seção da home

```html
<section id="sobre" class="full-viewport-section page-section" aria-labelledby="sobre-heading">
  <div class="section-content">
    <div class="section-header">
      <h2 id="sobre-heading" class="section-title">Sobre</h2>
      <p class="section-subtitle">Uma frase.</p>
    </div>
    ...
  </div>
</section>
```

`.section-title` tem a barra de 48×2px em gradiente abaixo. A primeira seção (hero) não usa `.section-header`.

### Navegação

`.site-nav` fixa, translúcida com `backdrop-filter`. Ganha `.scrolled` após 50px e `.nav--hidden` ao rolar para baixo (volta ao rolar para cima). Abaixo de 1024px o menu é o drawer `.nav-menu` (abre com `.active`), com `.nav-overlay` e `body.nav-menu-open`. Links `.nav-link` têm sublinhado em gradiente que cresce no hover e no `.active`.

### Botões

| Classe | Uso |
| --- | --- |
| `.hero-button-primary`, `.contact-cta`, `.case-button--primary`, `.cp-button--primary` | Ação principal: fundo em `--gradient-accent`, texto `--color-text-inverse`, sombra `--shadow-accent`. |
| `.case-button--ghost`, `.cp-button`, `.hero-link-secondary` | Ação secundária: borda 1px `--color-border-primary`, texto primário, hover muda borda para destaque. |
| `.projects-carousel-btn` | Seta redonda do carrossel. |
| `.back-to-top-button` | Redondo, fixo no canto inferior direito, aparece com `.visible`. |

Hover: `translateY(-1px)` a `-2px` e sombra maior. Nunca mude a cor do texto no hover de um botão primário.

### Cards

- `.case` (estudo de caso na home): capa `.case-media`, corpo `.case-body` com `.case-index`, `.case-title`, `.case-summary` de uma frase, `.case-chips` e `.case-actions`. `.case--featured` ocupa as duas linhas da grade (Nerdola Miner).
- `.project-tile` (carrossel): capa 640×400 com `srcset`, `.project-tile-category`, título, uma frase, `.project-tile-stack` e `.project-tile-actions`.
- `.journey-card` (trajetória): `.journey-period` em mono, `.journey-badge`, título, organização e texto curto. `.journey-publication` é o card de artigo com ícone.
- `.about-trait`: ícone à esquerda e duas linhas de texto. `.about-stack-group` agrupa chips por tipo.
- `.cp-card`, `.cp-step`, `.cp-compare-card`, `.cp-stat` nas páginas de caso.

Regra do dono do site: cards com imagem ou ícone, uma frase curta por card, sem borda colorida à esquerda e sem textos longos. Nada de layout só com filete.

### Chips

`.case-chips li`, `.project-tile-stack li`, `.about-chips li`, `.cp-tag`, `.cp-chips li`: mono, `--fs-12`, borda 1px, `--radius-pill` ou `--radius-sm`. A cor de marca entra via classe (`.chip-php` etc.) lendo `--brand-*`.

### Formulários e avisos

Campos (F-10): borda `--color-border-primary`, foco com `--color-border-focus` e `--shadow-accent`, erro com `--color-error` e mensagem curta abaixo do campo em `--fs-13`.

Toast (`window.showToast`): `.toast.toast--success|error|warning|info`, fundo tingido pelo token do tipo, ícone na cor do estado, botão `.toast-close`. Fica em `.global-toast-container`, canto inferior, `z-index: var(--z-toast)`.

## Estados

- Foco: `:focus-visible` com `outline: 2px solid var(--color-accent-primary)` e `outline-offset: 3px`. Nunca remova sem repor.
- Hover só em dispositivos com ponteiro. Toque não depende de hover para nada.
- Desabilitado: `opacity: .6`, `cursor: not-allowed`, sem hover.
- Ativo/atual: `aria-current="page"` no breadcrumb, `.active` no link da nav, `aria-pressed` em toggles.
- Carregando: botão desabilitado com texto trocado ("Enviando..."), sem spinner.

## Imagens

Capas em WebP, 1280×800 com variante 640×400 (`<nome>-640.webp`) para o carrossel. Avatar 640×640 com variante 320. Sempre `width`, `height` e `alt` descritivo ("Tela do Nerdola Miner"). `loading="lazy"` fora da primeira dobra; `fetchpriority="high"` na primeira imagem visível de cada página.

## Ícones

Subconjunto local do Font Awesome em `icons.css`. Ícones decorativos levam `aria-hidden="true"`. Ícone sozinho em um link ou botão exige texto em `.visually-hidden` ou `aria-label` que comece pelo texto visível.

## Texto

- Português do Brasil, frases curtas e diretas, voz ativa, segunda pessoa quando fala com o visitante.
- Sem travessão no texto visível. Use ponto, vírgula ou dois-pontos.
- Sem "CLT/PJ" e sem jargão de RH. Fale do que foi feito.
- Uma frase por card. Títulos de seção com uma palavra ("Projetos", "Sobre", "Trajetória", "Contato").
- Rótulos em caixa alta só via CSS, nunca no HTML.
- Links dizem para onde vão: "Ler estudo de caso", "Ver site", "Conversar no WhatsApp". Link para fora avisa "(abre em nova aba)" em texto oculto.
- Mensagens de erro e toasts: uma frase, sem ponto de exclamação, com a saída ("Use o WhatsApp ou o e-mail.").
