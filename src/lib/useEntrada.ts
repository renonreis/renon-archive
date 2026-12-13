import { useEffect, useState, type RefObject } from 'react';
import { movimentoReduzido } from './navegador';

/**
 * Esconde (`data-espera`) o que ainda está abaixo da tela e revela quando chega.
 * O HTML nasce visível: sem JS, ou com movimento reduzido, nada se esconde.
 */
export function useEntrada(ref: RefObject<HTMLElement | null>, limite = 0.15) {
  const [visto, setVisto] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el || movimentoReduzido()) return;
    if (el.getBoundingClientRect().top > innerHeight) el.dataset.espera = '';
    const observador = new IntersectionObserver(
      ([entrada]) => {
        if (!entrada.isIntersecting) return;
        observador.disconnect();
        delete el.dataset.espera;
        setVisto(true);
      },
      { threshold: limite },
    );
    observador.observe(el);
    return () => {
      observador.disconnect();
      delete el.dataset.espera;
    };
  }, [ref, limite]);
  return visto;
}
