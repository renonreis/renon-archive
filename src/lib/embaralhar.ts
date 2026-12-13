import { createTimer, splitText } from 'animejs';

/**
 * Letras que podem aparecer no lugar de outra: só as de largura parecida. A fonte dos títulos
 * não é monoespaçada, e um `m` no lugar de um `i` passaria por cima das vizinhas.
 */
const PARECIDAS = ['fijlt', 'cersz', 'abdghknopquvxy', 'mw', '0123456789'];
/** Pontuação, espaço e maiúscula ficam como estão. */
export const sorteio = (letra: string) => PARECIDAS.find((grupo) => grupo.includes(letra)) ?? letra;

/**
 * Prende cada letra na largura da certa: o texto embaralha sem se mexer nem quebrar em outro
 * lugar. Medir antes não vale: a fonte pode não ter chegado, e o Anime.js já trocou as letras.
 */
export function travarLarguras(letras: HTMLElement[], certas: string[]) {
  letras.forEach((el, i) => (el.textContent = certas[i]));
  const larguras = letras.map((el) => el.getBoundingClientRect().width);
  letras.forEach((el, i) => {
    el.style.width = `${larguras[i]}px`;
    el.style.textAlign = 'center';
  });
}

/** Em ms: quanto tudo fica embaralhado, e quanto a onda leva da primeira à última letra. */
const ESPERA = 520;
const ONDA = 520;

/**
 * Embaralha um texto que já está na tela e o decifra da esquerda para a direita. Só para
 * elementos sem nada além de texto. Devolve como parar no meio e deixar o texto certo.
 */
export function embaralhar(el: HTMLElement, atraso = 0) {
  const texto = splitText(el, { chars: true });
  const letras = [...texto.chars];
  const certas = letras.map((letra) => letra.textContent);
  const grupos = certas.map(sorteio);
  travarLarguras(letras, certas);

  const desfazer = () => {
    relogio.cancel();
    texto.revert();
  };
  const relogio = createTimer({
    duration: atraso + ESPERA + ONDA,
    frameRate: 24,
    onUpdate: ({ currentTime }) => {
      const prontas = ((currentTime - atraso - ESPERA) / ONDA) * letras.length;
      letras.forEach((letra, i) => {
        const grupo = grupos[i];
        letra.textContent =
          i < prontas ? certas[i] : grupo[Math.floor(Math.random() * grupo.length)];
      });
    },
    onComplete: desfazer,
  });
  return desfazer;
}
