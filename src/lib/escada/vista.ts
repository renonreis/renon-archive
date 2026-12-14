import { clamp, ruido, TAU } from '@/lib/matematica';
import { decimal } from '@/lib/numero';
import {
  ALTURA,
  anguloDoNivel,
  DEGRAUS,
  ESPESSURA,
  MEDIDAS,
  NIVEIS,
  obterGeometria,
  PASSO,
  PATAMAR,
  polar,
  RAIO_COLUNA,
  RAIO_ESCADA,
  RAIO_EXTERNO,
  RAIO_PAREDE,
  type Linha,
  type Medidas,
  type Ponto,
} from './geometria';
import { ALTURA_PORTA, MEIA_PASSARELA, MEIA_PORTA, RAIO_PORTA, type Portas } from './portas';

/**
 * Uma vista é uma câmera apontada para a escada, desenhando em um canvas.
 * O mundo é projetado na CPU e traçado em lotes por cor e opacidade, o que
 * mantém poucas chamadas de `stroke` por quadro mesmo com milhares de segmentos.
 */

type Cor = readonly [number, number, number];

const CORES = {
  ambar: [242, 163, 58],
  apoio: [139, 145, 142],
  discreto: [94, 100, 98],
} as const satisfies Record<string, Cor>;

const misturar = (a: Cor, b: Cor, t: number): Cor => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];

const QTD_TREMOR = 8192;
const TREMOR = Float32Array.from(
  { length: QTD_TREMOR },
  (_, i) => ruido(i * 12.9898 + 78.233) - 0.5,
);

const cota = (v: number, idioma: string) =>
  (v === 0 ? '±' : v < 0 ? '−' : '+') + decimal(Math.abs(v), 2, idioma);

export interface Camera {
  /** Giro em torno do eixo. */
  giro: number;
  foco: number;
  /** Altura do olho e do ponto mirado. */
  yOlho: number;
  yAlvo: number;
  distancia: number;
  /** Deslocamento lateral, em unidades de mundo. */
  lateral: number;
  /** Centro da projeção, em pixels. */
  cx: number;
  cy: number;
}

/** Estado da luz de um nível. Aceso e frio (`1, 0`) é a aparência normal da escada. */
export interface Luz {
  /** 0 = no escuro, 1 = aceso. */
  brilho: number;
  /** Âmbar de lâmpada recém-ligada (0–1). */
  calor: number;
}

export interface Cena {
  dev: boolean;
  /** Vista de topo: sem tracejado nem oclusão, some com a profundidade. */
  topo?: boolean;
  /** Níveis acesos. Quando presente, substitui a coloração por proximidade. */
  acesos?: ReadonlySet<number> | null;
  /** Com nenhum nível aceso, o brilho de cada um, de 0 a 1. */
  pulso?: readonly number[] | null;
  /** Luz de cada nível. Quando presente, substitui a coloração por proximidade. */
  luzes?: readonly Luz[] | null;
  /** Nível (fracionário) em foco, e intensidade do âmbar nele. */
  nivel: number;
  nivelCor: number;
  intensidade: number;
  portas?: readonly Portas[];
  /** Anotações do modo dev (cotas, rabisco). `null` desliga. */
  rascunho?: {
    tempo: number;
    /** Onde a seta aponta, em pixels. `null` = sem seta. */
    setaX: number | null;
    rotulos: readonly string[];
    idioma: string;
    textos: { aqui: string; degraus: string };
  } | null;
}

export interface Projetado {
  x: number;
  y: number;
  /** Positivo = na frente do eixo. */
  z: number;
  profundidade: number;
}

interface Lote {
  cor: Cor;
  alfa: number;
  tracejado: boolean;
  espessura: number;
  caminho: Path2D;
  ux: number;
  uy: number;
}

/** Onde, de 0 a 1, um valor que vai de `a` a `b` troca de sinal. `1` = não troca. */
const cruzamento = (a: number, b: number) => (a < 0 === b < 0 ? 1 : a / (a - b));

/** O setor de luz de uma linha: cada nível acende com o lance que desce até ele. */
const setorDe = (nivel: number) => clamp(Math.ceil(nivel), 0, NIVEIS - 1);

/** Quanto a parede recebe na altura `y`, entre a luz de um setor e a do seguinte. */
function luzNaParede(luzes: readonly Luz[], y: number) {
  const p = clamp(0.5 - y / ALTURA, 0, NIVEIS - 1);
  const i = Math.min(NIVEIS - 2, Math.floor(p));
  const forca = ({ brilho, calor }: Luz) => brilho * (1 + calor);
  return forca(luzes[i]) + (forca(luzes[i + 1]) - forca(luzes[i])) * (p - i);
}

/** Um ponto da planta, nos eixos da vista: lado e profundidade. */
type Quina = readonly [xv: number, zv: number];

type Papel = 'escada' | 'construcao' | 'ambiente';

/**
 * `margem`: faixa no topo e na base em que o traço some. `null` = sem esmaecer.
 * `medidas`: outra escada que não a da carreira. Luzes, portas e rascunho só valem pra ela.
 */
export function criarVista(
  canvas: HTMLCanvasElement,
  {
    margem = 64,
    transicao = 90,
    medidas = MEDIDAS,
  }: { margem?: number | null; transicao?: number; medidas?: Medidas } = {},
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D indisponível');
  const geo = obterGeometria(medidas);
  const paleta = new Map<number, Cor>();

  const camera: Camera = {
    giro: 0,
    foco: 600,
    yOlho: 0,
    yAlvo: 0,
    distancia: 45,
    lateral: 0,
    cx: 0,
    cy: 0,
  };
  const tamanho = { largura: 0, altura: 0, estreito: false };

  // Derivados da câmera, recalculados a cada quadro.
  let cosG = 1;
  let senG = 0;
  let cosI = 1;
  let senI = 0;
  /** Onde a linha de visão encosta na coluna, à esquerda e à direita. */
  let quinaE: Quina = [0, 0];
  let quinaD: Quina = [0, 0];

  // Saída da última projeção. Variáveis soltas em vez de objeto: isso roda
  // milhares de vezes por quadro e alocar aqui custa coleta de lixo.
  let px = 0;
  let py = 0;
  let pz = 0;
  let pxv = 0;
  let prof = 1;

  let lotes = new Map<number, Lote>();

  function medir() {
    const r = canvas.getBoundingClientRect();
    tamanho.largura = r.width;
    tamanho.altura = r.height;
    tamanho.estreito = innerWidth <= 960;
    // celular tem tela 3x: em 2x o navegador estica o desenho e a linha fina borra
    const dpr = Math.min(devicePixelRatio || 1, tamanho.estreito ? 3 : 2);
    canvas.width = Math.max(1, Math.round(r.width * dpr));
    canvas.height = Math.max(1, Math.round(r.height * dpr));
    ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  function atualizarCamera() {
    const inclinacao = Math.atan2(camera.yAlvo - camera.yOlho, camera.distancia);
    cosG = Math.cos(camera.giro);
    senG = Math.sin(camera.giro);
    cosI = Math.cos(inclinacao);
    senI = Math.sin(inclinacao);
    quinaE = contorno(RAIO_COLUNA, -1);
    quinaD = contorno(RAIO_COLUNA, 1);
  }

  /** Onde a linha de visão encosta num cilindro: é ali que os anéis dele viram. */
  function contorno(raio: number, lado: -1 | 1): Quina {
    const { lateral, distancia } = camera;
    const abertura = Math.acos(Math.min(1, raio / Math.hypot(lateral, distancia)));
    const t = Math.atan2(distancia, lateral) - lado * abertura;
    return [Math.cos(t) * raio, Math.sin(t) * raio];
  }

  /** De que lado da linha de visão que passa pela quina um ponto está. */
  const ladoDa = (quina: Quina, xv: number, zv: number) =>
    (quina[0] - camera.lateral) * (zv - camera.distancia) -
    (quina[1] - camera.distancia) * (xv - camera.lateral);

  /** Positivo = na metade do cilindro que dá para a câmera. */
  const deFrente = (raio: number, xv: number, zv: number) =>
    xv * camera.lateral + zv * camera.distancia - raio * raio;

  /** Projeta um ponto já girado (eixos da vista). */
  function projetarVista(xv: number, y: number, zv: number) {
    const ry = y - camera.yOlho;
    const rz = zv - camera.distancia;
    prof = ry * senI - rz * cosI;
    const k = camera.foco / Math.max(prof, 1);
    px = camera.cx + (xv - camera.lateral) * k;
    py = camera.cy - (ry * cosI + rz * senI) * k;
  }

  function projetar(x: number, y: number, z: number) {
    pxv = x * cosG - z * senG;
    pz = x * senG + z * cosG;
    projetarVista(pxv, y, pz);
  }

  const esmaecer = (y: number) =>
    margem === null
      ? 1
      : clamp(Math.min(y - margem, tamanho.altura - margem - y) / transicao, 0, 1);

  /* ---------- traços avulsos (espaço de tela) ---------- */

  function tracoTela(
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    cor: Cor,
    alfa: number,
    { dev, semente, tracejado = [] }: { dev: boolean; semente: number; tracejado?: number[] },
  ) {
    if (dev) {
      const j = (k: number) => (ruido(semente * 4.1 + k) - 0.5) * 3;
      x1 += j(1);
      y1 += j(2);
      x2 += j(3);
      y2 += j(4);
      const dx = x2 - x1;
      const dy = y2 - y1;
      const l = Math.hypot(dx, dy) || 1;
      const sobra = 6 + ruido(semente) * 8;
      x1 -= (dx / l) * sobra;
      y1 -= (dy / l) * sobra;
      x2 += (dx / l) * sobra;
      y2 += (dy / l) * sobra;
    }
    ctx!.strokeStyle = `rgba(${cor[0]},${cor[1]},${cor[2]},${alfa})`;
    ctx!.lineWidth = 1;
    ctx!.setLineDash(tracejado);
    ctx!.beginPath();
    ctx!.moveTo(x1, y1);
    ctx!.lineTo(x2, y2);
    ctx!.stroke();
    ctx!.setLineDash([]);
  }

  function vertical(
    [xv, zv]: Quina,
    cor: Cor,
    alfa: number,
    opcoes: { dev: boolean; semente: number; tracejado?: number[] },
  ) {
    projetarVista(xv, Math.min(geo.yTeto, camera.yAlvo + 26), zv);
    const [x1, y1, p1] = [px, py, prof];
    projetarVista(xv, Math.max(geo.yChao, camera.yAlvo - 26), zv);
    if (p1 < 3 || prof < 3) return;
    tracoTela(x1, y1, px, py, cor, alfa, opcoes);
  }

  function rotulo(
    texto: string,
    x: number,
    y: number,
    alfa: number,
    alinhar: CanvasTextAlign = 'left',
    cor: Cor = CORES.ambar,
  ) {
    ctx!.font = `10px ${fonteMono()}`;
    ctx!.textAlign = alinhar;
    ctx!.textBaseline = 'middle';
    ctx!.fillStyle = `rgba(${cor.join()},${alfa})`;
    ctx!.fillText(texto, x, y);
  }

  let fonte: string | undefined;
  const fonteMono = () => (fonte ??= getComputedStyle(canvas).fontFamily || 'monospace');

  /* ---------- oclusão e lotes ---------- */

  /** Apaga o que está atrás dos pisos e da chapa, antes de traçar a escada. */
  function ocultarAtras() {
    const caminho = new Path2D();
    for (const face of geo.faces) {
      if (face.lado !== 'ambos' && camera.yOlho > face.y !== (face.lado === 'cima')) continue;
      projetar(...polar((RAIO_COLUNA + RAIO_ESCADA) / 2, face.angulo, face.y));
      if (pz <= 0) continue;
      const p = face.pontos;
      const tela: number[] = [];
      let area = 0;
      for (let i = 0; i < p.length; i += 3) {
        projetar(p[i], p[i + 1], p[i + 2]);
        if (prof < 3) break;
        if (i) area += tela[i / 1.5 - 2] * py - px * tela[i / 1.5 - 1];
        tela.push(px, py);
      }
      const n = tela.length;
      if (n < p.length / 1.5) continue;
      area += tela[n - 2] * tela[1] - tela[0] * tela[n - 1];
      // Todas no mesmo sentido: num caminho só, duas faces de sentidos opostos se anulariam.
      for (let i = 0; i < n; i += 2) {
        const j = area < 0 ? n - 2 - i : i;
        if (i) caminho.lineTo(tela[j], tela[j + 1]);
        else caminho.moveTo(tela[j], tela[j + 1]);
      }
      caminho.closePath();
    }
    ctx!.save();
    ctx!.globalCompositeOperation = 'destination-out';
    ctx!.fillStyle = '#000';
    ctx!.fill(caminho);
    ctx!.restore();
  }

  function obterLote(chaveCor: number, cor: Cor, alfa: number, tracejado: boolean, esp: number) {
    const chave = chaveCor * 1000 + alfa * 4 + (tracejado ? 2 : 0) + (esp === 1 ? 1 : 0);
    let lote = lotes.get(chave);
    if (!lote) {
      lote = {
        cor,
        alfa: alfa / 20,
        tracejado,
        espessura: esp,
        caminho: new Path2D(),
        ux: NaN,
        uy: NaN,
      };
      lotes.set(chave, lote);
    }
    return lote;
  }

  function descarregar() {
    ctx!.lineJoin = 'round';
    for (const l of lotes.values()) {
      ctx!.strokeStyle = `rgba(${l.cor[0] | 0},${l.cor[1] | 0},${l.cor[2] | 0},${l.alfa})`;
      ctx!.lineWidth = l.espessura;
      ctx!.setLineDash(l.tracejado ? [2, 3] : []);
      ctx!.lineCap = l.tracejado ? 'butt' : 'round';
      ctx!.stroke(l.caminho);
    }
    ctx!.setLineDash([]);
    ctx!.lineCap = 'butt';
    lotes = new Map();
  }

  /** Cor e opacidade de uma linha conforme o papel dela e o estado da cena. */
  function estilo(linha: Linha, papel: Papel, cena: Cena): [chave: number, cor: Cor, alfa: number] {
    if (papel === 'ambiente') return [1, CORES.apoio, cena.dev ? 0.3 : 0.22];
    if (papel === 'construcao') return [2, CORES.ambar, linha.reta ? 0.09 : 0.2];

    if (cena.acesos) {
      const passo = cena.acesos.size ? 0 : Math.round((cena.pulso?.[linha.patamar] ?? 0) * 10);
      if (passo) {
        const chave = 40 + passo;
        let cor = paleta.get(chave);
        if (!cor) paleta.set(chave, (cor = misturar(CORES.apoio, CORES.ambar, passo / 10)));
        return [chave, cor, 0.62 + 0.38 * (passo / 10)];
      }
      const aceso = cena.acesos.has(linha.patamar);
      return aceso ? [15, CORES.ambar, 1] : [10, CORES.apoio, cena.acesos.size ? 0.4 : 0.62];
    }

    if (cena.luzes) {
      const { brilho, calor } = cena.luzes[setorDe(linha.nivel)];
      const passo = Math.round(calor * 8);
      const chave = 30 + passo;
      let cor = paleta.get(chave);
      if (!cor) paleta.set(chave, (cor = misturar(CORES.apoio, CORES.ambar, passo / 8)));
      return [chave, cor, brilho * (0.85 + 0.5 * calor)];
    }

    const d = linha.nivel - cena.nivelCor;
    const passo = Math.round(clamp(1 - Math.abs(d) / 0.6, 0, 1) * cena.intensidade * 5);
    const chave = 10 + (d < 0 ? 0 : 10) + passo;
    let cor = paleta.get(chave);
    if (!cor) {
      cor = misturar(d < 0 ? CORES.apoio : CORES.discreto, CORES.ambar, passo / 5);
      paleta.set(chave, cor);
    }
    const base = d < 0 ? 0.85 : 0.5;
    return [chave, cor, base + (1 - base) * (passo / 5)];
  }

  /** `sombra` é a segunda passada do modo dev: o traço repetido, como lápis. */
  function tracar(linhas: readonly Linha[], papel: Papel, cena: Cena, sombra = false) {
    const { dev, topo } = cena;
    const tremor = dev ? (papel === 'escada' ? 0.9 : 1.6) : 0;
    const W = tamanho.largura;
    const H = tamanho.altura;

    for (const linha of linhas) {
      if (sombra && Math.abs(linha.nivel - cena.nivel) > 1.2) continue;
      const p = linha.pontos;
      const n = p.length / 3;

      // Descarta curvas inteiras fora da tela antes de projetar ponto a ponto.
      if (n > 4 && !topo) {
        let min = Infinity;
        let max = -Infinity;
        let frente = true;
        for (let c = 0; c < 4 && frente; c++) {
          projetarVista(0, c & 1 ? linha.yMax : linha.yMin, c & 2 ? linha.raio : -linha.raio);
          if (prof < 3) frente = false;
          min = Math.min(min, py);
          max = Math.max(max, py);
        }
        if (frente && (max < -20 || min > H + 20)) continue;
      }

      const [chave, cor, alfaLinha] = estilo(linha, papel, cena);
      let alfaBase = sombra ? alfaLinha * 0.4 : alfaLinha;
      if (linha.soPorBaixo) {
        alfaBase *= clamp(0.5 + ((linha.yMin + linha.yMax) / 2 - camera.yOlho) / 3, 0, 1);
      }
      if (!alfaBase) continue;
      const semente = (linha.id * 131 + (sombra ? 977 : 0)) | 0;
      const raioDoAnel =
        linha.raio < RAIO_COLUNA + 0.01 || (papel === 'ambiente' && !linha.reta) ? linha.raio : 0;
      let x0 = 0;
      let y0 = 0;
      let xv0 = 0;
      let yMundo0 = 0;
      let zv0 = 0;
      let tx0 = 0;
      let ty0 = 0;
      let prof0 = 1;
      let frente0 = 0;
      let esquerda0 = 0;
      let direita0 = 0;

      for (let i = 0; i < n; i++) {
        const yMundo = p[i * 3 + 1];
        projetar(p[i * 3], yMundo, p[i * 3 + 2]);
        const xv = pxv;
        const zv = pz;
        const profFim = prof;
        let tx = 0;
        let ty = 0;
        if (tremor) {
          const j = (semente + i * 7) & (QTD_TREMOR - 1);
          tx = TREMOR[j] * 2 * tremor;
          ty = TREMOR[(j + QTD_TREMOR / 2) & (QTD_TREMOR - 1)] * 2 * tremor;
        }
        const x = px + tx;
        const y = py + ty;
        // Positivos na frente do eixo (ou do contorno, nos anéis) e dentro da sombra da coluna.
        const frente = topo ? 1 : raioDoAnel ? deFrente(raioDoAnel, xv, zv) : zv + 0.05;
        const esquerda = topo ? -1 : ladoDa(quinaE, xv, zv);
        const direita = topo ? -1 : -ladoDa(quinaD, xv, zv);

        if (i > 0) {
          const foraDaTela =
            (y < -20 && y0 < -20) ||
            (y > H + 20 && y0 > H + 20) ||
            (x < -20 && x0 < -20) ||
            (x > W + 20 && x0 > W + 20);
          if (profFim > 3 && prof0 > 3 && !foraDaTela) {
            // O trecho muda de traço no ponto exato em que passa para trás, não na emenda.
            const c1 = cruzamento(frente0, frente);
            const c2 = cruzamento(esquerda0, esquerda);
            const c3 = cruzamento(direita0, direita);
            let de = 0;
            let ax = x0;
            let ay = y0;
            while (de < 1) {
              let ate = 1;
              if (c1 > de && c1 < ate) ate = c1;
              if (c2 > de && c2 < ate) ate = c2;
              if (c3 > de && c3 < ate) ate = c3;
              let bx = x;
              let by = y;
              if (ate < 1) {
                projetarVista(
                  xv0 + (xv - xv0) * ate,
                  yMundo0 + (yMundo - yMundo0) * ate,
                  zv0 + (zv - zv0) * ate,
                );
                bx = px + tx0 + (tx - tx0) * ate;
                by = py + ty0 + (ty - ty0) * ate;
              }
              const meio = (de + ate) / 2;
              const atras = frente0 + (frente - frente0) * meio < 0;
              const atrasDaColuna =
                atras &&
                esquerda0 + (esquerda - esquerda0) * meio > 0 &&
                direita0 + (direita - direita0) * meio > 0;

              if (!(sombra && atras)) {
                let alfa = alfaBase * esmaecer((ay + by) / 2);
                if (cena.luzes && papel === 'ambiente') {
                  alfa *= luzNaParede(cena.luzes, yMundo0 + (yMundo - yMundo0) * meio);
                }
                if (topo) {
                  alfa *= clamp(1.25 - (profFim - 30) / 42, 0.12, 1) * 0.72;
                  if (papel === 'ambiente') alfa *= 0.8;
                } else if (papel === 'ambiente') alfa *= atras ? 0.45 : 1;
                else if (papel === 'escada') alfa *= atrasDaColuna ? 0.1 : atras ? 0.38 : 1;

                const nivelAlfa = Math.round(Math.min(1, alfa) * 20);
                if (nivelAlfa > 0) {
                  const lote = obterLote(
                    chave,
                    cor,
                    nivelAlfa,
                    papel !== 'construcao' && atras,
                    atras || papel === 'ambiente' ? 0.75 : 1,
                  );
                  let ex = ax;
                  let ey = ay;
                  let fx = bx;
                  let fy = by;
                  if (linha.reta && dev) {
                    // Passa um pouco das pontas, como traço à mão.
                    const dx = x - x0;
                    const dy = y - y0;
                    const l = Math.hypot(dx, dy) || 1;
                    if (de === 0) {
                      const sobra = 4 + ruido(linha.id * 3.1 + (sombra ? 1 : 0)) * 9;
                      ex -= (dx / l) * sobra;
                      ey -= (dy / l) * sobra;
                    }
                    if (ate === 1) {
                      const sobra = 4 + ruido(linha.id * 5.7 + (sombra ? 1 : 0)) * 9;
                      fx += (dx / l) * sobra;
                      fy += (dy / l) * sobra;
                    }
                  }
                  // Emenda no traço anterior quando um acaba onde o outro começa: a quina fecha
                  // e o tracejado segue no mesmo ritmo.
                  const emenda = Math.abs(lote.ux - ex) < 0.01 && Math.abs(lote.uy - ey) < 0.01;
                  if (!emenda) lote.caminho.moveTo(ex, ey);
                  lote.caminho.lineTo(fx, fy);
                  lote.ux = fx;
                  lote.uy = fy;
                }
              }
              de = ate;
              ax = bx;
              ay = by;
            }
          }
        }
        x0 = x;
        y0 = y;
        xv0 = xv;
        yMundo0 = yMundo;
        zv0 = zv;
        tx0 = tx;
        ty0 = ty;
        prof0 = profFim;
        frente0 = frente;
        esquerda0 = esquerda;
        direita0 = direita;
      }
    }
  }

  /* ---------- modo dev: cotas e rabisco ---------- */

  const naTela = (xv: number, y: number, zv = 0): [number, number] => {
    projetarVista(xv, y, zv);
    return [px, py];
  };

  function desenharRascunho(cena: Cena) {
    const { rascunho } = cena;
    if (!rascunho) return;
    const A = CORES.ambar;
    const ultimo = NIVEIS - 1;
    const k = clamp(Math.round(cena.nivel), 0, ultimo);
    const opcoes = (semente: number) => ({ dev: true, semente });

    const guias: [number, number, number][] = [
      [-RAIO_ESCADA, 0.22, 11],
      [RAIO_ESCADA, 0.22, 12],
      [-RAIO_COLUNA, 0.16, 13],
      [RAIO_COLUNA, 0.16, 14],
    ];
    for (const [r, alfa, semente] of guias) vertical([r, 0], A, alfa, opcoes(semente));

    for (let j = 0; j <= ultimo; j++) {
      const y = -j * ALTURA;
      if (Math.abs(y - camera.yAlvo) > 20) continue;
      const [xe, ye] = naTela(-RAIO_ESCADA, y);
      const [xd, yd] = naTela(RAIO_ESCADA, y);
      tracoTela(xe - 70, ye, xd + 70, yd, A, 0.3, opcoes(20 + j));
      rotulo(`${rascunho.rotulos[j]}  y ${cota(y, rascunho.idioma)}`, xd + 76, yd - 9, 0.7);
      if (j < ultimo) {
        const [xe2, ye2] = naTela(-RAIO_ESCADA, y - ALTURA);
        const [xd2, yd2] = naTela(RAIO_ESCADA, y - ALTURA);
        tracoTela(xe, ye, xd2, yd2, A, 0.13, opcoes(40 + j));
        tracoTela(xd, yd, xe2, ye2, A, 0.13, opcoes(50 + j));
      }
    }
    if (cena.intensidade < 0.5) return;

    const yNivel = -k * ALTURA;
    if (k < ultimo) {
      const [xa, ya] = naTela(RAIO_ESCADA, yNivel);
      const [, yb] = naTela(RAIO_ESCADA, yNivel - ALTURA);
      const x = xa + 30;
      tracoTela(x, ya, x, yb, A, 0.75, opcoes(60));
      tracoTela(x - 5, ya, x + 5, ya, A, 0.75, opcoes(61));
      tracoTela(x - 5, yb, x + 5, yb, A, 0.75, opcoes(62));
      rotulo(`h ${decimal(ALTURA, 2, rascunho.idioma)}`, x + 8, (ya + yb) / 2 - 7, 0.85);
      rotulo(`${DEGRAUS} ${rascunho.textos.degraus}`, x + 8, (ya + yb) / 2 + 7, 0.6);
    }

    const [xe, yDiam] = naTela(-RAIO_ESCADA, yNivel, -RAIO_ESCADA);
    const [xd] = naTela(RAIO_ESCADA, yNivel, -RAIO_ESCADA);
    const diametro = decimal(RAIO_ESCADA * 2, 2, rascunho.idioma);
    const passo = decimal((PASSO * 180) / Math.PI, 1, rascunho.idioma);
    tracoTela(xe, yDiam - 14, xd, yDiam - 14, A, 0.6, opcoes(63));
    rotulo(`Ø ${diametro}  ·  Δθ ${passo}°`, (xe + xd) / 2, yDiam - 24, 0.75, 'center');

    projetar(...polar(RAIO_ESCADA, anguloDoNivel(k), yNivel + 0.4));
    const [x, y] = [px, py];
    const rx = clamp((RAIO_EXTERNO * camera.foco * 0.3) / camera.distancia, 46, 100);
    const ry = rx * 0.38;
    ctx!.strokeStyle = `rgba(${A.join()},.85)`;
    ctx!.lineWidth = 1.2;
    ctx!.beginPath();
    for (let i = 0; i <= 120; i++) {
      const t = (i / 120) * TAU * 1.85 + 0.4;
      const r =
        1 + 0.07 * Math.sin(t * 3 + k) + 0.025 * Math.sin(i * 0.7 + rascunho.tempo * 0.0016);
      ctx!.lineTo(x + Math.cos(t) * rx * r, y + Math.sin(t) * ry * r);
    }
    ctx!.stroke();

    if (tamanho.estreito || rascunho.setaX === null) return;
    const ex = rascunho.setaX;
    const ey = tamanho.altura * 0.42;
    const sx = x - rx - 4;
    ctx!.beginPath();
    ctx!.moveTo(sx, y);
    ctx!.bezierCurveTo(
      sx - 60,
      y + 40 + 3 * Math.sin(rascunho.tempo * 0.0013),
      ex + 70,
      ey - 30,
      ex,
      ey,
    );
    ctx!.moveTo(ex + 11, ey - 7);
    ctx!.lineTo(ex, ey);
    ctx!.lineTo(ex + 12, ey + 5);
    ctx!.stroke();
    rotulo(rascunho.textos.aqui, x + rx - 6, y + ry + 14, 0.9, 'right');
  }

  /* ---------- portas dos projetos ---------- */

  /** Uma linha do mundo, e o preenchimento dela quando há. */
  function traco(
    pontos: readonly Ponto[],
    cor: Cor,
    alfa: number,
    { espessura = 1, luz = 0 }: { espessura?: number; luz?: number } = {},
  ) {
    ctx!.beginPath();
    let meio = 0;
    for (const ponto of pontos) {
      projetar(...ponto);
      if (prof < 3) return;
      ctx!.lineTo(px, py);
      meio += py / pontos.length;
    }
    const visivel = esmaecer(meio);
    if (!visivel) return;
    if (luz) {
      ctx!.fillStyle = `rgba(${cor.join()},${luz * visivel})`;
      ctx!.fill();
    }
    if (!alfa) return;
    ctx!.strokeStyle = `rgba(${cor.join()},${alfa * visivel})`;
    ctx!.lineWidth = espessura;
    ctx!.stroke();
  }

  const curva = (r: number, a: number, b: number, y: number) => {
    const n = Math.ceil(Math.abs(b - a) / 0.04);
    return Array.from({ length: n + 1 }, (_, i) => polar(r, a + ((b - a) * i) / n, y));
  };

  /** Daqui até o `restore`, nada é traçado por cima da coluna. */
  function recortarColuna() {
    const { largura, altura } = tamanho;
    const alto = Math.min(geo.yTeto, camera.yAlvo + 26);
    const baixo = Math.max(geo.yChao, camera.yAlvo - 26);
    const fora = new Path2D();
    fora.rect(0, 0, largura, altura);
    fora.moveTo(...naTela(quinaE[0], alto, quinaE[1]));
    fora.lineTo(...naTela(quinaD[0], alto, quinaD[1]));
    fora.lineTo(...naTela(quinaD[0], baixo, quinaD[1]));
    fora.lineTo(...naTela(quinaE[0], baixo, quinaE[1]));
    ctx!.clip(fora, 'evenodd');
  }

  /** O patamar em traço cheio, e dele uma passarela até cada porta. */
  function desenharPortas({ nivel, angulos, abertas, presenca }: Portas) {
    if (presenca < 0.02) return;
    ctx!.save();
    ctx!.lineCap = 'round';
    ctx!.lineJoin = 'round';
    projetar(...polar(RAIO_COLUNA, anguloDoNivel(nivel), 0));
    if (pz < 0) recortarColuna();
    const y = -nivel * ALTURA;
    const alto = y + ALTURA_PORTA;
    const A = CORES.ambar;
    const ponta = [anguloDoNivel(nivel) - PATAMAR / 2, anguloDoNivel(nivel) + PATAMAR / 2];
    const borda = curva(RAIO_ESCADA, ponta[0], ponta[1], y);
    traco([...borda, ...curva(RAIO_COLUNA, ponta[1], ponta[0], y)], A, 0, { luz: 0.06 * presenca });
    traco(borda, A, presenca);
    traco(curva(RAIO_ESCADA, ponta[0], ponta[1], y - ESPESSURA), A, 0.45 * presenca);
    for (const a of ponta)
      traco([polar(RAIO_COLUNA, a, y), polar(RAIO_ESCADA, a, y)], A, 0.9 * presenca);

    const [de, ate] = [angulos[0] - 0.34, angulos[angulos.length - 1] + 0.34];
    traco(curva(RAIO_PORTA, de, ate, y), CORES.apoio, 0.5 * presenca);
    const [quina, outra] = [de, ate].map((t) => polar(RAIO_PORTA, t, y));
    traco([quina, ...curva(RAIO_PORTA, de, ate, y - 0.3), outra], CORES.apoio, 0.3 * presenca);

    // com uma porta aberta, as outras esfriam
    const maior = Math.max(...abertas);
    angulos.forEach((a, i) => {
      const aberta = abertas[i];
      const cor = misturar(A, CORES.apoio, maior - aberta);
      const alfa = (0.8 + 0.2 * aberta - 0.25 * (maior - aberta)) * presenca;

      for (const lado of [a - MEIA_PASSARELA, a + MEIA_PASSARELA])
        traco([polar(RAIO_ESCADA, lado, y), polar(RAIO_PORTA, lado, y)], cor, alfa * 0.75);
      for (let j = 1; j < 5; j++) {
        const r = RAIO_ESCADA + ((RAIO_PORTA - RAIO_ESCADA) * j) / 5;
        const tabua = [polar(r, a - MEIA_PASSARELA, y), polar(r, a + MEIA_PASSARELA, y)];
        traco(tabua, cor, alfa * 0.4, { espessura: 0.75 });
      }

      const vao = (meia: number, topo: number) => [
        polar(RAIO_PORTA, a - meia, y),
        polar(RAIO_PORTA, a - meia, topo),
        polar(RAIO_PORTA, a + meia, topo),
        polar(RAIO_PORTA, a + meia, y),
      ];
      traco(vao(MEIA_PORTA, alto), cor, alfa, {
        espessura: 1 + aberta / 2,
        luz: (0.05 + 0.17 * aberta) * presenca,
      });
      // a luz de dentro cai na passarela
      if (aberta > 0.01) {
        const chao = [a - MEIA_PASSARELA, a + MEIA_PASSARELA];
        const tapete = [
          polar(RAIO_PORTA, chao[0], y),
          polar(RAIO_ESCADA, chao[0], y),
          polar(RAIO_ESCADA, chao[1], y),
          polar(RAIO_PORTA, chao[1], y),
        ];
        traco(tapete, A, 0, { luz: 0.1 * aberta * presenca });
      }

      // a folha gira na dobradiça, pra dentro do poço
      const [hx, , hz] = polar(RAIO_PORTA, a + MEIA_PORTA, y);
      const [fx, , fz] = polar(RAIO_PORTA, a - MEIA_PORTA, y);
      const giro = aberta * 1.75;
      const x = hx + (fx - hx) * Math.cos(giro) + (fz - hz) * Math.sin(giro);
      const z = hz + (fz - hz) * Math.cos(giro) - (fx - hx) * Math.sin(giro);
      traco(
        [
          [hx, y, hz],
          [x, y, z],
          [x, alto, z],
          [hx, alto, hz],
        ],
        cor,
        alfa * (0.6 + 0.35 * aberta),
        { espessura: 0.75 + aberta / 4 },
      );
    });
    ctx!.restore();
  }

  function nomearPortas({ nivel, nomes, angulos, abertas, presenca }: Portas) {
    if (presenca < 0.02) return;
    const maior = Math.max(...abertas);
    nomes.forEach((nome, i) => {
      const fria = maior - abertas[i];
      projetar(...polar(RAIO_PORTA, angulos[i], ALTURA_PORTA - nivel * ALTURA));
      const y = py - 14;
      // só some ao encostar na barra do topo: na tela baixa ela fica logo acima
      const alfa = (1 - 0.3 * fria) * presenca * clamp((y - 50) / 10, 0, 1);
      rotulo(nome.toUpperCase(), px, y, alfa, 'center', misturar(CORES.ambar, CORES.apoio, fria));
    });
  }

  function desenhar(cena: Cena) {
    const { dev, topo } = cena;
    atualizarCamera();
    ctx!.clearRect(0, 0, tamanho.largura, tamanho.altura);

    if (!topo) {
      vertical([0, 0], CORES.ambar, dev ? 0.4 : 0.22, {
        dev,
        semente: 1,
        tracejado: [10, 4, 2, 4],
      });
      vertical(contorno(RAIO_PAREDE, -1), CORES.apoio, dev ? 0.3 : 0.2, { dev, semente: 8 });
      vertical(contorno(RAIO_PAREDE, 1), CORES.apoio, dev ? 0.3 : 0.2, { dev, semente: 7 });
    }
    tracar(geo.ambiente, 'ambiente', cena);
    descarregar();

    if (!topo) {
      vertical(quinaE, CORES.apoio, 0.55, { dev, semente: 2 });
      vertical(quinaD, CORES.apoio, 0.55, { dev, semente: 3 });
      // antes da oclusão: a escada que passa na frente esconde a porta
      for (const portas of cena.portas ?? []) desenharPortas(portas);
      ocultarAtras();
    }
    if (dev) {
      tracar(geo.construcao, 'construcao', cena);
      descarregar();
    }
    tracar(geo.escada, 'escada', cena);
    if (dev && !topo) tracar(geo.escada, 'escada', cena, true);
    descarregar();
    // por último: nome tem que dar pra ler, mesmo com um degrau na frente da porta
    for (const portas of cena.portas ?? []) nomearPortas(portas);
    if (dev) desenharRascunho(cena);
  }

  return {
    camera,
    tamanho: tamanho as Readonly<typeof tamanho>,
    medir,
    desenhar,
    /**
     * Aproxima a câmera de um ponto: em 0 nada muda, em 1 ele está no meio da tela e o que mede
     * `altura` no mundo passa das bordas. No caminho, um ponto da tela fica parado, como num zoom.
     */
    aproximar(ponto: Ponto, altura: number, quanto: number) {
      atualizarCamera();
      projetar(...ponto);
      const maximo = (tamanho.altura * 1.9) / ((altura * camera.foco) / prof);
      const zoom = maximo ** quanto;
      const fixo = (onde: number, meio: number) => (meio - onde * maximo) / (1 - maximo);
      const fx = fixo(px, tamanho.largura / 2);
      const fy = fixo(py, tamanho.altura / 2);
      camera.cx = fx + (camera.cx - fx) * zoom;
      camera.cy = fy + (camera.cy - fy) * zoom;
      camera.foco *= zoom;
    },
    /** Posição de um ponto do mundo na tela, com a câmera do último quadro. */
    localizar(ponto: Ponto): Projetado {
      projetar(...ponto);
      return { x: px, y: py, z: pz, profundidade: prof };
    },
  };
}

export type Vista = ReturnType<typeof criarVista>;
