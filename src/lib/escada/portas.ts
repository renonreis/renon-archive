import type { Nivel } from '@/content/tipos';
import { anguloDoNivel, PATAMAR, RAIO_PAREDE } from './geometria';

/*
 * Os projetos de uma empresa: portas na parede do poço, ligadas ao patamar por passarelas.
 * Aqui só as medidas; quem desenha é `vista.ts`.
 */

/** Distância do eixo até as portas. */
export const RAIO_PORTA = RAIO_PAREDE - 1.5;
export const ALTURA_PORTA = 3;
/** Meia largura da porta e da passarela, em radianos. */
export const MEIA_PORTA = 0.15;
export const MEIA_PASSARELA = 0.12;
/** Sem nenhuma apontada, todas ficam entreabertas. */
export const ENTREABERTA = 0.3;
/** Quanto a câmera gira pra ver as portas: o patamar vai pro fundo, à direita. */
export const GIRO_PORTAS = -2.06;
/** Ângulo entre uma porta e a seguinte: com três, as passarelas vão de uma quina à outra do patamar. */
const VAO = PATAMAR / 2 - MEIA_PASSARELA;

export interface Portas {
  nivel: number;
  nomes: readonly string[];
  angulos: readonly number[];
  /** Quanto cada porta está aberta, de 0 a 1. */
  abertas: number[];
  /** Opacidade do conjunto, de 0 a 1. */
  presenca: number;
}

/** As portas de um nível, com o projeto que cada uma abre. Nem toda empresa tem. */
export function portasDoNivel(nivel: Nivel) {
  if (nivel.projetos) return nivel.projetos.map(({ id, nome }) => ({ id, nome }));
  const { destino } = nivel;
  return 'projeto' in destino ? [{ id: destino.projeto, nome: destino.porta }] : [];
}

/** Portas de um nível, fechadas, centradas no patamar dele. */
export const montarPortas = (nivel: number, nomes: readonly string[]): Portas => ({
  nivel,
  nomes,
  angulos: nomes.map((_, i) => anguloDoNivel(nivel) + (i - (nomes.length - 1) / 2) * VAO),
  abertas: nomes.map(() => 0),
  presenca: 0,
});
