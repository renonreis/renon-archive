import { useEffect } from 'react';
import type { Clima } from '@/lib/clima';
import { site } from '@/store/site';

const INTERVALO = 15 * 60 * 1000;

/** Lê o clima pelo nosso BFF. Aba escondida não consulta; ao voltar, atualiza se venceu. */
export function useClima() {
  useEffect(() => {
    const controle = new AbortController();
    let ultima = -Infinity;
    const ler = async () => {
      if (document.hidden || performance.now() - ultima < INTERVALO) return;
      ultima = performance.now();
      try {
        const resposta = await fetch('/api/clima', { signal: controle.signal });
        if (!resposta.ok) throw new Error(String(resposta.status));
        site.definir({ clima: (await resposta.json()) as Clima });
      } catch {
        if (!controle.signal.aborted && !site.ler().clima) site.definir({ clima: 'sem-sinal' });
      }
    };
    void ler();
    const relogio = setInterval(ler, 60_000);
    document.addEventListener('visibilitychange', ler);
    return () => {
      controle.abort();
      clearInterval(relogio);
      document.removeEventListener('visibilitychange', ler);
    };
  }, []);
}
