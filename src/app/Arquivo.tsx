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
import { perfil } from './perfil';

/** A página inteira. Cada idioma monta esta mesma peça com o seu conteúdo. */
export function Arquivo({ conteudo }: { conteudo: Conteudo }) {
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
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(perfil(conteudo)).replaceAll('<', '\\u003c'),
        }}
      />
    </>
  );
}
