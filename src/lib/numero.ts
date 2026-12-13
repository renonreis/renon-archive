/** "60.000+" → 60000, sabendo devolver qualquer valor no mesmo formato. Texto puro → null. */
export function lerNumero(texto: string) {
  const m = texto.match(/^(\D*?)(\d[\d.]*)(.*)$/);
  if (!m) return null;
  const [, antes, digitos, depois] = m;
  const milhar = digitos.includes('.');
  return {
    valor: Number(digitos.replaceAll('.', '')),
    formatar: (v: number) => {
      const n = Math.round(v);
      return antes + (milhar ? n.toLocaleString('pt-BR') : n) + depois;
    },
  };
}
