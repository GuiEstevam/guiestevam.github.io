# Portfólio de Guilherme Estevam

Site pessoal de **Guilherme Estevam**, desenvolvedor Full Stack (Laravel, Vue.js e Python), publicado em [guiestevam.com.br](https://guiestevam.com.br/). Home com os projetos, a trajetória e o contato, mais um estudo de caso por projeto principal.

## Stack

- **HTML + CSS puro + JavaScript ES6 (módulos)**, sem framework de UI e sem pré-processador.
- **Vite 5** para dev server e build; uma entrada por página em `vite.config.js`.
- **Fontes locais**: Plus Jakarta Sans e JetBrains Mono (subset latin, WOFF2 variável) e o Font Awesome 5 Free recortado só com os ícones usados. Nenhuma requisição a terceiros além do Cloudflare Web Analytics (sem cookies).
- **Dados em módulos JS** (`assets/js/data/`): o que aparece no site é o que está lá. Não há backend nem chamada a API.
- **GitHub Pages** com deploy pelo GitHub Actions a cada push em `master`.
- **Scripts Python** (`scripts/`) para ícones, fontes, imagens, Open Graph, sitemap e currículo.

Regras de código e de copy: [`CLAUDE.md`](CLAUDE.md) (resumo) e [`.cursor/rules/`](.cursor/rules/) (completas).

## Requisitos

- Node.js 22 e npm.
- Python 3.12 com as dependências de `requirements.txt` (só para os scripts).
- Chrome ou Edge instalado (só para gerar o PDF do currículo).

## Como rodar

```bash
npm install
npm run dev        # dev server em http://localhost:3000
npm run build      # build de produção em dist/
npm run preview    # serve o dist/ para conferir o build
npm run test       # testes Playwright (home, estudos de caso, 404, acessibilidade)
npm run check      # build + testes: o mesmo que o CI roda
```

Antes de abrir PR ou mesclar em `master`: `npm run check` verde.

## Scripts Python

```bash
pip install -r requirements.txt
```

| Comando | O que faz | Quando rodar |
|---|---|---|
| `python scripts/build-icons.py` | Lê as classes `fa-*` do HTML e do JS, recorta `vendor/fontawesome/*.ttf` e grava `assets/fonts/fa-*.woff2` + `assets/css/icons.css`. | Depois de usar um ícone novo. |
| `python scripts/build-fonts.py` | Baixa Plus Jakarta Sans e JetBrains Mono (API do Google Fonts, versão variável), recorta o subset latin com fontTools, grava `assets/fonts/*.woff2`, as licenças OFL e `assets/css/fonts.css`. | Quando uma fonte mudar de versão ou de pesos. |
| `python scripts/convert-project-images.py` | Converte as capturas de `images-src/` nas capas WebP 1280×800 de `public/images/`. Regras de recorte por arquivo no próprio script. | Depois de adicionar ou trocar um print. |
| `python scripts/build-og-images.py` | Gera as imagens Open Graph 1200×630 (`public/images/og/<slug>.jpg` e `home.jpg`) a partir do catálogo, das capas e da frase do hero. | Depois de mudar capa, nome ou frase de um estudo de caso, ou a frase do hero. |
| `python scripts/build-sitemap.py` | Gera `public/sitemap.xml` com `lastmod` real (último commit que tocou cada página). | O CI roda antes do build; rode à mão quando quiser o arquivo atualizado no repositório. |
| `python scripts/build-resume.py` | Gera `public/curriculo-guilherme-estevam.pdf` a partir de `resume/curriculo.html` com o Chrome headless. | Depois de editar o currículo. |

Os atalhos `npm run icons`, `fonts`, `images`, `og`, `sitemap` e `resume` chamam os mesmos scripts.

## Estrutura

```
index.html                   home (hero, projetos, sobre, trajetória, contato)
projetos/<slug>/index.html   estudos de caso: nerdola-miner, pontocorte, frota-segura, pequeno-universo
404.html                     página de erro do GitHub Pages
assets/
  css/                       estilos; case-page.css só nos estudos de caso; fonts.css e icons.css são gerados
  fonts/                     WOFF2 locais e licenças OFL
  js/app.js                  entry point: importa os módulos de interface
  js/data/                   projects.js, experience.js, education.js
public/                      copiado como está para o build
  images/                    capas WebP, images/og/ (Open Graph), favicon
  sitemap.xml, robots.txt, CNAME, curriculo-guilherme-estevam.pdf
images-src/                  prints originais (fora do deploy)
resume/curriculo.html        fonte do currículo em PDF
scripts/                     scripts Python (tabela acima)
tests/                       testes Playwright
docs/                        design system e documentos de trabalho
.github/workflows/           deploy.yml (publica) e ci.yml (verifica PRs)
```

## Projetos e dados

Todos os projetos vêm de `assets/js/data/projects.js`; o cabeçalho do arquivo explica cada campo. Para incluir um projeto: print em `images-src/`, `python scripts/convert-project-images.py`, entrada no catálogo. Para um estudo de caso novo: página em `projetos/<slug>/index.html`, entrada em `vite.config.js`, `caseUrl` no catálogo, `python scripts/build-og-images.py` e a página em `scripts/build-sitemap.py`.

Experiência e formação ficam em `experience.js` e `education.js`. Nada de número, cliente ou resultado que não tenha sido conferido.

## Deploy e CI

- [`.github/workflows/ci.yml`](.github/workflows/ci.yml): em pull request e em push fora de `master`, roda `npm ci` e `npm run check`.
- [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml): em push em `master`, baixa o histórico completo (`fetch-depth: 0`), gera o `sitemap.xml` com as datas do git, roda `npm run check` e só então faz o build e publica `dist/` no GitHub Pages. Se o check falhar, nada é publicado. `public/sitemap.xml` continua versionado como fallback; o CI o regenera a cada deploy.

Nas configurações do repositório, **Settings → Pages → Source** deve estar como **GitHub Actions**. O domínio vem de `public/CNAME`.

## Licença

Código próprio sob MIT. O layout parte do template [Editorial (HTML5 UP)](https://html5up.net/editorial), sob [CCA 3.0](LICENSE.txt). Fontes sob SIL Open Font License 1.1 (`assets/fonts/OFL-*.txt`); ícones do Font Awesome Free (CC BY 4.0 / OFL 1.1).
