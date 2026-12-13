import { clamp, suave } from '@/lib/matematica';
import { NIVEIS } from './geometria';

/** Paradas da descida: abertura, um nível por empresa e o encerramento, a uma tela uma da outra. */
export const PARADAS = NIVEIS + 2;
const PASSO = 1 / (PARADAS - 1);
/** Trecho da rolagem ocupado pela abertura (antes) e pelo encerramento (depois). */
export const ENTRADA = PASSO;
export const SAIDA = 1 - PASSO;

/** Progresso da rolagem (0–1) → nível, saindo e chegando devagar em cada patamar. */
export function nivelNoProgresso(p: number) {
  const q = clamp(p / PASSO - 1, 0, NIVEIS - 1);
  const i = Math.min(NIVEIS - 2, Math.floor(q));
  return i + suave(0.1, 0.9, q - i);
}

/** Nível → progresso da rolagem em que a câmera está parada nele. */
export const progressoDoNivel = (k: number) => (clamp(k, 0, NIVEIS - 1) + 1) * PASSO;
