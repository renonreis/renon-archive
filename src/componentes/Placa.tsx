import type { Ref } from 'react';
import { Enfeite } from './Enfeite';

/** Etiqueta presa a um patamar. Quem a move é o quadro da escada, pela ref. */
export function Placa({
  prefixo,
  n,
  etiqueta,
  acesa,
  ref,
}: {
  prefixo: string;
  n: string;
  etiqueta: string;
  acesa: boolean;
  ref: Ref<HTMLDivElement>;
}) {
  return (
    <div
      ref={ref}
      data-acesa={acesa || undefined}
      className="group absolute top-0 left-0 border-l border-traco bg-[rgb(13_15_16/0.8)] px-[7px] py-[3px] text-nano tracking-[0.12em] whitespace-nowrap text-apoio uppercase opacity-0 transition-colors duration-200 will-change-transform in-data-dev:border in-data-dev:border-dashed in-data-dev:border-ambar/50 data-acesa:border-ambar data-acesa:text-ambar in-data-dev:data-acesa:bg-ambar in-data-dev:data-acesa:text-fundo data-pulso:border-ambar data-pulso:text-ambar"
    >
      <Enfeite>{prefixo}</Enfeite>
      <b className="font-normal text-tinta group-data-acesa:text-inherit group-data-pulso:text-inherit">
        <Enfeite>{n}</Enfeite>
      </b>
      <Enfeite>{` · ${etiqueta}`}</Enfeite>
    </div>
  );
}
