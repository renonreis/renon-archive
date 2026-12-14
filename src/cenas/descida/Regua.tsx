'use client';

import { useEffect, useRef } from 'react';
import { Enfeite } from '@/componentes/Enfeite';
import { useConteudo } from '@/content/contexto';
import { formatarProfundidade } from '@/lib/escada/profundidade';
import { site, useSite } from '@/store/site';

export function Regua() {
  const { idioma, niveis, textos } = useConteudo();
  const parada = useSite((s) => s.parada);
  const trilho = useRef<HTMLDivElement>(null);
  const cursor = useRef<HTMLSpanElement>(null);

  // Muda dezenas de vezes por rolagem: escreve direto no DOM, sem renderizar.
  useEffect(() => {
    const escrever = ({ profundidade, descido } = site.ler()) => {
      if (!cursor.current || !trilho.current) return;
      cursor.current.firstChild!.textContent = `${formatarProfundidade(profundidade, idioma)} M`;
      const y = descido * trilho.current.clientHeight;
      cursor.current.style.translate = `0 ${y.toFixed(1)}px`;
    };
    escrever();
    return useSite.subscribe((s, antes) => {
      if (s.profundidade !== antes.profundidade) escrever(s);
    });
  }, [idioma]);

  return (
    <div
      ref={trilho}
      aria-hidden
      data-spec="<Regua />"
      className="absolute! top-[104px] right-margem bottom-24 hidden w-[92px] text-micro tracking-[0.1em] text-discreto lg:block"
    >
      <span className="absolute -top-6 right-0">
        <Enfeite>{textos.descida.profundidade}</Enfeite>
      </span>
      <span className="absolute inset-y-0 right-0 w-px bg-linha" />
      {niveis.map((nivel, i) => (
        <span
          key={nivel.n}
          data-acesa={parada === i || undefined}
          style={{ top: `${(i / (niveis.length - 1)) * 100}%` }}
          className="group absolute right-0 flex -translate-y-1/2 items-center gap-2 transition-colors duration-300 data-acesa:text-ambar"
        >
          <Enfeite>{nivel.etiqueta}</Enfeite>
          <i className="h-px w-3.5 origin-right scale-x-57 bg-traco transition-[scale,background-color] duration-300 group-data-acesa:scale-x-100 group-data-acesa:scale-y-200 group-data-acesa:bg-ambar" />
        </span>
      ))}
      <span
        ref={cursor}
        className="absolute top-0 right-[66px] -mt-2 flex items-center gap-1.5 text-nano tracking-[0.08em] whitespace-nowrap text-ambar will-change-transform"
      >
        <span>−000 M</span>
        <i className="border-y-4 border-l-[5px] border-y-transparent border-l-ambar" />
      </span>
    </div>
  );
}
