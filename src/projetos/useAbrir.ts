import type { MouseEvent } from 'react';
import { useConteudo } from '@/content/contexto';
import type { IdRegistro } from '@/content/tipos';
import { abrirProjeto, endereco } from './rota';

/** Clique com Ctrl, Cmd ou Shift abre em outra aba: aí o link é só um link. */
export const cliqueComum = (e: MouseEvent) =>
  !e.button && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey;

/** As propriedades de um link que abre um projeto. Sem JS, ele leva até o texto na página. */
export function useAbrir() {
  const { registros } = useConteudo();
  return (id: IdRegistro) => ({
    href: endereco(id),
    onClick: (e: MouseEvent) => {
      if (!cliqueComum(e)) return;
      e.preventDefault();
      abrirProjeto(registros.find((r) => r.id === id)!);
    },
  });
}
