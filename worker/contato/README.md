# Worker de contato

Recebe o formulário da seção Contato do portfólio, valida, confere o Turnstile, limita a taxa por IP e envia a mensagem por e-mail ao dono do site. Um arquivo só (`src/index.js`), sem dependências npm.

- Nome do Worker: `contato-portfolio`
- URL: `https://contato-portfolio.guiestevam.workers.dev`
- Turnstile: site key pública `0x4AAAAAAG9nvg2IKWzyUgEB` (vai no front); a secret key fica só como secret do Worker.

## Contrato

Requisição: `POST` com `Content-Type: application/json` e `Origin: https://guiestevam.com.br`.

```json
{
  "nome": "Maria Silva",
  "email": "maria@exemplo.com.br",
  "mensagem": "Quero um sistema para a minha loja, podemos conversar?",
  "turnstileToken": "<token do widget>",
  "site": ""
}
```

| Campo | Regra |
|---|---|
| `nome` | 2 a 80 caracteres |
| `email` | formato válido, até 120 caracteres; vira o `Reply-To` |
| `mensagem` | 10 a 2000 caracteres |
| `turnstileToken` | token devolvido pelo widget do Turnstile |
| `site` | honeypot: campo invisível no formulário; se vier preenchido o Worker responde `200` e descarta |

Respostas, sempre JSON com `ok`:

| Status | Corpo | Quando |
|---|---|---|
| `200` | `{ "ok": true }` | mensagem enviada (ou honeypot preenchido) |
| `400` | `{ "ok": false, "erro": "validacao", "campos": { "nome"?: "...", "email"?: "...", "mensagem"?: "..." } }` | campo inválido; as mensagens já vêm em pt-BR, prontas para mostrar no campo. JSON malformado devolve `campos: {}` |
| `403` | `{ "ok": false, "erro": "turnstile" }` | token ausente ou reprovado na `siteverify` |
| `403` | `{ "ok": false, "erro": "origem" }` | `Origin` fora da lista permitida |
| `405` | `{ "ok": false, "erro": "metodo" }` | método diferente de `POST` (`OPTIONS` responde o preflight) |
| `429` | `{ "ok": false, "erro": "limite" }` | mais de 5 envios por IP em 1 minuto |
| `500` | `{ "ok": false, "erro": "envio" }` | provedor configurado, mas o envio falhou |
| `503` | `{ "ok": false, "erro": "envio" }` | nenhum provedor de e-mail configurado (log: "Envio ainda não configurado") |

Toasts sugeridos no front: `200` "Mensagem enviada. Respondo em breve."; `400` mensagens nos campos; `403 turnstile` "Confirme que você não é um robô."; `429` "Muitas tentativas. Tente de novo em alguns minutos."; `500`, `503` ou falha de rede "Não consegui enviar. Use o WhatsApp ou o e-mail.".

CORS: `Access-Control-Allow-Origin` só para `https://guiestevam.com.br`. Em `AMBIENTE=dev` entra `http://localhost:3000`; outras origens (preview, por exemplo) vão na variável `ORIGENS_EXTRA`, separadas por vírgula. Nunca no código.

## Variáveis, bindings e segredos

Em `wrangler.jsonc` (públicos):

| Nome | Tipo | Uso |
|---|---|---|
| `AMBIENTE` | var | `producao` ou `dev` (libera localhost no CORS) |
| `EMAIL_DESTINO` | var | quem recebe as mensagens |
| `EMAIL_REMETENTE` | var | remetente, de um domínio verificado no provedor |
| `ORIGENS_EXTRA` | var | origens extras no CORS, separadas por vírgula |
| `LIMITE` | Rate Limiting | 5 requisições por minuto por IP (`CF-Connecting-IP`) |
| `EMAIL` | Email Sending (`send_email`) | opcional; comentado até o domínio estar na Cloudflare |

Segredos (nunca no repositório):

```bash
cd worker/contato
npx wrangler secret put TURNSTILE_SECRET_KEY   # obrigatório
npx wrangler secret put RESEND_API_KEY         # só se o envio for pelo Resend
```

## Envio de e-mail

Tudo passa por `enviarEmail(payload, env)` em `src/index.js`, que escolhe o provedor pelo ambiente:

1. **Cloudflare Email Sending** (binding `EMAIL`): exige `guiestevam.com.br` no DNS da Cloudflare com o domínio de envio verificado. Para ligar: descomente `send_email` em `wrangler.jsonc`, ajuste `EMAIL_REMETENTE` para um endereço do domínio verificado e publique de novo. Nenhum secret.
2. **Resend** (`RESEND_API_KEY`): crie a chave em resend.com, grave com `wrangler secret put RESEND_API_KEY`. Enquanto não houver domínio verificado no Resend, `EMAIL_REMETENTE` **precisa** virar `Portfólio <onboarding@resend.dev>` (o valor atual, `contato@guiestevam.com.br`, é recusado pelo Resend) e o envio só chega ao e-mail da própria conta Resend; com domínio verificado, qualquer remetente do domínio.
3. **Nenhum**: o Worker responde `503 { ok: false, erro: "envio" }` e registra "Envio ainda não configurado" no log. É o estado inicial: o formulário fica oculto no site (`CONTACT_ENDPOINT` vazio) até o dono escolher o provedor.

Trocar de provedor depois é só mexer em `enviarEmail`.

## Turnstile

1. Painel da Cloudflare → Turnstile → Add widget. Domínios: `guiestevam.com.br`, `www.guiestevam.com.br` e `localhost` (para testar). Modo Managed.
2. A **site key** vai no front (`assets/js/config.js`, `TURNSTILE_SITE_KEY`); a **secret key** vai no Worker com `wrangler secret put TURNSTILE_SECRET_KEY`.
3. O Worker confere cada token em `https://challenges.cloudflare.com/turnstile/v0/siteverify`, com o IP do visitante em `remoteip`.

Para desenvolvimento, a Cloudflare publica chaves de teste: site key `1x00000000000000000000AA` (sempre passa) e secret `1x0000000000000000000000000000000AA`.

## Rodar localmente

```bash
cd worker/contato
cp .dev.vars.example .dev.vars      # segredos locais (ignorado pelo git)
npx wrangler dev                    # http://localhost:8787
```

Teste com `curl` (o `Origin` precisa ser permitido; com `AMBIENTE=dev` em `.dev.vars`, `http://localhost:3000` vale):

```bash
curl -i http://localhost:8787 \
  -H "Origin: http://localhost:3000" \
  -H "Content-Type: application/json" \
  -d '{"nome":"Maria Silva","email":"maria@exemplo.com.br","mensagem":"Quero um sistema para a minha loja, podemos conversar?","turnstileToken":"token-de-teste","site":""}'
```

Com a secret de teste do Turnstile, qualquer token passa. Sem provedor de e-mail, a resposta esperada é `503 {"ok":false,"erro":"envio"}`; com `RESEND_API_KEY` em `.dev.vars`, `200 {"ok":true}`.

Testes automatizados (sem dependências, Node 22+):

```bash
node --test worker/contato/test/contato.test.js
```

## Publicar

O deploy de produção é feito **pela API da Cloudflare** (upload de `src/index.js` como módulo ES com os bindings e vars de `wrangler.jsonc`), não pelo Wrangler. O Worker está no ar em `https://contato-portfolio.guiestevam.workers.dev` com LIMITE, as quatro vars e o secret `TURNSTILE_SECRET_KEY`.

`wrangler deploy` também funciona, mas sobrescreve os bindings com o que está em `wrangler.jsonc`: só use com o arquivo igual ao da publicação (mesmas vars, mesmo `ratelimits`, `send_email` no mesmo estado), senão a configuração da conta é trocada.

```bash
cd worker/contato
npx wrangler login
npx wrangler deploy
npx wrangler secret put TURNSTILE_SECRET_KEY
```

Depois, no site: `CONTACT_ENDPOINT = "https://contato-portfolio.guiestevam.workers.dev"` e `TURNSTILE_SITE_KEY` em `assets/js/config.js`. Quando houver zona `guiestevam.com.br` na Cloudflare, dá para trocar o `workers.dev` por uma rota como `contato.guiestevam.com.br` (`routes` em `wrangler.jsonc`).

## Logs

`observability` está ligado: Workers → contato-portfolio → Logs mostra validações, tokens reprovados e falhas de envio. Nenhum dado do formulário é guardado pelo Worker; só segue no e-mail.
