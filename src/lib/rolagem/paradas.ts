/**
 * Uma posição em que a página descansa. Quase sempre é um ponto só; quando a cena
 * é mais alta que a janela, vai do topo dela até a base, e ali a rolagem é livre.
 */
export interface Parada {
  topo: number;
  base: number;
}

/** Diferença que o olho não vê (arredondamento de pixel). */
const FOLGA = 2;

/** Índice da parada mais próxima de `y`. */
export function maisProxima(paradas: readonly Parada[], y: number) {
  let melhor = 0;
  let menor = Infinity;
  paradas.forEach(({ topo, base }, i) => {
    const distancia = y < topo ? topo - y : y > base ? y - base : 0;
    if (distancia < menor) [menor, melhor] = [distancia, i];
  });
  return melhor;
}

/** Quanto ainda dá para rolar, naquela direção, sem sair da parada atual. */
export function espacoLivre(paradas: readonly Parada[], y: number, direcao: 1 | -1) {
  const atual = paradas.find((p) => y >= p.topo - FOLGA && y <= p.base + FOLGA);
  if (!atual) return 0;
  const espaco = direcao > 0 ? atual.base - y : y - atual.topo;
  return espaco > FOLGA ? espaco : 0;
}

/** Posição da parada seguinte (+1) ou anterior (−1). Voltando, chega pela base dela. */
export function vizinha(paradas: readonly Parada[], y: number, direcao: 1 | -1) {
  if (direcao > 0) return paradas.find((p) => p.topo > y + FOLGA)?.topo ?? null;
  return paradas.findLast((p) => p.base < y - FOLGA)?.base ?? null;
}
