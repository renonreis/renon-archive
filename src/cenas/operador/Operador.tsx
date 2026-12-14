'use client';

import Image from 'next/image';
import { useRef } from 'react';
import { Temperatura, Tempo } from '@/componentes/Clima';
import { Prompt, Rotulo } from '@/componentes/Prompt';
import { Rico } from '@/componentes/Rico';
import { useConteudo } from '@/content/contexto';
import { useEntrada } from '@/lib/useEntrada';
import { site, useSite } from '@/store/site';
import { Charada } from './Charada';
import retrato from './retrato.png';

export function Operador() {
  const { comandos, textos, jogando } = useConteudo();
  const t = textos.operador;
  const texto = useRef<HTMLDivElement>(null);
  useEntrada(texto);
  const clima = useSite((s) => s.clima);
  const wasted = useSite((s) => s.wasted);

  return (
    <section
      id="operador"
      aria-labelledby="operador-titulo"
      className="parada relative grid cena gap-10 md:grid-cols-[300px_minmax(0,1fr)] md:gap-14 lg:grid-cols-[min(420px,(100svh-200px)*0.75)_minmax(0,1fr)] lg:gap-25"
    >
      <figure
        data-spec={`<Retrato /> · 3:4 · ${textos.specs.retrato}`}
        className="aspect-3/4 w-full max-w-[360px] self-start border border-traco md:max-w-none"
      >
        <div className="size-full overflow-hidden">
          {/* um ponto por pixel de tela: redimensionar borraria o pontilhado, então a moldura corta */}
          <Image
            src={retrato}
            alt={t.retrato}
            unoptimized
            className="size-full object-none object-[50%_40%] [image-rendering:pixelated]"
          />
        </div>
      </figure>
      <div ref={texto} className="entrada flex flex-col">
        <h2 id="operador-titulo">
          <Rotulo>{t.rotulo}</Rotulo>
        </h2>
        <blockquote
          data-spec="<Citacao /> · serif 44/52"
          className="mt-5.5 mb-8.5 font-serif text-[30px]/9 tracking-[-0.01em] lg:text-[44px]/[52px] ficha:mt-3 ficha:mb-4 ficha:text-[34px]/[40px]"
        >
          <Rico>{t.citacao}</Rico>
        </blockquote>
        <dl data-spec="<Ficha /> · mono 14/24" className="border-t border-linha">
          {t.linhas.map(({ rotulo, texto: conteudo, resposta }) => (
            <div
              key={rotulo}
              className="flex flex-col gap-x-3 gap-y-1 border-b border-linha py-3 last:border-b-0 md:flex-row md:items-baseline ficha:py-1.5"
            >
              <dt className="w-36 shrink-0 text-micro tracking-[0.12em] whitespace-nowrap text-discreto">
                {rotulo}
              </dt>
              <dd className="text-corpo text-pretty whitespace-pre-line text-apoio ficha:text-[13px]/5">
                {conteudo}
                {resposta && (
                  <>
                    {' '}
                    <Charada resposta={resposta} />
                  </>
                )}
              </dd>
            </div>
          ))}
        </dl>
        <div className="mt-10 flex flex-col justify-between gap-x-4 border-t border-dashed border-traco pt-3.5 text-micro tracking-[0.1em] text-discreto uppercase md:mt-auto md:flex-row">
          <span>
            {t.agora} · <Temperatura /> · <Tempo />
            {clima && clima !== 'sem-sinal' && (
              <>
                {' '}
                · {t.umidade} <b className="font-normal text-tinta">{clima.umidade}%</b> · {t.lido}{' '}
                {clima.hora}
              </>
            )}
          </span>
          <button
            type="button"
            onClick={() => site.definir({ wasted: true })}
            className="self-start py-3 normal-case transition-colors hover:text-ambar focus-visible:text-ambar md:py-0"
          >
            /{comandos.jogando.nome}
          </button>
        </div>
        <p aria-live="polite" className="mt-2.5 min-h-5 text-apoio">
          {wasted && (
            <>
              <Prompt seta="→">/{comandos.jogando.nome}</Prompt>{' '}
              <span className="text-ambar">{jogando}</span>
            </>
          )}
        </p>
      </div>
    </section>
  );
}
