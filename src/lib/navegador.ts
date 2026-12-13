import { useSyncExternalStore } from 'react';

const CONSULTA = '(prefers-reduced-motion: reduce)';

export const movimentoReduzido = () => matchMedia(CONSULTA).matches;

export function useMovimentoReduzido() {
  return useSyncExternalStore(
    (avisar) => {
      const mq = matchMedia(CONSULTA);
      mq.addEventListener('change', avisar);
      return () => mq.removeEventListener('change', avisar);
    },
    movimentoReduzido,
    () => false,
  );
}
