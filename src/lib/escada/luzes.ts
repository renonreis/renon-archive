import { suave } from '../matematica';
import { NIVEIS } from './geometria';
import type { Luz } from './vista';

/*
 * Acendimento em cascata, como o de um galpão: um nível por vez, de cima para baixo, em
 * cadência. Cada um acende inteiro, quente, e esfria enquanto o próximo entra.
 */

/** Em ms. O modo dev deixa quem visita mexer neles. */
export interface Cascata {
  /** O primeiro nível acende mais devagar: é o maior na tela e divide a atenção com o boot. */
  primeiro: number;
  cadencia: number;
  acende: number;
  esfria: number;
}

export const CASCATA: Cascata = { primeiro: 1400, cadencia: 720, acende: 280, esfria: 950 };

const COMECO = 150;
/** Quanto da luz de um nível alcança o de baixo, ainda apagado. */
const VAZA = 0.14;

/** Quando o nível `i` começa a acender, chega ao pico e termina de esfriar. */
export function temposDoNivel(i: number, c: Cascata) {
  // o segundo espera o primeiro acender por inteiro
  const segundo = COMECO + Math.max(c.primeiro, c.cadencia);
  const inicio = i ? segundo + (i - 1) * c.cadencia : COMECO;
  const pico = inicio + (i ? c.acende : c.primeiro);
  return { inicio, pico, fim: pico + c.esfria };
}

/** Do escuro até o último nível esfriar. */
export const duracao = (c: Cascata) =>
  Math.max(temposDoNivel(0, c).fim, temposDoNivel(NIVEIS - 1, c).fim);

/** Luz de cada nível, `t` ms depois do começo da cascata. */
export function luzesEm(t: number, c: Cascata): Luz[] {
  let acima = 0;
  return Array.from({ length: NIVEIS }, (_, i) => {
    const { inicio, pico, fim } = temposDoNivel(i, c);
    const acesa = suave(inicio, pico, t);
    const brilho = Math.max(acesa, acima * VAZA);
    acima = acesa;
    return { brilho, calor: t < pico ? acesa : 1 - suave(pico, fim, t) };
  });
}

/*
 * A escada de Tecnologias, parada: uma luz sobe devagar, do último patamar até o de hoje,
 * descansa e recomeça.
 */
const SUBIDA = 900;
/** Cada patamar ainda está apagando quando o de cima acende. */
const ACESO = 2200;
const DESCANSO = 1400;

/** Brilho de cada nível, de 0 a 1, `t` ms depois do começo da primeira subida. */
export function pulsoEm(t: number, niveis: number) {
  const agora = t % ((niveis - 1) * SUBIDA + ACESO + DESCANSO);
  return Array.from({ length: niveis }, (_, i) => {
    const x = (agora - (niveis - 1 - i) * SUBIDA) / ACESO;
    return x > 0 && x < 1 ? Math.sin(x * Math.PI) ** 2 : 0;
  });
}
