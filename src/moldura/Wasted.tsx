'use client';

import { createTimeline } from 'animejs';
import { useEffect, useRef } from 'react';
import { useConteudo } from '@/content/contexto';
import { movimentoReduzido } from '@/lib/navegador';
import { reiniciar } from './reiniciar';

const SOM = new URL('./wasted.mp3', import.meta.url).href;

/** Tempos em ms, medidos no áudio: a pancada, o começo do fim e o silêncio. */
const PANCADA = 2460;
const APAGA = 6000;
const FIM = 6900;
/** Rede lenta: depois disto a cena segue muda. */
const ESPERA = 1500;

/** "wasted", contorno da Pricedown (Typodermic). Desenho, e não fonte: são só seis letras. */
const LETREIRO =
  'M72.7 79.9L83.1 16L63 16L57.7 51.9L52.6 16L31.9 16L26.7 51.9L21.4 16L0 16L10.4 79.9L36.5 79.9L41.8 47.9L47 79.9ZM111.7 64L106.8 64C106.7 64 106.6 63.9 106.6 63.8L106.6 54.2C106.6 54.1 106.7 54 106.8 54L111.7 54ZM132.5 79.9L132.5 24.1C132.5 18.7 129 16 122.1 16L96.2 16C89.3 16 85.8 18.7 85.8 24.1L85.8 35.9L106.6 35.9L106.6 32.2C106.6 32.1 106.7 32 106.8 32L111.5 32C111.6 32 111.7 32.1 111.7 32.2L111.7 40L96.2 40C89.3 40 85.8 42.6 85.8 47.9L85.8 72C85.8 77.3 89.3 79.9 96.2 79.9ZM173.7 79.9C180.6 79.9 184.1 77.3 184.1 72L184.1 47.9C184.1 42.6 180.6 40 173.7 40L158.4 40C158.3 40 158.2 39.9 158.2 39.8L158.2 32.2C158.2 32.1 158.3 32 158.4 32L163.1 32C163.2 32 163.3 32.1 163.3 32.2L163.3 35.9L184.1 35.9L184.1 24.1C184.1 18.7 180.6 16 173.7 16L147.8 16C140.9 16 137.4 18.7 137.4 24.1L137.4 47.9C137.4 53.3 140.9 56 147.8 56L163.1 56C163.2 56 163.3 56.1 163.3 56.2L163.3 63.8C163.3 63.9 163.2 64 163.1 64L158.4 64C158.3 64 158.2 63.9 158.2 63.8L158.2 60L137.4 60L137.4 72C137.4 77.3 140.9 79.9 147.8 79.9ZM228.5 79.9C235.4 79.9 238.9 77.3 238.9 72L238.9 40L218.2 40L218.2 63.8C218.2 63.9 218.1 64 218 64L213.2 64C213.1 64 213 63.9 213 63.8L213 35.9L238.9 35.9L238.9 20.1L213 20.1L213 16L192.2 16L192.2 20.1L187.1 20.1L187.1 35.9L192.2 35.9L192.2 72C192.2 77.3 195.7 79.9 202.6 79.9ZM269.7 41.1L264.6 41.1L264.6 32.2C264.6 32.1 264.7 32 264.8 32L269.5 32C269.6 32 269.7 32.1 269.7 32.2ZM280.1 79.9C287 79.9 290.5 77.3 290.5 72L290.5 60L269.7 60L269.7 63.8C269.7 63.9 269.6 64 269.5 64L264.8 64C264.7 64 264.6 63.9 264.6 63.8L264.6 56L290.5 56L290.5 24.1C290.5 18.7 287 16 280.1 16L254.2 16C247.3 16 243.8 18.7 243.8 24.1L243.8 72C243.8 77.3 247.3 79.9 254.2 79.9ZM342 79.9L342 0L321.2 0L321.2 16L305.7 16C298.8 16 295.3 18.7 295.3 24.1L295.3 72C295.3 77.3 298.5 79.9 305.7 79.9ZM321.2 64L316.3 64C316.2 64 316.1 63.9 316.1 63.8L316.1 32.2C316.1 32.1 316.2 32 316.3 32L321.2 32Z';

/**
 * A morte no GTA, para quem pergunta o que eu ando jogando: o site perde a cor, as bordas
 * avermelham, o letreiro entra com a pancada do som e tudo reinicia. Tecla ou clique pula.
 */
export function Wasted() {
  const { textos } = useConteudo();
  const raiz = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = raiz.current!;
    const achar = (nome: string) => el.querySelector(`[data-${nome}]`)!;
    const som = new Audio(SOM);
    som.volume = 0.7;

    const cena = createTimeline({ autoplay: false, onComplete: () => terminar() })
      .add(achar('cinza'), { opacity: [0, 1], duration: PANCADA, ease: 'out(2)' }, 0)
      .add(achar('bordas'), { opacity: [0, 1], duration: PANCADA, ease: 'in(2)' }, 0)
      .add(achar('vermelho'), { opacity: [0, 1], duration: 160, ease: 'out(3)' }, PANCADA)
      .add(achar('letreiro'), { opacity: [0, 1], duration: 90, ease: 'linear' }, PANCADA)
      .add(achar('escuro'), { opacity: [0, 1], duration: FIM - APAGA, ease: 'linear' }, APAGA);
    if (!movimentoReduzido())
      cena
        .add(achar('letreiro'), { scale: [1.35, 1], duration: 220, ease: 'out(4)' }, PANCADA)
        .add(
          achar('letreiro'),
          { scale: 1.1, duration: FIM - PANCADA - 220, ease: 'linear' },
          PANCADA + 220,
        );

    const ouvintes = new AbortController();
    const parar = () => {
      ouvintes.abort();
      clearTimeout(demora);
      cena.cancel();
      som.pause();
    };
    const terminar = () => {
      parar();
      reiniciar();
    };

    // A imagem espera o som começar, para a pancada cair junto. Sem som, começa do mesmo jeito.
    const demora = setTimeout(() => som.pause(), ESPERA);
    const comecar = () => {
      clearTimeout(demora);
      if (!ouvintes.signal.aborted) cena.play();
    };
    som.play().then(comecar, comecar);

    // No celular o teclado aberto cobriria metade da cena.
    if (matchMedia('(pointer: coarse)').matches && document.activeElement instanceof HTMLElement)
      document.activeElement.blur();

    // Enquanto isso o site não responde: nem atalho, nem campo de comando, nem rolagem.
    const opcoes = { capture: true, passive: false, signal: ouvintes.signal };
    const barrar = (e: Event) => {
      e.preventDefault();
      e.stopPropagation();
    };
    addEventListener('wheel', barrar, opcoes);
    addEventListener(
      'keydown',
      (e) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        barrar(e);
        // `repeat`: o Enter que rodou o comando, ainda apertado
        if (!e.repeat) terminar();
      },
      opcoes,
    );
    el.addEventListener('click', terminar, { signal: ouvintes.signal });
    return parar;
  }, []);

  return (
    <div ref={raiz} className="fixed inset-0 z-50 touch-none overflow-hidden">
      <p role="alert" className="sr-only">
        {textos.comandos.wasted}
      </p>
      <div
        data-cinza
        className="absolute inset-0 opacity-0 backdrop-blur-[2px] backdrop-contrast-110 backdrop-grayscale"
      />
      <div
        data-bordas
        className="absolute inset-0 bg-[radial-gradient(75%_75%_at_50%_50%,transparent_35%,rgb(150_8_30/0.6))] opacity-0"
      />
      <div data-vermelho className="absolute inset-0 bg-[rgb(165_8_32/0.5)] opacity-0" />
      <div className="absolute inset-0 grid place-items-center">
        <svg
          data-letreiro
          aria-hidden
          viewBox="0 0 342 79.9"
          className="w-[min(62vw,460px)] fill-[#fff] opacity-0 drop-shadow-[0_2px_10px_rgb(0_0_0/0.35)]"
        >
          <path d={LETREIRO} />
        </svg>
      </div>
      <div data-escuro className="absolute inset-0 bg-fundo opacity-0" />
    </div>
  );
}
