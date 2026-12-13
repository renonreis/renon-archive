import { describe, expect, it } from 'vitest';
import { criarGesto } from '@/lib/rolagem/gesto';
import { espacoLivre, maisProxima, vizinha } from '@/lib/rolagem/paradas';

/** Simula eventos de roda e devolve as direções dos passos dados. */
function girar(...sequencias: { de?: number; deltas: number[]; intervalo?: number }[]) {
  const gesto = criarGesto();
  const passos: number[] = [];
  let agora = 0;
  for (const { de = 0, deltas, intervalo = 16 } of sequencias) {
    agora += de;
    for (const delta of deltas) {
      agora += intervalo;
      const passo = gesto(delta, agora);
      if (passo) passos.push(passo);
    }
  }
  return passos;
}

/** Um empurrão de trackpad: acelera com o dedo e depois decai por mais de um segundo. */
const empurrao = (pico: number, inercia = 80) => [
  pico * 0.1,
  pico * 0.4,
  pico * 0.8,
  pico,
  ...Array.from({ length: inercia }, (_, i) => pico * 0.95 ** i),
];
const oposto = (deltas: number[]) => deltas.map((d) => -d);

describe('criarGesto', () => {
  it.each([15, 60, 150, 400])('um empurrão de pico %i anda uma vez só', (pico) => {
    expect(girar({ deltas: empurrao(pico) })).toEqual([1]);
  });

  it('um toque da roda do mouse já anda', () => {
    expect(girar({ deltas: [100] })).toEqual([1]);
    expect(girar({ deltas: [-100] })).toEqual([-1]);
  });

  it('uma girada com vários dentes conta como um gesto', () => {
    expect(girar({ deltas: [100, 100, 100, 100], intervalo: 50 })).toEqual([1]);
  });

  it('girar sem parar continua andando, em ritmo legível', () => {
    const passos = girar({ deltas: Array(60).fill(100), intervalo: 50 });
    expect(passos.length).toBeGreaterThanOrEqual(3);
    expect(passos.length).toBeLessThanOrEqual(5);
  });

  it('um segundo empurrão por cima da inércia anda de novo', () => {
    expect(girar({ deltas: empurrao(120, 50) }, { deltas: empurrao(120) })).toEqual([1, 1]);
  });

  it('dois empurrões separados são dois passos', () => {
    expect(girar({ deltas: empurrao(60, 15) }, { de: 200, deltas: empurrao(60) })).toEqual([1, 1]);
  });

  it('mudar de direção vale na hora', () => {
    expect(girar({ deltas: empurrao(80, 30) }, { deltas: oposto(empurrao(80)) })).toEqual([1, -1]);
  });

  it('encostar no trackpad não anda', () => {
    expect(girar({ deltas: [1, 2, 1] })).toEqual([]);
  });
});

describe('paradas', () => {
  const p = (topo: number, base = topo) => ({ topo, base });
  // a terceira é mais alta que a janela
  const paradas = [p(0), p(900), p(1800, 2300), p(3200)];

  it('vai e volta uma por vez', () => {
    expect(vizinha(paradas, 0, 1)).toBe(900);
    expect(vizinha(paradas, 900, -1)).toBe(0);
    expect(vizinha(paradas, 0, -1)).toBeNull();
    expect(vizinha(paradas, 3200, 1)).toBeNull();
  });

  it('voltando para uma cena alta, chega pela base', () => {
    expect(vizinha(paradas, 3200, -1)).toBe(2300);
  });

  it('só a cena alta tem espaço livre', () => {
    expect(espacoLivre(paradas, 900, 1)).toBe(0);
    expect(espacoLivre(paradas, 1800, 1)).toBe(500);
    expect(espacoLivre(paradas, 2000, -1)).toBe(200);
    expect(espacoLivre(paradas, 2300, 1)).toBe(0);
  });

  it('encaixa na mais próxima', () => {
    expect(maisProxima(paradas, 430)).toBe(0);
    expect(maisProxima(paradas, 470)).toBe(1);
    expect(maisProxima(paradas, 2100)).toBe(2);
    expect(maisProxima(paradas, 99_999)).toBe(3);
  });
});
