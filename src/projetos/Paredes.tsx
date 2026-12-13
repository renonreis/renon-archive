import type { ComponentProps } from 'react';

/*
 * A sala em perspectiva, desenhada em 1440 × 792 e esticada até o tamanho da janela. A parede do
 * fundo começa a 120 de cada lado, 36 do teto e 48 do chão: as mesmas frações estão em Projetos.tsx.
 * Em tela estreita sobra só o teto, e as portas viram uma barra embaixo.
 */

export function Paredes() {
  return (
    <>
      <svg
        aria-hidden
        viewBox="0 0 1440 792"
        preserveAspectRatio="none"
        fill="none"
        className="paredes absolute inset-0 hidden size-full lg:block"
      >
        <path
          d="M240 744L192 792M360 744L336 792M480 744L462 792M600 744L590 792M720 744V792M840 744L850 792M960 744L978 792M1080 744L1104 792M1200 744L1248 792M60 768H1380"
          className="stroke-linha"
        />
        <path
          d="M0 0L120 36V744L0 792M1440 0L1320 36V744L1440 792M120 36H1320M120 744H1320"
          className="stroke-traco"
        />
      </svg>
      <div aria-hidden className="absolute inset-x-4 top-5 bottom-0 border border-linha lg:hidden">
        {(['left', 'right'] as const).map((lado) => (
          <svg
            key={lado}
            viewBox="0 0 16 20"
            fill="none"
            className={`absolute bottom-full h-5 w-4 stroke-linha ${lado === 'left' ? 'right-full' : 'left-full -scale-x-100'}`}
          >
            <path d="M0 0L16 20" />
          </svg>
        ))}
      </div>
    </>
  );
}

/** Uma porta na parede: a da esquerda, acesa, é por onde se entrou. */
export function PortaLateral({
  lado,
  acao,
  nome,
  ...props
}: ComponentProps<'a'> & { lado: 'esquerda' | 'direita'; acao: string; nome: string }) {
  const volta = lado === 'esquerda';
  return (
    <a
      {...props}
      data-lateral={lado}
      aria-label={`${acao} ${nome}`}
      className={`porta-lateral group flex flex-1 items-center gap-3 px-margem text-rotulo tracking-[0.08em] whitespace-nowrap uppercase lg:absolute lg:inset-y-0 lg:block lg:w-[8.333%] lg:px-0 lg:text-nano lg:tracking-[0.06em] min-[1400px]:text-micro ${volta ? 'text-ambar lg:left-0' : 'flex-row-reverse text-tinta lg:right-0 lg:text-apoio'}`}
    >
      <svg
        aria-hidden
        viewBox="0 0 120 792"
        preserveAspectRatio="none"
        className={`absolute inset-0 hidden size-full lg:block ${volta ? '' : '-scale-x-100'}`}
      >
        <path d="M25 782V296L95 316V754Z" className="folha" />
        {!volta && <path d="M33 778V310L87 325V757" fill="none" className="stroke-traco" />}
      </svg>
      <svg
        aria-hidden
        viewBox="0 0 20 36"
        className={`h-9 w-5 shrink-0 lg:hidden ${volta ? '' : '-scale-x-100'}`}
      >
        <path d="M1 1L19 5V31L1 35Z" className="folha" />
      </svg>
      <span className="lg:absolute lg:inset-x-0 lg:top-[33.6%] lg:text-center">
        {volta && <span aria-hidden>← </span>}
        {nome}
        {!volta && <span aria-hidden> →</span>}
      </span>
    </a>
  );
}
