/** Tempo sem eventos que separa um gesto do outro. A inércia do trackpad chega a cada ~16 ms. */
const PAUSA = 120;
/** Movimento mínimo: encostar no trackpad não é pedir para andar. */
const MINIMO = 8;
/** Logo depois de um passo, nada conta. */
const TRAVA = 350;
/** A partir daqui, um impulso novo por cima da inércia também vale. */
const INERCIA = 700;
const IMPULSO = 20;
const AMOSTRAS = 5;

/**
 * Separa a roda do mouse e o trackpad em gestos: devolve a direção uma vez por gesto
 * e zero no resto. O difícil é o trackpad, que segue mandando eventos por mais de um
 * segundo depois que os dedos saem. Inércia só desacelera; dedo acelera ou mantém.
 */
export function criarGesto() {
  let ultimo = -Infinity;
  let inicio = -Infinity;
  let passo = -Infinity;
  let sentido = 0;
  let soma = 0;
  let forcas: number[] = [];

  return (delta: number, agora: number): 1 | 0 | -1 => {
    if (!delta) return 0;
    if (agora - ultimo > PAUSA || Math.sign(delta) !== sentido) {
      inicio = agora;
      sentido = Math.sign(delta);
      soma = 0;
      forcas = [];
    }
    ultimo = agora;
    soma += Math.abs(delta);
    const anteriores = forcas;
    const forca = Math.abs(delta);
    forcas = [...anteriores, forca].slice(-AMOSTRAS);

    if (agora - passo < TRAVA) return 0;
    const jaAndou = passo >= inicio;
    const impulso =
      agora - passo > INERCIA &&
      forca > IMPULSO &&
      anteriores.length === AMOSTRAS &&
      forca >= Math.max(...anteriores) * 0.99;
    if (jaAndou ? !impulso : soma < MINIMO) return 0;

    passo = agora;
    return sentido as 1 | -1;
  };
}
