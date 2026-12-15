import { useLayoutEffect, useRef, useState } from 'react';
import { useConteudo } from '@/content/contexto';
import type { Quem, SalaSite } from '@/content/tipos';
import caracol from './rascunhos/caracol.svg';
import degrau from './rascunhos/degrau.svg';
import grade from './rascunhos/grade.svg';
import inicial from './rascunhos/inicial.svg';
import porta from './rascunhos/porta.svg';
import { Sala, type PropsDaSala } from './Sala';

/** As quatro propostas, na ordem dos nomes: a primeira é a que ficou. */
const PROPOSTAS = [caracol, degrau, inicial, porta].map((img) => img.src as string);

/**
 * A sala deste site: o caminho de um pedido de verdade, em três colunas. Âmbar cheio é decisão
 * minha, borda âmbar é dos agentes, tracejado é o CI. As propostas abrem os rascunhos.
 */
export function Site(props: PropsDaSala) {
  const { site } = useConteudo();
  /** null: ainda não abriu os rascunhos; false: voltou deles, e o foco volta pras propostas. */
  const [rascunhos, verRascunhos] = useState<boolean | null>(null);
  // fechar a sala volta pro caminho
  const [aberta, setAberta] = useState(props.aberta);
  if (aberta !== props.aberta) {
    setAberta(props.aberta);
    if (!props.aberta) verRascunhos(null);
  }

  return (
    <Sala {...props}>
      <div className="@container flex min-h-0 flex-1 flex-col">
        {rascunhos ? (
          <Rascunhos {...site.rascunhos} eu={site.quem.eu} aoVoltar={() => verRascunhos(false)} />
        ) : (
          <Caminho site={site} voltou={rascunhos === false} aoAbrir={() => verRascunhos(true)} />
        )}
      </div>
    </Sala>
  );
}

/** Em que coluna fica cada um. Na sala estreita as colunas se sobrepõem, em degrau. */
const COLUNA: Record<Quem, string> = {
  eu: 'col-[1/span_3] @min-[560px]:col-[1]',
  agentes: 'col-[2/span_3] @min-[560px]:col-[2]',
  ci: 'col-[3/span_3] @min-[560px]:col-[3]',
};
const CAIXA: Record<Quem, string> = {
  eu: 'bg-ambar text-fundo',
  agentes: 'border border-ambar bg-[#16130f]',
  ci: 'border border-dashed border-discreto bg-[#16130f]',
};
const COR_DO_NOME: Record<Quem, string> = {
  eu: 'text-fundo',
  agentes: 'text-ambar',
  ci: 'text-apoio',
};

const ROTULO =
  'text-nano tracking-[0.08em] whitespace-nowrap uppercase @min-[560px]:text-micro @min-[560px]:tracking-[0.1em]';
const NOME = 'font-serif text-[19px]/5 whitespace-nowrap @min-[560px]:text-[24px]/6';
const NOTA = 'block truncate text-nano @min-[560px]:text-micro';

interface Linha {
  d: string;
  ci: boolean;
}

function Caminho({
  site,
  voltou,
  aoAbrir,
}: {
  site: SalaSite;
  voltou: boolean;
  aoAbrir: () => void;
}) {
  const lista = useRef<HTMLOListElement>(null);
  const propostas = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    if (voltou) propostas.current?.focus({ preventScroll: true });
  }, [voltou]);
  const [linhas, setLinhas] = useState<{ ligacoes: Linha[]; divisas: string }>({
    ligacoes: [],
    divisas: '',
  });

  // As ligações dependem de onde cada caixa caiu: medidas depois de cada mudança de tamanho.
  useLayoutEffect(() => {
    const ol = lista.current!;
    const medir = () => {
      const caixas = [...ol.querySelectorAll<HTMLElement>('[data-quem]')].map((el) => ({
        quem: el.dataset.quem as Quem,
        x0: el.offsetLeft,
        x1: el.offsetLeft + el.offsetWidth,
        y0: el.offsetTop,
        y1: el.offsetTop + el.offsetHeight,
      }));
      if (!caixas.length || !caixas[0].x1) return;
      const ligacoes = caixas.slice(1).map((b, i) => {
        const a = caixas[i];
        const centro = (b.x0 + b.x1) / 2;
        const direita = centro > (a.x0 + a.x1) / 2;
        const borda = direita ? a.x1 : a.x0;
        // desce no meio da caixa seguinte; se ela começa embaixo desta, entre as duas bordas
        const fora = direita ? centro > borda + 12 : centro < borda - 12;
        const x = fora ? centro : (borda + (direita ? b.x1 : b.x0)) / 2;
        const y = (a.y0 + a.y1) / 2;
        return {
          d: `M${borda} ${y}H${x}V${b.y0}M${x - 4} ${b.y0 - 5}l4 5l4 -5`,
          ci: a.quem === 'ci',
        };
      });
      // as divisas entre as colunas, quando elas não se sobrepõem
      const lado = (q: Quem) => caixas.find((c) => c.quem === q)!;
      const [eu, agentes, ci] = [lado('eu'), lado('agentes'), lado('ci')];
      const divisas =
        eu.x1 < agentes.x0
          ? [(eu.x1 + agentes.x0) / 2, (agentes.x1 + ci.x0) / 2]
              .map((x) => `M${x} 0V${ol.offsetHeight}`)
              .join('')
          : '';
      setLinhas({ ligacoes, divisas });
    };
    medir();
    const observador = new ResizeObserver(medir);
    observador.observe(ol);
    return () => observador.disconnect();
  }, []);

  return (
    // as linhas ficam fora da lista; as medidas são relativas a esta caixa, que começa onde ela
    <div className="relative flex min-h-0 flex-1 flex-col">
      <svg aria-hidden fill="none" className="pointer-events-none absolute inset-0 size-full">
        <path d={linhas.divisas} strokeDasharray="3 5" className="stroke-traco" />
        {linhas.ligacoes.map(({ d, ci }) => (
          <path key={d} d={d} strokeWidth="1.4" className={ci ? 'stroke-apoio' : 'stroke-ambar'} />
        ))}
      </svg>
      <ol
        ref={lista}
        className="grid min-h-0 flex-1 grid-cols-5 grid-rows-[0_1fr_1.7fr_1fr_1fr_1fr_1fr_1fr] gap-x-0 gap-y-2 p-2.5 @min-[560px]:grid-cols-3 @min-[560px]:grid-rows-[auto_1fr_1.7fr_1fr_1fr_1fr_1fr_1fr] @min-[560px]:gap-x-4.5 @min-[560px]:gap-y-2.5 @min-[560px]:p-4 @min-[560px]:pt-3"
      >
        <li className="sr-only col-[3] row-start-2 self-center text-micro text-apoio @min-[560px]:not-sr-only">
          {site.nota}
        </li>
        {(Object.keys(COLUNA) as Quem[]).map((q) => (
          <li
            key={q}
            aria-hidden
            className={`${COLUNA[q]} ${ROTULO} row-start-1 hidden self-end @min-[560px]:block ${q === 'ci' ? 'text-apoio' : 'text-ambar'}`}
          >
            {site.quem[q]}
          </li>
        ))}
        {site.passos.map((passo, i) => {
          const conteudo = (
            <>
              <span className="flex items-baseline justify-between gap-2">
                <span className={NOME}>{passo.nome}</span>
                <span className={`${ROTULO} @min-[560px]:sr-only ${COR_DO_NOME[passo.quem]}`}>
                  {site.quem[passo.quem]}
                </span>
              </span>
              <span className={`${NOTA} ${passo.quem === 'eu' ? '' : 'text-apoio'}`}>
                {passo.nota}
                {passo.rascunhos && (
                  <span aria-hidden className="text-ambar">
                    {' '}
                    →
                  </span>
                )}
              </span>
              {passo.rascunhos && <Propostas pequenas />}
            </>
          );
          return (
            <li
              key={passo.nome}
              data-quem={passo.quem}
              style={{ gridRowStart: i + 2 }}
              className={`${COLUNA[passo.quem]} flex min-h-0 min-w-0 flex-col justify-center overflow-hidden ${CAIXA[passo.quem]}`}
            >
              {passo.rascunhos ? (
                <button
                  ref={propostas}
                  type="button"
                  onClick={aoAbrir}
                  className="group flex size-full min-h-0 flex-col justify-between px-2.5 py-1 text-left transition-colors hover:bg-ambar/10 @min-[560px]:px-3 @min-[560px]:py-2"
                >
                  {conteudo}
                  <span className="sr-only">, {site.rascunhos.abrir}</span>
                </button>
              ) : (
                <span className="flex flex-col px-2.5 py-1 @min-[560px]:px-3">{conteudo}</span>
              )}
            </li>
          );
        })}
        <li
          style={{ gridRowStart: site.passos.length + 1 }}
          className="col-[1/span_2] flex flex-wrap items-end gap-x-5 self-end text-nano @min-[560px]:col-[1] @min-[560px]:text-micro"
        >
          {site.links.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener"
              className="transition-colors hover:text-ambar"
            >
              {link.texto} <span className="text-ambar">↗</span>
            </a>
          ))}
        </li>
      </ol>
    </div>
  );
}

/** As quatro propostas lado a lado; a primeira, a que ficou, com o contorno âmbar. */
function Propostas({
  nomes = [],
  pequenas = false,
}: {
  nomes?: readonly string[];
  pequenas?: boolean;
}) {
  return (
    <span
      aria-hidden={pequenas || undefined}
      className={`flex ${pequenas ? 'gap-3 pt-1 @min-[560px]:justify-between @min-[560px]:gap-0' : 'gap-2.5 @min-[440px]:gap-4'}`}
    >
      {PROPOSTAS.map((src, i) => (
        // eslint-disable-next-line @next/next/no-img-element -- SVG pequeno, sem otimizador
        <img
          key={src}
          src={src}
          alt={nomes[i] ?? ''}
          loading="lazy"
          className={`aspect-square shrink-0 ${pequenas ? 'w-5.5 @min-[560px]:w-8.5' : 'w-[calc((100%-30px)/4)] max-w-23 @min-[440px]:w-[calc((100%-48px)/4)]'} ${i ? (pequenas ? 'opacity-45' : 'outline outline-traco') : 'outline outline-ambar'}`}
        />
      ))}
    </span>
  );
}

/** Os rascunhos de verdade: os 27, as 4 propostas e a que ficou. */
function Rascunhos({
  voltar,
  aoVoltar,
  titulo,
  descricao,
  propostas,
  propostasNota,
  nomes,
  escolha,
  escolhaNota,
  testes,
  noAr,
  eu,
}: SalaSite['rascunhos'] & { eu: string; aoVoltar: () => void }) {
  const volta = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => volta.current?.focus({ preventScroll: true }), []);
  return (
    <div className="flex min-h-0 flex-1 animate-[surgir_240ms] flex-col justify-between gap-2.5 p-2.5 @min-[560px]:gap-3 @min-[560px]:p-4">
      <div className="flex flex-col gap-2">
        <div className="flex items-baseline justify-between gap-3 text-nano @min-[560px]:text-micro">
          <button
            ref={volta}
            type="button"
            onClick={aoVoltar}
            className="-my-2 py-2 whitespace-nowrap text-tinta transition-colors hover:text-ambar"
          >
            <span aria-hidden className="text-ambar">
              ←
            </span>{' '}
            {voltar}
          </button>
          <span className="truncate text-apoio">{titulo}</span>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element -- SVG, sem otimizador */}
        <img
          src={grade.src}
          alt={descricao}
          width={606}
          height={195}
          className="h-auto w-full min-w-0"
        />
      </div>
      <div className="flex items-end gap-3">
        <span className="min-w-0 flex-[1.2]">
          <Propostas nomes={nomes} />
        </span>
        <span className="hidden min-w-0 flex-1 @min-[440px]:block">
          <span className="block font-serif text-[22px]/6 @min-[560px]:text-[27px]/7">
            {propostas}
          </span>
          <span className="block text-micro text-apoio">{propostasNota}</span>
        </span>
      </div>
      <div className="flex shrink-0 items-end justify-between gap-3 bg-ambar px-3 py-2.5 text-fundo @min-[560px]:px-4 @min-[560px]:py-3">
        <span>
          <span className={`${ROTULO} block`}>{eu}</span>
          <span className="mt-1 block font-serif text-[30px]/8 tracking-[-0.01em] @min-[560px]:mt-3 @min-[560px]:text-[44px]/11">
            {escolha}
          </span>
          <span className="block text-micro @min-[560px]:text-rotulo">{escolhaNota}</span>
        </span>
        <span className="flex flex-col items-end text-right text-nano @min-[560px]:text-rotulo">
          <span className="hidden @min-[440px]:block">{testes}</span>
          <span>{noAr}</span>
        </span>
      </div>
    </div>
  );
}
