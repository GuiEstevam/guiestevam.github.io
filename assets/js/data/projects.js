/**
 * Fonte única dos projetos exibidos no portfólio (sem chamada à API do GitHub)
 *
 * featuredOrder: ordem na lista de projetos (menor = primeiro)
 * caseStudy: posição entre os estudos de caso (1 = primeiro); sem o campo = lista compacta
 * summary / highlights / mobileImage: usados só nos estudos de caso
 * stats: até 3 números públicos ({ value, label }); no caso em destaque entram no lugar dos highlights
 * tagline: linha curta usada na lista compacta
 * linkLabel / linkNote: texto do botão do estudo de caso (padrão: "Visitar site")
 *   e nota ao lado (padrão: o domínio do site)
 * production: false = acadêmico, de estudo ou em implantação (fora da contagem "Em produção")
 * status: selo curto na lista compacta (ex.: "Em implantação")
 * ready: false = ainda não exibir (ex.: sem screenshot)
 */

const PROJECT_CATALOG = [
 {
  id: 'ponto-corte',
  name: 'PontoCorte',
  category: 'SaaS',
  description:
   'SaaS de gestão integrada para barbearias de alto fluxo. Unifica agendamentos em tempo real, fluxo de caixa e lembretes automáticos por WhatsApp.',
  outcome: 'Em produção na primeira barbearia, com agenda e caixa no mesmo sistema.',
  image: 'images/pontocorte.webp',
  demoUrl: 'https://app.pontocorte.com.br/',
  repoUrl: '',
  stack: ['PHP', 'Laravel', 'MySQL', 'Livewire', 'TailwindCSS'],
  updatedAt: '2026-07-01T00:00:00Z',
  featuredOrder: 2,
  caseStudy: 2,
  summary: 'SaaS de gestão para barbearias de alto fluxo, com a rotina do salão em um só lugar.',
  highlights: [
   'Agendamentos em tempo real',
   'Fluxo de caixa',
   'Lembretes automáticos por WhatsApp',
  ],
  mobileImage: 'images/pontocorte-mobile.webp',
 },
 {
  id: 'nerdola-miner',
  name: 'Nerdola Miner',
  category: 'E-commerce',
  description:
   'E-commerce de alto volume especializado em hardwares de mineração de Bitcoin (ASICs). Conta com integração de pagamentos, catálogo estruturado e calculadoras dinâmicas de rentabilidade em tempo real.',
  outcome: 'As vendas saíram do WhatsApp para a loja, com pagamento e frete no próprio site.',
  image: 'images/nerdolaminer.webp',
  demoUrl: 'https://nerdolaminer.com.br/',
  repoUrl: '',
  stack: ['PHP', 'Laravel', 'MySQL', 'Blade'],
  updatedAt: '2026-04-15T00:00:00Z',
  featuredOrder: 1,
  caseStudy: 1,
  summary: 'E-commerce especializado em hardwares de mineração de Bitcoin (ASICs).',
  highlights: [
   'Integração de pagamentos',
   'Catálogo estruturado de equipamentos',
   'Calculadoras de rentabilidade em tempo real',
  ],
  // Números públicos (conferidos no site e no código). Atualize o catálogo quando mudar.
  stats: [
   { value: '3', label: 'pagamentos: PIX, cartão e USDT' },
   { value: '19', label: 'produtos no catálogo' },
   { value: '2026', label: 'no ar, feito do zero' },
  ],
  mobileImage: 'images/nerdolaminer-mobile.webp',
 },
 {
  id: 'pequeno-universo',
  tagline: 'Loja de moda infantil com checkout PIX e painel de pedidos',
  name: 'Pequeno Universo',
  category: 'E-commerce',
  description:
   'E-commerce de moda infantil com vitrine completa, carrinho, checkout via PIX, confirmação de pagamento e gestão de pedidos no painel administrativo.',
  outcome: 'Loja própria em produção, da escolha das peças ao acompanhamento do pedido.',
  image: 'images/pequeno-universo.webp',
  demoUrl: 'https://pequenouniversokids.com.br/',
  repoUrl: '',
  stack: ['Laravel', 'Vue.js', 'Filament', 'MySQL'],
  updatedAt: '2026-11-12T00:00:00Z',
  featuredOrder: 4,
 },
 {
  id: 'whatsapp-api',
  tagline: 'Microserviço FastAPI para notificações na Meta Cloud API',
  name: 'Conector WhatsApp API',
  category: 'Integração',
  description:
   'Serviço em Python e FastAPI rodando em Docker para envio de notificações via Meta Cloud API, com webhook de entrega, idempotência, deduplicação automática e controle de limites.',
  outcome: 'Notificações automatizadas com proteção contra reenvio duplicado e rastreamento de falhas.',
  image: 'images/whatsapp-api.webp',
  demoUrl: '',
  repoUrl: '',
  stack: ['Python', 'FastAPI', 'Docker'],
  updatedAt: '2026-10-30T00:00:00Z',
  featuredOrder: 5,
 },
 {
  id: 'skyfashion',
  tagline: 'E-commerce de moda com checkout e painel de pedidos',
  name: 'SkyFashion',
  category: 'E-commerce',
  description:
   'E-commerce de moda com vitrine, categorias, marcas, carrinho, checkout e painel administrativo para pedidos e permissões.',
  outcome: 'Canal próprio de vendas 24/7, com a operação do dia a dia no mesmo sistema.',
  image: 'images/skyfashion.webp',
  demoUrl: 'https://skyfashion.pt/',
  repoUrl: '',
  stack: ['Laravel', 'Livewire', 'Jetstream', 'MySQL'],
  updatedAt: '2026-04-15T00:00:00Z',
  featuredOrder: 6,
 },
 {
  id: 'ntinformatica',
  tagline: 'Portal de captação para empresa de suporte de TI',
  name: 'NT Informática',
  category: 'Institucional',
  description:
   'Portal institucional e de captação de clientes para empresa de suporte e gestão de infraestrutura de TI corporativa, integrado a sistemas de chamados.',
  outcome: 'Site da empresa no ar, com canal direto para pedir suporte.',
  image: 'images/ntinformatica.webp',
  demoUrl: 'https://ntinformatica.inf.br/',
  repoUrl: '',
  stack: ['HTML', 'CSS', 'JavaScript'],
  updatedAt: '2026-04-15T00:00:00Z',
  featuredOrder: 8,
 },
 {
  id: 'frota-segura',
  name: 'Frota Segura',
  category: 'Operação',
  description:
   'Sistema de gestão de frota com ficha por veículo, QR Code, checklist, sinistros e leitura de CRLV e CNH em PDF, em português, inglês e chinês.',
  outcome: 'Cadastro, checklist e consulta da frota no mesmo sistema, em produção.',
  image: 'images/frota-segura.webp',
  demoUrl: 'https://frota.brginvestigacoes.com.br/',
  repoUrl: '',
  stack: ['Python', 'Flask', 'PostgreSQL'],
  updatedAt: '2026-11-01T00:00:00Z',
  featuredOrder: 3,
  caseStudy: 3,
  summary: 'Sistema web para a gestão de uma frota de veículos.',
  highlights: [
   'Ficha por veículo com QR Code',
   'Leitura de CRLV e CNH em PDF',
   'Interface em português, inglês e chinês',
  ],
 },
 {
  id: 'atrio',
  tagline: 'Chat interno com telefonia, busca e auditoria',
  name: 'Átrio',
  category: 'Operação',
  description:
   'Comunicação interna com histórico no servidor, busca, trilha de auditoria e telefonia junto do chat.',
  outcome: 'Chat e ramal na mesma ferramenta, em uso interno da operação.',
  image: 'images/atrio.webp',
  demoUrl: 'https://intranet.ntinformatica.inf.br/',
  repoUrl: '',
  stack: ['TypeScript', 'React', 'PostgreSQL'],
  updatedAt: '2026-11-01T00:00:00Z',
  featuredOrder: 7,
 },
 {
  id: 'comanda',
  tagline: 'Pedido do garçom à cozinha e ao caixa, ao vivo',
  name: 'Comanda',
  category: 'Operação',
  status: 'Em implantação',
  description:
   'Sistema de restaurante: o garçom lança o pedido no celular, a cozinha vê e marca Pronto, o caixa fecha a conta. Inclui cardápio público por QR Code.',
  outcome: 'Em implantação numa lanchonete do Brás, com demonstração no ar.',
  image: 'images/comanda.webp',
  demoUrl: 'https://paixao.guiestevam.com.br/cardapio/paixao-do-bairro',
  repoUrl: '',
  stack: ['Laravel', 'React', 'Reverb'],
  updatedAt: '2026-12-09T00:00:00Z',
  featuredOrder: 7.1,
  production: false,
 },
 {
  id: 'bucka',
  tagline: 'Portaria e pátio com aviso aos setores em tempo real',
  name: 'Portaria Bucka',
  category: 'Operação',
  status: 'Em implantação',
  description:
   'Controle de portaria da chegada à saída: leitura da DANFE no portão, aviso ao setor, liberação de doca, pátio ao vivo e chat entre setores.',
  outcome: 'Em implantação, com a base de cadastros real do cliente.',
  image: 'images/bucka.webp',
  demoUrl: 'https://bucka.ntinformatica.inf.br/',
  repoUrl: '',
  stack: ['Laravel', 'React', 'Reverb'],
  updatedAt: '2026-12-08T00:00:00Z',
  featuredOrder: 7.2,
  production: false,
 },
 {
  id: 'lgf-contabilidade',
  tagline: 'Site do escritório com guias sobre MEI e Simples',
  name: 'LGF Contabilidade',
  category: 'Institucional',
  description:
   'Site do escritório com páginas de serviço, contato e guias sobre abertura de MEI, saída do MEI, obrigações do Simples e organização de documentos.',
  outcome: 'Site do escritório no ar, com guias para quem procura um contador.',
  image: 'images/lgf-contabilidade.webp',
  demoUrl: 'https://lgfcontabilidade.com.br/',
  repoUrl: '',
  stack: ['HTML', 'CSS', 'JavaScript'],
  updatedAt: '2026-04-15T00:00:00Z',
  featuredOrder: 9,
 },
 {
  id: 'transcende',
  tagline: 'Site do estúdio com fluxo para escolher horário',
  name: 'Transcende',
  category: 'Institucional',
  description:
   'Presença do estúdio em Sumaré, com yoga, massagens, terapias, locação de espaços e fluxo para escolher horário.',
  outcome: 'O visitante encontra o serviço e segue para o agendamento pelo próprio site.',
  image: 'images/transcende.webp',
  demoUrl: 'https://transcende.vercel.app/',
  repoUrl: '',
  stack: ['HTML', 'CSS', 'JavaScript'],
  updatedAt: '2026-04-15T00:00:00Z',
  featuredOrder: 10,
 },
 {
  id: 'conecta-ifsp',
  tagline: 'Site do projeto de extensão do IFSP Guarulhos',
  name: 'Conecta IFSP',
  category: 'Extensão',
  description:
   'Site do projeto de extensão Conecta IFSP Guarulhos, da Engenharia da Computação, que aproxima o campus da comunidade e reúne as demandas da região.',
  outcome: 'Site do projeto no ar, desenvolvido em grupo na Engenharia da Computação.',
  image: 'images/conecta-ifsp.webp',
  demoUrl: 'https://g02.extencom.gru.br/',
  repoUrl: 'https://github.com/GuiEstevam/g02',
  stack: ['HTML', 'CSS', 'JavaScript'],
  updatedAt: '2026-12-09T00:00:00Z',
  featuredOrder: 11,
  production: false,
 },
 {
  id: 'horientando',
  tagline: 'TCC que aproxima alunos e orientadores no IFSP',
  name: 'Horientando',
  category: 'TCC',
  description:
   'Plataforma do TCC que aproxima alunos e orientadores do IFSP Guarulhos, com busca, afinidade por perfil e acompanhamento das etapas.',
  outcome: 'TCC com sistema completo em Laravel.',
  image: 'images/horientando.webp',
  demoUrl: '',
  repoUrl: 'https://github.com/GuiEstevam/Horientando',
  stack: ['Laravel', 'Livewire', 'Jetstream'],
  updatedAt: '2022-12-05T00:00:00Z',
  featuredOrder: 12,
  production: false,
 },
 {
  id: 'syncfinance',
  tagline: 'Finanças compartilhadas entre duas pessoas',
  name: 'SyncFinance',
  category: 'Open source',
  description:
   'Sistema financeiro colaborativo para duas pessoas, com transações, categorias, metas, painel e relatórios.',
  outcome: 'App Laravel e Vue.js para organizar finanças a dois.',
  image: 'images/syncfinance.webp',
  demoUrl: '',
  repoUrl: 'https://github.com/GuiEstevam/SyncFinance',
  stack: ['Laravel', 'Vue.js', 'Inertia'],
  updatedAt: '2025-09-09T00:00:00Z',
  featuredOrder: 13,
  production: false,
 },
];

const VISIBLE_CATALOG = PROJECT_CATALOG.filter(
 (project) => project.ready !== false
).sort((a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99));

/** Projetos contados em detalhe na seção Projetos (Nerdola Miner primeiro) */
export const CASE_STUDIES = VISIBLE_CATALOG.filter(
 (project) => project.caseStudy
).sort((a, b) => a.caseStudy - b.caseStudy);

/** Lista compacta: o restante, na ordem do catálogo (produção antes dos acadêmicos) */
export const OTHER_PROJECTS = VISIBLE_CATALOG.filter(
 (project) => !project.caseStudy
);

/** Projetos com site ou sistema no ar para clientes (número do hero) */
export function countLiveProjects() {
 return VISIBLE_CATALOG.filter(
  (project) => project.production !== false && project.demoUrl
 ).length;
}
