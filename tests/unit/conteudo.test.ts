import { describe, expect, it } from 'vitest';
import { conteudos } from '@/content';
import type { Caixa } from '@/content/tipos';
import { OPCAO_CV } from '@/lib/comandos';
import { NIVEIS } from '@/lib/escada/geometria';
import { portasDoNivel } from '@/lib/escada/portas';
import { CENAS } from '@/lib/rolagem';

// Roda para cada idioma: o inglês entra aqui sozinho quando existir.
describe.each(Object.entries(conteudos))('conteúdo %s', (_, c) => {
  it('tem um nível para cada patamar da escada', () => {
    expect(c.niveis.map((n) => n.n)).toEqual(['00', '01', '02', '03']);
    expect(c.niveis).toHaveLength(NIVEIS);
  });

  it('toda cena tem nome no menu', () => {
    expect(c.cenas).toHaveLength(CENAS.length);
  });

  it('cada anexo tem a própria sala, e dá pra entrar em todas', () => {
    const salas = c.anexos.map((a) => a.id);
    expect(new Set(salas).size).toBe(salas.length);
    for (const { id, entrar } of c.anexos) expect(entrar, id).toBeTruthy();
    expect(c.servidor.maquinas.filter((m) => m.estilo === 'aqui')).toHaveLength(1);
  });

  it('toda porta abre um registro da própria empresa, e todo registro tem porta', () => {
    const portas = c.niveis.flatMap((nivel, i) => portasDoNivel(nivel).map(({ id }) => [id, i]));
    const registros = c.registros.map((r) => [r.id, r.nivel]);
    expect(portas.toSorted()).toEqual(registros.toSorted());
  });

  it('empresa sem projeto leva a uma entrada do diário que existe', () => {
    for (const nivel of c.niveis)
      if (!nivel.projetos && 'bordo' in nivel.destino)
        expect(c.bordo.map((e) => e.data)).toContain(nivel.destino.bordo);
  });

  it('os projetos de uma empresa cabem no patamar dela', () => {
    for (const { projetos } of c.niveis)
      if (projetos) {
        expect(projetos.length).toBeGreaterThan(0);
        expect(projetos.length).toBeLessThanOrEqual(3);
      }
  });

  it('só cita níveis que existem', () => {
    const citados = [...c.registros.map((r) => r.nivel), ...c.bordo.map((e) => e.nivel)];
    for (const i of citados) expect(c.niveis[i]).toBeDefined();
  });

  it('o diário vai do mais recente pro mais antigo', () => {
    const datas = c.bordo.map((e) => e.data);
    expect(datas).toEqual(datas.toSorted().reverse());
  });

  it('a escada das tecnologias começa hoje e só desce no tempo', () => {
    const [hoje, ...anos] = c.locais.map((l) => l.etiqueta);
    expect(hoje).toBe(c.niveis[0].etiqueta);
    expect(anos).toEqual(anos.toSorted().reverse());
  });

  it('toda tecnologia tem onde, sem repetir, na ordem da escada', () => {
    const ordem = c.locais.map((l) => l.id);
    for (const { nome, onde } of c.inventario.flatMap((camada) => camada.tecnologias)) {
      expect(onde, nome).not.toHaveLength(0);
      expect(onde, nome).toEqual(ordem.filter((id) => onde.includes(id)));
    }
  });

  it('não repete tecnologia no inventário', () => {
    const nomes = c.inventario.flatMap((camada) => camada.tecnologias.map((t) => t.nome));
    expect(new Set(nomes).size).toBe(nomes.length);
  });

  it('o canal tem as quatro opções, e a do CV está onde /cv procura', () => {
    expect(c.textos.canal.opcoes).toHaveLength(4);
    expect(c.textos.canal.opcoes[OPCAO_CV].nome).toMatch(/cv|résumé|resume/i);
    for (const url of [c.contato.linkedin, c.contato.github, ...c.contato.cv.map((v) => v.url)])
      expect(new URL(url).protocol).toBe('https:');
  });

  describe.each(c.registros.map((r) => [r.id, r] as const))('prancha %s', (_, { prancha }) => {
    it.each(['deitada', 'emPe'] as const)('%s: tudo cabe e nada se sobrepõe', (disposicao) => {
      const planta = prancha[disposicao];
      expect(Object.keys(planta.nos).sort()).toEqual(prancha.nos.map((n) => n.id).sort());

      const caixas = Object.values(planta.nos);
      for (const [x, y, w, h] of caixas) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(y).toBeGreaterThanOrEqual(0);
        expect(x + w).toBeLessThanOrEqual(planta.largura);
        expect(y + h).toBeLessThanOrEqual(planta.altura);
      }
      const cruzam = ([ax, ay, aw, ah]: Caixa, [bx, by, bw, bh]: Caixa) =>
        ax < bx + bw && bx < ax + aw && ay < by + bh && by < ay + ah;
      caixas.forEach((a, i) => {
        for (const b of caixas.slice(i + 1)) expect(cruzam(a, b)).toBe(false);
      });
    });
  });
});
