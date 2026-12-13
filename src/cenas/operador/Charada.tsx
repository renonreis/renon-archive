'use client';

import { animate, scrambleText } from 'animejs';
import { useEffect, useRef, useState } from 'react';
import { useConteudo } from '@/content/contexto';
import { movimentoReduzido } from '@/lib/navegador';

const SIMBOLOS = '#%&$?@!*+=';
/** Do mesmo tamanho da resposta, e sempre igual: o servidor e o navegador desenham o mesmo. */
const esconder = (texto: string) =>
  Array.from(texto, (_, i) => SIMBOLOS[(i * 7 + 3) % SIMBOLOS.length]).join('');

/** A resposta de uma charada, embaralhada até alguém clicar. Outro clique esconde de novo. */
export function Charada({ resposta }: { resposta: string }) {
  const t = useConteudo().textos.operador;
  const [revelada, revelar] = useState(false);
  const texto = useRef<HTMLSpanElement>(null);
  const escondida = esconder(resposta);

  // Quem escreve aqui é o Anime.js: o React só põe o texto inicial, que nunca muda.
  const embaralhar = (final: string, duracao: number) => {
    if (!texto.current) return;
    if (movimentoReduzido()) texto.current.textContent = final;
    else
      animate(texto.current, {
        textContent: scrambleText({ text: final, chars: SIMBOLOS, from: 'left' }),
        duration: duracao,
      });
  };
  const apontar = () => !revelada && embaralhar(escondida, 350);

  const primeira = useRef(true);
  useEffect(() => {
    if (primeira.current) primeira.current = false;
    else embaralhar(revelada ? resposta : escondida, 700);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [revelada]);

  return (
    <>
      <button
        type="button"
        aria-expanded={revelada}
        aria-label={revelada ? t.esconder : t.revelar}
        onClick={() => revelar(!revelada)}
        onPointerEnter={(e) => e.pointerType === 'mouse' && apontar()}
        onFocus={(e) => e.currentTarget.matches(':focus-visible') && apontar()}
        className="-my-1 py-1 whitespace-nowrap text-ambar"
      >
        {/* o clique cai no botão: o Safari perde o clique quando o texto muda no meio dele */}
        <span ref={texto} className="pointer-events-none border-b border-dotted border-ambar/60">
          {escondida}
        </span>
      </button>
      <span role="status" className="sr-only">
        {revelada && resposta}
      </span>
      <noscript>{resposta}</noscript>
    </>
  );
}
