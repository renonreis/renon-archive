import { Anexos } from '@/cenas/anexos/Anexos';
import { Boot } from '@/cenas/boot/Boot';
import { Bordo } from '@/cenas/bordo/Bordo';
import { Canal } from '@/cenas/canal/Canal';
import { Descida } from '@/cenas/descida/Descida';
import { Inventario } from '@/cenas/inventario/Inventario';
import { Operador } from '@/cenas/operador/Operador';
import type { Conteudo } from '@/content/tipos';
import { Moldura } from '@/moldura/Moldura';
import { Projetos } from '@/projetos/Projetos';

/** A página inteira. Cada idioma monta esta mesma peça com o seu conteúdo. */
export function Arquivo({ conteudo }: { conteudo: Conteudo }) {
  const pessoa = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    name: 'Renon Reis',
    jobTitle: 'Senior Software Engineer & Tech Lead',
    url: 'https://renon.dev',
    address: { '@type': 'PostalAddress', addressLocality: 'Curitiba', addressCountry: 'BR' },
    sameAs: [conteudo.contato.linkedin, conteudo.contato.github],
  };
  return (
    <>
      <a
        href="#registros"
        className="fixed -top-15 left-4 z-50 bg-ambar px-3 py-2 text-fundo focus:top-3"
      >
        {conteudo.textos.pular}
      </a>
      <main>
        <Boot />
        <Descida />
        <Projetos />
        <Anexos />
        <Bordo />
        <Inventario />
        <Operador />
        <Canal />
      </main>
      <Moldura />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(pessoa).replaceAll('<', '\\u003c') }}
      />
    </>
  );
}
