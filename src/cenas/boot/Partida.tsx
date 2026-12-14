'use client';

import { Tempo, Temperatura } from '@/componentes/Clima';
import { Enfeite } from '@/componentes/Enfeite';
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
      <Enfeite className="text-ambar group-data-[estado=pronto]:hidden">[ .. ]</Enfeite>
      <Enfeite className="hidden text-ambar/70 group-data-[estado=pronto]:inline">
        {`[ ${falhou ? '--' : 'ok'} ]`}
      </Enfeite>{' '}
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
        <Enfeite>{t.sistema}</Enfeite>
      </div>
      <div data-linha="local" className="mb-3.5 text-discreto">
        <Enfeite>{t.local}</Enfeite>
      </div>
      <Linha id="video">
        <Enfeite>{`${t.video} · `}</Enfeite>
        <span data-video />
      </Linha>
      <Linha id="memoria">
        <Enfeite>{`${t.memoria} · 2016 → `}</Enfeite>
        <span data-ano />
      </Linha>
      {niveis.map((nivel, i) => (
        <Linha key={nivel.n} id={`nivel-${i}`}>
          <Enfeite>
            {`${t.nivel}${nivel.n} · ${nivel.etiqueta.toLowerCase()} · ${nivel.nome.toLowerCase()}`}
          </Enfeite>
        </Linha>
      ))}
      <div data-linha="profundidade" className="my-2 flex items-center gap-3 text-discreto">
        <span>
          <Enfeite>{`${t.profundidade} `}</Enfeite>
          <b data-metros className="font-normal text-tinta" />
          <Enfeite> m</Enfeite>
        </span>
        <i className="h-px w-40 bg-linha">
          <i data-barra className="block h-px origin-left bg-ambar" />
        </i>
      </div>
      <Linha id="canal" falhou={semSinal}>
        <Enfeite>{t.canal}</Enfeite>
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
        <Enfeite className="pointer-coarse:hidden">{t.pularTecla}</Enfeite>
        <Enfeite className="hidden pointer-coarse:inline">{t.pularToque}</Enfeite>
      </div>
    </div>
  );
}
