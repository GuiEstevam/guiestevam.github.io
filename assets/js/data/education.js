/**
 * Formação acadêmica — coluna "Formação e publicação" da Trajetória
 * publication: artigo ligado ao curso (exibido dentro do item).
 * en: textos em inglês para a home /en/ (title, institution, status,
 *     publication.kind); o título do artigo fica no original.
 */

export const EDUCATION_ITEMS = [
 {
  id: 'engenharia-computacao',
  title: 'Engenharia da Computação',
  institution: 'Instituto Federal de São Paulo (IFSP)',
  period: '2026 · 2029',
  status: 'Em andamento',
  current: true,
  en: {
   title: 'Computer Engineering',
   institution: 'Federal Institute of São Paulo (IFSP)',
   status: 'In progress',
  },
 },
 {
  id: 'pos-gestao-si',
  title: 'Pós-graduação em Gestão de Sistemas de Informação',
  institution: 'Instituto Federal de São Paulo (IFSP)',
  period: '2024 · 2025',
  status: 'Concluída',
  publication: {
   kind: 'Artigo publicado',
   venue: 'SDC Guarulhos',
   title:
    'Impacto de fatores socioeconômicos no desempenho acadêmico: uma análise preditiva com dados do NAEP',
   href: 'https://sdc.guarulhos.sp.gov.br/index.php/SDC/article/view/1785',
  },
  en: {
   title: 'Graduate degree in Information Systems Management',
   institution: 'Federal Institute of São Paulo (IFSP)',
   status: 'Completed',
   publication: {
    kind: 'Published paper',
   },
  },
 },
 {
  id: 'ads',
  title: 'Análise e Desenvolvimento de Sistemas',
  institution: 'Instituto Federal de São Paulo (IFSP)',
  period: '2019 · 2022',
  status: 'Concluído',
  en: {
   title: 'Systems Analysis and Development',
   institution: 'Federal Institute of São Paulo (IFSP)',
   status: 'Completed',
  },
 },
];
