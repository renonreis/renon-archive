'use client';

import {
  useEffect,
  useEffectEvent,
  useRef,
  useState,
  type ComponentType,
  type CSSProperties,
} from 'react';
import { Prompt, Rotulo } from '@/componentes/Prompt';
import { Rico } from '@/componentes/Rico';
import { useConteudo } from '@/content/contexto';
import type { Anexo } from '@/content/tipos';
import { useEntrada } from '@/lib/useEntrada';
import { foco, Planta } from './Planta';
import type { PropsDaSala } from './Sala';
import { Servidor } from './Servidor';
import { Softlan } from './Softlan';
import { Triquetra } from './Triquetra';

type Id = Anexo['id'];

/** As salas em que dá pra entrar. O texto da porta de cada uma é o `entrar` do anexo. */
const SALAS: Partial<Record<Id, ComponentType<PropsDaSala>>> = {
  softlan: Softlan,
  triquetra: Triquetra,
  servidor: Servidor,
};

/** O que não é empresa fica fora da escada: três salas, e dá pra entrar em todas. */
export function Anexos() {
  const { anexos, textos } = useConteudo();
  const t = textos.anexos;
  const [apontada, acender] = useState<Id>('servidor');
  const [dentro, setDentro] = useState<Id | null>(null);
  const acesa = dentro ?? apontada;
  const cena = useRef<HTMLElement>(null);
  const texto = useRef<HTMLDivElement>(null);
  const desenho = useRef<HTMLDivElement>(null);
  const portas = useRef<Partial<Record<Id, HTMLButtonElement | null>>>({});
  useEntrada(texto);

  const entrar = (id: Id) => {
    acender(id);
    setDentro(id);
    // no celular o desenho está acima da lista, fora da tela
    const { top } = desenho.current!.getBoundingClientRect();
    if (top < 0) desenho.current!.scrollIntoView({ block: 'center' });
  };
  const sair = () => {
    // o botão de sair some com a sala: o foco volta pra porta
    if (dentro && desenho.current!.contains(document.activeElement))
      portas.current[dentro]?.focus({ preventScroll: true });
    setDentro(null);
  };

  const aoTeclar = useEffectEvent((e: KeyboardEvent) => {
    if (e.key !== 'Escape' || e.defaultPrevented) return;
    e.preventDefault(); // o Esc da moldura não faz mais nada neste toque
    sair();
  });
  useEffect(() => {
    if (!dentro) return;
    document.addEventListener('keydown', aoTeclar);
    return () => document.removeEventListener('keydown', aoTeclar);
  }, [dentro]);

  // quem sai da cena com uma sala aberta reencontra a planta na volta
  const aoPerderDeVista = useEffectEvent(sair);
  useEffect(() => {
    if (!dentro) return;
    // girar o celular também tira a cena do lugar, mas não é sair dela
    let largura = innerWidth;
    const observador = new IntersectionObserver(([entrada]) => {
      if (!entrada.isIntersecting && innerWidth === largura) aoPerderDeVista();
      largura = innerWidth;
    });
    observador.observe(cena.current!);
    return () => observador.disconnect();
  }, [dentro]);

  const planta = { acesa, aoApontar: acender, aoEntrar: entrar };

  return (
    <section
      ref={cena}
      id="anexos"
      aria-labelledby="anexos-titulo"
      className="parada relative grid cena grid-cols-[minmax(0,1fr)] items-center gap-x-10 gap-y-8 md:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-x-16 min-[1400px]:grid-cols-[580px_minmax(0,1fr)]"
    >
      <div ref={texto} className="entrada contents md:block">
        <div>
          <Rotulo>{t.rotulo}</Rotulo>
          <h2
            id="anexos-titulo"
            className="mt-4 font-serif text-[44px]/[46px] tracking-[-0.02em] md:mb-7 min-[1400px]:text-[64px]/[62px] curto:mt-3 curto:mb-4 curto:text-[44px]/[44px]"
          >
            <Rico>{t.titulo}</Rico>
          </h2>
        </div>
        <ul data-spec="<Anexos /> · 580px" className="order-3 flex flex-col border-b border-linha">
          {anexos.map((a) => {
            const acesaAqui = a.id === acesa;
            return (
              <li
                key={a.id}
                data-acesa={acesaAqui || undefined}
                onPointerMove={(e) => e.pointerType === 'mouse' && !acesaAqui && acender(a.id)}
                className="flex gap-3 border-t border-l-2 border-linha border-l-transparent bg-linear-to-r from-transparent to-transparent py-4 pl-3 transition-colors data-acesa:border-l-ambar data-acesa:from-ambar/8 md:gap-5 curto:py-2"
              >
                <span
                  className={`w-6 shrink-0 pt-2 transition-colors ${acesaAqui ? 'text-ambar' : 'text-discreto'}`}
                >
                  {a.n}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <h3
                      className={`font-serif text-[30px]/8 transition-colors curto:text-[26px]/7 ${acesaAqui ? 'text-ambar' : ''}`}
                    >
                      {a.url ? (
                        <a
                          href={a.url}
                          target="_blank"
                          rel="noopener"
                          onFocus={() => acender(a.id)}
                          className="hover:text-ambar"
                        >
                          {a.nome} <span className="font-mono text-corpo text-ambar">↗</span>
                        </a>
                      ) : (
                        a.nome
                      )}
                    </h3>
                    <span
                      className={`text-micro tracking-[0.1em] whitespace-nowrap uppercase transition-colors max-[360px]:tracking-normal ${acesaAqui ? 'text-ambar' : 'text-discreto'}`}
                    >
                      {a.meta}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[13px]/[21px] text-apoio curto:mt-0.5 curto:text-[12px]/[18px]">
                    {a.texto}
                  </p>
                  <p className="mt-1.5 text-[12px]/[18px] text-discreto curto:mt-0.5 curto:text-[11px]/4">
                    {a.tecnologias.join(' · ')}
                  </p>
                  {a.entrar && (
                    <button
                      ref={(el) => {
                        portas.current[a.id] = el;
                      }}
                      type="button"
                      aria-expanded={dentro === a.id}
                      aria-controls={`sala-${a.id}`}
                      onClick={() => (dentro === a.id ? sair() : entrar(a.id))}
                      onFocus={() => acender(a.id)}
                      className="group -mb-1.5 py-2.5 text-[13px]/5 md:pb-1 curto:py-1 curto:text-[12px]/5"
                    >
                      <Prompt seta={dentro === a.id ? '←' : '→'}>
                        {dentro === a.id ? t.sair : a.entrar}
                      </Prompt>
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      </div>
      <div
        ref={desenho}
        data-spec="<Planta /> · SVG · 640 × 580"
        data-dentro={dentro ?? undefined}
        style={{ '--foco': foco(acesa) } as CSSProperties}
        className="anexo relative order-2 aspect-440/564 w-full justify-self-end overflow-clip sm:aspect-640/580 md:max-w-[calc((100svh-246px)*1.1034)] curto:max-w-[calc((100svh-180px)*1.1034)]"
      >
        <Planta janela="cortada" {...planta} className="sm:hidden" />
        <Planta janela="inteira" {...planta} className="max-sm:hidden" />
        {anexos.map((a) => {
          const Sala = SALAS[a.id];
          return Sala && <Sala key={a.id} anexo={a} aberta={dentro === a.id} aoSair={sair} />;
        })}
      </div>
    </section>
  );
}
