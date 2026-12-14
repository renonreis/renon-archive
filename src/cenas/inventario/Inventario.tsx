'use client';

import { useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from 'react';
import { Placa } from '@/componentes/Placa';
import { Prompt, Rotulo } from '@/componentes/Prompt';
import { Rico } from '@/componentes/Rico';
import { useConteudo } from '@/content/contexto';
import {
  anguloDoNivel,
  CORRIMAO,
  PATAMAR,
  polar,
  RAIO_ESCADA,
  RAIO_EXTERNO,
} from '@/lib/escada/geometria';
import { pulsoEm } from '@/lib/escada/luzes';
import { useEscada } from '@/lib/escada/useEscada';
import { TAU } from '@/lib/matematica';
import { useEntrada } from '@/lib/useEntrada';
import { movimentoReduzido } from '@/lib/navegador';
import { normalizar } from '@/lib/texto';
import { site, useSite } from '@/store/site';

const VOLTA_MS = 40_000;
const NENHUM: ReadonlySet<number> = new Set();
/** Voltas mais baixas que as da carreira: são mais níveis na mesma altura de tela. */
const ALTURA = 4.5;

/** `00` é hoje, o patamar do topo. */
const numerar = (i: number) => String(i).padStart(2, '0');

export function Inventario() {
  const { comandos, inventario, locais, textos } = useConteudo();
  const t = textos.inventario;
  const texto = useRef<HTMLDivElement>(null);
  useEntrada(texto);
  const foco = useSite((s) => s.tecFoco);
  const fixa = useSite((s) => s.tecFixa);
  /** Patamar sob o mouse: enquanto ele está apontado, a tecnologia fixada espera. */
  const [nivel, apontarNivel] = useState<number | null>(null);
  const ativa = nivel === null ? (foco ?? fixa) : null;

  const tecnologia = useMemo(
    () => inventario.flatMap((c) => c.tecnologias).find((tec) => tec.nome === ativa),
    [inventario, ativa],
  );
  const acesos = useMemo(
    () =>
      nivel !== null
        ? new Set([nivel])
        : tecnologia
          ? new Set(tecnologia.onde.map((id) => locais.findIndex((l) => l.id === id)))
          : NENHUM,
    [nivel, tecnologia, locais],
  );
  const usadas = useMemo(
    () =>
      nivel === null
        ? null
        : new Set(
            inventario
              .flatMap((c) => c.tecnologias)
              .filter((tec) => tec.onde.includes(locais[nivel].id))
              .map((tec) => tec.nome),
          ),
    [nivel, inventario, locais],
  );

  return (
    <section
      id="inventario"
      aria-labelledby="inventario-titulo"
      className="parada relative grid cena items-center gap-10 md:grid-cols-[minmax(320px,1fr)_minmax(0,736px)] md:gap-14"
    >
      <EscadaInteira acesos={acesos} nivel={nivel} aoApontar={apontarNivel} />
      <div ref={texto} className="entrada">
        <Rotulo>{t.rotulo}</Rotulo>
        <h2
          id="inventario-titulo"
          className="mt-4.5 mb-8.5 font-serif text-[44px]/[46px] tracking-[-0.02em] md:text-[64px]/[64px] curto:mt-3 curto:mb-5 curto:text-[48px]/[48px]"
        >
          <Rico>{t.titulo}</Rico>
        </h2>
        <dl
          data-spec={`<Inventario /> · ${inventario.length} ${textos.hud.camadas}`}
          className="border-t border-linha"
        >
          {inventario.map((camada, linha) => {
            const acesa = camada.tecnologias.some((tec) =>
              usadas ? usadas.has(tec.nome) : tec.nome === ativa,
            );
            return (
              <div
                key={camada.nome}
                className="flex flex-col gap-x-6 gap-y-1.5 border-b border-linha py-3.5 md:flex-row md:items-baseline md:py-2.5 curto:py-1.25"
              >
                <dt
                  className={`shrink-0 text-micro tracking-[0.12em] uppercase transition-colors md:w-32 ${acesa ? 'text-ambar' : 'text-discreto'}`}
                >
                  {camada.nome}
                </dt>
                <dd className="flex flex-wrap text-[15px]/6 text-apoio md:text-corpo/5">
                  {camada.tecnologias.map((tec, i) => (
                    <span key={tec.nome} className="relative">
                      <button
                        type="button"
                        aria-pressed={fixa === tec.nome}
                        onClick={() => site.fixarTecnologia(tec.nome)}
                        // move, e não enter: a página desliza sob o mouse parado, e isso não é apontar
                        onPointerMove={(e) =>
                          e.pointerType === 'mouse' &&
                          foco !== tec.nome &&
                          site.definir({ tecFoco: tec.nome })
                        }
                        onPointerLeave={() => site.definir({ tecFoco: null })}
                        onFocus={(e) =>
                          e.currentTarget.matches(':focus-visible') &&
                          site.definir({ tecFoco: tec.nome })
                        }
                        onBlur={() => site.definir({ tecFoco: null })}
                        data-foco={foco === tec.nome || undefined}
                        data-usada={usadas?.has(tec.nome)}
                        className={`-mx-1 px-1 py-1.5 outline-none focus-visible:bg-ambar focus-visible:text-fundo data-foco:bg-ambar data-foco:text-fundo md:py-px ${usadas ? 'transition-colors data-[usada=false]:text-discreto data-[usada=true]:text-ambar' : 'aria-pressed:bg-ambar aria-pressed:text-fundo'}`}
                      >
                        {tec.nome}
                      </button>
                      {i < camada.tecnologias.length - 1 && (
                        <span aria-hidden className="px-1.5 text-traco">
                          ·
                        </span>
                      )}
                      {ativa === tec.nome && (
                        <Legenda
                          nome={tec.nome}
                          acesos={acesos}
                          acima={linha >= inventario.length / 2}
                        />
                      )}
                    </span>
                  ))}
                </dd>
              </div>
            );
          })}
        </dl>
        <p aria-live="polite" className="mt-7.5 min-h-10 text-[13px]/5 text-apoio curto:mt-5">
          {nivel !== null && usadas ? (
            <>
              <span className="text-ambar">
                {textos.siglaDoNivel}
                {numerar(nivel)} {locais[nivel].nome}
              </span>{' '}
              · {usadas.size} {t.tecnologias}
            </>
          ) : tecnologia ? (
            <>
              <Prompt seta="→">
                /{comandos.stack.nome} {normalizar(tecnologia.nome)}
              </Prompt>{' '}
              {[...acesos].map((i) => locais[i].nome).join(' · ')}
              {fixa === tecnologia.nome && <span className="text-discreto"> · {t.fixado}</span>}
            </>
          ) : (
            <>
              <span className="text-discreto">
                {textos.prompt} {t.dica}
              </span>{' '}
              <span className="text-tinta">{t.exemplo}</span>
            </>
          )}
        </p>
      </div>
    </section>
  );
}

function Legenda({
  nome,
  acesos,
  acima,
}: {
  nome: string;
  acesos: ReadonlySet<number>;
  /** Na metade de baixo da lista ela sobe, pra não ir parar atrás da barra. */
  acima: boolean;
}) {
  const { locais, textos } = useConteudo();
  const t = textos.inventario;
  const caixa = useRef<HTMLSpanElement>(null);

  // Na ponta direita da linha, recua até caber na coluna.
  useLayoutEffect(() => {
    const el = caixa.current!;
    const sobra =
      el.getBoundingClientRect().right - el.closest('dl')!.getBoundingClientRect().right;
    if (sobra > 0) el.style.translate = `${-sobra}px`;
  }, []);

  return (
    <span
      ref={caixa}
      aria-hidden
      className={`pointer-events-none absolute left-0 z-3 hidden min-w-[220px] border border-ambar bg-painel px-3 py-2.5 text-[12px]/[19px] whitespace-nowrap text-tinta md:block ${acima ? 'bottom-full mb-2' : 'top-full mt-2'}`}
    >
      <span className="mb-1 block text-nano tracking-[0.12em] text-ambar uppercase">
        {nome} · {acesos.size} {acesos.size > 1 ? t.lugares : t.lugar}
      </span>
      <span className={acesos.size > 4 ? 'grid grid-cols-[auto_auto] gap-x-5' : 'grid'}>
        {[...acesos].map((i) => (
          <span key={i}>
            {textos.siglaDoNivel}
            {numerar(i)} {locais[i].nome}
          </span>
        ))}
      </span>
    </span>
  );
}

function EscadaInteira({
  acesos,
  nivel,
  aoApontar,
}: {
  acesos: ReadonlySet<number>;
  nivel: number | null;
  aoApontar: (nivel: number | null) => void;
}) {
  const { locais, textos } = useConteudo();
  const medidas = useMemo(() => ({ niveis: locais.length, altura: ALTURA }), [locais]);
  const canvas = useRef<HTMLCanvasElement>(null);
  const placas = useRef<(HTMLDivElement | null)[]>([]);
  /** Onde a torre está na tela, medido a cada quadro: é o que diz que nível o mouse aponta. */
  const torre = useRef({ x: 0, raio: 0, alturas: [] as number[] });
  /** Quando a luz começou a subir. Com algo aceso ela para, e depois recomeça de baixo. */
  const subida = useRef<number | null>(null);

  const apontar = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') return;
    const alvo = nivelEm(e);
    if (alvo !== nivel) aoApontar(alvo);
  };
  const nivelEm = (e: PointerEvent<HTMLDivElement>) => {
    const placa = placas.current.findIndex((el) => el?.contains(e.target as Node));
    if (placa >= 0) return placa;
    const { left, top } = e.currentTarget.getBoundingClientRect();
    const { x, raio, alturas } = torre.current;
    if (Math.abs(e.clientX - left - x) > raio) return null;
    const longe = alturas.map((y) => Math.abs(e.clientY - top - y));
    const perto = Math.min(...longe);
    // acima do primeiro patamar e abaixo do último só há poço
    return perto < Math.abs(alturas[1] - alturas[0]) ? longe.indexOf(perto) : null;
  };

  useEscada(canvas, { margem: 0, transicao: 80, medidas }, (vista, agora) => {
    const { largura, altura } = vista.tamanho;
    const cam = vista.camera;
    cam.distancia = 45;
    cam.yAlvo = (-(medidas.niveis - 1) / 2) * ALTURA - 0.5;
    cam.yOlho = cam.yAlvo + cam.distancia * Math.tan(0.42);
    cam.foco = Math.min(altura / (medidas.niveis * ALTURA + 10), largura / 21) * cam.distancia;
    cam.lateral = 0;
    // o nome da empresa vai à direita da escada: em coluna estreita ela cede o lugar
    cam.cx = Math.min(largura / 2, vista.tamanho.estreito ? largura : largura - 206);
    cam.cy = altura / 2;
    cam.giro = Math.PI / 2 - PATAMAR / 2 + (movimentoReduzido() ? 0 : (agora / VOLTA_MS) * TAU);
    if (acesos.size || movimentoReduzido()) subida.current = null;
    else subida.current ??= agora;
    const pulso = subida.current === null ? null : pulsoEm(agora - subida.current, medidas.niveis);
    vista.desenhar({
      dev: site.ler().dev,
      acesos,
      pulso,
      nivel: 0,
      nivelCor: medidas.niveis + 2,
      intensidade: 0,
    });
    const eixo = locais.map((_, i) => vista.localizar([0, -i * ALTURA, 0]));
    torre.current = {
      x: eixo[0].x,
      raio: (RAIO_EXTERNO * cam.foco) / cam.distancia,
      alturas: eixo.map(({ y }) => y),
    };
    placas.current.forEach((placa, i) => {
      if (!placa) return;
      const brilho = pulso?.[i] ?? 0;
      placa.toggleAttribute('data-pulso', brilho > 0.4);
      const onde = vista.localizar(
        polar(RAIO_ESCADA + 0.3, anguloDoNivel(i), -i * ALTURA + CORRIMAO + 0.5),
      );
      const destaque = acesos.size === 0 ? 0.7 + 0.3 * brilho : acesos.has(i) ? 1 : 0.3;
      placa.style.opacity = (
        destaque * (onde.z > -1 ? 1 : acesos.has(i) ? 0.75 : 0.35 + 0.4 * brilho)
      ).toFixed(2);
      // com o patamar virado pra direita, a etiqueta para na borda em vez de ser cortada
      const x = Math.min(onde.x + 14, largura - placa.offsetWidth);
      placa.style.translate = `${x.toFixed(1)}px calc(${onde.y.toFixed(1)}px - 50%)`;
    });
  });

  return (
    <div
      aria-hidden
      onPointerMove={apontar}
      onPointerLeave={() => aoApontar(null)}
      className="relative h-[420px] mask-[linear-gradient(transparent,#000_12%,#000_88%,transparent)] md:h-[min(680px,calc(100svh-230px))] md:min-h-[460px]"
    >
      <canvas ref={canvas} className="absolute inset-0 size-full" />
      <div className="absolute inset-0 hidden md:block">
        {locais.map((local, i) => (
          <Placa
            key={local.id}
            ref={(el) => {
              placas.current[i] = el;
            }}
            prefixo={textos.siglaDoNivel}
            n={numerar(i)}
            etiqueta={`${local.etiqueta} · ${local.nome}`}
            acesa={acesos.has(i)}
          />
        ))}
      </div>
    </div>
  );
}
