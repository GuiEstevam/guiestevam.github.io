import { defineConfig } from 'vite';
import { resolve } from 'path';

// Uma entrada por página HTML. Páginas novas (ex.: en/index.html) entram aqui;
// sem isso o Vite não as inclui no build.
const PAGINAS = {
  main: 'index.html',
  nerdola: 'projetos/nerdola-miner/index.html',
  pontocorte: 'projetos/pontocorte/index.html',
  pequenoUniverso: 'projetos/pequeno-universo/index.html',
  frotaSegura: 'projetos/frota-segura/index.html',
};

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
      input: Object.fromEntries(
        Object.entries(PAGINAS).map(([nome, caminho]) => [nome, resolve(__dirname, caminho)])
      ),
    },
    // Copiar assets como estáticos
    copyPublicDir: true,
  },
  server: {
    port: 3000,
    open: true,
  },
});
