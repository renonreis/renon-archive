import { clamp } from '@/lib/matematica';

const DIA = 86_400_000;

/** Dias corridos do primeiro dia de um mês `MM.AAAA` até hoje. */
export function diasDesde(mes: string, hoje = new Date()) {
  const [m, ano] = mes.split('.').map(Number);
  // Só datas de calendário, em UTC: horário de verão não come nem soma um dia.
  const fim = Date.UTC(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  return Math.round((fim - Date.UTC(ano, m - 1, 1)) / DIA);
}

/**
 * Um metro por dia: cada nível fica tão fundo quanto o tempo desde que começou.
 * O primeiro é o patamar de hoje, sempre no zero. Chame só no navegador: depende do relógio.
 */
export const medirNiveis = (niveis: readonly { inicio: string }[], hoje?: Date) =>
  niveis.map((nivel, i) => (i === 0 ? 0 : diasDesde(nivel.inicio, hoje)));

/** Metros em qualquer ponto da escada; entre dois níveis, proporcional ao caminho andado. */
export function metrosNoNivel(metros: readonly number[], nivel: number) {
  const k = clamp(nivel, 0, metros.length - 1);
  const i = Math.min(metros.length - 2, Math.floor(k));
  return Math.round(metros[i] + (metros[i + 1] - metros[i]) * (k - i));
}

export const formatarProfundidade = (metros: number, idioma: string) =>
  `−${metros.toLocaleString(idioma, { minimumIntegerDigits: 3 })}`;
