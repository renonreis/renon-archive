import type { CSSProperties, ReactNode } from 'react';
import { useConteudo } from '@/content/contexto';
import type { Anexo } from '@/content/tipos';
import { foco } from './Planta';

export interface PropsDaSala {
  anexo: Anexo;
  aberta: boolean;
  aoSair: () => void;
}

/** A moldura de toda sala: abre por cima da planta, com o nome e a saída na barra. */
export function Sala({
  anexo,
  aberta,
  aoSair,
  fora,
  children,
}: PropsDaSala & {
  /** O que fica do lado de fora da parede. */
  fora?: ReactNode;
  children: ReactNode;
}) {
  const t = useConteudo().textos.anexos;
  const nome = `${anexo.n} · ${anexo.nome}`;
  return (
    <div
      id={`sala-${anexo.id}`}
      role="region"
      aria-label={nome}
      hidden={!aberta}
      style={{ '--foco': foco(anexo.id) } as CSSProperties}
      className="interior absolute inset-0 flex flex-col"
    >
      {fora}
      <div className="flex min-h-0 flex-1 flex-col border border-ambar bg-ambar/4">
        <div className="flex min-h-9 shrink-0 items-center justify-between border-b border-ambar/40 pl-3 text-nano tracking-[0.1em] whitespace-nowrap text-ambar uppercase max-[360px]:pl-2 max-[360px]:tracking-normal sm:pl-4 sm:text-micro">
          {nome}
          <button
            type="button"
            onClick={aoSair}
            className="-my-px px-3 py-3 text-tinta transition-colors hover:text-ambar max-[360px]:px-2 sm:px-4 md:py-2.5"
          >
            <span aria-hidden className="text-ambar">
              ←
            </span>{' '}
            {t.sair}
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}
