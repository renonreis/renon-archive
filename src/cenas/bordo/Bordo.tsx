'use client';

import { useEffect, useRef } from 'react';
import { Cursor, Rotulo } from '@/componentes/Prompt';
import { Rico } from '@/componentes/Rico';
import { useConteudo } from '@/content/contexto';
import { embaralhar } from '@/lib/embaralhar';
import { movimentoReduzido } from '@/lib/navegador';
import { BORDO } from '@/lib/rolagem';
import { useEntrada } from '@/lib/useEntrada';
import { useSite } from '@/store/site';

/** De uma entrada pra seguinte, quando várias se decifram juntas. Em ms. */
const PASSO = 70;

export function Bordo() {
  const { bordo, niveis, textos } = useConteudo();
  const t = textos.bordo;
  const lista = useRef<HTMLOListElement>(null);
  const texto = useRef<HTMLDivElement>(null);
  useEntrada(lista);
  useEntrada(texto);

  // A cada chegada, as datas e os textos se decifram. No celular a lista passa da tela, e as
  // de baixo esperam a vez de aparecer.
  const chegou = useSite((s) => s.cena === BORDO);
  useEffect(() => {
    if (!chegou || movimentoReduzido()) return;
    const desfazer: (() => void)[] = [];
    const observador = new IntersectionObserver((itens) => {
      itens
        .filter((item) => item.isIntersecting)
        .forEach(({ target }, i) => {
          observador.unobserve(target);
          for (const el of target.querySelectorAll<HTMLElement>('[data-decifra]'))
            desfazer.push(embaralhar(el, i * PASSO));
        });
    });
    for (const item of lista.current!.children) observador.observe(item);
    return () => {
      observador.disconnect();
      desfazer.forEach((fn) => fn());
    };
  }, [chegou]);

  return (
    <section
      id="bordo"
      aria-labelledby="bordo-titulo"
      className="parada relative grid cena items-start gap-10 md:grid-cols-[260px_minmax(0,1fr)] md:gap-10 lg:grid-cols-[360px_minmax(0,1fr)] lg:gap-16 curto:grid-cols-[300px_minmax(0,1fr)] curto:gap-14"
    >
      <div ref={texto} className="entrada">
        <Rotulo>{t.rotulo}</Rotulo>
        <h2
          id="bordo-titulo"
          className="mt-4.5 mb-5.5 font-serif text-[44px]/[46px] tracking-[-0.02em] md:text-[56px]/[54px] lg:text-[72px]/[70px] curto:text-[52px]/[52px]"
        >
          <Rico>{t.titulo}</Rico>
        </h2>
        <p className="max-w-[360px] text-corpo text-apoio">{t.texto}</p>
      </div>
      <ol ref={lista} data-spec="<Bordo /> · serif 24/29" className="entrada flex flex-col">
        {bordo.map((entrada, i) => {
          const atual = i === 0;
          const nivel = niveis[entrada.nivel];
          return (
            <li
              key={entrada.data}
              id={`bordo-${entrada.data}`}
              style={{ '--i': i } as React.CSSProperties}
              className="flex scroll-mt-[35svh] flex-wrap items-baseline gap-x-3.5 gap-y-1.5 border-b border-linha py-4 target:animate-destaque md:flex-nowrap md:gap-7 curto:py-3"
            >
              <time
                data-decifra
                dateTime={entrada.data.replace('.', '-')}
                className="w-19 shrink-0 text-[13px] tracking-[0.06em] text-ambar"
              >
                {entrada.data}
              </time>{' '}
              <span
                className={`order-3 basis-full font-serif text-[21px]/[27px] md:order-none md:flex-1 md:basis-auto md:text-[24px]/[29px] curto:text-[21px]/[26px] ${atual ? 'text-tinta' : 'text-apoio'}`}
              >
                <span data-decifra>{entrada.texto}</span>
                {atual && <Cursor />}
              </span>{' '}
              <a
                href={`#nivel-${nivel.n}`}
                className="ml-auto shrink-0 py-2 text-nano tracking-[0.12em] whitespace-nowrap text-discreto uppercase transition-colors hover:text-ambar focus-visible:text-ambar md:w-[150px] md:py-0 md:text-right"
              >
                <span className="sr-only">{t.irParaNivel} </span>
                {textos.siglaDoNivel}
                {nivel.n} · {nivel.area} <span aria-hidden>↑</span>
              </a>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
