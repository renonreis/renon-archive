'use client';

import { useEffect, useRef } from 'react';
import { Temperatura, Tempo } from '@/componentes/Clima';
import { useConteudo } from '@/content/contexto';
import { NIVEIS } from '@/lib/escada/geometria';
import { formatarProfundidade } from '@/lib/escada/profundidade';
import { clamp } from '@/lib/matematica';
import { CENAS } from '@/lib/rolagem';
import { ancoraDe } from '@/projetos/rota';
import { useSite } from '@/store/site';

export function Topo() {
  const { contato, textos } = useConteudo();
  const ambar = useSite((s) => s.ambarEmCima);
  return (
    <header
      id="topo"
      data-sobre-ambar={ambar || undefined}
      className="barra group fixed inset-x-0 top-0 z-20 px-margem pt-3.5 md:pt-6"
    >
      <i aria-hidden className="barra-ambar" />
      <div className="flex items-center justify-between gap-4 border-b border-linha pb-3.5 text-micro tracking-[0.1em] whitespace-nowrap text-discreto uppercase transition-colors duration-150 group-data-sobre-ambar:border-fundo/22 group-data-sobre-ambar:text-fundo">
        <a href="#boot" className="hover:[&_b]:text-ambar">
          <b className="font-normal text-tinta transition-colors group-data-sobre-ambar:text-fundo!">
            {textos.marca}
          </b>{' '}
          <span className="max-[380px]:hidden">· renon.dev</span>
        </a>{' '}
        <span className="hidden md:block group-data-sobre-ambar:**:[b]:text-fundo">
          <Painel />
        </span>{' '}
        <span className="flex gap-4 max-[380px]:gap-3 sm:gap-5">
          <Idioma />{' '}
          <a href={contato.cv[0].url} target="_blank" rel="noopener" className={LINK}>
            {textos.curriculo}{' '}
            <span aria-hidden className="text-ambar group-data-sobre-ambar:text-fundo">
              ↗
            </span>
          </a>
        </span>
      </div>
    </header>
  );
}

const LINK =
  '-my-3 py-3 text-tinta transition-colors group-data-sobre-ambar:text-fundo! hover:text-ambar';

/** A mesma página no outro idioma, no ponto em que a pessoa está. */
function Idioma() {
  const { idioma, caminho, sigla, rotulo } = useConteudo().outroIdioma;
  const ancora = useSite(ancoraDe);
  return (
    // navegação completa de propósito: cada idioma é outro layout raiz
    <a href={caminho + ancora} hrefLang={idioma} lang={idioma} className={`${LINK} -mx-2 px-2`}>
      {sigla}
      <span className="sr-only">, {rotulo}</span>
    </a>
  );
}

const Valor = ({ children }: { children: React.ReactNode }) => (
  <b className="font-normal text-tinta">{children}</b>
);

const numerar = (n: number) => String(n).padStart(2, '0');

/** Uma leitura de instrumento diferente em cada cena. */
function Painel() {
  const { anexos, bordo, cenas, inventario, registros, textos } = useConteudo();
  const h = textos.hud;
  const cena = useSite((s) => s.cena);
  const projeto = useSite((s) => s.projeto);
  const aberto = registros.find((r) => r.id === projeto);
  const parada = useSite((s) => s.parada);

  const arquivo = `${h.arquivo} ${numerar(cena)} · ${cenas[cena]}`;
  if (aberto)
    return (
      <>
        {arquivo} · <Valor>{aberto.nome}</Valor> · {h.folha} {aberto.folha}
      </>
    );
  switch (CENAS[cena]) {
    case 'boot':
      return (
        <>
          {h.local} ·{' '}
          <span className="hidden lg:inline">
            {h.elevacao} <Valor>934</Valor> M ·{' '}
          </span>
          <Temperatura /> <Tempo />
        </>
      );
    case 'descida': {
      // a abertura já está no nível de hoje, e o encerramento ainda no último
      const nivel = clamp(parada, 0, NIVEIS - 1);
      return (
        <>
          {h.nivel} <Valor>{numerar(nivel)}</Valor>/{numerar(NIVEIS - 1)} · {h.profundidade}{' '}
          <Profundidade /> M
        </>
      );
    }
    case 'anexos':
      return (
        <>
          {arquivo} · <Valor>{anexos.length}</Valor> {h.anexos}
        </>
      );
    case 'bordo':
      return (
        <>
          {arquivo} · <Valor>{bordo.length}</Valor> {h.entradas}
        </>
      );
    case 'inventario':
      return (
        <>
          {arquivo} · <Valor>{inventario.length}</Valor> {h.camadas}
        </>
      );
    case 'operador':
      return (
        <>
          {arquivo} · Curitiba <Temperatura />
        </>
      );
    case 'canal':
      return (
        <>
          {arquivo} · <Valor>{h.aberto}</Valor>
        </>
      );
  }
}

function Profundidade() {
  const { idioma } = useConteudo();
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const escrever = () => {
      ref.current!.textContent = formatarProfundidade(useSite.getState().profundidade, idioma);
    };
    escrever();
    return useSite.subscribe(escrever);
  }, [idioma]);
  return <b ref={ref} className="font-normal text-tinta" />;
}
