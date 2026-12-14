import { describe, expect, it } from 'vitest';
import { pt } from '@/content/pt';
import { ALTURA, alturaEm, anguloDoNivel, NIVEIS, obterGeometria } from '@/lib/escada/geometria';
import { nivelNoProgresso, progressoDoNivel } from '@/lib/escada/percurso';
import {
  diasDesde,
  formatarProfundidade,
  medirNiveis,
  metrosNoNivel,
} from '@/lib/escada/profundidade';

const niveis = Array.from({ length: NIVEIS }, (_, i) => i);

describe('percurso da descida', () => {
  it.each(niveis)('a âncora do nível %i para exatamente nele', (i) => {
    expect(nivelNoProgresso(progressoDoNivel(i))).toBeCloseTo(i, 6);
  });

  it('só desce quando a página desce', () => {
    let anterior = -1;
    for (let p = 0; p <= 1; p += 0.005) {
      const nivel = nivelNoProgresso(p);
      expect(nivel).toBeGreaterThanOrEqual(anterior);
      anterior = nivel;
    }
  });
});

describe('profundidade: um metro por dia', () => {
  const hoje = new Date(2026, 11, 13, 23, 59);

  it('conta os dias desde o começo do mês, com ano bissexto', () => {
    expect(diasDesde('12.2026', hoje)).toBe(12);
    expect(diasDesde('01.2021', hoje)).toBe(2172);
    expect(diasDesde('01.2021', new Date(2026, 11, 14))).toBe(2173);
  });

  it('o topo é hoje e cada nível fica mais fundo que o anterior', () => {
    const metros = medirNiveis(pt.niveis, hoje);
    expect(metros).toHaveLength(NIVEIS);
    expect(metros[0]).toBe(0);
    for (let i = 1; i < NIVEIS; i++) expect(metros[i]).toBeGreaterThan(metros[i - 1]);
  });

  it('para no valor do nível e interpola no caminho', () => {
    const metros = [0, 100, 300];
    expect([-1, 0, 0.5, 1, 1.5, 2, 9].map((n) => metrosNoNivel(metros, n))).toEqual([
      0, 0, 50, 100, 200, 300, 300,
    ]);
  });

  it('mostra ao menos três dígitos, com o milhar de cada idioma', () => {
    const mostrar = (idioma: string) =>
      [0, 47, 499, 2172].map((metros) => formatarProfundidade(metros, idioma));
    expect(mostrar('pt-BR')).toEqual(['−000', '−047', '−499', '−2.172']);
    expect(mostrar('en')).toEqual(['−000', '−047', '−499', '−2,172']);
  });
});

describe('geometria', () => {
  it('cada patamar fica uma volta abaixo do anterior', () => {
    for (const i of niveis) expect(alturaEm(anguloDoNivel(i))).toBeCloseTo(-i * ALTURA, 6);
  });

  it('é calculada uma vez só por medida', () => {
    expect(obterGeometria()).toBe(obterGeometria());
    const outra = obterGeometria({ niveis: 9, altura: 4.5 });
    expect(outra).not.toBe(obterGeometria());
    expect(outra).toBe(obterGeometria({ niveis: 9, altura: 4.5 }));
  });

  it('todo patamar tem linhas, do topo ao fundo', () => {
    const { escada } = obterGeometria({ niveis: 9, altura: 4.5 });
    const patamares = new Set(escada.map((l) => l.patamar));
    for (let i = 0; i < 9; i++) expect(patamares).toContain(i);
  });

  it.each([undefined, { niveis: 9, altura: 4.5 }])('nenhuma ponta da escada fica solta', (m) => {
    type P = number[];
    const trechos = obterGeometria(m).escada.flatMap(({ id, pontos }) =>
      Array.from({ length: pontos.length / 3 - 1 }, (_, i) => ({
        id,
        a: pontos.slice(i * 3, i * 3 + 3),
        b: pontos.slice(i * 3 + 3, i * 3 + 6),
      })),
    );
    const distancia = (p: P, a: P, b: P) => {
      const ab = b.map((v, i) => v - a[i]);
      const t = ab.reduce((soma, v, i) => soma + v * (p[i] - a[i]), 0) / Math.hypot(...ab) ** 2;
      const k = Math.min(1, Math.max(0, t));
      return Math.hypot(...p.map((v, i) => v - a[i] - ab[i] * k));
    };
    const soltas = obterGeometria(m).escada.flatMap(({ id, pontos }) => {
      const [a, b] = [pontos.slice(0, 3), pontos.slice(-3)];
      // anel completo não tem ponta
      if (Math.hypot(...a.map((v, i) => v - b[i])) < 0.01) return [];
      return [a, b].filter(
        (ponta) =>
          !trechos.some(
            (t) =>
              t.id !== id &&
              Math.abs(ponta[1] - (t.a[1] + t.b[1]) / 2) < Math.abs(t.a[1] - t.b[1]) / 2 + 0.01 &&
              distancia(ponta, t.a, t.b) < 0.01,
          ),
      );
    });
    expect(soltas).toEqual([]);
  });

  it('não gera coordenada inválida', () => {
    const numeros = JSON.stringify(obterGeometria(), (_, v) =>
      ArrayBuffer.isView(v) ? Array.from(v as Float32Array) : v,
    );
    expect(numeros).not.toContain('null'); // NaN e Infinity viram null
  });
});
