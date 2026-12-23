import { defineConfig } from 'vite';
import { existsSync } from 'fs';
import { resolve } from 'path';

// Uma entrada por página HTML. Páginas novas (ex.: en/index.html) entram aqui;
// sem isso o Vite não as inclui no build.
const PAGINAS = {
  main: 'index.html',
  nerdola: 'projetos/nerdola-miner/index.html',
  pontocorte: 'projetos/pontocorte/index.html',
  pequenoUniverso: 'projetos/pequeno-universo/index.html',
  frotaSegura: 'projetos/frota-segura/index.html',
  // Página de erro do GitHub Pages: precisa sair em dist/404.html, na raiz.
  naoEncontrada: '404.html',
  // Home em inglês.
  en: 'en/index.html',
};

// Só entra no build o que existe no disco: um HTML ainda não criado não
// pode derrubar o build dos outros. ATENÇÃO: isso vale só durante o
// desenvolvimento em paralelo. Depois da integração, 404.html e en/index.html
// passam a entradas fixas (sem existsSync): se um arquivo sumir, o build deve
// quebrar, e não publicar o site em silêncio sem a página.
const entradas = Object.fromEntries(
  Object.entries(PAGINAS)
    .filter(([, caminho]) => existsSync(resolve(__dirname, caminho)))
    .map(([nome, caminho]) => [nome, resolve(__dirname, caminho)])
);

export default defineConfig({
  root: '.',
  publicDir: 'public',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    // Navegadores atuais (2022+): menos transpilação e JS menor. O site não
    // usa recurso além de ES2022, então nada quebra em versões um pouco antigas.
    target: 'es2022',
    // Há um único chunk de JS e nenhum import dinâmico; o polyfill de
    // modulepreload só adicionaria bytes sem efeito.
    modulePreload: { polyfill: false },
    // Mantido ligado (padrão): a home recebe main.css e os estudos de caso só
    // case-page.css; fonts.css, compartilhado, vira um arquivo pequeno à parte.
    cssCodeSplit: true,
    rollupOptions: {
      input: entradas,
    },
    // Copiar assets como estáticos
    copyPublicDir: true,
  },
  server: {
    port: 3000,
    open: true,
  },
});
