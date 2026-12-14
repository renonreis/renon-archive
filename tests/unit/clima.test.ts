import { afterEach, describe, expect, it, vi } from 'vitest';
import { consultarClima, lerClima } from '@/lib/clima';
import { lerNumero } from '@/lib/numero';

const atual = {
  time: '2026-12-12T18:30',
  temperature_2m: 21.6,
  relative_humidity_2m: 83,
  weather_code: 3,
};

describe('lerClima', () => {
  it('fica só com o que o site usa', () => {
    expect(lerClima({ current: atual, latitude: -25.4 })).toEqual({
      temperatura: 22,
      umidade: 83,
      codigo: 3,
      hora: '18:30',
    });
  });

  it.each([
    ['nulo', null],
    ['sem current', {}],
    ['temperatura em texto', { current: { ...atual, temperature_2m: '21' } }],
    ['sem hora', { current: { ...atual, time: undefined } }],
  ])('recusa resposta %s', (_, json) => {
    expect(() => lerClima(json)).toThrow();
  });
});

describe('consultarClima', () => {
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('depois de uma falha, espera um minuto antes de consultar de novo', async () => {
    vi.useFakeTimers();
    const busca = vi.fn(async () => new Response(null, { status: 429 }));
    vi.stubGlobal('fetch', busca);

    await expect(consultarClima()).rejects.toThrow('429');
    await expect(consultarClima()).rejects.toThrow('há pouco');
    expect(busca).toHaveBeenCalledTimes(1);

    vi.advanceTimersByTime(60_000);
    busca.mockResolvedValue(Response.json({ current: atual }));
    await expect(consultarClima()).resolves.toMatchObject({ temperatura: 22 });
    expect(busca).toHaveBeenCalledTimes(2);
  });
});

describe('lerNumero', () => {
  it.each([
    ['60.000+', 'pt-BR', 60000],
    ['60,000+', 'en', 60000],
    ['4,5 anos', 'pt-BR', 4],
    ['4.5 years', 'en', 4],
    ['+40%', 'en', 40],
    ['~20%', 'pt-BR', 20],
    ['2M+', 'en', 2],
  ])('%s (%s) volta igual no fim da contagem', (texto, idioma, valor) => {
    const n = lerNumero(texto, idioma)!;
    expect(n.valor).toBe(valor);
    expect(n.formatar(n.valor)).toBe(texto);
  });

  it('ignora o que não é número', () => {
    expect(lerNumero('AAA', 'pt-BR')).toBeNull();
  });
});
