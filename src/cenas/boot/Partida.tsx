'use client';

import { Tempo, Temperatura } from '@/componentes/Clima';
import { Cursor } from '@/componentes/Prompt';
import { useConteudo } from '@/content/contexto';
import { useSite } from '@/store/site';

/** `[ .. ]` enquanto roda, `[ ok ]` quando termina. Quem muda o estado é o roteiro. */
function Linha({
  id,
  falhou = false,
  children,
}: {
  id: string;
  falhou?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div data-linha={id} className="group">
      <span className="text-ambar group-data-[estado=pronto]:hidden">[ .. ]</span>
      <span className="hidden text-ambar/70 group-data-[estado=pronto]:inline">
        [ {falhou ? '--' : 'ok'} ]
      </span>{' '}
      {children}
    </div>
  );
}

/** O texto da máquina ligando. Só existe enquanto `<html data-boot="inicio">`. */
export function Partida() {
  const { niveis, textos } = useConteudo();
  const t = textos.boot.partida;
  const clima = useSite((s) => s.clima);
  const semSinal = clima === 'sem-sinal';
  return (
    <div aria-hidden className="partida">
      <div data-linha="sistema" className="text-tinta">
        {t.sistema}
      </div>
      <div data-linha="local" className="mb-3.5 text-discreto">
        {t.local}
      </div>
      <Linha id="video">
        {t.video} · <span data-video />
      </Linha>
      <Linha id="memoria">
        {t.memoria} · 2016 → <span data-ano>2016</span>
      </Linha>
      {niveis.map((nivel, i) => (
        <Linha key={nivel.n} id={`nivel-${i}`}>
          {t.nivel}
          {nivel.n} · {nivel.etiqueta.toLowerCase()} · {nivel.nome.toLowerCase()}
        </Linha>
      ))}
      <div data-linha="profundidade" className="my-2 flex items-center gap-3 text-discreto">
        <span>
          {t.profundidade} <b data-metros className="font-normal text-tinta" /> m
        </span>
        <i className="h-px w-40 bg-linha">
          <i data-barra className="block h-px origin-left bg-ambar" />
        </i>
      </div>
      <Linha id="canal" falhou={semSinal}>
        {t.canal}
        {clima && (
          <span className="hidden group-data-[estado=pronto]:inline">
            {' '}
            · {!semSinal && <Temperatura />} <Tempo />
          </span>
        )}
      </Linha>
      <div className="-ml-1.5">
        <Cursor />
      </div>
      <div data-linha="pular" className="partida-pular">
        <span className="pointer-coarse:hidden">{t.pularTecla}</span>
        <span className="hidden pointer-coarse:inline">{t.pularToque}</span>
      </div>
    </div>
  );
}
