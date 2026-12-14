'use client';

import { useEffect, useLayoutEffect, useRef, useSyncExternalStore } from 'react';
import { Enfeite } from '@/componentes/Enfeite';
import { LinkPrompt, Rotulo } from '@/componentes/Prompt';
import { Rico } from '@/componentes/Rico';
import { useConteudo } from '@/content/contexto';
import { NIVEIS, PATAMAR, RAIO_EXTERNO } from '@/lib/escada/geometria';
import { formatarProfundidade, medirNiveis } from '@/lib/escada/profundidade';
import { useEscada } from '@/lib/escada/useEscada';
import { movimentoReduzido } from '@/lib/navegador';
import { site, useSite } from '@/store/site';
import type { Escada } from './cascata';
import { PainelCascata } from './PainelCascata';
import { Partida } from './Partida';
import { tocarPartida } from './roteiro';

const INCLINACAO = 1.38;
const PULAR = ['wheel', 'touchstart', 'pointerdown', 'keydown'] as const;

const semAviso = () => () => {};

/** A profundidade do último nível. Depende do dia de hoje, então só aparece no navegador. */
function Fundo() {
  const { idioma, niveis } = useConteudo();
  const metros = useSyncExternalStore(
    semAviso,
    () => medirNiveis(niveis).at(-1)!,
    () => null,
  );
  return metros !== null && <> · {formatarProfundidade(metros, idioma)} m</>;
}

export function Boot() {
  const { idioma, niveis, textos } = useConteudo();
  const t = textos.boot;
  const boots = useSite((s) => s.boots);
  const dev = useSite((s) => s.dev);
  const raiz = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const agulha = useRef<HTMLElement>(null);
  const escada = useRef<Escada>({ luzes: null, agulha });
  const mouse = useRef({ x: 0, y: 0, alvoX: 0, alvoY: 0 });

  // `data-boot` vem do script no <head>, antes da primeira pintura, ou do /reboot.
  // Sem ele (visita repetida, movimento reduzido, sem JS) a cena já nasce pronta.
  useLayoutEffect(() => {
    const html = document.documentElement;
    const el = raiz.current;
    if (!el || html.dataset.boot !== 'inicio') return;

    const ouvintes = new AbortController();
    const partida = tocarPartida(el, escada.current, medirNiveis(niveis), idioma, () => {
      ouvintes.abort();
      sessionStorage.setItem('boot', '1');
      delete html.dataset.boot;
    });
    for (const evento of PULAR)
      addEventListener(evento, partida.pular, { passive: true, signal: ouvintes.signal });
    return () => {
      ouvintes.abort();
      partida.desfazer();
      if (html.dataset.boot) html.dataset.boot = 'inicio';
    };
  }, [boots, niveis, idioma]);

  useEffect(() => {
    if (movimentoReduzido()) return;
    const mover = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      mouse.current.alvoX = (e.clientX / innerWidth) * 2 - 1;
      mouse.current.alvoY = (e.clientY / innerHeight) * 2 - 1;
    };
    addEventListener('pointermove', mover, { passive: true });
    return () => removeEventListener('pointermove', mover);
  }, []);

  useEscada(canvas, { margem: null }, ({ camera, tamanho, desenhar }, agora) => {
    const m = mouse.current;
    m.x += (m.alvoX - m.x) * 0.05;
    m.y += (m.alvoY - m.y) * 0.05;
    const { largura, altura, estreito } = tamanho;
    const parado = movimentoReduzido();

    // Olhando o poço de cima, quase no eixo.
    camera.distancia = 5.5;
    camera.yAlvo = -2;
    camera.yOlho = camera.yAlvo + camera.distancia * Math.tan(INCLINACAO + m.y * 0.04);
    camera.foco =
      ((altura * (estreito ? 0.26 : 0.36)) / RAIO_EXTERNO) *
      Math.hypot(camera.distancia, camera.yOlho - camera.yAlvo);
    camera.cx = estreito ? largura * 0.5 : largura * 0.7 + m.x * 12;
    camera.cy = altura * (estreito ? 0.34 : 0.52);
    camera.giro = Math.PI / 2 - PATAMAR / 2 - 0.35 + (parado ? 0 : agora * 4e-5) + m.x * 0.06;
    desenhar({
      topo: true,
      dev: site.ler().dev,
      nivel: 0,
      nivelCor: NIVEIS + 2,
      intensidade: 0,
      luzes: escada.current.luzes,
    });
  });

  return (
    <section
      id="boot"
      aria-label={t.regiao}
      className="parada relative h-svh min-h-[360px] overflow-hidden"
    >
      <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
      <div className="veu" />
      <div ref={raiz} className="absolute inset-0">
        <Partida />
        <div className="absolute inset-x-margem bottom-24 flex flex-col md:right-auto md:bottom-[120px] md:w-[min(780px,62vw)] baixo:bottom-18">
          {/* no modo dev o painel toma o lugar do log; sem altura para isso, o do texto */}
          <div aria-hidden className={`boot-log baixo:hidden ${dev ? 'alto:hidden' : ''}`}>
            {t.log.map((linha) => (
              <div key={linha.texto} className="boot-espera">
                {linha.status ? (
                  <>
                    <Enfeite className="text-ambar/70">{`[ ${linha.status} ]`}</Enfeite>
                    <Enfeite>{` ${linha.texto}`}</Enfeite>
                    {linha.fundo && <Fundo />}
                  </>
                ) : (
                  <Enfeite className="text-apoio">{linha.texto}</Enfeite>
                )}
              </div>
            ))}
            <div className="boot-espera">
              <Enfeite className="text-ambar/70">[ ok ]</Enfeite>
              <Enfeite>{` ${t.completo}`}</Enfeite>
            </div>
          </div>
          <div data-entra className="boot-espera">
            <Rotulo className="mt-6.5 mb-5 baixo:mb-3">{t.rotulo}</Rotulo>
          </div>
          <h1
            data-spec={`<Titulo /> · serif 112/100 · ${textos.specs.titulo}`}
            className="boot-espera titulo-grande"
          >
            <Rico>{t.titulo}</Rico>
          </h1>
          <p
            data-entra
            className={`boot-espera mt-5.5 max-w-[480px] text-corpo text-apoio baixo:mt-3.5 ${dev ? 'rente:hidden' : ''}`}
          >
            {t.texto}
          </p>
          {dev && (
            <PainelCascata
              escada={escada}
              agulha={agulha}
              className="md:w-[min(560px,46vw)] alto:-order-1 rente:mt-7"
            />
          )}
          <div data-entra className="boot-espera mt-5.5 baixo:mt-3.5">
            <LinkPrompt href="#descida" seta="↓" cursor>
              {t.acao}
            </LinkPrompt>
          </div>
        </div>
      </div>
    </section>
  );
}
