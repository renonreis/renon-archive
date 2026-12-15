import { useConteudo } from '@/content/contexto';
import type { Anexo } from '@/content/tipos';
import { TAU } from '@/lib/matematica';

/*
 * A torre da Carreira vista de cima, com uma sala do lado de fora para cada anexo.
 * Medidas em unidades do desenho; a janela diz que parte dele aparece.
 */

type Id = Anexo['id'];

const TORRE = { x: 212, y: 310, parede: 168, escada: 128, coluna: 44 };
const CORREDOR = { x0: 404, x1: 448, fim: 632 };
const SALAS: Record<Id, readonly [topo: number, base: number]> = {
  site: [40, 162],
  softlan: [162, 284],
  triquetra: [284, 412],
  servidor: [412, 580],
};
const ORDEM = Object.keys(SALAS) as Id[];
const [PRIMEIRA, ULTIMA] = [SALAS[ORDEM[0]], SALAS[ORDEM.at(-1)!]];
const PORTA = 28;

/** No celular a torre entra cortada: as salas precisam do espaço. */
const JANELAS = { inteira: [12, 20, 640, 580], cortada: [196, 28, 440, 564] } as const;

/** A altura do centro da sala na janela: é pra lá que a planta se aproxima. */
export const foco = (id: Id) => {
  const [, y0, , h] = JANELAS.inteira;
  return `${((((SALAS[id][0] + SALAS[id][1]) / 2 - y0) / h) * 100).toFixed(1)}%`;
};

const graus = (g: number) => (g / 360) * TAU;
const ponto = (g: number, raio: number) =>
  `${(TORRE.x + raio * Math.cos(graus(g))).toFixed(1)} ${(TORRE.y + raio * Math.sin(graus(g))).toFixed(1)}`;
const arco = (raio: number, de: number, ate: number, grande: 0 | 1, sentido: 0 | 1) =>
  `M${ponto(de, raio)}A${raio} ${raio} 0 ${grande} ${sentido} ${ponto(ate, raio)}`;

/** Meia abertura da parede da torre, e meio patamar, em graus. */
const VAO = 11;
const PATAMAR = 24;
const { parede, escada, coluna } = TORRE;
const BOCA = {
  x: (TORRE.x + parede * Math.cos(graus(VAO))).toFixed(1),
  alto: (TORRE.y - parede * Math.sin(graus(VAO))).toFixed(1),
  baixo: (TORRE.y + parede * Math.sin(graus(VAO))).toFixed(1),
};

const PAREDES = [
  arco(parede, VAO, -VAO, 1, 1),
  arco(parede - 7, VAO, -VAO, 1, 1),
  ...[VAO, -VAO].map((g) => `M${ponto(g, parede)}L${ponto(g, parede - 7)}`),
  `M${BOCA.x} ${BOCA.alto}H${CORREDOR.x0}V${PRIMEIRA[0]}H${CORREDOR.x1}`,
  `M${BOCA.x} ${BOCA.baixo}H${CORREDOR.x0}V${ULTIMA[1]}H${CORREDOR.x1}`,
].join('');
const DEGRAUS = Array.from(
  { length: 27 },
  (_, i) => `M${ponto(PATAMAR + i * 12, coluna)}L${ponto(PATAMAR + i * 12, escada)}`,
).join('');
const PATAMAR_D = `M${ponto(-PATAMAR, coluna)}L${ponto(-PATAMAR, escada)}A${escada} ${escada} 0 0 1 ${ponto(PATAMAR, escada)}L${ponto(PATAMAR, coluna)}A${coluna} ${coluna} 0 0 0 ${ponto(-PATAMAR, coluna)}Z`;

/** As paredes de uma sala, com o vão da porta. */
const vaoDaPorta = (id: Id) => (SALAS[id][0] + SALAS[id][1] - PORTA) / 2;
const contorno = (id: Id) => {
  const [topo, base] = SALAS[id];
  const { x1, fim } = CORREDOR;
  return `M${x1} ${vaoDaPorta(id)}V${topo}H${fim}V${base}H${x1}V${vaoDaPorta(id) + PORTA}`;
};

/**
 * Os desenhos que vêm de fora, cada um na sua caixa: onde entram e em que escala.
 * O símbolo da Triquetra vem numa caixa de 160 e ocupa 36; o ícone do site, numa de 32.
 */
const ENCAIXE: Partial<Record<Id, readonly [x: number, y: number, escala: number]>> = {
  site: [580, 114, 1.2],
  triquetra: [578, 360, 36 / 160],
};

/** O que tem dentro de cada sala: o ícone da aba, monitores, o símbolo da triquetra, um rack. */
const MOBILIA: Record<Id, string> = {
  // o desenho de `src/app/icon.svg`: a escada vista de cima
  site: 'M20 13.13L20 10.07A7 7 0 0 1 24.5 12.67L21.85 14.2A4 4 0 0 0 20 13.13ZM22.85 15.93L26.9 13.6A8.6 8.6 0 0 1 26.9 20.4L22.85 18.07A4 4 0 0 0 22.85 15.93ZM21.85 19.8L27.29 22.94A10.2 10.2 0 0 1 20 27.15L20 20.87A4 4 0 0 0 21.85 19.8ZM18 20.87L18 28.76A11.8 11.8 0 0 1 9.32 23.74L16.15 19.8A4 4 0 0 0 18 20.87ZM15.15 18.07L6.93 22.82A13.4 13.4 0 0 1 6.93 11.18L15.15 15.93A4 4 0 0 0 15.15 18.07ZM16.15 14.2L6.54 8.65A15 15 0 0 1 18 2.03L18 13.13A4 4 0 0 0 16.15 14.2Z',
  softlan: [504, 544, 584].map((x) => `M${x} 248h32v20h-32ZM${x + 5} 261l6 -5l5 3l8 -7`).join(''),
  // o contorno de `assets/brand/symbol-small.svg`, a versão oficial pra menos de 40 px
  triquetra:
    'M0.28 142.19A79.92 79.92 0 0 1 93.43 57.71A51.7 51.7 0 0 1 96.68 79.11A59.76 59.76 0 0 0 20.54 130.5ZM133.06 76.73A79.92 79.92 0 0 1 159.72 142.19L139.46 130.5A59.76 59.76 0 0 0 129.03 102.33A87.99 87.99 0 0 0 133.06 76.73ZM159.72 142.19A79.92 79.92 0 0 1 39.98 103.77A51.7 51.7 0 0 1 56.88 90.25A59.76 59.76 0 0 0 139.46 130.5ZM36.63 59.94A79.92 79.92 0 0 1 80 4.12L80 27.51A59.76 59.76 0 0 0 60.82 50.62A87.99 87.99 0 0 0 36.63 59.94ZM80 4.12A79.92 79.92 0 0 1 106.6 127.03A51.7 51.7 0 0 1 86.44 119.15A59.76 59.76 0 0 0 80 27.51ZM70.31 151.84A79.92 79.92 0 0 1 0.28 142.19L20.54 130.5A59.76 59.76 0 0 0 50.15 135.55A87.99 87.99 0 0 0 70.31 151.84Z',
  servidor: [0, 1, 2, 3, 4]
    .map((i) => `M572 ${462 + i * 19}h44v14h-44ZM586 ${469 + i * 19}h22`)
    .join(''),
};

export function Planta({
  janela,
  acesa,
  aoApontar,
  aoEntrar,
  className = '',
}: {
  janela: keyof typeof JANELAS;
  acesa: Id;
  aoApontar: (id: Id) => void;
  aoEntrar: (id: Id) => void;
  className?: string;
}) {
  const { anexos, textos } = useConteudo();
  const t = textos.anexos;
  const abre = (id: Id) => anexos.some((a) => a.id === id && a.entrar);
  const [x0, y0, w, h] = JANELAS[janela];
  /** Os nomes são HTML: o desenho encolhe com a tela, a letra não. */
  const lugar = (x: number, y: number) => ({
    left: `${(((x - x0) / w) * 100).toFixed(2)}%`,
    top: `${(((y - y0) / h) * 100).toFixed(2)}%`,
  });

  return (
    // Para quem não vê o desenho, a lista ao lado diz tudo: aqui só há atalhos de mouse e toque.
    <div aria-hidden className={`planta absolute inset-0 ${className}`}>
      <svg viewBox={`${x0} ${y0} ${w} ${h}`} fill="none" className="size-full">
        <path d={DEGRAUS} className="stroke-traco" />
        <path d={arco(escada, PATAMAR, -PATAMAR, 1, 1)} className="stroke-discreto" />
        <path d={PATAMAR_D} className="fill-ambar/8 stroke-ambar" />
        <circle cx={TORRE.x} cy={TORRE.y} r={coluna} className="stroke-apoio" />
        <circle cx={TORRE.x} cy={TORRE.y} r={coluna - 6} className="stroke-traco" />
        <path d={arco(86, 42, -42, 1, 1)} strokeDasharray="2 5" className="stroke-discreto" />
        <path
          d={`M${TORRE.x - 190} ${TORRE.y}H${TORRE.x - 30}M${TORRE.x} ${TORRE.y - 190}v380`}
          strokeDasharray="10 4 2 4"
          className="stroke-traco"
        />
        <path d={PAREDES} strokeWidth="1.2" className="stroke-apoio" />
        {ORDEM.map((id) => {
          const [topo, base] = SALAS[id];
          const porta = vaoDaPorta(id);
          const { x1, fim } = CORREDOR;
          return (
            <g
              key={id}
              data-sala={id}
              data-acesa={id === acesa || undefined}
              data-abre={abre(id) || undefined}
              // move, e não enter: a página desliza sob o mouse parado, e isso não é apontar
              onPointerMove={() => id !== acesa && aoApontar(id)}
              onClick={() => (abre(id) ? aoEntrar(id) : aoApontar(id))}
              className="sala"
            >
              <rect x={x1} y={topo} width={fim - x1} height={base - topo} className="chao" />
              <path d={contorno(id)} className="contorno" />
              <Mobilia id={id} />
              <path
                d={`M${x1 + PORTA} ${porta}A${PORTA} ${PORTA} 0 0 1 ${x1} ${porta + PORTA}`}
                strokeDasharray="3 3"
                className="giro"
              />
              <path
                d={`M${x1} ${porta}h${PORTA}`}
                style={{ transformOrigin: `${x1}px ${porta}px` }}
                className="porta"
              />
            </g>
          );
        })}
        {/* A parede da acesa, de novo, por cima da vizinha. Trocar as salas de ordem faria o
            mesmo, mas o Safari perde o clique quando o elemento muda de lugar debaixo do mouse. */}
        <g key={acesa} data-acesa className="sala pointer-events-none">
          <path d={contorno(acesa)} className="contorno animate-[surgir_200ms]" />
        </g>
      </svg>
      <div className="pointer-events-none absolute inset-0 text-nano tracking-[0.08em] whitespace-nowrap text-apoio sm:max-md:text-micro min-[1400px]:text-micro">
        {anexos.map((a) => (
          <span
            key={a.id}
            style={lugar(CORREDOR.x1 + 12, SALAS[a.id][0] + 11)}
            className={`absolute transition-colors ${a.id === acesa ? 'text-ambar' : ''}`}
          >
            {a.n} · {a.etiqueta}
          </span>
        ))}
        <span
          style={lugar(CORREDOR.fim - 16, SALAS.site[0] + 38)}
          className="absolute -translate-x-full bg-ambar px-2 py-1 tracking-normal text-fundo"
        >
          {t.aqui}
        </span>
        <span
          style={lugar(janela === 'inteira' ? TORRE.x : x0, TORRE.y + parede + 20)}
          className={`absolute text-discreto ${janela === 'inteira' ? '-translate-x-1/2' : ''}`}
        >
          {t.torre}
        </span>
      </div>
    </div>
  );
}

function Mobilia({ id }: { id: Id }) {
  const encaixe = ENCAIXE[id];
  if (!encaixe) return <path d={MOBILIA[id]} className="mobilia" />;
  const [x, y, escala] = encaixe;
  return (
    <path
      d={MOBILIA[id]}
      transform={`translate(${x} ${y}) scale(${escala})`}
      strokeWidth={1 / escala}
      className="mobilia"
    />
  );
}
