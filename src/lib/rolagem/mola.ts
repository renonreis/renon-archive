/** Aproximação do tempo: ~0,8 s para uma tela, sem passar do ponto. */
const RIGIDEZ = 8;

/**
 * Rola até um ponto com uma mola criticamente amortecida. Mudar o alvo no meio do
 * caminho conserva a velocidade, então dois gestos seguidos viram um movimento só.
 *
 * `aoMover` roda no mesmo quadro; o evento `scroll` só chegaria no seguinte.
 */
export function criarMola(aoMover: () => void, aoParar: () => void) {
  let y = 0;
  let velocidade = 0;
  let alvo = 0;
  let quadro = 0;
  let anterior = 0;

  const parar = () => {
    cancelAnimationFrame(quadro);
    quadro = 0;
    velocidade = 0;
    aoParar();
  };

  const passo = (agora: number) => {
    // Alguém mais rolou a página (barra de rolagem, busca do navegador): larga.
    if (Math.abs(scrollY - y) > 4) return parar();
    const dt = Math.min(0.05, Math.max(0, agora - anterior) / 1000);
    anterior = agora;
    const desvio = y - alvo;
    const c = velocidade + RIGIDEZ * desvio;
    const decai = Math.exp(-RIGIDEZ * dt);
    y = alvo + (desvio + c * dt) * decai;
    velocidade = (velocidade - RIGIDEZ * c * dt) * decai;

    if (Math.abs(y - alvo) < 0.5 && Math.abs(velocidade) < 20) {
      scrollTo({ top: alvo, behavior: 'instant' });
      aoMover();
      return parar();
    }
    scrollTo({ top: y, behavior: 'instant' });
    aoMover();
    quadro = requestAnimationFrame(passo);
  };

  return {
    irPara(novo: number) {
      alvo = novo;
      if (quadro) return;
      y = scrollY;
      anterior = performance.now();
      quadro = requestAnimationFrame(passo);
    },
  };
}
