/**
 * Histórico profissional — fonte única da coluna "Experiência" da Trajetória
 *
 * startDate / endDate (ISO YYYY-MM-DD): duração calculada em runtime.
 * endDate omitido ou null = cargo atual.
 * compact: true = exibido sem descrição (experiências mais antigas).
 * en: textos em inglês para a home /en/ (title, company, period, description,
 *     link.label); campo ausente cai no pt-BR.
 */

export const EXPERIENCE_ITEMS = [
 {
  id: 'freelance',
  title: 'Desenvolvedor Full Stack',
  company: 'Autônomo',
  period: 'desde jun 2024',
  startDate: '2024-06-01',
  endDate: null,
  current: true,
  description:
   'Lojas, sites e sistemas sob medida, combinados direto com o cliente.',
  link: { href: '#projetos', label: 'Ver projetos' },
  en: {
   title: 'Full Stack Developer',
   company: 'Freelance',
   period: 'since Jun 2024',
   description: 'Stores, websites and custom systems, agreed directly with the client.',
   link: {
    label: 'See projects',
   },
  },
 },
 {
  id: 'nt-servicos',
  title: 'Analista de Infraestrutura e Suporte Técnico',
  company: 'NT Serviços e Comércio de Informática',
  period: 'desde ago 2023',
  startDate: '2023-08-01',
  endDate: null,
  current: true,
  description:
   'Administração de servidores Linux e Windows Server, virtualização com VMware e Proxmox e redes com OpenVPN, com suporte N2 e N3 na resolução de incidentes. Também desenvolvi o site institucional e o Átrio, de chat e telefonia internos.',
  en: {
   title: 'Infrastructure and Technical Support Analyst',
   period: 'since Aug 2023',
   description: 'Administration of Linux and Windows Server machines, virtualization with VMware and Proxmox and networking with OpenVPN, with L2 and L3 support on incident resolution. Also built the company website and Átrio, the internal chat and telephony tool.',
  },
 },
 {
  id: 'unimais-fullstack',
  title: 'Desenvolvedor Full Stack',
  company: 'UNIMAIS, Faculdade Educamais',
  period: 'jan 2022 · dez 2022',
  startDate: '2022-01-01',
  endDate: '2022-12-31',
  description:
   'Desenvolvimento e testes de um produto em implantação, em equipe remota: novas funcionalidades, correção de bugs e evolução de fluxos em Laravel, Vue.js e MySQL.',
  en: {
   title: 'Full Stack Developer',
   period: 'Jan 2022 · Dec 2022',
   description: 'Development and testing of a product being rolled out, on a remote team: new features, bug fixes and workflow improvements in Laravel, Vue.js and MySQL.',
  },
 },
 {
  id: 'conpos-ti',
  title: 'Assistente de TI',
  company: 'ConPos Contabilidade de Posição',
  period: 'abr 2020 · jan 2022',
  startDate: '2020-04-01',
  endDate: '2022-01-31',
  compact: true,
  en: {
   title: 'IT Assistant',
   period: 'Apr 2020 · Jan 2022',
  },
 },
];
