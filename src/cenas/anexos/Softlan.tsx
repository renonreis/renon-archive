import { useConteudo } from '@/content/contexto';
import type { Peca } from '@/content/tipos';
import { Sala, type PropsDaSala } from './Sala';

/** A sala da Softlan: do cartório até a tela e o PDF. Tracejado é o que não fui eu que fiz. */
export function Softlan(props: PropsDaSala) {
  const { origens, coletor, consulta, painel, contas, saidas, deploy } = useConteudo().softlan;
  return (
    <Sala {...props}>
      <div className="@container flex min-h-0 flex-1 flex-col">
        <ol className="flex min-h-0 flex-1 flex-col p-2.5 @min-[560px]:p-4">
          <Par pecas={origens} estilo="alheia" />
          <li className="relative mt-3.5 flex items-center justify-between gap-3 border border-dashed border-discreto px-2.5 py-1.5 @min-[560px]:mt-5.5 @min-[560px]:px-3.5 @min-[560px]:py-3">
            <Setas className="bottom-full h-3.5 stroke-apoio @min-[560px]:h-5.5" />
            <span className="flex items-baseline gap-3">
              <span className={NOME}>{coletor.nome}</span>
              <span className={`${NOTA} hidden text-apoio @min-[440px]:inline`}>
                {coletor.nota}
              </span>
            </span>
            <span className={`${ROTULO} text-apoio`}>{coletor.rotulo}</span>
          </li>
          <li className="relative flex min-h-7 items-center pl-8 @min-[560px]:min-h-7.5 @min-[560px]:pl-12">
            <Seta className="inset-y-0 left-2.5 h-full stroke-ambar @min-[560px]:left-5" />
            <span className={NOTA}>{consulta}</span>
          </li>
          <li className="flex min-h-0 flex-[1.5] items-stretch">
            <Caixa {...painel} estilo="minha" />
            <svg
              aria-hidden
              viewBox="0 0 24 12"
              fill="none"
              className="w-4 shrink-0 stroke-apoio @min-[560px]:w-6"
            >
              <path d="M1 6H23M6 2L1 6L6 10M18 2L23 6L18 10" />
            </svg>
            <Caixa {...contas} estilo="apoio" />
          </li>
          <li aria-hidden className="relative h-3.5 shrink-0 @min-[560px]:h-5.5">
            <Setas className="inset-y-0 h-full stroke-ambar" />
          </li>
          <Par pecas={saidas} estilo="saida" />
          <li
            className={`${NOTA} flex shrink-0 justify-between pt-2.5 text-apoio @min-[560px]:pt-4`}
          >
            <span className={ROTULO}>{deploy.rotulo}</span>
            <span>
              {deploy.passos.map((passo, i) => (
                <span key={passo} className={PASSO[i] ?? ''}>
                  {passo}
                  {i < deploy.passos.length - 1 && ' → '}
                </span>
              ))}
            </span>
          </li>
        </ol>
      </div>
    </Sala>
  );
}

const ROTULO =
  'text-nano tracking-[0.08em] whitespace-nowrap uppercase @min-[560px]:text-micro @min-[560px]:tracking-[0.1em]';
const NOTA = 'text-[10px]/3.5 @min-[560px]:text-[11px]/4';
const NOME =
  'font-serif text-[18px]/5 whitespace-nowrap @min-[330px]:text-[22px]/6 @min-[560px]:text-[27px]/7';
/** Em tela estreita a linha do deploy começa no segundo passo. */
const PASSO: Record<number, string> = { 0: 'hidden @min-[440px]:inline', 3: 'text-tinta' };

const ESTILOS = {
  alheia: 'flex-1 border border-dashed border-discreto',
  minha: 'flex-2 bg-ambar text-fundo',
  apoio: 'flex-1 border border-apoio',
  saida: 'flex-1 border border-ambar',
};
type Estilo = keyof typeof ESTILOS;

function Par({ pecas, estilo }: { pecas: readonly Peca[]; estilo: Estilo }) {
  return (
    <li className="flex flex-1 gap-2 @min-[560px]:gap-4">
      {pecas.map((p) => (
        <Caixa key={p.nome} {...p} estilo={estilo} />
      ))}
    </li>
  );
}

function Caixa({ rotulo, nome, nota, base, estilo }: Peca & { estilo: Estilo }) {
  const minha = estilo === 'minha';
  return (
    <div
      className={`flex min-w-0 flex-col justify-between gap-1 px-2 py-1.5 @min-[440px]:px-2.5 @min-[560px]:px-3.5 @min-[560px]:py-2.5 ${ESTILOS[estilo]}`}
    >
      <span
        className={`${ROTULO} flex justify-between ${minha ? '' : estilo === 'saida' ? 'text-ambar' : 'text-apoio'}`}
      >
        {rotulo}
        {base && <span>{base}</span>}
      </span>
      <span>
        <span
          className={`block ${minha ? 'font-serif text-[28px]/8 @min-[330px]:text-[36px]/9 @min-[560px]:text-[44px]/12' : NOME}`}
        >
          {nome}
        </span>
        <span className={`block ${NOTA} ${minha ? '' : 'text-apoio'}`}>{nota}</span>
      </span>
    </div>
  );
}

/** Uma seta embaixo de cada caixa do par. */
function Setas({ className }: { className: string }) {
  return (
    <>
      <Seta className={`left-2.5 @min-[560px]:left-5 ${className}`} />
      <Seta className={`left-[calc(50%+14px)] @min-[560px]:left-[calc(50%+28px)] ${className}`} />
    </>
  );
}

function Seta({ className }: { className: string }) {
  return (
    <svg aria-hidden fill="none" className={`absolute w-2.5 ${className}`}>
      <line x1="5" x2="5" y2="100%" />
      <svg y="100%" className="overflow-visible">
        <path d="M1 -5l4 4l4 -4" />
      </svg>
    </svg>
  );
}
