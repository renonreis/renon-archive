import { describe, expect, it } from 'vitest';
import { NIVEIS } from '@/lib/escada/geometria';
import { CASCATA, duracao, luzesEm, pulsoEm, temposDoNivel } from '@/lib/escada/luzes';

const casos = {
  padrão: CASCATA,
  'tudo no mínimo': { primeiro: 200, cadencia: 300, acende: 40, esfria: 200 },
  'tudo no máximo': { primeiro: 3000, cadencia: 1500, acende: 1000, esfria: 2500 },
  'acende mais devagar que a cadência': { ...CASCATA, cadencia: 300, acende: 1000 },
};

describe.each(Object.entries(casos))('cascata do boot: %s', (_, c) => {
  it('começa no escuro e termina com tudo aceso e frio', () => {
    expect(luzesEm(0, c).every((l) => l.brilho === 0 && l.calor === 0)).toBe(true);
    expect(luzesEm(duracao(c), c).every((l) => l.brilho === 1 && l.calor === 0)).toBe(true);
  });

  it('acende um nível por vez, de cima para baixo, sem apagar nenhum', () => {
    let antes = 0;
    for (let t = 0; t <= duracao(c); t += 16) {
      const brilhos = luzesEm(t, c).map((l) => l.brilho);
      const agora = brilhos.filter((b) => b > 0.5).length;
      expect([0, 1]).toContain(agora - antes);
      expect(brilhos).toEqual(brilhos.toSorted((a, b) => b - a));
      antes = agora;
    }
    expect(antes).toBe(NIVEIS);
  });
});

it('o primeiro nível acende mais devagar, e o segundo espera por ele', () => {
  const [primeiro, segundo, terceiro] = [0, 1, 2].map((i) => temposDoNivel(i, CASCATA));
  expect(primeiro.pico - primeiro.inicio).toBeGreaterThan(segundo.pico - segundo.inicio);
  expect(segundo.inicio).toBeGreaterThanOrEqual(primeiro.pico);
  expect(terceiro.inicio - segundo.inicio).toBe(CASCATA.cadencia);
});

describe('pulso da escada de tecnologias', () => {
  it('sobe do último patamar ao primeiro, apaga e recomeça', () => {
    const picos: number[] = [];
    for (let t = 0; t <= 24_000; t += 16) {
      const pulso = pulsoEm(t, 9);
      const maior = Math.max(...pulso);
      expect(maior).toBeLessThanOrEqual(1);
      const nivel = maior > 0.9 ? pulso.indexOf(maior) : -1;
      if (nivel >= 0 && nivel !== picos.at(-1)) picos.push(nivel);
    }
    const volta = [8, 7, 6, 5, 4, 3, 2, 1, 0];
    expect(picos.slice(0, 18)).toEqual([...volta, ...volta]);
    expect(pulsoEm(0, 9).every((brilho) => brilho === 0)).toBe(true);
  });
});
