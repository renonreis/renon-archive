import { Fragment } from 'react';
import { useConteudo } from '@/content/contexto';
import type { Aresta, Caixa, Cota, No, PranchaSpec } from '@/content/tipos';

/** `--d`: quando o traço começa a se desenhar, em segundos. */
const em = (d: number) => ({ '--d': `${d.toFixed(2)}s` }) as React.CSSProperties;
const caminho = (a: Aresta) =>
  typeof a.caminho === 'string' ? a.caminho : 'M' + a.caminho.map((p) => p.join(' ')).join('L');

export function Prancha({
  id,
  spec,
  disposicao,
  notaAberta,
  aoAbrirNota,
  className = '',
}: {
  id: string;
  spec: PranchaSpec;
  disposicao: 'deitada' | 'emPe';
  notaAberta?: string;
  aoAbrirNota: (no: No, alvo: Element) => void;
  className?: string;
}) {
  const { textos } = useConteudo();
  const planta = spec[disposicao];
  const { largura: w, altura: h } = planta;
  const emPe = disposicao === 'emPe';

  return (
    <svg
      viewBox={`0 0 ${w} ${h}`}
      role="group"
      aria-label={textos.registros.prancha}
      className={`prancha w-full ${className}`}
    >
      <defs>
        <pattern id={`${id}-malha`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M20 0H0V20" fill="none" stroke="#1a1e20" />
        </pattern>
        {(['apoio', 'ambar'] as const).map((cor) => (
          <marker
            key={cor}
            id={`${id}-${cor}`}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path
              d="M0 1L9 5L0 9"
              fill="none"
              strokeWidth="1.3"
              className={cor === 'ambar' ? 'stroke-ambar' : 'stroke-apoio'}
            />
          </marker>
        ))}
      </defs>
      <rect width={w} height={h} fill={`url(#${id}-malha)`} />

      {spec.usuario && planta.usuario && (
        <Usuario {...spec.usuario} x={planta.usuario[0]} y={planta.usuario[1]} />
      )}

      {spec.nos.map((no, i) => {
        const peca = <Peca no={no} caixa={planta.nos[no.id]} emPe={emPe} inicio={0.05 + i * 0.1} />;
        if (!no.nota) return <g key={no.id}>{peca}</g>;
        return (
          <g
            key={no.id}
            data-no={no.id}
            role="button"
            tabIndex={0}
            aria-expanded={notaAberta === no.id}
            onClick={(e) => aoAbrirNota(no, e.currentTarget)}
            onKeyDown={(e) => {
              if (e.key !== 'Enter' && e.key !== ' ') return;
              e.preventDefault();
              aoAbrirNota(no, e.currentTarget);
            }}
          >
            {peca}
          </g>
        );
      })}

      {spec.encaixe && planta.encaixe && <Encaixe rotulo={spec.encaixe} caixa={planta.encaixe} />}

      {planta.arestas.map((a, i) => (
        <g key={i} fill="none" strokeWidth={a.ambar ? 1.4 : 1} style={em(0.55 + i * 0.08)}>
          <path
            d={caminho(a)}
            pathLength={1}
            className={`traco ${a.ambar ? 'stroke-ambar' : 'stroke-apoio'}`}
          />
          {/* mesmo caminho, sem traço: só carrega a ponta */}
          <path
            d={caminho(a)}
            markerEnd={`url(#${id}-${a.ambar ? 'ambar' : 'apoio'})`}
            className="ponta"
          />
        </g>
      ))}
      {planta.cotas.map((c, i) => (
        <Medida key={i} cota={c} inicio={0.9 + i * 0.1} />
      ))}
    </svg>
  );
}

function Usuario({ rotulo, sub, x, y }: { rotulo: string; sub: string; x: number; y: number }) {
  return (
    <g className="surge" style={em(0)}>
      <circle cx={x} cy={y - 10} r="6" fill="none" className="stroke-tinta" />
      <path
        d={`M${x - 12} ${y + 12}C${x - 12} ${y}, ${x + 12} ${y}, ${x + 12} ${y + 12}`}
        fill="none"
        className="stroke-tinta"
      />
      <g textAnchor="middle" fontSize="9.5" letterSpacing="1">
        <text x={x} y={y + 30} className="fill-apoio">
          {rotulo}
        </text>{' '}
        <text x={x} y={y + 42} className="fill-discreto">
          {sub}
        </text>{' '}
      </g>
    </g>
  );
}

function Peca({
  no,
  caixa: [x, y, w, h],
  emPe,
  inicio,
}: {
  no: No;
  caixa: Caixa;
  emPe: boolean;
  inicio: number;
}) {
  const ambar = no.estilo === 'ambar' || no.estilo === 'duplo';
  const tracejado = no.estilo === 'tracejado';
  const cor = ambar ? 'stroke-ambar' : 'stroke-apoio';
  const titulo = (emPe && no.tituloCurto) || no.titulo;
  const linhas = (emPe && no.linhasEmPe) || no.linhas;

  return (
    <>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        pathLength={tracejado ? undefined : 1}
        strokeDasharray={tracejado ? '4 3' : undefined}
        className={`borda fill-fundo/92 ${cor} ${tracejado ? 'surge' : 'traco'}`}
        style={em(inicio)}
      />
      {no.estilo === 'duplo' && (
        <rect
          x={x + 4}
          y={y + 4}
          width={w - 8}
          height={h - 8}
          pathLength={1}
          fill="none"
          className="traco stroke-ambar/45"
          style={em(inicio + 0.1)}
        />
      )}
      {linhas.length > 0 && (
        <path
          d={`M${x} ${y + 26}H${x + w}`}
          pathLength={1}
          strokeOpacity={0.35}
          className={`traco ${cor}`}
          style={em(inicio + 0.2)}
        />
      )}
      <g className="surge" style={em(inicio + 0.3)}>
        <text
          x={x + 12}
          y={linhas.length ? y + 17.5 : y + h / 2 + 4}
          fontSize="10.5"
          letterSpacing="1.2"
          className={ambar ? 'fill-ambar' : 'fill-tinta'}
        >
          {titulo}
        </text>{' '}
        {linhas.map((linha, j) => (
          <Fragment key={j}>
            <text
              x={x + 12}
              y={y + 41 + j * 15}
              fontSize="11"
              className={linha.forte ? 'fill-tinta' : 'fill-apoio'}
            >
              {linha.texto}
            </text>{' '}
          </Fragment>
        ))}
        {no.nota && (
          <g className="mais">
            <circle cx={x + w} cy={y} r="7" className="fill-fundo stroke-ambar" />
            <path
              d={`M${x + w - 3.5} ${y}h7M${x + w} ${y - 3.5}v7`}
              className="stroke-ambar transition-transform"
              style={{ transformOrigin: `${x + w}px ${y}px` }}
            />
          </g>
        )}
      </g>
    </>
  );
}

function Encaixe({ rotulo, caixa: [x, y, w, h] }: { rotulo: string; caixa: Caixa }) {
  return (
    <g className="surge pointer-events-none" style={em(0.5)}>
      <rect
        x={x}
        y={y}
        width={w}
        height={h}
        fill="none"
        strokeDasharray="3 3"
        className="stroke-ambar"
      />
      <text x={x + 8} y={y + h / 2 + 3.5} fontSize="9.5" className="fill-ambar">
        {rotulo}
      </text>{' '}
    </g>
  );
}

function Medida({ cota, inicio }: { cota: Cota; inicio: number }) {
  if (cota.eixo === 'v') {
    const [x, y1, y2] = cota.em;
    return (
      <>
        <path
          d={`M${x} ${y1}V${y2}M${x - 5} ${y1}H${x + 5}M${x - 5} ${y2}H${x + 5}`}
          pathLength={1}
          className="traco stroke-ambar/80"
          style={em(inicio)}
        />
        <g className="surge" textAnchor="middle" style={em(inicio + 0.2)}>
          <text x={x} y={y2 + 19} fontSize="13" className="fill-ambar">
            {cota.texto}
          </text>{' '}
          {cota.sub && (
            <text x={x} y={y2 + 31} fontSize="9.5" letterSpacing="1" className="fill-discreto">
              {cota.sub}
            </text>
          )}
        </g>
      </>
    );
  }
  const [x1, x2, y] = cota.em;
  return (
    <>
      <path
        d={`M${x1} ${y}H${x2}M${x1} ${y - 5}V${y + 5}M${x2} ${y - 5}V${y + 5}`}
        pathLength={1}
        className="traco stroke-ambar/80"
        style={em(inicio)}
      />
      {/* contorno da cor do fundo: o texto "fura" as linhas que passam atrás */}
      <text
        x={(x1 + x2) / 2}
        y={y - 6}
        textAnchor="middle"
        fontSize="10"
        paintOrder="stroke"
        strokeWidth="4"
        strokeLinejoin="round"
        className="surge fill-ambar stroke-fundo"
        style={em(inicio + 0.2)}
      >
        {cota.texto}
      </text>{' '}
    </>
  );
}
