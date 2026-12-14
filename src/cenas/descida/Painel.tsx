'use client';

import { animate, scrambleText } from 'animejs';
import { useEffect, useRef } from 'react';
import { LinkPrompt } from '@/componentes/Prompt';
import { Metricas } from '@/componentes/Metricas';
import { Rico } from '@/componentes/Rico';
import { useConteudo } from '@/content/contexto';
import type { Nivel } from '@/content/tipos';
import { movimentoReduzido } from '@/lib/navegador';
import { useAbrir } from '@/projetos/useAbrir';
import { site, useSite } from '@/store/site';

/** Os níveis ocupam o mesmo lugar; `lado` diz qual aparece. */
export function Painel({ lado }: { lado: (i: number) => 'antes' | 'depois' | undefined }) {
  const { niveis } = useConteudo();
  return (
    <div className="absolute inset-x-margem bottom-21 grid items-end md:top-1/2 md:right-auto md:bottom-auto md:w-[460px] md:-translate-y-[46%] md:items-center">
      {niveis.map((nivel, i) => (
        <Conteudo key={nivel.n} nivel={nivel} lado={lado(i)} />
      ))}
    </div>
  );
}

function Conteudo({ nivel, lado }: { nivel: Nivel; lado?: 'antes' | 'depois' }) {
  const t = useConteudo().textos.descida;
  return (
    <div
      data-lado={lado}
      className="quadro col-start-1 row-start-1 flex flex-col gap-3.5 md:gap-6.5"
    >
      <div
        data-spec="<Nivel /> · mono 12 · 0.12em"
        className="flex justify-between text-rotulo tracking-[0.12em] uppercase"
      >
        <span className="text-ambar">
          {t.nivel} {nivel.n} · {nivel.area}
        </span>{' '}
        <span className="text-discreto max-[400px]:hidden">{t.rotulo}</span>
      </div>
      <div data-spec="<Ano /> · serif 160/128 · scramble" className="flex items-end gap-5">
        <Ano valor={nivel.ano} ativo={!lado} />{' '}
        <span className="pb-1.5 leading-[18px] tracking-[0.08em] text-apoio">
          {nivel.inicio} <br />→ {nivel.fim}
        </span>
      </div>
      <div data-spec="<Conteudo /> · serif 46/48 · mono 14/24">
        <h3 className="font-serif text-[32px]/[34px] tracking-[-0.01em] md:text-[46px]/[48px]">
          <Rico>{nivel.titulo}</Rico>
        </h3>
        <p className="mt-3 text-[13px]/5 text-apoio md:text-corpo">{nivel.texto}</p>
      </div>
      {nivel.projetos ? <Projetos nivel={nivel} /> : <Numeros nivel={nivel} />}
    </div>
  );
}

/** Abre a porta de um projeto na escada, ou solta a que estava aberta. */
export const apontar = (porta: string | null) => () => {
  if (site.ler().porta !== porta) site.definir({ porta });
};

function Numeros({ nivel }: { nivel: Extract<Nivel, { destino: unknown }> }) {
  const t = useConteudo().textos.descida;
  const abrir = useAbrir();
  const { destino } = nivel;
  return (
    <>
      <Metricas
        itens={nivel.metricas}
        spec="<Metricas /> · 3 × 150px"
        className="hidden border-t border-linha pt-4.5 md:grid md:grid-cols-3"
      />
      {'projeto' in destino ? (
        <LinkPrompt
          {...abrir(destino.projeto)}
          seta="→"
          onFocus={apontar(destino.projeto)}
          onBlur={apontar(null)}
          onPointerMove={(e) => e.pointerType === 'mouse' && apontar(destino.projeto)()}
          onPointerLeave={apontar(null)}
        >
          {t.abrirRegistro}
          {destino.projeto}
        </LinkPrompt>
      ) : (
        <LinkPrompt href={`#bordo-${destino.bordo}`} seta="↓">
          {t.lerBordo}
          {destino.bordo}
        </LinkPrompt>
      )}
    </>
  );
}

const LINHA =
  'group grid grid-cols-[58px_1fr_17px] apertado:grid-cols-[72px_1fr_17px] items-baseline gap-x-3 py-2 md:grid-cols-[64px_92px_1fr_17px] md:gap-x-4 md:py-2.5';

/** Os projetos de uma empresa. Apontar pra um abre a porta dele na escada, e vice-versa. */
function Projetos({ nivel }: { nivel: Extract<Nivel, { papel: string }> }) {
  const abrir = useAbrir();
  const porta = useSite((s) => s.porta);
  return (
    <div data-spec="<Projetos /> · serif 26 · mono 12">
      <div className="flex justify-between border-b border-linha pb-2 text-micro tracking-[0.12em] text-discreto uppercase">
        <span>{nivel.projetosRotulo}</span> <span>{nivel.papel}</span>
      </div>
      <ul onPointerLeave={apontar(null)}>
        {nivel.projetos.map((projeto) => (
          <li
            key={projeto.id}
            className="pointer-events-auto border-b border-linha"
            // move, e não enter: a página desliza sob o mouse parado, e isso não é apontar
            onPointerMove={(e) => e.pointerType === 'mouse' && apontar(projeto.id)()}
          >
            <a
              {...abrir(projeto.id)}
              data-apontada={porta === projeto.id || undefined}
              onFocus={apontar(projeto.id)}
              onBlur={apontar(null)}
              className={LINHA}
            >
              <span className="text-discreto apertado:hidden">{projeto.anos}</span>{' '}
              <span className="font-serif text-[22px]/6 text-tinta transition-colors group-hover:text-ambar group-focus-visible:text-ambar group-data-apontada:text-ambar md:text-[26px]/7">
                {projeto.nome}
              </span>{' '}
              <span className="text-apoio max-md:col-start-2 max-md:row-start-2 apertado:col-start-2 apertado:row-start-1">
                {projeto.resumo}
              </span>
              <span aria-hidden className="text-ambar max-md:col-start-3 max-md:row-start-1">
                →
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Os algarismos rolam e param no ano, como um contador de profundidade. */
function Ano({ valor, ativo }: { valor: string; ativo: boolean }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    if (!ativo || !ref.current || movimentoReduzido()) return;
    const el = ref.current;
    const limpar = () => {
      el.textContent = '';
    };
    el.textContent = valor;
    const animacao = animate(el, {
      textContent: scrambleText({ text: valor, chars: '0-9' }),
      duration: 420,
      onComplete: limpar,
    });
    return () => {
      animacao.cancel();
      limpar();
    };
  }, [valor, ativo]);
  return (
    <span className="relative block font-serif text-[84px]/[70px] tracking-[-0.03em] whitespace-nowrap md:text-[160px]/[128px]">
      {/* enquanto rola, o ano certo fica transparente e segura a largura: as datas não dançam */}
      <span className="has-[+:not(:empty)]:opacity-0">{valor}</span>
      <span ref={ref} aria-hidden className="absolute top-0 left-0" />
    </span>
  );
}
