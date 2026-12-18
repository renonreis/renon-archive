'use client';

import { Rotulo } from '@/componentes/Prompt';
import { useConteudo } from '@/content/contexto';
import { useSite } from '@/store/site';
import { Terminal } from './Terminal';

export function Canal() {
  const { contato, textos } = useConteudo();
  const t = textos.canal;
  const ativo = useSite((s) => s.ambarEmCima);

  return (
    <section
      id="canal"
      aria-labelledby="canal-titulo"
      data-ativo={ativo || undefined}
      className="parada relative grid cena content-center gap-10 bg-ambar text-fundo md:grid-cols-[minmax(0,1fr)_420px] md:gap-16"
    >
      <div>
        <Rotulo className="text-fundo!">{t.rotulo}</Rotulo>
        <h2
          id="canal-titulo"
          className="mt-5 mb-4.5 font-serif text-[64px]/15 tracking-[-0.03em] md:text-[104px]/24 lg:text-[136px]/30"
        >
          {t.titulo}
        </h2>
        <p className="font-serif text-[28px]/8 italic md:text-[44px]/12">{t.convite}</p>
        <p className="mt-6 text-corpo">
          {t.disponivel}{' '}
          <a href={`mailto:${contato.email}`} className="underline underline-offset-4">
            {contato.email}
          </a>
        </p>
      </div>
      <Terminal />
      <footer className="flex flex-wrap justify-between gap-x-6 gap-y-1 border-t border-fundo/22 pt-3.5 text-micro tracking-[0.1em] text-fundo uppercase md:absolute md:inset-x-margem md:bottom-26">
        <span>CNPJ 50.731.241/0001-89</span>
        <span className="ml-auto">renon.dev · 2026</span>
      </footer>
    </section>
  );
}
