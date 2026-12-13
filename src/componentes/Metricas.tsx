'use client';

import { animate } from 'animejs';
import { useEffect, useRef } from 'react';
import type { Metrica } from '@/content/tipos';
import { lerNumero } from '@/lib/numero';

export function Metricas({
  itens,
  contar = false,
  atraso = 0,
  spec,
  className = '',
}: {
  itens: readonly Metrica[];
  /** Conta de zero até o valor ao montar. */
  contar?: boolean;
  /** Espera antes de contar, em ms. */
  atraso?: number;
  spec?: string;
  className?: string;
}) {
  return (
    <dl data-spec={spec} className={className}>
      {itens.map(([valor, rotulo]) => (
        <div key={rotulo} className="flex flex-col-reverse justify-end gap-1.5">
          <dt className="text-nano tracking-[0.1em] text-apoio md:text-micro">{rotulo}</dt>
          <dd className="font-serif text-[30px]/[30px]">
            {contar ? <Contador valor={valor} atraso={atraso} /> : valor}
          </dd>
        </div>
      ))}
    </dl>
  );
}

function Contador({ valor, atraso }: { valor: string; atraso: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const el = ref.current;
    const numero = lerNumero(valor);
    if (!el || !numero) return;
    const conta = { v: 0 };
    const animacao = animate(conta, {
      v: numero.valor,
      duration: 800,
      delay: atraso,
      ease: 'out(3)',
      onUpdate: () => (el.textContent = numero.formatar(conta.v)),
      onComplete: () => (el.textContent = valor),
    });
    return () => {
      animacao.cancel();
      el.textContent = valor;
    };
  }, [valor, atraso]);
  return (
    <>
      <span className="sr-only">{valor}</span>
      <span ref={ref} aria-hidden>
        {valor}
      </span>
    </>
  );
}
