/**
 * Fonte única dos projetos exibidos no portfólio.
 *
 * Só aparece no site o que está aqui. Campos e onde cada um é usado:
 *   id            identificador estável (chave em testes e no HTML gerado)
 *   name          nome do projeto (cards, lista compacta, imagens OG)
 *   category      categoria curta (chip da lista compacta e filtro)
 *   description   um parágrafo (card do estudo de caso quando não há summary;
 *                 lista compacta quando não há tagline)
 *   summary       uma frase do estudo de caso (card em destaque e imagem OG)
 *   tagline       uma linha da lista compacta
 *   image         capa 16:10 em public/images (gerada por convert-project-images.py)
 *   demoUrl       site ou sistema no ar (botão "Visitar site"); vazio = sem link
 *   repoUrl       repositório público (botão "Código"); vazio = sem link
 *   stack         tecnologias (chips do card e rodapé da imagem OG)
 *   featuredOrder ordem de exibição (menor primeiro)
 *   caseStudy     posição entre os estudos de caso em destaque (1 = primeiro);
 *                 sem o campo, o projeto vai para a lista compacta
 *   caseUrl       página própria do estudo de caso (vira "Ler estudo de caso")
 *   linkLabel     texto do botão do estudo de caso (padrão "Visitar site")
 *   linkNote      aviso opcional ao lado do botão (ex.: acesso restrito)
 *   status        selo curto na lista compacta (ex.: "Em implantação")
 *   production    false = acadêmico, de estudo ou em implantação; fica fora
 *                 da contagem "Em produção" do hero
 *   ready         false = ainda não exibir (ex.: sem screenshot)
 *   en            textos em inglês para a home /en/ (tagline, summary,
 *                 description, category, status); campo ausente cai no pt-BR
 *
 * Números, datas e resultados: só o que foi conferido com o cliente ou no
 * código do projeto. Nada de estimativa.
 */

const PROJECT_CATALOG = [
 {
  id: 'ponto-corte',
  name: 'PontoCorte',
  category: 'SaaS',
  description:
   'SaaS de gestão integrada para barbearias de alto fluxo. Unifica agendamentos em tempo real, fluxo de caixa e lembretes automáticos por WhatsApp.',
  image: 'images/pontocorte.webp',
  demoUrl: 'https://app.pontocorte.com.br/',
  repoUrl: '',
  stack: ['PHP', 'Laravel', 'MySQL', 'Livewire', 'TailwindCSS'],
  featuredOrder: 2,
  caseStudy: 2,
  summary: 'Agenda, caixa e lembretes no mesmo app, para a barbearia largar a planilha.',
  caseUrl: '/projetos/pontocorte/',
  en: {
   category: 'SaaS',
   description: 'Management SaaS for busy barbershops. Brings real-time booking, cash flow and automatic WhatsApp reminders into one app.',
   summary: 'Schedule, cash and reminders in one app, so the barbershop can drop the spreadsheet.',
  },
 },
 {
  id: 'nerdola-miner',
  name: 'Nerdola Miner',
  category: 'E-commerce',
  description:
   'E-commerce de alto volume especializado em hardwares de mineração de Bitcoin (ASICs). Conta com integração de pagamentos, catálogo estruturado e calculadoras dinâmicas de rentabilidade em tempo real.',
  image: 'images/nerdolaminer.webp',
  demoUrl: 'https://nerdolaminer.com.br/',
  repoUrl: '',
  stack: ['PHP', 'Laravel', 'MySQL', 'Blade'],
  featuredOrder: 1,
  caseStudy: 1,
  summary: 'Vendia mineradoras de Bitcoin pelo WhatsApp. Hoje o cliente compra direto no site.',
  caseUrl: '/projetos/nerdola-miner/',
  en: {
   category: 'E-commerce',
   description: 'High-volume e-commerce for Bitcoin mining hardware (ASICs), with payment integration, a structured catalog and live profitability calculators.',
   summary: 'Used to sell Bitcoin miners over WhatsApp. Today customers buy straight from the site.',
  },
 },
 {
  id: 'pequeno-universo',
  tagline: 'Roupa de criança, da vitrine ao PIX, sem sair da loja',
  name: 'Pequeno Universo',
  category: 'E-commerce',
  description:
   'E-commerce de moda infantil com vitrine completa, carrinho, checkout via PIX, confirmação de pagamento e gestão de pedidos no painel administrativo.',
  image: 'images/pequeno-universo.webp',
  demoUrl: 'https://pequenouniversokids.com.br/',
  repoUrl: '',
  stack: ['Laravel', 'Vue.js', 'Filament', 'MySQL'],
  featuredOrder: 4,
  caseUrl: '/projetos/pequeno-universo/',
  en: {
   category: 'E-commerce',
   tagline: 'Kids clothing, from the shop window to PIX, without leaving the store',
   description: 'Children\'s fashion e-commerce with a full storefront, cart, PIX checkout, payment confirmation and order management in the admin panel.',
  },
 },
 {
  id: 'whatsapp-api',
  tagline: 'Avisa o cliente sem mandar a mesma mensagem duas vezes',
  name: 'Conector WhatsApp API',
  category: 'Integração',
  description:
   'Serviço em Python e FastAPI rodando em Docker para envio de notificações via Meta Cloud API, com webhook de entrega, idempotência, deduplicação automática e controle de limites.',
  image: 'images/whatsapp-api.webp',
  demoUrl: '',
  repoUrl: '',
  stack: ['Python', 'FastAPI', 'Docker'],
  featuredOrder: 5,
  en: {
   category: 'Integration',
   tagline: 'Notifies the customer without sending the same message twice',
   description: 'Python and FastAPI service running in Docker that sends notifications through the Meta Cloud API, with delivery webhook, idempotency, automatic deduplication and rate control.',
  },
 },
 {
  id: 'ntinformatica',
  tagline: 'Por onde a empresa de TI recebe pedidos de suporte',
  name: 'NT Informática',
  category: 'Institucional',
  description:
   'Portal institucional e de captação de clientes para empresa de suporte e gestão de infraestrutura de TI corporativa, integrado a sistemas de chamados.',
  image: 'images/ntinformatica.webp',
  demoUrl: 'https://ntinformatica.inf.br/',
  repoUrl: '',
  stack: ['HTML', 'CSS', 'JavaScript'],
  featuredOrder: 9,
  en: {
   category: 'Institutional',
   tagline: 'Where the IT company receives support requests',
   description: 'Institutional and lead-generation site for a corporate IT support and infrastructure company, integrated with its ticketing systems.',
  },
 },
 {
  id: 'frota-segura',
  name: 'Frota Segura',
  category: 'Operação',
  description:
   'Sistema de gestão de frota com ficha por veículo, QR Code, checklist, sinistros e leitura de CRLV e CNH em PDF, em português, inglês e chinês.',
  image: 'images/frota-segura.webp',
  demoUrl: 'https://frota.brginvestigacoes.com.br/',
  repoUrl: '',
  stack: ['Python', 'Flask', 'PostgreSQL'],
  featuredOrder: 3,
  caseStudy: 3,
  caseUrl: '/projetos/frota-segura/',
  summary: 'Aponte o celular para o QR Code e saiba na hora se o veículo pode rodar.',
  en: {
   category: 'Operations',
   description: 'Fleet management system with a page per vehicle, QR Code, checklists, accident records and vehicle and driver documents read from PDF, in Portuguese, English and Chinese.',
   summary: 'Point your phone at the QR Code and know right away whether the vehicle can go out.',
  },
 },
 {
  id: 'atrio',
  tagline: 'O chat e o ramal da empresa na mesma tela',
  name: 'Átrio',
  category: 'Operação',
  description:
   'Comunicação interna com histórico no servidor, busca, trilha de auditoria e telefonia junto do chat.',
  image: 'images/atrio.webp',
  demoUrl: 'https://intranet.ntinformatica.inf.br/',
  repoUrl: '',
  stack: ['TypeScript', 'React', 'PostgreSQL'],
  featuredOrder: 6,
  en: {
   category: 'Operations',
   tagline: 'Company chat and phone extension on the same screen',
   description: 'Internal communication with server-side history, search, audit trail and telephony next to the chat.',
  },
 },
 {
  id: 'comanda',
  tagline: 'O garçom anota no celular e o pedido aparece na cozinha',
  name: 'Comanda',
  category: 'Operação',
  status: 'Em implantação',
  description:
   'Sistema de restaurante: o garçom lança o pedido no celular, a cozinha vê e marca Pronto, o caixa fecha a conta. Inclui cardápio público por QR Code.',
  image: 'images/comanda.webp',
  demoUrl: 'https://paixao.guiestevam.com.br/cardapio/paixao-do-bairro',
  repoUrl: '',
  stack: ['Laravel', 'React', 'Reverb'],
  featuredOrder: 7,
  production: false,
  en: {
   category: 'Operations',
   status: 'Being rolled out',
   tagline: 'The waiter takes the order on the phone and it shows up in the kitchen',
   description: 'Restaurant system: the waiter enters the order on the phone, the kitchen sees it and marks it Ready, the cashier closes the bill. Includes a public QR Code menu.',
  },
 },
 {
  id: 'bucka',
  tagline: 'O caminhão chega no portão e o setor já fica sabendo',
  name: 'Portaria Bucka',
  category: 'Operação',
  status: 'Em implantação',
  description:
   'Controle de portaria da chegada à saída: leitura da DANFE no portão, aviso ao setor, liberação de doca, pátio ao vivo e chat entre setores.',
  image: 'images/bucka.webp',
  demoUrl: 'https://bucka.ntinformatica.inf.br/',
  repoUrl: '',
  stack: ['Laravel', 'React', 'Reverb'],
  featuredOrder: 8,
  production: false,
  en: {
   category: 'Operations',
   status: 'Being rolled out',
   tagline: 'The truck reaches the gate and the department already knows',
   description: 'Gate control from arrival to departure: invoice reading at the gate, department alerts, dock release, live yard view and chat between departments.',
  },
 },
 {
  id: 'lgf-contabilidade',
  tagline: 'Responde dúvidas de MEI e Simples antes da conversa',
  name: 'LGF Contabilidade',
  category: 'Institucional',
  description:
   'Site do escritório com páginas de serviço, contato e guias sobre abertura de MEI, saída do MEI, obrigações do Simples e organização de documentos.',
  image: 'images/lgf-contabilidade.webp',
  demoUrl: 'https://lgfcontabilidade.com.br/',
  repoUrl: '',
  stack: ['HTML', 'CSS', 'JavaScript'],
  featuredOrder: 10,
  en: {
   category: 'Institutional',
   tagline: 'Answers small-business tax questions before the first call',
   description: 'Accounting firm site with service pages, contact and guides on registering as a sole proprietor, leaving that regime, simplified-tax obligations and organizing documents.',
  },
 },
 {
  id: 'transcende',
  tagline: 'Yoga, massagem e terapia com horário escolhido no site',
  name: 'Transcende',
  category: 'Institucional',
  description:
   'Presença do estúdio em Sumaré, com yoga, massagens, terapias, locação de espaços e fluxo para escolher horário.',
  image: 'images/transcende.webp',
  demoUrl: 'https://transcende.vercel.app/',
  repoUrl: '',
  stack: ['HTML', 'CSS', 'JavaScript'],
  featuredOrder: 11,
  en: {
   category: 'Institutional',
   tagline: 'Yoga, massage and therapy with the time slot picked on the site',
   description: 'Online presence for a studio in Sumaré, with yoga, massage, therapies, space rental and a flow to pick a time slot.',
  },
 },
 {
  id: 'conecta-ifsp',
  tagline: 'Aproxima o IFSP Guarulhos do que a região precisa',
  name: 'Conecta IFSP',
  category: 'Extensão',
  description:
   'Site do projeto de extensão Conecta IFSP Guarulhos, da Engenharia da Computação, que aproxima o campus da comunidade e reúne as demandas da região.',
  image: 'images/conecta-ifsp.webp',
  demoUrl: 'https://g02.extencom.gru.br/',
  repoUrl: 'https://github.com/GuiEstevam/g02',
  stack: ['HTML', 'CSS', 'JavaScript'],
  featuredOrder: 12,
  production: false,
  en: {
   category: 'Outreach',
   tagline: 'Brings IFSP Guarulhos closer to what the region needs',
   description: 'Site for the Conecta IFSP Guarulhos outreach project, from the Computer Engineering program, connecting the campus with the community and gathering the region\'s demands.',
  },
 },
 {
  id: 'horientando',
  tagline: 'Ajuda o aluno a achar o orientador certo para o TCC',
  name: 'Horientando',
  category: 'TCC',
  description:
   'Plataforma do TCC que aproxima alunos e orientadores do IFSP Guarulhos, com busca, afinidade por perfil e acompanhamento das etapas.',
  image: 'images/horientando.webp',
  demoUrl: '',
  repoUrl: 'https://github.com/GuiEstevam/Horientando',
  stack: ['Laravel', 'Livewire', 'Jetstream'],
  featuredOrder: 13,
  production: false,
  en: {
   category: 'Final project',
   tagline: 'Helps students find the right advisor for their final project',
   description: 'Final-project platform that matches students and advisors at IFSP Guarulhos, with search, profile affinity and progress tracking.',
  },
 },
 {
  id: 'syncfinance',
  tagline: 'As contas de duas pessoas num lugar só',
  name: 'SyncFinance',
  category: 'Open source',
  description:
   'Sistema financeiro colaborativo para duas pessoas, com transações, categorias, metas, painel e relatórios.',
  image: 'images/syncfinance.webp',
  demoUrl: '',
  repoUrl: 'https://github.com/GuiEstevam/SyncFinance',
  stack: ['Laravel', 'Vue.js', 'Inertia'],
  featuredOrder: 14,
  production: false,
  en: {
   category: 'Open source',
   tagline: 'Two people\'s finances in one place',
   description: 'Collaborative finance system for two people, with transactions, categories, goals, dashboard and reports.',
  },
 },
];

const VISIBLE_CATALOG = PROJECT_CATALOG.filter(
 (project) => project.ready !== false
).sort((a, b) => (a.featuredOrder ?? 99) - (b.featuredOrder ?? 99));

/** Estudos de caso em destaque na seção Projetos, na ordem de caseStudy (Nerdola Miner primeiro) */
export const CASE_STUDIES = VISIBLE_CATALOG.filter(
 (project) => project.caseStudy
).sort((a, b) => a.caseStudy - b.caseStudy);

/** Lista compacta: o restante, na ordem do catálogo (produção antes dos acadêmicos) */
export const OTHER_PROJECTS = VISIBLE_CATALOG.filter(
 (project) => !project.caseStudy
);

/**
 * Número "Em produção" do hero. Conta um projeto quando, ao mesmo tempo:
 *   - está visível (ready !== false);
 *   - tem site ou sistema no ar (demoUrl preenchido);
 *   - não é acadêmico, de estudo nem está em implantação (production !== false).
 * Hoje são 8: PontoCorte, Nerdola Miner, Pequeno Universo, Frota Segura, Átrio,
 * NT Informática, LGF Contabilidade e Transcende. O Conector WhatsApp API fica
 * de fora por não ter endereço público.
 */
export function countLiveProjects() {
 return VISIBLE_CATALOG.filter(
  (project) => project.production !== false && project.demoUrl
 ).length;
}
