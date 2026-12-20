import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  root: '.',
  publicDir: 'public',
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    rollupOptions: {
      input: {
        main: resolve(__dirname, 'index.html'),
        nerdola: resolve(__dirname, 'projetos/nerdola-miner/index.html'),
        pontocorte: resolve(__dirname, 'projetos/pontocorte/index.html'),
        pequenoUniverso: resolve(__dirname, 'projetos/pequeno-universo/index.html'),
        frotaSegura: resolve(__dirname, 'projetos/frota-segura/index.html'),
      },
    },
    // Copiar assets como estáticos
    copyPublicDir: true,
  },
  server: {
    port: 3000,
    open: true,
  },
});

