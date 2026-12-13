/** Para comparar o que a pessoa digitou: sem acento, caixa ou ".js" no fim. */
export const normalizar = (s: string) =>
  s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/\.js$/, '').trim();

/** Igual, depois começo, depois uma palavra inteira, depois qualquer parte. */
export function procurar<T>(lista: readonly T[], nome: (item: T) => string, busca: string) {
  const alvo = normalizar(busca);
  if (!alvo) return undefined;
  const nomes = lista.map((item) => normalizar(nome(item)));
  for (const bate of [
    (n: string) => n === alvo,
    (n: string) => n.startsWith(alvo),
    (n: string) => n.split(/[^a-z0-9]+/).includes(alvo),
    (n: string) => n.includes(alvo),
  ]) {
    const i = nomes.findIndex(bate);
    if (i >= 0) return lista[i];
  }
}
