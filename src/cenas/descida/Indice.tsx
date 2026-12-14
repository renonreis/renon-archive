import type { ComponentProps } from 'react';
import { LinkPrompt } from '@/componentes/Prompt';
import { Rico } from '@/componentes/Rico';
import { useConteudo } from '@/content/contexto';
import { useAbrir } from '@/projetos/useAbrir';

/** O fim da escada: projetos e empresas num lugar só, pra quem desceu sem abrir nenhuma porta. */
export function Indice() {
  const { niveis, registros, textos } = useConteudo();
  const t = textos.descida;
  const abrir = useAbrir();
  return (
    <>
      <h2 className="font-serif text-[40px]/[42px] tracking-[-0.02em] md:text-[72px]/[72px] curto:text-[52px]/[52px] apertado:text-[32px]/[34px] md:[&_em]:block">
        <Rico>{t.fimTitulo}</Rico>
      </h2>
      <div
        data-spec="<Indice /> · serif 26 · mono 12"
        className="mt-5 md:mt-6.5 curto:mt-4 apertado:mt-3"
      >
        <div className="flex justify-between border-b border-linha pb-2 text-micro tracking-[0.12em] whitespace-nowrap text-discreto uppercase">
          <span>{t.fimRotulo}</span> <span className="max-[400px]:hidden">{t.fimOrdem}</span>
        </div>
        <ul>
          {registros.map((r) => (
            <Linha key={r.id} {...abrir(r.id)} anos={r.anos} nome={r.nome} resumo={r.resumo} />
          ))}
          {/* empresa sem projeto pra abrir também entra na conta: a linha leva ao diário */}
          {niveis.map(
            (nivel) =>
              !nivel.projetos &&
              'bordo' in nivel.destino && (
                <Linha
                  key={nivel.n}
                  href={`#bordo-${nivel.destino.bordo}`}
                  seta="↓"
                  anos={`${nivel.ano}—${nivel.fim.slice(-2)}`}
                  nome={nivel.nome}
                  resumo={nivel.metricas[0].join(' ').toLowerCase()}
                />
              ),
          )}
        </ul>
      </div>
      <LinkPrompt href="#anexos" seta="↓" className="mt-4 md:mt-6.5 curto:mt-4 apertado:mt-3">
        {t.fimAcao}
      </LinkPrompt>
    </>
  );
}

function Linha({
  anos,
  nome,
  resumo,
  seta = '→',
  ...link
}: ComponentProps<'a'> & { anos: string; nome: string; resumo: string; seta?: string }) {
  return (
    <li className="pointer-events-auto border-b border-linha">
      <a
        {...link}
        className="group grid grid-cols-[58px_1fr_17px] items-baseline gap-x-3 py-1.5 md:grid-cols-[68px_134px_1fr_17px] md:py-2.5 curto:py-1.5 apertado:grid-cols-[96px_1fr_17px]"
      >
        <span className="text-discreto apertado:hidden">{anos}</span>{' '}
        <span className="font-serif text-[22px]/6 text-tinta transition-colors group-hover:text-ambar group-focus-visible:text-ambar md:text-[26px]/7">
          {nome}
        </span>{' '}
        <span className="text-apoio max-md:col-start-2 max-md:row-start-2 apertado:col-start-2 apertado:row-start-1">
          {resumo}
        </span>
        <span aria-hidden className="text-right text-ambar max-md:col-start-3 max-md:row-start-1">
          {seta}
        </span>
      </a>
    </li>
  );
}
