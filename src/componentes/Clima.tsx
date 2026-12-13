'use client';

import { useConteudo } from '@/content/contexto';
import { useSite } from '@/store/site';

export function Temperatura() {
  const clima = useSite((s) => s.clima);
  const lido = clima && clima !== 'sem-sinal';
  return <b className="font-normal text-tinta">{lido ? clima.temperatura : '··'}°C</b>;
}

export function Tempo() {
  const { textos } = useConteudo();
  const clima = useSite((s) => s.clima);
  if (!clima) return textos.clima.sintonizando;
  if (clima === 'sem-sinal') return textos.clima.semSinal;
  return textos.clima.codigos[clima.codigo] ?? '—';
}
