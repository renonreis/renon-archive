import { TAU } from '@/lib/matematica';

/**
 * Geometria da escada espiral, em unidades de mundo.
 * Cada nível é uma volta completa: um patamar seguido de um lance de degraus.
 * Tudo aqui é puro e montado uma única vez por tamanho de escada; quem desenha é `vista.ts`.
 */

export const NIVEIS = 4;
/** Altura de uma volta. */
export const ALTURA = 7;
/** Abertura do patamar, em radianos. */
export const PATAMAR = 0.95;
export const DEGRAUS = 25;
export const RAIO_COLUNA = 1.6;
export const RAIO_ESCADA = 4.9;
export const RAIO_EXTERNO = 6.2;
export const CORRIMAO = 1.05;
export const PASSO = (TAU - PATAMAR) / DEGRAUS;
export const RAIO_PAREDE = 9.5;

export const ESPESSURA = 0.6;
const INICIO = -0.75 * TAU;
const CAUDA = Math.round(DEGRAUS * 0.5);

/** Altura do piso no ângulo `t`: constante no patamar, descendo no lance. */
export function alturaEm(t: number, altura = ALTURA) {
  const k = Math.floor(t / TAU);
  const u = t - k * TAU;
  return u < PATAMAR ? -k * altura : -k * altura - ((u - PATAMAR) / (TAU - PATAMAR)) * altura;
}

/** Ângulo do meio do patamar do nível `k`. */
export const anguloDoNivel = (k: number) => k * TAU + PATAMAR / 2;

/** Quantos níveis a escada tem, e quanto mede cada volta. */
export interface Medidas {
  niveis: number;
  altura: number;
}

/** A escada da carreira: um nível por empresa. */
export const MEDIDAS: Medidas = { niveis: NIVEIS, altura: ALTURA };

/** O que depende das medidas: onde a escada termina e até onde vai o poço. */
function medir({ niveis, altura }: Medidas) {
  const ultimo = niveis - 1;
  const fim = ultimo * TAU + PATAMAR + CAUDA * PASSO;
  const yFundo = alturaEm(fim, altura) - ESPESSURA - 0.4;
  return {
    niveis,
    altura,
    ultimo,
    fim,
    yFundo,
    yChao: yFundo - 0.4,
    yTeto: alturaEm(INICIO, altura) + CORRIMAO + 5,
    piso: (t: number) => alturaEm(t, altura),
  };
}
type Planta = ReturnType<typeof medir>;

export type Ponto = [x: number, y: number, z: number];

export interface Linha {
  /** Coordenadas achatadas: x, y, z, x, y, z… */
  pontos: number[];
  /** Nível a que pertence. Meio número = lance entre dois patamares. */
  nivel: number;
  /** Patamar mais próximo: cada um fica com metade do lance de cima e metade do de baixo. */
  patamar: number;
  reta: boolean;
  yMin: number;
  yMax: number;
  raio: number;
  id: number;
}

/** Face opaca, usada só para esconder o que está atrás dela. */
export interface Face {
  pontos: number[];
  angulo: number;
  y: number;
}

export interface Geometria {
  escada: Linha[];
  construcao: Linha[];
  ambiente: Linha[];
  faces: Face[];
  yTeto: number;
  yChao: number;
}

export const polar = (r: number, t: number, y: number): Ponto => [
  Math.cos(t) * r,
  y,
  Math.sin(t) * r,
];

function arco(
  r: number,
  t0: number,
  t1: number,
  y: number | ((t: number) => number),
  n = Math.max(2, Math.ceil(Math.abs(t1 - t0) / 0.06)),
) {
  const pontos: number[] = [];
  for (let i = 0; i <= n; i++) {
    const t = t0 + ((t1 - t0) * i) / n;
    pontos.push(...polar(r, t, typeof y === 'function' ? y(t) : y));
  }
  return pontos;
}

const segmento = (a: Ponto, b: Ponto) => [...a, ...b];

function criarLista(idBase: number) {
  const linhas: Linha[] = [];
  const somar = (pontos: number[], nivel: number, reta = false, patamar = nivel) => {
    let yMin = Infinity;
    let yMax = -Infinity;
    let raio = 0;
    for (let i = 0; i < pontos.length; i += 3) {
      yMin = Math.min(yMin, pontos[i + 1]);
      yMax = Math.max(yMax, pontos[i + 1]);
      raio = Math.max(raio, Math.hypot(pontos[i], pontos[i + 2]));
    }
    linhas.push({ pontos, nivel, patamar, reta, yMin, yMax, raio, id: idBase + linhas.length });
  };
  return { linhas, somar };
}

function montarEscada({ niveis, altura, ultimo, fim, yFundo, piso }: Planta) {
  const { linhas, somar } = criarLista(0);
  const raioCorrimao = RAIO_ESCADA - 0.1;

  for (let k = -1; k <= ultimo; k++) {
    if (k >= 0) {
      const a0 = k * TAU;
      const a1 = a0 + PATAMAR;
      const y = -k * altura;
      somar(arco(RAIO_ESCADA, a0, a1, y), k);
      somar(arco(RAIO_COLUNA, 0, TAU, y, 48), k);
      somar(arco(RAIO_COLUNA, 0, TAU, y - ESPESSURA, 48), k);
      for (let a = a0 + PASSO / 2; a < a1; a += PASSO) {
        somar(segmento(polar(raioCorrimao, a, y), polar(raioCorrimao, a, y + CORRIMAO)), k, true);
      }
      somar(
        arco(RAIO_ESCADA, a0, a1, (t) => piso(t) - ESPESSURA),
        k,
      );
      somar(
        arco(raioCorrimao, a0, a1, (t) => piso(t) + CORRIMAO),
        k,
      );
    }

    const nivel = k + 0.5;
    const degraus = k === ultimo ? CAUDA : DEGRAUS;
    for (let i = 0; i < degraus; i++) {
      const a = k * TAU + PATAMAR + i * PASSO;
      const b = a + PASSO;
      if (b < INICIO) continue;
      const yAntes = -k * altura - (i * altura) / DEGRAUS;
      const y = yAntes - altura / DEGRAUS;
      const meio = (a + b) / 2;
      const perto = i < DEGRAUS / 2 ? k : k + 1;
      const reta = (de: Ponto, ate: Ponto) => somar(segmento(de, ate), nivel, true, perto);
      somar(arco(RAIO_ESCADA, a, b, y, 3), nivel, false, perto);
      reta(polar(RAIO_COLUNA, a, yAntes), polar(RAIO_ESCADA, a, yAntes));
      reta(polar(RAIO_COLUNA, a, y), polar(RAIO_ESCADA, a, y));
      reta(polar(RAIO_ESCADA, a, yAntes), polar(RAIO_ESCADA, a, y));
      reta(polar(raioCorrimao, meio, y), polar(raioCorrimao, meio, piso(meio) + CORRIMAO));
    }

    const de = Math.max(INICIO, k * TAU + PATAMAR);
    const ate = k === ultimo ? fim : (k + 1) * TAU;
    const divisa = k * TAU + PATAMAR + Math.ceil(DEGRAUS / 2) * PASSO;
    for (const [a, b, perto] of [
      [de, Math.min(ate, divisa), k],
      [Math.max(de, divisa), ate, k + 1],
    ]) {
      if (b <= a) continue;
      const trilho = (raio: number, acima: number) => {
        const pontos = arco(raio, a, b, (t) => piso(t) + acima);
        somar(pontos, nivel, false, perto);
      };
      trilho(RAIO_ESCADA, -ESPESSURA);
      trilho(raioCorrimao, CORRIMAO);
      trilho(RAIO_COLUNA, -ESPESSURA);
    }
  }

  somar(arco(RAIO_ESCADA, 0, TAU, yFundo, 90), niveis);
  somar(arco(RAIO_COLUNA, 0, TAU, yFundo, 40), niveis);
  return linhas;
}

function montarFaces({ altura, ultimo, piso }: Planta) {
  const faces: Face[] = [];
  const somar = (a: number, b: number, y: number, base: (t: number) => number) => {
    const n = Math.max(2, Math.ceil((b - a) / 0.08));
    const angulos = Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n);
    const chao = [
      ...polar(RAIO_COLUNA, a, y),
      ...angulos.flatMap((t) => polar(RAIO_ESCADA, t, y)),
      ...polar(RAIO_COLUNA, b, y),
    ];
    const chapa = [
      ...angulos.flatMap((t) => polar(RAIO_ESCADA, t, y)),
      ...angulos.toReversed().flatMap((t) => polar(RAIO_ESCADA, t, base(t))),
    ];
    const angulo = (a + b) / 2;
    faces.push({ pontos: chao, angulo, y }, { pontos: chapa, angulo, y });
  };

  for (let k = -1; k <= ultimo; k++) {
    if (k >= 0) somar(k * TAU, k * TAU + PATAMAR, -k * altura, () => -k * altura - ESPESSURA);
    const degraus = k === ultimo ? CAUDA : DEGRAUS;
    for (let i = 0; i < degraus; i++) {
      const a = k * TAU + PATAMAR + i * PASSO;
      const b = a + PASSO;
      if (b < INICIO) continue;
      somar(a, b, -k * altura - ((i + 1) * altura) / DEGRAUS, (t) => piso(t) - ESPESSURA);
    }
  }
  return faces;
}

/** Linhas de construção: aparecem só no modo dev. */
function montarConstrucao({ altura, ultimo }: Planta) {
  const { linhas, somar } = criarLista(5000);
  for (let k = 0; k <= ultimo; k++) {
    const y = -k * altura;
    for (const r of [RAIO_COLUNA, RAIO_ESCADA, RAIO_EXTERNO]) somar(arco(r, 0, TAU, y, 64), k);
    somar(arco(RAIO_ESCADA, 0, TAU, y - altura / 2, 64), k + 0.5);
    for (let i = 0; i < 20; i++) {
      const a = (i * TAU) / 20;
      somar(segmento(polar(RAIO_COLUNA, a, y), polar(RAIO_EXTERNO + 0.5, a, y)), k, true);
    }
  }
  return linhas;
}

/** O poço em volta da escada: galerias, portas, pilares e teto. */
function montarAmbiente({ altura, ultimo, yFundo, yTeto, yChao }: Planta) {
  const { linhas, somar } = criarLista(9000);
  const galeria = RAIO_PAREDE - 1.5;
  for (let j = -1; j <= ultimo + 1; j++) {
    const y = (0.5 - j) * altura;
    if (y < yFundo - 1) continue;
    somar(arco(RAIO_PAREDE, 0, TAU, y, 84), 0);
    somar(arco(galeria, 0, TAU, y, 80), 0);
    somar(arco(galeria, 0, TAU, y + 1, 80), 0);
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6 + j * 0.61;
      const w = 0.1;
      somar(arco(RAIO_PAREDE, a - w, a + w, y + 2.3, 4), 0);
      for (const lado of [a - w, a + w]) {
        somar(segmento(polar(RAIO_PAREDE, lado, y), polar(RAIO_PAREDE, lado, y + 2.3)), 0, true);
      }
    }
  }
  for (let i = 0; i < 8; i++) {
    const a = (i * TAU) / 8 + 0.2;
    somar(segmento(polar(galeria, a, yTeto), polar(galeria, a, yChao)), 0, true);
  }
  const olho = RAIO_COLUNA * 1.8;
  somar(arco(RAIO_PAREDE, 0, TAU, yTeto, 120), 0);
  somar(arco(olho, 0, TAU, yTeto, 48), 0);
  for (let i = 0; i < 16; i++) {
    const a = (i * TAU) / 16;
    somar(segmento(polar(olho, a, yTeto), polar(RAIO_PAREDE, a, yTeto)), 0, true);
  }
  somar(arco(RAIO_PAREDE, 0, TAU, yChao, 120), 0);
  for (let i = 0; i < 24; i++) {
    const a = (i * TAU) / 24;
    somar(segmento(polar(RAIO_EXTERNO, a, yChao), polar(RAIO_PAREDE, a, yChao)), 0, true);
  }
  return linhas;
}

const cache = new Map<string, Geometria>();

/** Monta na primeira chamada (só no navegador) e reaproveita em toda cena de mesmas medidas. */
export function obterGeometria(medidas: Medidas = MEDIDAS): Geometria {
  const chave = `${medidas.niveis}/${medidas.altura}`;
  let geo = cache.get(chave);
  if (!geo) {
    const planta = medir(medidas);
    geo = {
      escada: montarEscada(planta),
      construcao: montarConstrucao(planta),
      ambiente: montarAmbiente(planta),
      faces: montarFaces(planta),
      yTeto: planta.yTeto,
      yChao: planta.yChao,
    };
    cache.set(chave, geo);
  }
  return geo;
}
