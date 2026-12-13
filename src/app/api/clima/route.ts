import { connection } from 'next/server';
import { climaDeCuritiba } from '@/lib/clima';

/**
 * BFF do clima: o navegador fala só com a gente. A Open-Meteo não vê os
 * visitantes e recebe no máximo uma consulta a cada 15 minutos.
 */
export async function GET() {
  await connection(); // nada de clima congelado no build
  try {
    return Response.json(await climaDeCuritiba(), {
      headers: { 'Cache-Control': 'public, max-age=300, stale-while-revalidate=900' },
    });
  } catch {
    return Response.json(
      { erro: 'sem sinal' },
      { status: 503, headers: { 'Cache-Control': 'no-store' } },
    );
  }
}
