import { createTimeline, scrambleText, splitText, stagger } from 'animejs';
import { NIVEIS } from '@/lib/escada/geometria';
import { formatarProfundidade, metrosNoNivel } from '@/lib/escada/profundidade';
import { sorteio, travarLarguras } from '@/lib/embaralhar';
import { acender, aprontar, type Escada } from './cascata';

/** Dos textos: 1 = 2,8 segundos. 1.5 encurta para menos de 2, 0.7 estica para 4. */
const VELOCIDADE = 1;

/**
 * Quando cada nível é impresso, em ms. Irregular de propósito: sistema de verdade engasga num
 * item e despeja os seguintes. Passo igual pareceria metrônomo.
 */
const NIVEL_EM = [780, 860, 1120, 1390];
const CANAL_EM = 1500;
/** O canal demora a responder: é a pausa antes de a tela abrir. */
const CANAL_PRONTO_EM = 1790;
const LIMPA_EM = 2080;
const TITULO_EM = 2120;
/** O título se decifra da esquerda para a direita: tempo de cada letra, e da onda inteira. */
const LETRA_DURA = 280;
const ONDA_DURA = 400;

/**
 * A abertura inteira, como a partida de uma máquina: cursor, autoteste, os níveis,
 * canal, e a tela limpa para o título, com a escada acendendo ao fundo.
 */
export function tocarPartida(
  raiz: HTMLElement,
  escada: Escada,
  metrosDosNiveis: readonly number[],
  idioma: string,
  aoTerminar: () => void,
) {
  const html = document.documentElement;
  const achar = (s: string) => raiz.querySelector<HTMLElement>(s)!;
  const linhas = raiz.querySelectorAll<HTMLElement>('[data-linha]');
  const linha = (id: string) => achar(`[data-linha='${id}']`);
  const titulo = achar('h1');
  const letras = splitText(titulo, { chars: true });

  for (const l of linhas) delete l.dataset.estado;
  achar('[data-video]').textContent =
    `${innerWidth}×${innerHeight} @${Math.round(devicePixelRatio * 10) / 10}x`;

  // A escada tem tempo próprio: começa com o cursor e não espera o texto, nem é esperada. A
  // página já está pronta para uso quando o último nível acende.
  acender(escada);

  const roteiro = createTimeline({
    playbackRate: VELOCIDADE,
    onComplete: () => terminar(),
  });
  const limpar = () => {
    roteiro.revert();
    letras.revert();
  };
  const terminar = () => {
    limpar();
    aoTerminar();
  };
  const estado = (id: string, valor: 'rodando' | 'pronto', quando: number) =>
    roteiro.call(() => (linha(id).dataset.estado = valor), quando);

  // autoteste
  estado('sistema', 'pronto', 200);
  estado('local', 'pronto', 260);
  estado('video', 'rodando', 350);
  estado('video', 'pronto', 410);
  estado('memoria', 'rodando', 440);
  const contagem = { ano: 2016, descido: 0 };
  const ano = achar('[data-ano]');
  roteiro.add(
    contagem,
    {
      ano: new Date().getFullYear(),
      duration: 250,
      ease: 'linear',
      onUpdate: () => (ano.textContent = String(Math.round(contagem.ano))),
    },
    440,
  );
  estado('memoria', 'pronto', 700);
  estado('pular', 'pronto', 600);

  // níveis: a régua anda um pedaço a cada linha impressa, e o contador para na fundura dela
  const metros = achar('[data-metros]');
  const barra = achar('[data-barra]');
  const medir = () => {
    metros.textContent = formatarProfundidade(
      metrosNoNivel(metrosDosNiveis, contagem.descido * NIVEIS - 1),
      idioma,
    );
    barra.style.scale = `${contagem.descido.toFixed(3)} 1`;
  };
  medir();
  estado('profundidade', 'pronto', 750);
  NIVEL_EM.forEach((quando, i) => {
    estado(`nivel-${i}`, 'rodando', quando);
    roteiro.add(
      contagem,
      { descido: (i + 1) / NIVEIS, duration: 150, ease: 'out(3)', onUpdate: medir },
      quando,
    );
    estado(`nivel-${i}`, 'pronto', quando + 70);
  });

  estado('canal', 'rodando', CANAL_EM);
  estado('canal', 'pronto', CANAL_PRONTO_EM);

  // limpa a tela e entrega
  const onda = stagger(ONDA_DURA / letras.chars.length);
  const certas = letras.chars.map((el) => el.textContent);
  roteiro
    .call(() => {
      html.dataset.boot = 'titulo';
      travarLarguras(letras.chars, certas);
    }, LIMPA_EM)
    .set(titulo, { opacity: 1 }, TITULO_EM)
    .add(letras.chars, { opacity: [0, 1], duration: 1, delay: onda }, TITULO_EM)
    .add(
      letras.chars,
      {
        textContent: scrambleText({
          chars: (el) => sorteio((el as HTMLElement).textContent),
          duration: LETRA_DURA,
          settleRate: 25,
        }),
        delay: onda,
      },
      TITULO_EM,
    )
    .add(
      raiz.querySelectorAll('[data-entra]'),
      { opacity: [0, 1], y: [8, 0], duration: 350, delay: stagger(60), ease: 'out(3)' },
      TITULO_EM + 210,
    );

  return {
    // Desfaz direto. `complete()` reaplicaria o começo dos trechos que ainda não tocaram, e o
    // texto terminaria invisível. A escada segue acendendo no tempo dela.
    pular: terminar,
    desfazer() {
      aprontar(escada);
      limpar();
    },
  };
}
