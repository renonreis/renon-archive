import { clamp } from '@/lib/matematica';

/** Altura do degradê que sai das barras (globals.css, `.barra::after`). */
const VEU = 22;

/**
 * O canal é uma folha âmbar que sobe por trás das barras fixas. Pinta nelas só a parte
 * que a folha já cobriu, e diz se ela passou do meio de cada uma (aí o texto escurece).
 */
export function pintarBarras(canal: HTMLElement | null) {
  const borda = canal?.getBoundingClientRect().top ?? Infinity;
  // a rolagem para em pixel inteiro e a cena pode começar numa fração: a até 1px do alto,
  // ela já chegou, e a sobra seria uma linha escura em cima da tela
  const y = borda <= 1 ? 0 : borda;
  const [topo, rodape] = [...document.querySelectorAll<HTMLElement>('.barra')].map((barra) => ({
    barra,
    tinta: barra.querySelector<HTMLElement>('.barra-ambar')!,
    caixa: barra.getBoundingClientRect(),
  }));
  const pintar = ({ barra, tinta, caixa }: typeof topo, fimDoVeu: number) => {
    // a tinta passa 1px da barra em cada borda
    const corte = clamp(y - caixa.top + 1, 0, caixa.height + 2);
    tinta.style.clipPath = `inset(${corte.toFixed(1)}px 0 0)`;
    barra.toggleAttribute('data-sem-veu', y < fimDoVeu);
    return corte < caixa.height / 2;
  };
  return {
    ambarEmCima: pintar(topo, topo.caixa.bottom + VEU),
    ambarEmbaixo: pintar(rodape, rodape.caixa.top),
  };
}
