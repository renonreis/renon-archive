import { cacheLife } from 'next/cache';

export interface Clima {
  temperatura: number;
  umidade: number;
  /** Código WMO. O texto fica no conteúdo de cada idioma. */
  codigo: number;
  /** HH:MM em Curitiba. */
  hora: string;
}

const URL_CURITIBA =
  'https://api.open-meteo.com/v1/forecast?' +
  new URLSearchParams({
    latitude: '-25.43',
    longitude: '-49.27',
    current: 'temperature_2m,relative_humidity_2m,weather_code',
    timezone: 'America/Sao_Paulo',
  });

const numero = (v: unknown): v is number => typeof v === 'number' && Number.isFinite(v);

/** Reduz a resposta da Open-Meteo ao que o site usa. Lança se o formato mudar. */
export function lerClima(json: unknown): Clima {
  const atual = (json as { current?: Record<string, unknown> } | null)?.current;
  const temperatura = atual?.temperature_2m;
  const umidade = atual?.relative_humidity_2m;
  const codigo = atual?.weather_code;
  const hora = typeof atual?.time === 'string' ? atual.time.slice(11, 16) : '';
  if (!numero(temperatura) || !numero(umidade) || !numero(codigo) || !/^\d\d:\d\d$/.test(hora)) {
    throw new Error('Resposta inesperada da Open-Meteo');
  }
  return { temperatura: Math.round(temperatura), umidade: Math.round(umidade), codigo, hora };
}

const ESPERA = 60_000;
let voltaEm = 0;

/** Consulta a Open-Meteo. Se ela falhar, ninguém tenta de novo por um minuto. */
export async function consultarClima(): Promise<Clima> {
  if (Date.now() < voltaEm) throw new Error('Open-Meteo falhou há pouco');
  try {
    const resposta = await fetch(URL_CURITIBA, { signal: AbortSignal.timeout(5000) });
    if (!resposta.ok) throw new Error(`Open-Meteo respondeu ${resposta.status}`);
    return lerClima(await resposta.json());
  } catch (erro) {
    voltaEm = Date.now() + ESPERA;
    throw erro;
  }
}

/** Uma leitura a cada 15 minutos para todo mundo. Falhas não entram no cache. */
export async function climaDeCuritiba(): Promise<Clima> {
  'use cache';
  cacheLife({ stale: 300, revalidate: 900, expire: 3600 });
  return consultarClima();
}
