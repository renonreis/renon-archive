'use client';

import { createContext, use, type ReactNode } from 'react';
import type { Conteudo } from './tipos';

const Contexto = createContext<Conteudo | null>(null);

export function ConteudoProvider({ valor, children }: { valor: Conteudo; children: ReactNode }) {
  return <Contexto value={valor}>{children}</Contexto>;
}

export function useConteudo() {
  const conteudo = use(Contexto);
  if (!conteudo) throw new Error('useConteudo precisa de <ConteudoProvider>');
  return conteudo;
}
