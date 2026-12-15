import { clamp } from '../matematica';
import { movimentoReduzido } from '../navegador';
import { criarGesto } from './gesto';
import { criarMola } from './mola';
import { espacoLivre, maisProxima, vizinha, type Parada } from './paradas';

/*
 * A página inteira anda de parada em parada, e toda rolagem passa por aqui.
 *
 * Mouse e trackpad: cada gesto leva à próxima parada, com uma mola.
 * Toque: o encaixe é do navegador (`scroll-snap`, em globals.css), nas mesmas paradas.
 * Movimento reduzido: rolagem comum; atalhos e links pulam direto.
 */

/** Âncoras das sete cenas, na ordem da página. */
export const CENAS = [
  'boot',
  'descida',
  'anexos',
  'bordo',
  'inventario',
  'operador',
  'canal',
] as const;

export const DESCIDA = CENAS.indexOf('descida');
export const ANEXOS = CENAS.indexOf('anexos');
export const BORDO = CENAS.indexOf('bordo');
export const INVENTARIO = CENAS.indexOf('inventario');
export const OPERADOR = CENAS.indexOf('operador');
export const CANAL = CENAS.indexOf('canal');

/** A barra de baixo e a margem escondem até isto: cena só um pouco mais alta ainda cabe. */
const SOBRA = 32;
/** No toque a folga é maior: a barra do navegador aparece e some, e muda a altura da tela. */
const SOBRA_TOQUE = 100;

const cena = (i: number) => document.getElementById(CENAS[i]);
const topoDe = (el: Element) => el.getBoundingClientRect().top + scrollY;
const limite = () => document.documentElement.scrollHeight - innerHeight;
/** Mouse ou trackpad, sem pedido de menos movimento. */
const comMola = () => matchMedia('(pointer: fine)').matches && !movimentoReduzido();

let destino: number | null = null;
/** Onde a página está, ou vai estar quando a rolagem em curso terminar. */
const posicao = () => destino ?? scrollY;
const soltar = () => {
  destino = null;
};
let aoMover = () => {};
const mola = typeof window === 'undefined' ? null : criarMola(() => aoMover(), soltar);

function rolar(top: number) {
  const alvo = clamp(top, 0, limite());
  if (comMola()) {
    destino = alvo;
    mola?.irPara(alvo);
  } else if (movimentoReduzido()) {
    scrollTo({ top: alvo, behavior: 'instant' });
  } else {
    destino = alvo;
    scrollTo({ top: alvo, behavior: 'smooth' });
  }
}

/* ---------- trilhos: cena alta com um palco fixo dentro ---------- */

/** Em janela pequena o palco deixa de ser fixo, e a cena vira uma seção comum. */
function medirTrilho(i: number) {
  const trilho = cena(i);
  const palco = trilho?.querySelector<HTMLElement>('[data-palco]');
  if (!trilho || !palco || getComputedStyle(palco).position !== 'sticky') return null;
  return {
    topo: topoDe(trilho),
    curso: trilho.offsetHeight - palco.offsetHeight,
    passos: Number(palco.dataset.palco),
  };
}

const progresso = (i: number, y: number) => {
  const t = medirTrilho(i);
  return t && clamp((y - t.topo) / t.curso, 0, 1);
};

export const progressoDaDescida = () => progresso(DESCIDA, scrollY) ?? 0;

/**
 * Em que passo do trilho a página está, ou vai estar quando a rolagem em curso terminar.
 * null quando a cena não prende na tela (janela pequena): aí ela é uma seção comum.
 */
export function passoNoTrilho(i: number) {
  const t = medirTrilho(i);
  if (!t) return null;
  return Math.round(clamp((posicao() - t.topo) / t.curso, 0, 1) * (t.passos - 1));
}

/** Leva a página a um passo do trilho. Devolve false se a cena não for trilho agora. */
export function irParaPasso(i: number, passo: number, direto = false) {
  const t = medirTrilho(i);
  if (!t) return false;
  const y = t.topo + (passo / (t.passos - 1)) * t.curso;
  if (!direto) rolar(y);
  else {
    soltar();
    scrollTo({ top: y, behavior: 'instant' });
    aoMover();
  }
  return true;
}

/** Leva a escada até um nível. Um depois do último é o fim dela, com o índice dos projetos. */
export function irParaNivel(nivel: number, direto = false) {
  const t = medirTrilho(DESCIDA);
  if (!t) return;
  const y = t.topo + ((nivel + 1) / (t.passos - 1)) * t.curso;
  if (!direto) return rolar(y);
  soltar();
  scrollTo({ top: y, behavior: 'instant' });
  aoMover();
}

/* ---------- paradas ---------- */

function medirParadas(): Parada[] {
  const fim = limite();
  return CENAS.flatMap((_, i) => {
    const t = medirTrilho(i);
    if (t)
      return Array.from({ length: t.passos }, (_, k) => {
        const y = t.topo + (k / (t.passos - 1)) * t.curso;
        return { topo: y, base: y };
      });
    const el = cena(i);
    if (!el) return [];
    const topo = Math.min(topoDe(el), fim);
    const excesso = el.offsetHeight - innerHeight;
    return [{ topo, base: excesso > SOBRA ? Math.min(topo + excesso, fim) : topo }];
  });
}

/** Anda uma parada. Numa cena mais alta que a janela, anda dentro dela primeiro. */
export function andar(direcao: 1 | -1) {
  const paradas = medirParadas();
  const y = posicao();
  const livre = espacoLivre(paradas, y, direcao);
  const alvo = livre
    ? y + direcao * Math.min(livre, innerHeight * 0.8)
    : vizinha(paradas, y, direcao);
  if (alvo !== null) rolar(alvo);
}

export function irParaCena(i: number) {
  const alvo = cena(clamp(i, 0, CENAS.length - 1));
  if (alvo) rolar(i === 0 ? 0 : topoDe(alvo));
}

/** A última cena cujo topo já passou de 45% da tela. */
export function cenaEmTela() {
  const linha = innerHeight * 0.45;
  return Math.max(
    0,
    CENAS.findLastIndex((_, i) => (cena(i)?.getBoundingClientRect().top ?? Infinity) <= linha),
  );
}

/* ---------- projeto aberto: a página embaixo não anda ---------- */

const trancada = () => document.documentElement.dataset.projeto !== undefined;
const rolaPorDentro = (el?: Element | null) => !!el && el.scrollHeight > el.clientHeight;

/** Com um projeto aberto, as teclas de rolagem andam no texto dele. */
function rolarProjeto(e: KeyboardEvent, direcao?: 1 | -1) {
  if (!direcao && e.key !== 'Home' && e.key !== 'End') return;
  e.preventDefault();
  const texto = document.querySelector('.projeto [data-rola]:not([hidden])');
  if (!texto || !rolaPorDentro(texto)) return;
  const passo = e.key.startsWith('Arrow') ? 60 : texto.clientHeight * 0.8;
  const top = direcao
    ? texto.scrollTop + direcao * passo
    : e.key === 'Home'
      ? 0
      : texto.scrollHeight;
  texto.scrollTo({ top, behavior: movimentoReduzido() ? 'instant' : 'smooth' });
}

/* ---------- entrada do usuário ---------- */

const TECLAS: Record<string, 1 | -1> = {
  ArrowDown: 1,
  PageDown: 1,
  ArrowUp: -1,
  PageUp: -1,
};

/** Liga a rolagem por paradas. `medir` roda a cada movimento. Devolve a função que desliga. */
export function ligarRolagem(medir: () => void) {
  aoMover = medir;
  addEventListener('scroll', medir, { passive: true });
  addEventListener('resize', medir);
  const controle = new AbortController();
  const opcoes = { signal: controle.signal };
  const gesto = criarGesto();
  /** O gesto atual começou dentro de uma cena alta, com espaço para rolar. */
  let solto = false;
  let parada = 0;

  const encaixar = (instantaneo = false) => {
    if (destino !== null || !comMola()) return;
    const paradas = medirParadas();
    parada = maisProxima(paradas, scrollY);
    const { topo, base } = paradas[parada];
    const alvo = clamp(scrollY, topo, base);
    if (Math.abs(alvo - scrollY) < 1) return;
    if (instantaneo) scrollTo({ top: alvo, behavior: 'instant' });
    else rolar(alvo);
  };

  addEventListener(
    'wheel',
    (e) => {
      if (e.ctrlKey) return;
      const dentro = (e.target as Element).closest('[data-rola]');
      if (trancada() && !rolaPorDentro(dentro)) return e.preventDefault();
      if (dentro || Math.abs(e.deltaX) > Math.abs(e.deltaY) || !comMola()) return;
      const unidade = [1, 16, innerHeight][e.deltaMode];
      const direcao = gesto(e.deltaY * unidade, e.timeStamp);
      // durante o boot, o primeiro gesto só pula a abertura
      if (document.documentElement.dataset.boot) return e.preventDefault();

      if (direcao) {
        solto = destino === null && espacoLivre(medirParadas(), scrollY, direcao) > 0;
        if (!solto) andar(direcao);
      }
      if (!solto) return e.preventDefault();
      const sentido = e.deltaY > 0 ? 1 : -1;
      const resta = espacoLivre(medirParadas(), scrollY, sentido);
      if (resta > Math.abs(e.deltaY * unidade)) return; // rolagem nativa
      e.preventDefault();
      scrollTo({ top: scrollY + sentido * resta, behavior: 'instant' });
    },
    { ...opcoes, passive: false, capture: true },
  );

  addEventListener(
    'keydown',
    (e) => {
      if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey) return;
      const alvo = e.target as HTMLElement;
      if (alvo.closest('input, textarea, select, [role=tablist]')) return;
      const espaco = e.key === ' ' && !alvo.closest('button, a, [role=button]');
      const direcao = espaco ? (e.shiftKey ? -1 : 1) : TECLAS[e.key];
      if (trancada()) return rolarProjeto(e, direcao);
      if (!comMola()) return;
      if (direcao) {
        e.preventDefault();
        andar(direcao);
      } else if (e.key === 'Home' || e.key === 'End') {
        e.preventDefault();
        rolar(e.key === 'Home' ? 0 : limite());
      }
    },
    opcoes,
  );

  // Âncoras: o navegador cuida de foco, histórico e :target; a mola cuida do caminho.
  addEventListener(
    'click',
    (e) => {
      const link = (e.target as Element).closest<HTMLAnchorElement>('a[href^="#"]');
      if (!link || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey) return;
      if (!comMola()) return;
      e.preventDefault();
      const origem = scrollY;
      location.hash = link.hash;
      const paradas = medirParadas();
      const { topo, base } = paradas[maisProxima(paradas, scrollY)];
      const alvo = clamp(scrollY, topo, base);
      scrollTo({ top: origem, behavior: 'instant' });
      rolar(alvo);
    },
    opcoes,
  );

  // Barra de rolagem, Tab, busca do navegador: ao parar, encaixa na parada mais próxima.
  addEventListener(
    'scrollend',
    () => {
      if (!comMola()) soltar();
      encaixar();
    },
    opcoes,
  );
  addEventListener('touchstart', soltar, { ...opcoes, passive: true });

  // As paradas medem em alturas de janela: ao redimensionar, continua na mesma.
  addEventListener(
    'resize',
    () => {
      if (destino !== null || !comMola()) return;
      const alvo = medirParadas()[parada];
      if (alvo) scrollTo({ top: clamp(scrollY, alvo.topo, alvo.base), behavior: 'instant' });
    },
    opcoes,
  );

  // O toque encaixa por CSS, que só sabe se a cena passa da tela por este atributo.
  const alturas = new ResizeObserver((cenas) => {
    for (const { target } of cenas)
      target.toggleAttribute(
        'data-alta',
        (target as HTMLElement).offsetHeight - innerHeight > SOBRA_TOQUE,
      );
  });
  CENAS.forEach((_, i) => {
    const el = cena(i);
    if (el) alturas.observe(el);
  });

  encaixar(true);
  return () => {
    aoMover = () => {};
    removeEventListener('scroll', medir);
    removeEventListener('resize', medir);
    controle.abort();
    alturas.disconnect();
  };
}
