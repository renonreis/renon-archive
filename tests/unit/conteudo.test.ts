import { describe, expect, it } from 'vitest';
import { ASSUNTOS, perfil } from '@/app/perfil';
import { GET as llms } from '@/app/llms.txt/route';
import { conteudos } from '@/content';
import type { Caixa } from '@/content/tipos';
import { OPCAO_CV } from '@/lib/comandos';
import { NIVEIS } from '@/lib/escada/geometria';
import { portasDoNivel } from '@/lib/escada/portas';
import { CENAS } from '@/lib/rolagem';

// Roda para cada idioma: um novo entra aqui sozinho.
describe.each(Object.entries(conteudos))('conteúdo %s', (_, c) => {
  it('dois comandos não têm o mesmo nome, e todos dá pra digitar', () => {
    const nomes = Object.values(c.comandos).map(({ nome }) => nome);
    expect(new Set(nomes).size).toBe(nomes.length);
    for (const nome of nomes) expect(nome).toMatch(/^[a-z]+$/);
  });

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

  it('os dados estruturados só citam tecnologias que estão no inventário', () => {
    const nomes = c.inventario.flatMap((camada) => camada.tecnologias.map((t) => t.nome));
    for (const assunto of ASSUNTOS) expect(nomes).toContain(assunto);
    expect(perfil(c).mainEntity.email).toBe(c.contato.email);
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

/** Todo texto, com o caminho até ele: `niveis.0.titulo` → `Raio. …`. */
function folhas(valor: unknown, caminho = ''): [string, unknown][] {
  if (typeof valor !== 'object' || valor === null) return [[caminho, valor]];
  return Object.entries(valor).flatMap(([k, v]) => folhas(v, caminho ? `${caminho}.${k}` : k));
}

it('o llms.txt cita todas as empresas e projetos, sem marcação sobrando', async () => {
  const texto = await llms().text();
  for (const { nome } of [...conteudos.en.niveis, ...conteudos.en.registros])
    expect(texto).toContain(`[${nome}, `);
  expect(texto).toContain(conteudos.en.contato.email);
  expect(texto).not.toMatch(/\*|undefined|\u00a0/);
});

describe('o inglês acompanha o português', () => {
  const { pt, en } = conteudos;
  const original = new Map(folhas(pt));
  const traducao = new Map(folhas(en));

  it('tem tudo o que o português tem, e nada além', () => {
    const comparar = (mapa: Map<string, unknown>) =>
      [...mapa].filter(([, v]) => v !== undefined).map(([caminho]) => caminho);
    expect(comparar(traducao).sort()).toEqual(comparar(original).sort());
  });

  it('níveis, datas, números e âncoras são os mesmos', () => {
    const iguais = /(^|\.)(id|n|nivel|inicio|data|folha|anos|projeto|bordo|estilo|onde\.\d+)$/;
    for (const [caminho, valor] of original)
      if (typeof valor === 'number' || (iguais.test(caminho) && !caminho.startsWith('textos.')))
        expect(traducao.get(caminho), caminho).toBe(valor);
  });

  it('não sobrou português', () => {
    const portugues = /[ãõçêôàáíú]|\b(de|da|das|dos|pra|uma|que|em)\b/i;
    for (const [caminho, texto] of traducao) {
      // o convite pro outro idioma é no outro idioma
      if (/^(outroIdioma|comandos\.idioma)\./.test(caminho)) continue;
      if (typeof texto === 'string' && !texto.startsWith('http'))
        expect(texto, caminho).not.toMatch(portugues);
    }
  });

  it('cada idioma leva ao outro, e abre o próprio currículo', () => {
    expect(pt.outroIdioma.caminho).toBe(en.caminho);
    expect(en.outroIdioma.caminho).toBe(pt.caminho);
    expect([pt, en].map((c) => c.contato.cv[0].idioma)).toEqual(['PT', 'EN']);
  });
});
