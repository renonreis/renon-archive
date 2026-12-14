'use client';

import type { ReactNode } from 'react';
import { useConteudo } from '@/content/contexto';
import { andar, CENAS, irParaCena } from '@/lib/rolagem';
import { fecharProjeto, irmaos } from '@/projetos/rota';
import { site, useSite } from '@/store/site';

const Tecla = ({ children, ambar = false }: { children: ReactNode; ambar?: boolean }) => (
  <span className={`${ambar ? 'text-ambar' : 'text-tinta'} group-data-sobre-ambar:text-fundo`}>
    [{children}]
  </span>
);

const botao =
  'hover:text-tinta group-data-sobre-ambar:hover:text-fundo/75 -my-3 py-3 transition-colors';

export function Rodape() {
  const { cenas, registros, textos } = useConteudo();
  const t = textos.teclas;
  const cena = useSite((s) => s.cena);
  const dev = useSite((s) => s.dev);
  const ambar = useSite((s) => s.ambarEmbaixo);
  const projeto = useSite((s) => s.projeto);
  const aberto = registros.find((r) => r.id === projeto);
  const ultima = cena === CENAS.length - 1;

  return (
    <footer
      data-sobre-ambar={ambar || undefined}
      className="barra barra-embaixo group fixed inset-x-0 bottom-0 z-20 px-margem pb-[max(14px,env(safe-area-inset-bottom))] md:pb-5.5"
    >
      <i aria-hidden className="barra-ambar" />
      <div className="flex items-center justify-between gap-4 border-t border-linha pt-3.5 text-micro tracking-[0.1em] whitespace-nowrap text-discreto uppercase transition-colors duration-150 group-data-sobre-ambar:border-fundo/22 group-data-sobre-ambar:text-fundo max-[380px]:tracking-normal">
        <nav
          aria-label={textos.navegacao}
          className="hidden gap-4 md:flex min-[1240px]:gap-5 min-[1400px]:gap-6"
        >
          {cenas.map((nome, i) => (
            <a
              key={nome}
              href={`#${CENAS[i]}`}
              aria-current={i === cena || undefined}
              className="-my-3 py-3 underline-offset-4 transition-colors hover:text-tinta group-data-sobre-ambar:hover:text-fundo/75 aria-current:text-ambar group-data-sobre-ambar:aria-current:text-fundo group-data-sobre-ambar:aria-current:underline"
            >
              0{i} {/* entre 961 e 1239 só a cena atual mostra o nome */}
              <span className="sr-only in-aria-current:not-sr-only min-[1240px]:not-sr-only">
                {nome}
              </span>
            </a>
          ))}
        </nav>
        <div className="flex w-full items-center justify-between gap-3 md:w-auto md:gap-5 min-[1400px]:gap-6">
          <button
            type="button"
            aria-pressed={dev}
            onClick={() => site.alternarDev()}
            className={botao}
          >
            <Tecla ambar>D</Tecla> {dev ? t.sairDev : t.dev}
          </button>
          <button type="button" onClick={() => site.definir({ comandos: true })} className={botao}>
            <Tecla>/</Tecla> {t.comandos}
          </button>
          {(!aberto || irmaos(registros, aberto).length > 1) && (
            <span className="hidden min-[1400px]:inline">
              <Tecla>J/K</Tecla> {aberto ? t.trocar : t.navegar}
            </span>
          )}
          {aberto ? (
            <button type="button" onClick={fecharProjeto} className={botao}>
              <Tecla>Esc</Tecla> {t.fechar}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => (ultima ? irParaCena(0) : andar(1))}
              className={botao}
            >
              <Tecla>{ultima ? '↑' : '↓'}</Tecla> {ultima ? t.topo : t.descer}
            </button>
          )}
        </div>
      </div>
    </footer>
  );
}
