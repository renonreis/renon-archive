'use client';

import { useRef } from 'react';
import { Placa } from '@/componentes/Placa';
import { Rotulo } from '@/componentes/Prompt';
import { Rico } from '@/componentes/Rico';
import { useConteudo } from '@/content/contexto';
import type { Registro } from '@/content/tipos';
import {
  ALTURA,
  anguloDoNivel,
  CORRIMAO,
  NIVEIS,
  PATAMAR,
  polar,
  RAIO_ESCADA,
  RAIO_EXTERNO,
} from '@/lib/escada/geometria';
import { ENTRADA, nivelNoProgresso, PARADAS, progressoDoNivel, SAIDA } from '@/lib/escada/percurso';
import {
  ALTURA_PORTA,
  ENTREABERTA,
  GIRO_PORTAS,
  MEIA_PORTA,
  montarPortas,
  portasDoNivel,
  RAIO_PORTA,
  type Portas,
} from '@/lib/escada/portas';
import { medirNiveis, metrosNoNivel } from '@/lib/escada/profundidade';
import { useEscada } from '@/lib/escada/useEscada';
import { clamp, suave } from '@/lib/matematica';
import { movimentoReduzido } from '@/lib/navegador';
import { progressoDaDescida } from '@/lib/rolagem';
import { useAbrir } from '@/projetos/useAbrir';
import { site, useSite } from '@/store/site';
import { Indice } from './Indice';
import { apontar, Painel } from './Painel';
import { Regua } from './Regua';

/** Borda direita do painel: é para lá que a seta do modo dev aponta. */
const SETA_X = 556;
/** Ritmo de quem atravessa a porta: ~600 ms, e dá pra desistir no meio sem tranco. */
const PASSADA = 9;
/** Lado do link invisível de cada porta, antes de esticar até ela. */
const ALVO = 100;

export function Descida() {
  const { idioma, niveis, registros, textos } = useConteudo();
  const t = textos.descida;
  const abrir = useAbrir();
  const palco = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const placas = useRef<(HTMLDivElement | null)[]>([]);
  const alvos = useRef<Partial<Record<string, HTMLAnchorElement | null>>>({});
  const parada = useSite((s) => s.parada);
  /** Onde um texto está em relação à parada atual. Sem lado = é ele que aparece. */
  const lado = (i: number) => (i === parada ? undefined : i < parada ? 'antes' : 'depois');
  // Estado da câmera entre quadros. null = primeiro quadro, sem suavizar.
  const camera = useRef<{ p: number; nivel: number; abertura: number; fim: number } | null>(null);
  /** Quanto a câmera já entrou na porta de um projeto, de 0 a 1, e a que velocidade. */
  const entrada = useRef({ quanto: 0, velocidade: 0 });
  const passagem = useRef<Registro | null>(null);
  const portas = useRef<Portas[] | null>(null);
  const metrosDosNiveis = useRef<number[] | null>(null);

  useEscada(canvas, { margem: 64, transicao: 90 }, (vista, agora, dt) => {
    const { largura, altura, estreito } = vista.tamanho;
    const parado = movimentoReduzido();
    const { projeto, caminho, porta: sobAMira } = site.ler();
    const e = entrada.current;
    if (projeto && projeto !== passagem.current?.id)
      passagem.current = registros.find((r) => r.id === projeto)!;
    // projeto aberto, ou ainda saindo dele: a câmera fica no nível dele, esteja a página onde for
    const daSala = projeto || e.quanto > 0.25 ? passagem.current : null;

    const ondeEm = (p: number) => ({
      p,
      nivel: nivelNoProgresso(p),
      abertura: 1 - suave(0, ENTRADA, p),
      fim: suave(SAIDA, 1, p),
    });
    const pagina = ondeEm(progressoDaDescida());
    const alvo = daSala ? ondeEm(progressoDoNivel(daSala.nivel)) : pagina;
    const c = (camera.current ??= { ...alvo });
    const semCaminho = parado || (projeto !== null && caminho === 'direto');
    const k = semCaminho ? 1 : 1 - Math.exp(-dt * 7);
    c.p += (alvo.p - c.p) * k;
    c.nivel += (alvo.nivel - c.nivel) * k;
    c.abertura += (alvo.abertura - c.abertura) * k;
    c.fim += (alvo.fim - c.fim) * k;
    const fora = Math.max(c.abertura, c.fim);

    // Vindo do índice, a porta só começa a chegar perto quando o nível dela está em cena.
    const naPorta = daSala && Math.abs(c.nivel - daSala.nivel) < 0.5 && fora < 0.35;
    const ate = projeto && (naPorta || e.quanto > 0.25) ? 1 : 0;
    if (semCaminho) {
      e.quanto = ate;
      e.velocidade = 0;
    } else {
      const desvio = e.quanto - ate;
      const impulso = e.velocidade + PASSADA * desvio;
      const decai = Math.exp(-PASSADA * dt);
      e.quanto = ate + (desvio + impulso * dt) * decai;
      e.velocidade = (e.velocidade - PASSADA * impulso * dt) * decai;
    }
    palco.current?.toggleAttribute('data-atravessando', projeto !== null || e.quanto > 0.3);

    // Só as empresas com projetos têm portas. Entre uma com e uma sem, a câmera gira no caminho.
    const temPortas = (i: number) => (portasDoNivel(niveis[i]).length ? 1 : 0);
    const acima = Math.min(NIVEIS - 2, Math.floor(c.nivel));
    const virada = temPortas(acima) + (temPortas(acima + 1) - temPortas(acima)) * (c.nivel - acima);
    const porta = daSala?.id ?? sobAMira;
    portas.current ??= niveis.flatMap((nivel, i) => {
      const nomes = portasDoNivel(nivel).map((p) => p.nome);
      return nomes.length ? montarPortas(i, nomes) : [];
    });
    for (const conjunto of portas.current) {
      const longe = Math.abs(conjunto.nivel - c.nivel);
      conjunto.presenca = (1 - suave(0.1, 0.6, longe)) * (1 - fora);
      const apontada = portasDoNivel(niveis[conjunto.nivel]).findIndex((p) => p.id === porta);
      conjunto.abertas.forEach((aberta, i) => {
        // chega fechada, e abre quando a câmera para
        const repouso = longe < 0.2 && fora < 0.2 ? ENTREABERTA : 0;
        const vao = apontada < 0 ? repouso : Number(i === apontada);
        conjunto.abertas[i] = aberta + (vao - aberta) * k;
      });
    }

    // Abertura olhando de cima; níveis levemente de cima; encerramento de baixo.
    const inclinacao = 0.3 * (1 - c.abertura - c.fim) + 0.95 * c.abertura - 0.7 * c.fim;
    const escala = estreito
      ? Math.min((largura * 0.84) / (2 * RAIO_EXTERNO), (altura * 0.3) / ALTURA)
      : Math.min((altura * 0.44) / ALTURA, (largura * 0.46) / (2 * RAIO_EXTERNO));
    const cam = vista.camera;
    cam.distancia = 45;
    cam.yAlvo = -c.nivel * ALTURA - 1.4 - 3 * c.abertura + 3 * c.fim;
    cam.yOlho = cam.yAlvo + cam.distancia * Math.tan(inclinacao);
    cam.foco = escala * cam.distancia;
    // Janela média: a escada chega para o lado e deixa o painel respirar.
    const aperto = estreito ? 0 : Math.max(0, 1280 - largura) / 2;
    // As portas passam da escada, à direita: ela abre espaço pra elas.
    const espaco = estreito ? -52 : Math.max(0, 60 - aperto);
    cam.cx = largura / 2 + (aperto + virada * espaco) * (1 - fora);
    cam.cy = altura * (estreito ? 0.32 : 0.5);
    // Desliza de lado para abrir espaço ao texto: escada à direita no topo, à esquerda no fim.
    const lado = estreito ? 0 : (largura * 0.2) / escala;
    // No fim, em janela média, vai mais longe: o índice ocupa meia tela.
    const folga = estreito ? 0 : 1 + clamp((1440 - largura) / 260, 0, 1.1) * 0.6;
    cam.lateral = lado * (c.fim * folga - c.abertura);
    cam.giro =
      Math.PI / 2 -
      PATAMAR / 2 +
      (c.p - 0.5) * 0.7 +
      virada * GIRO_PORTAS +
      // com portas em cena o balanço é menor: elas não podem sair de vista
      (parado ? 0 : (0.22 - 0.14 * virada) * Math.sin(agora * 0.00018));

    const agoraEm =
      pagina.abertura > 0.5
        ? -1
        : pagina.fim > 0.5
          ? NIVEIS
          : clamp(Math.round(pagina.nivel), 0, NIVEIS - 1);
    const metros = metrosNoNivel((metrosDosNiveis.current ??= medirNiveis(niveis)), c.nivel);
    const atual = site.ler();
    if (atual.parada !== agoraEm) site.definir({ parada: agoraEm });
    if (atual.profundidade !== metros)
      site.definir({ profundidade: metros, descido: c.nivel / (NIVEIS - 1) });

    if (daSala && e.quanto > 0.001) {
      const { angulos } = portas.current.find((conjunto) => conjunto.nivel === daSala.nivel)!;
      const i = portasDoNivel(niveis[daSala.nivel]).findIndex((p) => p.id === daSala.id);
      const meio = polar(RAIO_PORTA, angulos[i], ALTURA_PORTA / 2 - daSala.nivel * ALTURA);
      vista.aproximar(meio, ALTURA_PORTA, e.quanto);
    }

    // com a sala por cima não há o que desenhar
    if (projeto && e.quanto > 0.998) return;
    vista.desenhar({
      dev: site.ler().dev,
      nivel: c.nivel,
      nivelCor: c.nivel + (NIVEIS + 2 - c.nivel) * fora,
      intensidade: 1 - fora,
      portas: portas.current,
      rascunho: {
        tempo: parado ? 0 : agora,
        setaX: SETA_X,
        rotulos: niveis.map((n) => textos.siglaDoNivel + n.n),
        idioma,
        textos: { aqui: t.aqui, degraus: t.degraus },
      },
    });

    placas.current.forEach((placa, i) => {
      if (!placa) return;
      const onde = vista.localizar(
        polar(RAIO_ESCADA + 0.3, anguloDoNivel(i), -i * ALTURA + CORRIMAO + 0.5),
      );
      const perto = clamp(1.8 - Math.abs(i - c.nivel), 0, 1);
      const borda = clamp(Math.min(onde.y - 64, altura - 64 - onde.y) / 90, 0, 1);
      const frente = onde.z > -1 ? 1 : 0.3;
      // onde há portas, os nomes delas tomam o lugar da placa
      const livre = 1 - (portas.current?.find((conjunto) => conjunto.nivel === i)?.presenca ?? 0);
      const opacidade = onde.profundidade < 3 ? 0 : perto * frente * borda * livre;
      placa.style.opacity = opacidade.toFixed(2);
      placa.style.translate = `${(onde.x + 14).toFixed(1)}px calc(${onde.y.toFixed(1)}px - 50%)`;
    });

    // O link de cada porta acompanha o desenho dela, sem passar por cima do da vizinha.
    for (const { nivel, angulos, presenca } of portas.current) {
      const y = -nivel * ALTURA;
      const ativas = presenca > 0.6 && !projeto && e.quanto < 0.1;
      const caixas = angulos.map((a) => {
        const cantos = [a - MEIA_PORTA, a + MEIA_PORTA].flatMap((lado) => [
          vista.localizar(polar(RAIO_PORTA, lado, y)),
          vista.localizar(polar(RAIO_PORTA, lado, y + ALTURA_PORTA)),
        ]);
        const xs = cantos.map((canto) => canto.x);
        const ys = cantos.map((canto) => canto.y);
        const [esquerda, direita] = [Math.min(...xs), Math.max(...xs)];
        return {
          x: (esquerda + direita) / 2,
          meia: Math.max((direita - esquerda) / 2 + 8, 22),
          topo: Math.min(...ys) - 26,
          base: Math.max(...ys) + 8,
        };
      });
      portasDoNivel(niveis[nivel]).forEach(({ id }, i) => {
        const el = alvos.current[id];
        if (!el) return;
        el.style.visibility = ativas ? 'visible' : 'hidden';
        if (!ativas) return;
        const { x, topo, base } = caixas[i];
        const vizinhas = caixas.filter((_, j) => j !== i).map((outra) => Math.abs(outra.x - x) / 2);
        const meia = Math.min(caixas[i].meia, ...vizinhas);
        el.style.transform = `translate(${(x - meia).toFixed(1)}px, ${topo.toFixed(1)}px) scale(${((2 * meia) / ALVO).toFixed(3)}, ${((base - topo) / ALVO).toFixed(3)})`;
      });
    }
  });

  return (
    <section
      id="descida"
      aria-label={t.regiao}
      className="relative"
      style={{ height: `${PARADAS * 100}svh` }}
    >
      {/* Versão em texto. Cada item fica na altura em que a câmera para no nível,
          então `#nivel-03` funciona como âncora comum e como encaixe no toque. Vem antes do palco:
          quem chega pela âncora e aperta Tab cai no painel daquele nível. */}
      <ol className="niveis-em-texto">
        {niveis.map((nivel, i) => (
          <li
            key={nivel.n}
            id={`nivel-${nivel.n}`}
            className="parada"
            style={{ top: `calc(${progressoDoNivel(i)} * (100% - 100svh))` }}
          >
            {t.nivel} {nivel.n}, {nivel.area}: {nivel.nome}, {nivel.inicio} → {nivel.fim}.{' '}
            {nivel.texto}
            {nivel.projetos &&
              ` ${nivel.projetosRotulo}: ${nivel.projetos.map((projeto) => projeto.nome).join(', ')}.`}
          </li>
        ))}
      </ol>
      {/* O índice dos projetos, no fim. Antes do palco pelo mesmo motivo da lista. */}
      <span id="registros" className="parada absolute top-[calc(100%-100svh)]" />
      <div
        ref={palco}
        data-palco={PARADAS}
        className="palco-da-escada sticky top-0 h-svh overflow-hidden"
      >
        <canvas ref={canvas} aria-hidden className="absolute inset-0 size-full" />
        {/* As portas do desenho, clicáveis. Teclado e leitor de tela usam a lista do painel. */}
        <div aria-hidden className="absolute inset-0" onPointerLeave={apontar(null)}>
          {niveis.flatMap(portasDoNivel).map(({ id }) => (
            <a
              key={id}
              ref={(el) => {
                alvos.current[id] = el;
              }}
              {...abrir(id)}
              data-porta={id}
              tabIndex={-1}
              onPointerMove={(e) => e.pointerType === 'mouse' && apontar(id)()}
              onPointerLeave={apontar(null)}
              style={{ width: ALVO, height: ALVO }}
              className="invisible absolute top-0 left-0 origin-top-left active:opacity-100"
            />
          ))}
        </div>
        <div className="pointer-events-none absolute inset-0">
          <div className="veu" />
          <div aria-hidden className="absolute inset-0 hidden md:block">
            {niveis.map((nivel, i) => (
              <Placa
                key={nivel.n}
                ref={(el) => {
                  placas.current[i] = el;
                }}
                prefixo={`${t.nivel} `}
                n={nivel.n}
                etiqueta={nivel.etiqueta}
                acesa={parada === i}
              />
            ))}
          </div>

          <div
            data-lado={lado(-1)}
            className="quadro absolute inset-x-margem bottom-24 md:right-auto md:bottom-[120px] md:w-[min(760px,60vw)]"
          >
            <Rotulo className="mb-5">{t.rotulo}</Rotulo>
            <h2 className="titulo-grande">
              <Rico>{t.titulo}</Rico>
            </h2>
            <p className="mt-5.5 max-w-[460px] text-corpo text-apoio">{t.texto}</p>
          </div>

          <Painel lado={lado} />

          <div className="absolute inset-x-margem bottom-24 md:top-1/2 md:right-[140px] md:bottom-auto md:left-auto md:w-[520px] md:-translate-y-1/2 lg:right-[200px]">
            <div data-lado={lado(NIVEIS)} className="quadro">
              <div className="absolute -inset-x-20 -inset-y-15 -z-1 hidden bg-[radial-gradient(closest-side,rgb(13_15_16/0.85),transparent)] md:block" />
              <Indice />
            </div>
          </div>

          <Regua />
        </div>
      </div>
      <span aria-hidden className="parada absolute top-0" />
    </section>
  );
}
