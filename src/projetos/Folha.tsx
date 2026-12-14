'use client';

import { useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import { useConteudo } from '@/content/contexto';
import type { No, Registro } from '@/content/tipos';
import { clamp } from '@/lib/matematica';
import { Prancha } from './Prancha';

/** A folha com carimbo: a prancha técnica nas duas disposições e a nota do nó aberto. */
export function Folha({ registro, aberta }: { registro: Registro; aberta: boolean }) {
  const { textos } = useConteudo();
  const t = textos.registros;
  const folha = useRef<HTMLDivElement>(null);
  const [nota, setNota] = useState<{ no: No; alvo: Element } | null>(null);
  if (nota && !aberta) setNota(null);

  const fechar = useEffectEvent((e: MouseEvent | KeyboardEvent) => {
    if (e instanceof KeyboardEvent) {
      if (e.key !== 'Escape') return;
      e.preventDefault(); // o Esc da moldura não faz mais nada neste toque
    } else if ((e.target as Element).closest('[data-no], [role=note]')) return;
    setNota(null);
  });
  const aberto = nota !== null;
  useEffect(() => {
    if (!aberto) return;
    document.addEventListener('click', fechar);
    document.addEventListener('keydown', fechar);
    return () => {
      document.removeEventListener('click', fechar);
      document.removeEventListener('keydown', fechar);
    };
  }, [aberto]);

  const alternar = (no: No, alvo: Element) =>
    setNota((atual) => (atual?.no.id === no.id ? null : { no, alvo }));
  const { prancha } = registro;

  return (
    <div
      ref={folha}
      data-spec="<Prancha /> · SVG · 600 × 430"
      className="relative w-full max-w-[420px] border border-traco sm:max-w-[640px] md:max-w-none palco:max-w-[calc((100svh-398px)*1.395)] curto:palco:max-w-[calc((100svh-308px)*1.395)]"
    >
      {(['emPe', 'deitada'] as const).map((disposicao) => (
        <Prancha
          key={disposicao}
          id={`${registro.id}-${disposicao}`}
          spec={prancha}
          disposicao={disposicao}
          notaAberta={nota?.no.id}
          aoAbrirNota={alternar}
          className={disposicao === 'emPe' ? 'sm:hidden' : 'hidden sm:block'}
        />
      ))}
      <div className="absolute right-0 bottom-0 flex divide-x divide-traco border-t border-l border-traco bg-fundo text-nano tracking-[0.1em] text-discreto *:px-2.5 *:py-1.5 curto:*:py-1">
        <div className="curto:hidden">{t.escala}</div>
        <div>
          {t.folha} <span className="text-tinta">{registro.folha}</span>
        </div>
        <div>{t.revisao}</div>
      </div>
      {nota && <Nota key={nota.no.id} no={nota.no} alvo={nota.alvo} folha={folha} />}
    </div>
  );
}

function Nota({
  no,
  alvo,
  folha,
}: {
  no: No;
  alvo: Element;
  folha: React.RefObject<HTMLDivElement | null>;
}) {
  const { textos } = useConteudo();
  const ref = useRef<HTMLDivElement>(null);

  // Ao lado do nó se couber, senão do outro lado, senão embaixo.
  useLayoutEffect(() => {
    const el = ref.current!;
    const f = folha.current!.getBoundingClientRect();
    const n = alvo.getBoundingClientRect();
    const { offsetWidth: largura, offsetHeight: altura } = el;
    let x = n.right - f.left + 12;
    let y = n.top - f.top;
    let origem = 'left top';
    if (x + largura > f.width - 8) {
      x = n.left - f.left - largura - 12;
      origem = 'right top';
    }
    if (x < 8) {
      x = clamp(n.left - f.left, 8, f.width - largura - 8);
      y = n.bottom - f.top + 10;
      origem = 'center top';
    }
    el.style.left = `${x}px`;
    el.style.top = `${clamp(y, 8, Math.max(8, f.height - altura - 8))}px`;
    el.style.transformOrigin = origem;
  }, [alvo, folha]);

  return (
    <div
      ref={ref}
      role="note"
      className="absolute z-2 w-[260px] border border-ambar bg-painel px-3.5 py-3 text-[12px]/[19px] text-apoio transition-[opacity,scale] duration-150 ease-saida starting:scale-97 starting:opacity-0"
    >
      <span className="mb-1.5 block text-nano tracking-[0.12em] text-ambar">{no.titulo}</span>
      {no.nota}
      <span className="mt-1.5 hidden text-micro text-discreto pointer-fine:block">
        {textos.registros.fecharTeclado}
      </span>
      <span className="mt-1.5 hidden text-micro text-discreto pointer-coarse:block">
        {textos.registros.fecharToque}
      </span>
    </div>
  );
}
