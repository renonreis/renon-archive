import retrato from '@/cenas/operador/retrato.png';
import type { Conteudo } from '@/content/tipos';

export const SITE = 'https://renon.dev';

/** O endereço de uma página ou arquivo, por extenso: quem lê de fora não sabe onde está. */
export const completo = (caminho: string) => new URL(caminho, SITE).href;

export const NOME = 'Renon Reis';
export const CARGO = 'Senior Software Engineer & Tech Lead';
/** O site antigo e o GitHub usam estes. É o que liga o que já foi publicado a esta página. */
const OUTROS_NOMES = ['Renon dos Reis', 'Renon Rodrigues dos Reis'];
const EMPRESA = { nome: 'Raio', url: 'https://raio.work' };
/** O que a busca deve associar ao nome. Tudo está no inventário, e os testes cobram isso. */
export const ASSUNTOS = [
  'front-end',
  'React',
  'Next.js',
  'TypeScript',
  'Design Systems',
  'micro-frontends',
  'WCAG/ARIA',
  'Core Web Vitals',
];

/** Os dados estruturados: de quem é a página, dito pra máquinas (schema.org). */
export const perfil = ({ caminho, contato, idioma, meta }: Conteudo) => ({
  '@context': 'https://schema.org',
  '@type': 'ProfilePage',
  url: completo(caminho),
  name: meta.titulo,
  inLanguage: idioma,
  mainEntity: {
    // o mesmo nos dois idiomas: são duas páginas, uma pessoa só
    '@type': 'Person',
    '@id': `${SITE}/#renon`,
    name: NOME,
    alternateName: OUTROS_NOMES,
    jobTitle: CARGO,
    description: meta.descricao,
    url: SITE,
    image: completo(retrato.src),
    email: contato.email,
    address: { '@type': 'PostalAddress', addressLocality: 'Curitiba', addressCountry: 'BR' },
    worksFor: { '@type': 'Organization', name: EMPRESA.nome, url: EMPRESA.url },
    knowsAbout: ASSUNTOS,
    sameAs: [contato.linkedin, contato.github],
  },
});
