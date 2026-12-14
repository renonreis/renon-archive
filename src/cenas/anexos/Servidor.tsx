import { useConteudo } from '@/content/contexto';
import type { Maquina } from '@/content/tipos';
import { Sala, type PropsDaSala } from './Sala';

/** A sala do servidor por dentro: o caminho de quem visita o site, até o próprio site. */
export function Servidor(props: PropsDaSala) {
  const { servidor, textos } = useConteudo();
  const t = textos.anexos;
  return (
    <Sala
      {...props}
      fora={
        <div className="flex h-9 shrink-0 items-center pl-3 text-nano tracking-[0.1em] text-apoio uppercase sm:h-11 sm:text-micro">
          {t.voce}
          <i aria-hidden className="mx-2.5 h-px w-6 bg-apoio sm:w-10" />
          <span className="border border-dashed border-discreto px-2 py-1">{t.dns}</span>
          <i
            aria-hidden
            className="mr-8 ml-2.5 h-1/2 flex-1 self-end border-t border-r border-ambar"
          />
        </div>
      }
    >
      <ul className="grid min-h-0 flex-1 grid-cols-2 grid-rows-[auto_minmax(min-content,1.2fr)_minmax(min-content,1fr)_minmax(min-content,1fr)] gap-2 p-2.5 sm:gap-3 sm:p-4 justo:gap-2 justo:p-3">
        <li className="col-span-2 flex items-center justify-between gap-3 border border-apoio px-3 py-2 text-nano tracking-[0.08em] whitespace-nowrap text-tinta max-[360px]:gap-2 max-[360px]:px-2 sm:text-micro justo:py-1.5">
          <span className="uppercase">{servidor.porta.nome}</span>
          <span className="tracking-normal text-apoio">
            {servidor.porta.nota}
            <span className="max-[360px]:hidden"> ↓</span>
          </span>
        </li>
        {servidor.maquinas.map((m) => (
          <Caixa key={m.nome} maquina={m} />
        ))}
      </ul>
    </Sala>
  );
}

const ESTILOS = {
  aqui: 'col-span-2 bg-ambar text-fundo',
  estudo: 'border border-dashed border-discreto',
  comum: 'border border-apoio/70',
};

function Caixa({ maquina: m }: { maquina: Maquina }) {
  const { textos } = useConteudo();
  const aqui = m.estilo === 'aqui';
  const apagado = aqui ? '' : 'text-apoio';
  return (
    <li
      className={`flex min-h-0 min-w-0 flex-col justify-between overflow-hidden px-3 py-2 max-[360px]:px-2 max-[360px]:py-1.5 sm:px-4 sm:py-3 justo:py-2 ${ESTILOS[m.estilo ?? 'comum']}`}
    >
      <span
        className={`flex justify-between gap-2 text-nano tracking-[0.08em] uppercase sm:text-micro ${apagado}`}
      >
        {m.rotulo}
        {aqui && <span>{textos.anexos.aqui}</span>}
      </span>
      <span className="flex flex-wrap items-baseline gap-x-2.5">
        <span
          className={`font-serif leading-none whitespace-nowrap ${aqui ? 'text-[34px] sm:text-[40px] justo:text-[32px]' : 'text-[22px] sm:text-[28px] justo:text-[23px]'}`}
        >
          {m.url ? (
            <a
              href={m.url}
              target="_blank"
              rel="noopener"
              className="transition-colors hover:text-ambar"
            >
              {m.nome} <span className="font-mono text-[12px] text-ambar">↗</span>
            </a>
          ) : (
            m.nome
          )}
        </span>
        {m.nota && (
          <span className={`text-nano whitespace-nowrap sm:text-micro ${apagado}`}>{m.nota}</span>
        )}
      </span>
    </li>
  );
}
