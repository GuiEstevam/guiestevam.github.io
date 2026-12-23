# Q-05. Checklist de produção

O que conferir antes de cada merge em `master` (o push em `master` publica no GitHub Pages).
Tempo estimado: 10 minutos. Sessão QA, 23/12/2026.

## 1. Antes de abrir o pull request

- [ ] `npm ci` (ou `npm install`) sem erro.
- [ ] `npm run check` verde. Ele faz, nesta ordem: `vite build`, `html-validate` nas páginas, testes do Worker (`node --test`) e Playwright (5 páginas + `en/` e `404.html` quando existem).
- [ ] Nenhum arquivo gerado foi commitado: `dist/`, `node_modules/`, `test-results/`, `playwright-report/` e `docs/producao-2026-12/qa/screenshots/` estão no `.gitignore`.
- [ ] Usou ícone novo? `npm run icons` rodado e `assets/fonts/` atualizado.
- [ ] Mexeu em imagem de projeto? `npm run images` (WebP 1280×800 em `public/images/`).
- [ ] Mudou título, descrição ou capa de um estudo de caso? `npm run og` (imagens Open Graph 1200×630).
- [ ] Criou ou removeu página? `npm run sitemap` e conferir `public/sitemap.xml` (`lastmod` atualizado).
- [ ] Mudou o currículo? `npm run resume` e conferir o PDF em `public/`.
- [ ] Commits em Conventional Commits pt-BR, um assunto por commit.
- [ ] Mais de um worktree na máquina? O Playwright sobe o próprio `vite preview` na porta 3113 e falha se ela estiver ocupada (`--strictPort`, sem reaproveitar servidor). Feche o outro preview ou rode `PORTA_PREVIEW=3123 npm run check`. Testar contra um preview alheio significaria testar o `dist/` de outro branch.

## 2. No pull request

- [ ] O workflow **Verificação (build e testes)** passou (ele roda o mesmo `npm run check` em Ubuntu com Chromium).
- [ ] Se falhou, baixar o artefato `playwright-report` do job e abrir `index.html` para ver o trace.
- [ ] Revisão de código contra `.cursor/rules/*.mdc` e `docs/design-system.md`: sem `!important` novo, sem ID em seletor, sem `<script>`/`<style>` inline (exceto o script do tema no `<head>`), links externos com `rel="noopener noreferrer"` e aviso de nova aba, copy sem travessão e sem "CLT/PJ".

## 3. Conferência manual no preview (`npm run build && npm run preview`)

Abrir `http://localhost:4173/` e conferir em 390 (celular), 1024 (notebook) e 1920 (Full HD):

- [ ] Home: hero, mosaico de projetos, carrossel (setas e filtro), Sobre, Trajetória, Contato, rodapé.
- [ ] Menu mobile abre, fecha com Escape e navega até a seção.
- [ ] Toggle de tema (quando existir): alterna, persiste ao recarregar e não pisca ao abrir a página.
- [ ] Um estudo de caso: capa, ficha, antes/depois, galeria, navegação anterior/próximo, botão "Voltar aos projetos".
- [ ] `http://localhost:4173/404.html` mostra a página da marca com links para Início, Projetos e Contato.
- [ ] `http://localhost:4173/en/` (quando existir): texto em inglês, links para os casos com aviso "(in Portuguese)".
- [ ] Sem rolagem horizontal em 320 (reduzir a janela ou usar o modo responsivo do DevTools).
- [ ] `Ctrl+P` na home: a folha de impressão esconde nav, CTAs e orbes.

## 4. Lighthouse (DevTools ou `npx lighthouse`)

Medir a home e um estudo de caso, mobile e desktop, de preferência no site no ar depois do deploy. Metas e referência (baseline de 23/12/2026, site no ar):

| Métrica | Meta | Baseline home mobile | Baseline home desktop |
|---|---|---|---|
| Performance | ≥ 90 | 73 | 94 |
| Acessibilidade | 100 | 99 | 99 |
| Best Practices | ≥ 95 | 96 | 96 |
| SEO | 100 | 100 | 100 |
| LCP | < 2,0 s mobile | 3,1 s | 1,0 s |
| TBT | < 200 ms | 780 ms | 150 ms |
| CLS | < 0,1 | 0 | 0,016 |

Se medir na própria máquina com antivírus que injeta script (Kaspersky), usar `--blocked-url-patterns="*kaspersky-labs.com*"`; sem isso a nota de performance cai 20 pontos sem culpa do site.

- [ ] Zero requisição a `fonts.googleapis.com` / `fonts.gstatic.com` (fontes auto-hospedadas).
- [ ] "Render blocking requests" só com o CSS do próprio site.
- [ ] Nenhum erro no console do navegador (o aviso do beacon do Cloudflare em `localhost` é esperado e não aparece no site no ar).

## 5. SEO e compartilhamento

- [ ] `view-source:` de cada página: `<title>`, `meta description`, `canonical`, `og:title`, `og:description`, `og:image` (JPG 1200×630, URL absoluta), `twitter:card`.
- [ ] Prévia do link em um validador de Open Graph (por exemplo, o Sharing Debugger do Facebook ou o Post Inspector do LinkedIn) para a home e para um estudo de caso.
- [ ] JSON-LD válido no [Rich Results Test](https://search.google.com/test/rich-results): `Person` na home, `BreadcrumbList` + `CreativeWork` nos casos.
- [ ] `https://guiestevam.com.br/sitemap.xml` lista todas as páginas com `lastmod` e `robots.txt` aponta para ele.
- [ ] Páginas em inglês (quando existirem): `hreflang` pt-BR, en e x-default nas duas homes.

## 6. Depois do merge em `master`

- [ ] Workflow **Deploy no GitHub Pages** verde (ele só publica se o build passar).
- [ ] Abrir `https://guiestevam.com.br/` em aba anônima: versão nova no ar (conferir o hash dos assets em `view-source:` ou uma mudança visível).
- [ ] `https://guiestevam.com.br/qualquer-coisa` mostra a página 404 da marca.
- [ ] Um estudo de caso e o PDF do currículo abrem.
- [ ] Lighthouse mobile da home no site no ar: anotar os números no relatório de integração ou no `01-status.md`.
- [ ] Se algo quebrou: reverter o merge em `master` (`git revert -m 1 <hash do merge>`) e fazer push; o deploy anterior volta em 1 a 2 minutos.

## 7. Formulário de contato (quando o Worker estiver publicado)

- [ ] `CONTACT_ENDPOINT` e `TURNSTILE_SITE_KEY` preenchidos em `assets/js/config.js`; sem endpoint o formulário fica oculto (comportamento esperado hoje).
- [ ] Enviar uma mensagem de teste pelo site no ar e receber o e-mail.
- [ ] Enviar com campo vazio: mensagem de erro em pt-BR no próprio campo, sem `alert`.
- [ ] Segredos só em `wrangler secret`; nada de chave no repositório.
