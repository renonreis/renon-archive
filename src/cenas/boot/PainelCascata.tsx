'use client';

import { useEffect, useRef, type RefObject } from 'react';
import { useConteudo } from '@/content/contexto';
import { NIVEIS } from '@/lib/escada/geometria';
import { CASCATA, duracao, temposDoNivel, type Cascata } from '@/lib/escada/luzes';
import { decimal } from '@/lib/numero';
import { site, useSite } from '@/store/site';
import { acender, type Escada } from './cascata';

/** Abaixo de 300 ms entre níveis a tela piscaria rápido demais. */
const FAIXAS: Record<keyof Cascata, [min: number, max: number, passo: number]> = {
  primeiro: [200, 3000, 50],
  cadencia: [300, 1500, 20],
  acende: [40, 1000, 20],
  esfria: [200, 2500, 50],
};
const CHAVES = Object.keys(FAIXAS) as (keyof Cascata)[];

const botao = '-my-2 py-2 uppercase transition-colors hover:text-tinta disabled:opacity-40';

/** Modo dev do boot: os tempos da cascata na mão de quem visita. */
export function PainelCascata({
  escada,
  agulha,
  className = '',
}: {
  escada: RefObject<Escada>;
  agulha: RefObject<HTMLElement | null>;
  className?: string;
}) {
  const { idioma, textos } = useConteudo();
  const t = textos.boot.cascata;
  const valores = useSite((s) => s.cascata);
  const espera = useRef(0);
  useEffect(() => () => clearTimeout(espera.current), []);

  const total = duracao(valores);
  const aceso = temposDoNivel(NIVEIS - 1, valores).pico;
  const pct = (ms: number) => `${((ms / total) * 100).toFixed(2)}%`;

  const mudar = (novo: Partial<Cascata>, atraso: number) => {
    site.definir((s) => ({ cascata: { ...s.cascata, ...novo } }));
    // só depois que a mão para: recomeçar a cada passo deixaria a escada no escuro
    clearTimeout(espera.current);
    espera.current = window.setTimeout(() => acender(escada.current), atraso);
  };

  return (
    <div
      role="group"
      aria-label={t.regiao}
      data-spec="<Cascata />"
      className={`entra text-nano/4 tracking-[0.08em] text-discreto ${className}`}
    >
      <div className="flex justify-between gap-4 whitespace-nowrap uppercase">
        <span>
          {t.aceso} <b className="font-normal text-tinta">{decimal(aceso / 1000, 1, idioma)} s</b>
        </span>
        <span className="flex gap-4">
          <button
            type="button"
            className={botao}
            disabled={CHAVES.every((k) => valores[k] === CASCATA[k])}
            onClick={() => mudar(CASCATA, 0)}
          >
            {t.padrao}
          </button>
          <button type="button" className={`${botao} text-ambar`} onClick={() => mudar({}, 0)}>
            {t.acender}
          </button>
        </span>
      </div>

      <div
        aria-hidden
        className="relative mt-2.5 hidden gap-[3px] overflow-hidden md:grid baixo:hidden"
      >
        {Array.from({ length: NIVEIS }, (_, i) => {
          const { inicio, pico, fim } = temposDoNivel(i, valores);
          return (
            <i
              key={i}
              className="h-[3px]"
              style={{
                background: `linear-gradient(90deg, var(--color-linha) ${pct(inicio)}, var(--color-ambar) ${pct(pico)}, var(--color-traco) ${pct(fim)})`,
              }}
            />
          );
        })}
        <i
          ref={agulha}
          className="absolute inset-0 border-l border-tinta opacity-0 transition-opacity duration-150"
        />
      </div>

      <div className="mt-2.5 grid grid-cols-2 gap-x-5 gap-y-1.5 sm:max-md:grid-cols-4 lg:grid-cols-4">
        {CHAVES.map((chave) => {
          const [min, max, passo] = FAIXAS[chave];
          return (
            <label key={chave} className="block">
              <span className="flex justify-between gap-2 whitespace-nowrap">
                {t[chave]} <span className="text-tinta">{valores[chave]} ms</span>
              </span>
              <input
                type="range"
                className="fader"
                min={min}
                max={max}
                step={passo}
                value={valores[chave]}
                aria-valuetext={`${valores[chave]} ms`}
                onChange={(e) => mudar({ [chave]: e.target.valueAsNumber }, 250)}
              />
            </label>
          );
        })}
      </div>
    </div>
  );
}
