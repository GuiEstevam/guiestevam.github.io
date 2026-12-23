// Configuração do html-validate (roda em `npm run lint:html` e dentro de `npm run check`).
import { defineConfig } from 'html-validate';

export default defineConfig({
  extends: ['html-validate:recommended'],
  rules: {
    // `<meta />`, `<img />`: estilo do projeto (Prettier), sem efeito no navegador
    'void-style': 'off',
    // `role="list"` em ul/ol é intencional: Safari/VoiceOver perdem a semântica de lista com `list-style: none`
    'no-redundant-role': 'off',
    // Único inline permitido: `style="--enter-delay"` no hero até a F-03 trocar por classes
    'no-inline-style': 'off',
    // Título com o nome e o cargo passa de 70 caracteres de propósito
    'long-title': 'off',
    // Não há CDN de terceiros com SRI (o beacon do Cloudflare não publica hash)
    'require-sri': 'off',
    'no-trailing-whitespace': 'off',
  },
});
