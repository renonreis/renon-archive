/*
 * O símbolo oficial da Triquetra, sem redesenhar: `assets/brand/symbol.svg`, em
 * github.com/renonreis/triquetra-design-system. Cada arco são dois pedaços, com uma folga
 * onde ele passa por baixo do vizinho.
 */
const ARCOS = [
  'M8.12 133.02A71.97 71.97 0 0 1 95.44 60.03A49.45 49.45 0 0 1 97.91 79.57A53.81 53.81 0 0 0 26.84 122.21ZM124.89 74.05A71.97 71.97 0 0 1 151.95 133.02L133.23 122.21A53.81 53.81 0 0 0 122.02 96.67A76.32 76.32 0 0 0 124.89 74.05Z',
  'M82.22 12.23A71.97 71.97 0 0 1 101.77 124.35A49.45 49.45 0 0 1 83.61 116.72A53.81 53.81 0 0 0 82.22 33.85ZM74.9 142.85A71.97 71.97 0 0 1 10.3 136.79L29.02 125.99A53.81 53.81 0 0 0 56.74 129.05A76.32 76.32 0 0 0 74.9 142.85Z',
  'M149.77 136.79A71.97 71.97 0 0 1 42.9 97.67A49.45 49.45 0 0 1 58.59 85.76A53.81 53.81 0 0 0 131.05 125.99ZM40.32 65.15A71.97 71.97 0 0 1 77.86 12.23L77.86 33.85A53.81 53.81 0 0 0 61.34 56.33A76.32 76.32 0 0 0 40.32 65.15Z',
];

/** Atalho de mouse e toque: quem navega de outro jeito usa a lista ao lado. */
export function No({
  aceso,
  aoEscolher,
  className,
}: {
  aceso: number;
  aoEscolher: (i: number) => void;
  className: string;
}) {
  return (
    // a janela já inclui a área livre da marca: um quarto da largura, de cada lado
    <svg aria-hidden viewBox="-28 -24 216 208" className={`no ${className}`}>
      {ARCOS.map((arco, i) => (
        <path
          key={arco}
          d={arco}
          data-aceso={i === aceso || undefined}
          onClick={() => aoEscolher(i)}
        />
      ))}
    </svg>
  );
}
