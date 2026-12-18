/**
 * Histórico profissional — fonte única da coluna "Experiência" da Trajetória
 *
 * startDate / endDate (ISO YYYY-MM-DD): duração calculada em runtime.
 * endDate omitido ou null = cargo atual.
 * compact: true = exibido sem descrição (experiências mais antigas).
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
   'Desenvolvo sistemas web sob medida para clientes diretos e mantenho os projetos em funcionamento depois da publicação. Os trabalhos estão na seção Projetos.',
  link: { href: '#projetos', label: 'Ver projetos' },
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
 },
 {
  id: 'conpos-ti',
  title: 'Assistente de TI',
  company: 'ConPos Contabilidade de Posição',
  period: 'abr 2020 · jan 2022',
  startDate: '2020-04-01',
  endDate: '2022-01-31',
  compact: true,
 },
];
