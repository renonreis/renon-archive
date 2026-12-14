'use client';

import { useState, type CSSProperties } from 'react';
import { Metricas } from '@/componentes/Metricas';
import { Rico } from '@/componentes/Rico';
import { useConteudo } from '@/content/contexto';
import type { Registro } from '@/content/tipos';
import { Folha } from './Folha';
import { fecharProjeto } from './rota';

/** Um projeto na parede do fundo. Sair de `hidden` reinicia as animações CSS da prancha. */
export function Projeto({
  registro: r,
  aberto,
  animar,
  atraso,
}: {
  registro: Registro;
  aberto: boolean;
  animar: boolean;
  /** Quanto falta pra sala aparecer, em ms: o desenho só começa depois. */
  atraso: number;
}) {
  const { textos } = useConteudo();
  const t = textos.registros;
  const [maquina] = textos.prompt.split('$');
  const comando = t.abrir + r.id;
  // O desenho conta a história uma vez. Na volta, a folha já está pronta.
  const [tocou, setTocou] = useState(false);
  const [antes, setAntes] = useState(false);
  if (antes !== animar) {
    setAntes(animar);
    if (antes) setTocou(true);
  }
  const tocar = animar && !tocou;

  return (
    <article
      id={`registros-${r.id}`}
      hidden={!aberto}
      data-rola
      data-animar={tocar || undefined}
      className="absolute inset-0 overflow-y-auto overscroll-contain px-3 pb-8 lg:px-10 lg:pt-[26px] lg:pb-5 curto:lg:px-7 curto:lg:pt-3"
    >
      <div className="sticky top-0 z-3 flex items-center justify-between gap-4 border-b border-dashed border-traco bg-fundo lg:static lg:pb-2">
        <span>
          <span aria-hidden className="text-discreto">
            <span className="max-sm:hidden">{maquina}</span>$
          </span>{' '}
          <span
            className={`text-tinta ${tocar ? 'digitado inline-block' : ''}`}
            style={{ '--letras': comando.length } as CSSProperties}
          >
            {comando}
          </span>
        </span>{' '}
        <span className="flex items-center gap-7">
          <span className="hidden text-micro tracking-[0.1em] text-ambar lg:inline">{r.meta}</span>{' '}
          <button
            type="button"
            onClick={fecharProjeto}
            className="-mr-3 flex min-h-12 items-center gap-2 px-3 text-micro tracking-[0.1em] text-tinta uppercase transition-colors hover:text-ambar lg:-my-3 lg:min-h-10"
          >
            <span className="max-md:sr-only">{t.fechar}</span>
            <svg
              aria-hidden
              viewBox="0 0 12 12"
              fill="none"
              strokeWidth="1.4"
              className="size-3.5 stroke-ambar md:size-3"
            >
              <path d="M1 1L11 11M11 1L1 11" />
            </svg>
          </button>
        </span>
      </div>
      <p className="mt-4 text-nano tracking-[0.1em] text-ambar lg:hidden">{r.meta}</p>
      <h2
        id={`projeto-${r.id}`}
        tabIndex={-1}
        className="mt-3 mb-5 font-serif text-[38px]/10 tracking-[-0.02em] outline-none lg:my-6 lg:text-[clamp(48px,4.45vw,64px)]/[1] curto:lg:my-3.5 curto:lg:text-[42px]/[44px]"
      >
        <Rico>{r.titulo}</Rico>
      </h2>
      <div className="grid items-start gap-7 md:grid-cols-[minmax(0,300px)_minmax(0,1fr)] lg:grid-cols-[minmax(0,340px)_minmax(0,1fr)] lg:gap-12 curto:lg:gap-9">
        <div className="flex flex-col gap-4.5 max-md:order-2 curto:gap-3">
          {(
            [
              [t.problema, r.problema],
              [t.acao, r.acao],
              [t.resultado, r.resultado],
            ] as const
          ).map(([rotulo, texto]) => (
            <div key={rotulo}>
              <h3 className="mb-1.5 text-micro tracking-[0.12em] text-discreto curto:mb-1">
                {rotulo}
              </h3>
              <p className="text-[13px]/[21px] text-apoio curto:leading-[19px]">
                <Rico>{texto}</Rico>
              </p>
            </div>
          ))}
          <Metricas
            key={tocar ? 'contando' : 'parada'}
            contar={tocar}
            atraso={atraso}
            itens={r.metricas}
            className="mt-1 flex gap-6.5 border-t border-linha pt-4 curto:pt-3"
          />
        </div>
        <Folha registro={r} aberta={aberto && animar} />
      </div>
    </article>
  );
}
