'use client';

import { useEffect, useEffectEvent, type RefObject } from 'react';
import { clamp } from '@/lib/matematica';
import type { Medidas } from './geometria';
import { criarVista, type Vista } from './vista';

type Quadro = (vista: Vista, agora: number, dt: number) => void;

/** Um só requestAnimationFrame para todas as escadas; para quando nenhuma está em tela. */
const inscritos = new Set<(agora: number, dt: number) => void>();
let pedido = 0;
let anterior = 0;

function laco(agora: number) {
  const dt = clamp((agora - anterior) / 1000, 0, 0.05);
  anterior = agora;
  for (const fn of inscritos) fn(agora, dt);
  pedido = inscritos.size ? requestAnimationFrame(laco) : 0;
}

function inscrever(fn: (agora: number, dt: number) => void) {
  inscritos.add(fn);
  if (!pedido) {
    anterior = performance.now();
    pedido = requestAnimationFrame(laco);
  }
}

export function useEscada(
  canvas: RefObject<HTMLCanvasElement | null>,
  opcoes: { margem?: number | null; transicao?: number; medidas?: Medidas },
  quadro: Quadro,
) {
  const aoDesenhar = useEffectEvent(quadro);
  const { margem, transicao, medidas } = opcoes;

  useEffect(() => {
    const el = canvas.current;
    if (!el) return;
    const vista = criarVista(el, { margem, transicao, medidas });
    const desenhar = (agora: number, dt: number) => aoDesenhar(vista, agora, dt);

    const tamanho = new ResizeObserver(() => vista.medir());
    tamanho.observe(el);
    const visibilidade = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) inscrever(desenhar);
        else inscritos.delete(desenhar);
      },
      { rootMargin: '120px 0px' },
    );
    visibilidade.observe(el);

    return () => {
      tamanho.disconnect();
      visibilidade.disconnect();
      inscritos.delete(desenhar);
    };
  }, [canvas, margem, transicao, medidas]);
}
