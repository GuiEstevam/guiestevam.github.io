# CLAUDE.md

Portfólio estático de Guilherme Estevam ([guiestevam.com.br](https://guiestevam.com.br/)).
HTML + CSS puro + JS ES6 com Vite 5, publicado no GitHub Pages. **Não há backend, SASS,
Ionicons, Vue nem chamada a API.** As regras completas estão em `.cursor/rules/*.mdc`
(valem para qualquer agente e editor); este arquivo é o resumo.

## Como rodar

```bash
npm install
npm run dev                 # dev server (porta 3000; em worktree use npx vite --port 31xx)
npm run build               # build em dist/ (sempre rodar antes de comitar)
npm run preview             # serve o dist/

pip install -r requirements.txt           # Pillow + fontTools (scripts Python)
python scripts/build-icons.py             # subset do Font Awesome (depois de ícone novo)
python scripts/build-fonts.py             # baixa e recorta Plus Jakarta Sans e JetBrains Mono
python scripts/convert-project-images.py  # images-src/ -> public/images/*.webp
python scripts/build-og-images.py         # capas Open Graph 1200x630 em public/images/og/
python scripts/build-sitemap.py           # public/sitemap.xml com lastmod do git
python scripts/build-resume.py            # PDF do currículo (precisa de Chrome/Edge)
```

## Estrutura

```
index.html                  home (hero, projetos, sobre, trajetória, contato)
projetos/<slug>/index.html  estudos de caso (nerdola-miner, pontocorte, frota-segura, pequeno-universo)
404.html                    página de erro do GitHub Pages
assets/css/                 estilos (um arquivo por área; case-page.css só nos casos)
assets/fonts/               WOFF2 locais (Font Awesome subset + fontes de texto) e licença OFL
assets/js/app.js            entry point; importa os módulos de interface
assets/js/theme-init.js     fonte do script anti-flash do tema (colado inline no head)
assets/js/data/             projects.js, experience.js, education.js (fonte única do conteúdo)
public/                     copiado como está: imagens WebP, OG em images/og/, sitemap, robots, CNAME, currículo
images-src/                 originais das capturas (fora do deploy)
scripts/                    scripts Python de build (ícones, fontes, imagens, OG, sitemap, currículo)
vite.config.js              uma entrada por página HTML
.github/workflows/          deploy.yml (push em master) e ci.yml (checks em PR)
docs/                       design system e documentos de trabalho
```

## Regras críticas

1. **Idioma pt-BR** em código, comentários, commits e copy. Sem travessão (—) em texto
   visível. Sem "CLT/PJ". Frases curtas; cada informação em um lugar só.
2. **Nada inline**: CSS em `assets/css/`, JS em `assets/js/`. Duas exceções, só no
   `<head>`: o JSON-LD e o script anti-flash do tema (cópia de `assets/js/theme-init.js`,
   comentada).
3. **CSS**: mobile-first com `min-width`; tokens e `clamp()`, sem número mágico; sem
   `!important` novo; sem ID em seletor novo; breakpoints 320, 390, 768, 1024, 1280, 1440,
   1920 (em FHD escalar tipografia e espaçamento).
4. **JS**: módulos ES6, `const`/`let`, sem `alert/confirm/prompt`; notificação só com
   `window.showToast()`. Arquivo novo: importar em `app.js` e conferir o `vite.config.js`.
5. **Links externos**: `target="_blank" rel="noopener noreferrer"` + "(abre em nova aba)"
   para leitor de tela (`externalLink()` em `projects-grid.js`).
6. **Ícones**: só Font Awesome local; depois de ícone novo rodar `scripts/build-icons.py`.
7. **Fontes**: locais, declaradas em `assets/css/fonts.css`. Nunca Google Fonts.
8. **Dados reais**: nada de número, cliente ou depoimento inventado.
9. **Git**: Conventional Commits em pt-BR, `git add` por arquivo (nunca `git add .`),
   build passando. Push em `master` publica o site.

## Onde ler mais

- `.cursor/rules/rules.mdc`: regras completas (CSS, JS, a11y, SEO, performance, git).
- `.cursor/rules/responsive-layout.mdc` e `section-composition.mdc`: breakpoints e seções.
- `docs/design-system.md`: tokens, tipografia, componentes e estados.
- `README.md`: scripts, deploy e requisitos.
- `docs/producao-2026-12/00-analise-e-backlog.md` e `01-status.md`: análise técnica,
  backlog e status da rodada de produção de dezembro de 2026.

## Economia de contexto
- Uma sessão por sprint. Ao validar, escreva docs/handoff.md (decisões, arquivos alterados, pendências) e peça /clear.
- Use Grep/Glob e leia só as linhas relevantes; não releia arquivos inteiros.
- Exploração ampla de código vai para subagentes, que devolvem só a conclusão com caminhos e linhas.
- Testes, builds e logs entram filtrados (só falhas, | tail -n 50, grep pelo erro).
- Não cole JSON, dumps ou arquivos grandes; resuma e aponte o caminho.
- Quando a sessão crescer, sugira /compact com foco.

## Compact instructions
Mantenha decisões, arquivos alterados e por quê, pendências e erros abertos. Descarte saídas de comando e leituras já usadas.
