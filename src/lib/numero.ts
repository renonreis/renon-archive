/** "60.000+" → 60000, sabendo devolver qualquer valor no mesmo formato. Texto puro → null. */
export function lerNumero(texto: string, idioma: string) {
  const separador = (1000).toLocaleString(idioma).charAt(1);
  const m = texto.match(separador === '.' ? /^(\D*?)(\d[\d.]*)(.*)$/ : /^(\D*?)(\d[\d,]*)(.*)$/);
  if (!m) return null;
  const [, antes, digitos, depois] = m;
  const milhar = digitos.includes(separador);
  return {
    valor: Number(digitos.replaceAll(separador, '')),
    formatar: (v: number) => {
      const n = Math.round(v);
      return antes + (milhar ? n.toLocaleString(idioma) : n) + depois;
    },
  };
}

/** Casas fixas, com a vírgula ou o ponto do idioma. */
export const decimal = (v: number, casas: number, idioma: string) =>
  v.toLocaleString(idioma, { minimumFractionDigits: casas, maximumFractionDigits: casas });
