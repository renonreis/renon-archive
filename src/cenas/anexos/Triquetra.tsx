import { useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useConteudo } from '@/content/contexto';
import type { SalaTriquetra } from '@/content/tipos';
import { No } from './No';
import { Sala, type PropsDaSala } from './Sala';

const PASSOS: Record<string, number> = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 };

/** A sala da Triquetra: o símbolo é o menu, e cada arco abre um desenho. */
export function Triquetra(props: PropsDaSala) {
  const { triquetra, textos } = useConteudo();
  const [aceso, acender] = useState(0);
  const abas = useRef<(HTMLButtonElement | null)[]>([]);
  const { design, tecnologia, produto } = triquetra;
  const arcos = [
    { ...design, desenho: <Token {...design} /> },
    { ...tecnologia, desenho: <Componente {...tecnologia} /> },
    { ...produto, desenho: <Publicacao {...produto} /> },
  ];

  const navegar = (e: KeyboardEvent) => {
    const passo = PASSOS[e.key];
    if (!passo) return;
    e.preventDefault();
    const i = (aceso + passo + arcos.length) % arcos.length;
    acender(i);
    abas.current[i]?.focus({ preventScroll: true });
  };

  return (
    <Sala {...props}>
      <div className="@container flex min-h-0 flex-1 flex-col">
        <div className="flex shrink-0 items-center gap-4 p-3 @min-[440px]:px-4 @min-[560px]:gap-7.5 @min-[560px]:py-5">
          {/* vai até as bordas da faixa: o respiro é a área livre do próprio símbolo */}
          <div className="relative -my-3 -mr-4 -ml-3 min-w-0 flex-1 self-stretch @min-[440px]:-ml-4 @min-[560px]:-my-5 @min-[560px]:-mr-7.5">
            <No aceso={aceso} aoEscolher={acender} className="absolute inset-0 size-full" />
          </div>
          <div
            role="tablist"
            aria-orientation="vertical"
            aria-label={textos.anexos.arcos}
            onKeyDown={navegar}
            className="flex min-w-0 flex-[1.2] flex-col border-b border-linha @min-[560px]:flex-1"
          >
            {arcos.map(({ nome, nota }, i) => (
              <button
                key={nome}
                ref={(el) => {
                  abas.current[i] = el;
                }}
                type="button"
                role="tab"
                id={`arco-${i}`}
                aria-controls={`desenho-${i}`}
                aria-selected={i === aceso}
                tabIndex={i === aceso ? 0 : -1}
                onClick={() => acender(i)}
                className="group border-t border-l-2 border-linha border-l-transparent px-2.5 py-1.5 text-tinta transition-colors hover:text-ambar aria-selected:border-l-ambar aria-selected:bg-ambar/8 aria-selected:text-ambar @min-[560px]:py-2 pointer-coarse:min-h-11"
              >
                <span className="block font-serif text-[22px]/6 @min-[560px]:text-[28px]/7.5">
                  {nome}
                </span>
                <span className="hidden truncate text-[11px]/4.5 text-apoio group-aria-selected:text-tinta @min-[440px]:block @min-[560px]:text-[12px]/4.5">
                  {nota}
                </span>
              </button>
            ))}
          </div>
        </div>
        {arcos.map(({ nome, texto, desenho }, i) => (
          <div
            key={nome}
            id={`desenho-${i}`}
            role="tabpanel"
            aria-labelledby={`arco-${i}`}
            hidden={i !== aceso}
            className="min-h-0 flex-1 animate-[surgir_240ms] border-t border-ambar/40"
          >
            <div className="flex h-full flex-col justify-between gap-2.5 p-3 @min-[440px]:p-4">
              {desenho}
              <p className="text-[11px]/4 text-tinta @min-[440px]:text-[12px]/4.5 @min-[560px]:text-[13px]/5">
                {texto}
              </p>
            </div>
          </div>
        ))}
      </div>
    </Sala>
  );
}

/** Dois valores chegam a um nome só, e dele saem os dois botões. */
function Token({ modos, rotulo, token, exemplo }: SalaTriquetra['design']) {
  return (
    <div className="flex min-h-0 flex-1 items-stretch">
      <div className="flex flex-[1.1] flex-col gap-2.5">
        {modos.map((m, i) => (
          <div
            key={m.nome}
            className="flex flex-1 items-center gap-3 border border-apoio/70 px-2 @min-[440px]:px-3"
          >
            <i
              aria-hidden
              className={`hidden size-6.5 shrink-0 border @min-[560px]:block ${i ? 'border-[#fff] bg-[#fff]' : 'border-discreto bg-[#1a1d21]'}`}
            />
            <span>
              <span className={ROTULO}>{m.nome}</span>
              <span className="block text-micro whitespace-nowrap @min-[560px]:text-[13px]/4.5">
                {m.token}
              </span>
            </span>
          </div>
        ))}
      </div>
      <Ligacao />
      <div className="flex flex-[1.2] flex-col justify-between bg-ambar p-2 text-fundo @min-[440px]:p-3">
        <span className={`${ROTULO} text-fundo!`}>{rotulo}</span>
        <span className="font-serif text-[21px]/5.5 @min-[440px]:text-[26px]/7 @min-[560px]:text-[34px]/8.5">
          {token[0]}
          <wbr />
          {token[1]}
        </span>
      </div>
      <Ligacao abre />
      <div aria-hidden className="flex flex-1 flex-col gap-2.5 font-[system-ui] font-medium">
        {['bg-[#fff]', 'border border-[#4e535b] bg-[#1a1d21]'].map((fundo, i) => (
          <div key={fundo} className={`flex flex-1 items-center justify-center ${fundo}`}>
            <span
              className={`rounded-[6px] px-1.5 py-1.5 text-[12px]/4 @min-[330px]:px-2.5 @min-[560px]:px-4 @min-[560px]:py-2.5 @min-[560px]:text-[14px]/5 ${i ? 'bg-[#fff] text-[#1a1d21]' : 'bg-[#1a1d21] text-[#fff]'}`}
            >
              {exemplo}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

const ROTULO =
  'block text-nano tracking-[0.06em] text-apoio uppercase @min-[560px]:text-micro @min-[560px]:tracking-[0.1em]';

/** Dois fios que viram um; com `abre`, um que vira dois. As medidas são partes da altura. */
function Ligacao({ abre = false }: { abre?: boolean }) {
  const [um, dois] = [['50%'], ['23%', '77%']];
  const [entram, saem] = abre ? [um, dois] : [dois, um];
  return (
    <svg
      aria-hidden
      fill="none"
      className="w-3 shrink-0 self-stretch stroke-ambar [stroke-width:1.4] @min-[330px]:w-5 @min-[560px]:w-9"
    >
      <line x1="50%" x2="50%" y1="23%" y2="77%" />
      {entram.map((y) => (
        <line key={y} x2="50%" y1={y} y2={y} />
      ))}
      {saem.map((y) => (
        <g key={y}>
          <line x1="50%" x2="100%" y1={y} y2={y} />
          <svg x="100%" y={y} className="overflow-visible">
            <path d="M-6 -4l5 4l-5 4" />
          </svg>
        </g>
      ))}
    </svg>
  );
}

/** Um interruptor aberto: o nome de cada parte, e quem cuida do quê. */
function Componente({ exemplo, camadas }: SalaTriquetra['tecnologia']) {
  return (
    <div className="flex min-h-0 flex-1 items-stretch gap-2.5 @min-[560px]:gap-4">
      <div className="flex min-w-0 flex-[1.25] items-center justify-center border border-apoio/70">
        <div className="relative flex items-center gap-2 border border-dashed border-discreto p-2 @min-[560px]:gap-4 @min-[560px]:p-3">
          <Parte className="right-0 bottom-full text-apoio">Root</Parte>
          <span className="relative flex h-7 w-12 items-center justify-end rounded-full bg-[#fff] p-1.5 @min-[560px]:h-12 @min-[560px]:w-20 @min-[560px]:p-2">
            <Parte fio className="bottom-full left-2 flex-col-reverse">
              Control
            </Parte>
            <span className="relative size-4 rounded-full bg-[#1a1d21] @min-[560px]:size-8">
              <Parte fio className="top-1/2 left-1/2 flex-col">
                Thumb
              </Parte>
            </span>
          </span>
          <span className="relative font-[system-ui] text-[14px]/5 @min-[560px]:text-[20px]/6">
            {exemplo}
            <Parte fio className="top-full left-1/2 flex-col">
              Label
            </Parte>
          </span>
        </div>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-2.5 @min-[560px]:gap-4">
        {camadas.map(({ rotulo, nome }, i) => (
          <Etapa key={nome} rotulo={rotulo} nome={nome} forte={!i} />
        ))}
      </div>
    </div>
  );
}

/** O nome de uma parte, preso a ela; `fio` é a linha até o texto. */
function Parte({
  fio = false,
  className,
  children,
}: {
  fio?: boolean;
  className: string;
  children: ReactNode;
}) {
  return (
    <span
      className={`absolute flex font-mono text-nano text-ambar @min-[560px]:text-[12px]/4 ${className}`}
    >
      {fio && <i className="h-5 w-px bg-ambar @min-[560px]:h-9" />}
      {children}
    </span>
  );
}

/** Da mudança até o projeto que usa, e as duas portas pra ver de perto. */
function Publicacao({ passos, links }: SalaTriquetra['produto']) {
  return (
    <div className="flex min-h-0 flex-1 flex-col gap-2.5 @min-[560px]:gap-4">
      <ol className="grid flex-1 grid-cols-2 gap-2.5 @min-[330px]:grid-cols-4 @min-[560px]:gap-8.5">
        {passos.map(({ rotulo, nome }, i) => (
          <li key={nome} className="relative flex">
            <Etapa rotulo={rotulo} nome={nome} forte={i === passos.length - 1} minusculo />
            {i > 0 && (
              <span
                aria-hidden
                className="absolute top-1/2 right-full hidden w-8.5 -translate-y-1/2 text-center text-[15px]/4 text-ambar @min-[560px]:block"
              >
                →
              </span>
            )}
          </li>
        ))}
      </ol>
      <div className="flex gap-2.5 @min-[560px]:gap-4">
        {links.map(({ texto, url }) => (
          <a
            key={url}
            href={url}
            target="_blank"
            rel="noopener"
            className="flex flex-1 items-center justify-between gap-1 border border-ambar px-2 py-2 text-micro whitespace-nowrap transition-colors hover:text-ambar @min-[440px]:px-3 @min-[560px]:py-3.5 @min-[560px]:text-[13px]/4.5 pointer-coarse:min-h-11"
          >
            {texto} <span className="text-ambar">↗</span>
          </a>
        ))}
      </div>
    </div>
  );
}

function Etapa({
  rotulo,
  nome,
  forte,
  minusculo = false,
}: {
  rotulo: string;
  nome: string;
  forte: boolean;
  minusculo?: boolean;
}) {
  return (
    <div
      className={`flex min-w-0 flex-1 flex-col justify-between gap-1.5 p-1.5 @min-[440px]:p-2.5 ${forte ? 'bg-ambar text-fundo' : 'border border-apoio/70'}`}
    >
      <span
        className={`text-nano @min-[560px]:text-micro ${minusculo ? '' : 'uppercase @min-[560px]:tracking-[0.08em]'} ${forte ? '' : 'text-apoio'}`}
      >
        {rotulo}
      </span>
      <span className="font-serif text-[18px]/5 whitespace-nowrap @min-[440px]:text-[19px]/5 @min-[560px]:text-[26px]/7">
        {nome}
      </span>
    </div>
  );
}
