import { describe, expect, it } from 'vitest';
import { conteudos } from '@/content';
import { interpretar, OPCAO_CV, sugerir } from '@/lib/comandos';
import { ANEXOS, CANAL, DESCIDA, INVENTARIO } from '@/lib/rolagem';

const { pt, en } = conteudos;
const ler = (linha: string) => interpretar(linha, pt);

describe('interpretar', () => {
  it('aceita com ou sem barra, espaço sobrando e maiúscula', () => {
    const esperado = { tipo: 'ir', cena: DESCIDA };
    for (const linha of ['/descer', 'descer', '  /DESCER  ']) expect(ler(linha)).toEqual(esperado);
  });

  it('abre um projeto pelo começo do nome, e sem nome vai ao índice', () => {
    const registro = pt.registros.find((r) => r.id === 'printi');
    expect(ler('/projetos prin')).toEqual({ tipo: 'projetos', registro });
    expect(ler('/projetos')).toEqual({ tipo: 'projetos' });
  });

  it('diz quais registros existem quando não acha', () => {
    const acao = ler('/projetos nubank');
    expect(acao.tipo).toBe('dizer');
    for (const r of pt.registros)
      expect(acao).toHaveProperty('texto', expect.stringContaining(r.id));
  });

  it.each([
    ['node', 'Node.js'],
    ['NODE.JS', 'Node.js'],
    ['next', 'Next.js'],
    ['vite', 'Vitest'],
    ['aria', 'WCAG/ARIA'],
    ['ia', 'código com IA'],
  ])('/stack %s acende %s', (busca, tecnologia) => {
    expect(ler(`/stack ${busca}`)).toEqual({ tipo: 'ir', cena: INVENTARIO, tecnologia });
  });

  it('/cv vai ao canal com a opção escolhida', () => {
    expect(ler('/cv')).toEqual({ tipo: 'ir', cena: CANAL, opcaoCanal: OPCAO_CV });
  });

  it('/anexos vai às salas fora da escada', () => {
    expect(ler('/anexos')).toEqual({ tipo: 'ir', cena: ANEXOS });
  });

  it('linha vazia não faz nada e comando estranho ganha resposta', () => {
    for (const linha of ['', '  ', '/']) expect(ler(linha)).toEqual({ tipo: 'nada' });
    expect(ler('/sudo rm')).toHaveProperty('texto', expect.stringContaining('/sudo'));
    expect(ler('/constructor').tipo).toBe('dizer');
  });

  it('todo comando listado funciona', () => {
    for (const c of [pt, en])
      for (const { nome } of Object.values(c.comandos)) {
        const acao = interpretar(nome, c);
        expect(acao.tipo).not.toBe('nada');
        if (acao.tipo === 'dizer') expect(acao.texto).not.toContain(c.textos.comandos.desconhecido);
      }
  });

  it('em inglês os nomes mudam e as ações são as mesmas', () => {
    expect(interpretar('/side', en)).toEqual(ler('/anexos'));
    expect(interpretar('/career', en)).toEqual(ler('/descer'));
    expect(interpretar('/stack node', en)).toEqual(ler('/stack node'));
    expect(interpretar('/pt', en)).toEqual(ler('/en'));
    expect(interpretar('/anexos', en)).toHaveProperty('texto', expect.stringContaining('/help'));
  });
});

describe('sugerir', () => {
  it('lista tudo no vazio, filtra pelo começo e para no argumento', () => {
    expect(sugerir('', pt)).toHaveLength(Object.keys(pt.comandos).length);
    expect(sugerir('/de', pt).map((s) => s.id)).toEqual(['descer', 'dev']);
    expect(sugerir('/stack no', pt)).toEqual([]);
  });
});
