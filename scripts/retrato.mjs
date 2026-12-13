// Foto → retrato pontilhado, nas cores do site. Um ponto por pixel de tela: foto pequena serve.
//   node scripts/retrato.mjs foto.png [esquerda,topo,largura]
// O recorte é sempre 3:4, em pixels da foto. Sem ele, vale o centro.
import { createRequire } from 'node:module';

// o sharp vem com o Next; não é dependência direta
const require = createRequire(createRequire(import.meta.url).resolve('next/package.json'));
const sharp = require('sharp');

const [foto, recorte] = process.argv.slice(2);
if (!foto) throw new Error('uso: node scripts/retrato.mjs foto.png [esquerda,topo,largura]');

const LARGURA = 420;
const ALTURA = 560;
const TONS = 4;
const FUNDO = [13, 15, 16];
const TINTA = [218, 221, 215];
/** Luz no rosto e no corpo; o resto da cena afunda no escuro. Centro e raios em fração do quadro. */
const LUZES = [
  { x: 0.5, y: 0.34, rx: 0.36, ry: 0.36 },
  { x: 0.46, y: 0.74, rx: 0.62, ry: 0.36 },
];
const PENUMBRA = 0.2;

const BAYER = [
  [0, 32, 8, 40, 2, 34, 10, 42],
  [48, 16, 56, 24, 50, 18, 58, 26],
  [12, 44, 4, 36, 14, 46, 6, 38],
  [60, 28, 52, 20, 62, 30, 54, 22],
  [3, 35, 11, 43, 1, 33, 9, 41],
  [51, 19, 59, 27, 49, 17, 57, 25],
  [15, 47, 7, 39, 13, 45, 5, 37],
  [63, 31, 55, 23, 61, 29, 53, 21],
];

const suave = (a, b, v) => {
  const t = Math.min(1, Math.max(0, (v - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

let imagem = sharp(foto).removeAlpha();
if (recorte) {
  const [left, top, width] = recorte.split(',').map(Number);
  imagem = imagem.extract({ left, top, width, height: Math.round((width * 4) / 3) });
}
const cinza = await imagem
  .greyscale()
  .resize(LARGURA, ALTURA, { kernel: 'lanczos3' })
  .normalise({ lower: 1, upper: 99 })
  .sharpen({ sigma: 1.2 })
  .raw()
  .toBuffer();

const saida = Buffer.alloc(LARGURA * ALTURA * 3);
for (let y = 0; y < ALTURA; y++) {
  for (let x = 0; x < LARGURA; x++) {
    const i = y * LARGURA + x;
    const luz = LUZES.reduce((maior, l) => {
      const d = Math.hypot((x / LARGURA - l.x) / l.rx, (y / ALTURA - l.y) / l.ry);
      return Math.max(maior, 1 - suave(0.6, 1.15, d));
    }, 0);
    const base = suave(1, 0.9, y / ALTURA);
    const v = (cinza[i] / 255) ** 1.2 * (PENUMBRA + (1 - PENUMBRA) * luz) * base;
    const limiar = (BAYER[y % 8][x % 8] + 0.5) / 64;
    const tom = Math.min(TONS - 1, Math.floor(v * (TONS - 1) + limiar)) / (TONS - 1);
    for (let c = 0; c < 3; c++)
      saida[i * 3 + c] = Math.round(FUNDO[c] + (TINTA[c] - FUNDO[c]) * tom);
  }
}

const destino = new URL('../src/cenas/operador/retrato.png', import.meta.url).pathname;
const { size } = await sharp(saida, { raw: { width: LARGURA, height: ALTURA, channels: 3 } })
  .png({ palette: true, colours: TONS, dither: 0, compressionLevel: 9 })
  .toFile(destino);
console.log(`${destino} · ${(size / 1024).toFixed(0)} KB`);
