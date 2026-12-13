import { animate } from 'animejs';
import type { RefObject } from 'react';
import { duracao, luzesEm } from '@/lib/escada/luzes';
import type { Luz } from '@/lib/escada/vista';
import { site } from '@/store/site';

/** A escada do boot, lida a cada quadro pelo desenho. */
export interface Escada {
  /** `null` = pronta, com a aparência normal. */
  luzes: readonly Luz[] | null;
  /** Marca o instante atual na linha do tempo do modo dev. */
  agulha: RefObject<HTMLElement | null>;
  parar?: () => void;
}

/** Deixa a escada pronta, sem cascata. */
export function aprontar(escada: Escada) {
  escada.parar?.();
  escada.parar = undefined;
  escada.luzes = null;
  if (escada.agulha.current) escada.agulha.current.style.opacity = '0';
}

/** Apaga tudo e acende nível por nível, com os tempos que estão no estado do site. */
export function acender(escada: Escada) {
  escada.parar?.();
  const ajustes = site.ler().cascata;
  const total = duracao(ajustes);
  const relogio = { t: 0 };
  const quadro = () => {
    escada.luzes = luzesEm(relogio.t, ajustes);
    const agulha = escada.agulha.current;
    if (!agulha) return;
    agulha.style.opacity = '1';
    agulha.style.translate = `${(relogio.t / total) * 100}%`;
  };
  quadro();
  const cascata = animate(relogio, {
    t: total,
    duration: total,
    ease: 'linear',
    onUpdate: quadro,
    onComplete: () => aprontar(escada),
  });
  escada.parar = () => cascata.cancel();
}
