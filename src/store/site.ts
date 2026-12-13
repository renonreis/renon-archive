import { create } from 'zustand';
import type { IdRegistro } from '@/content/tipos';
import type { Clima } from '@/lib/clima';
import { CASCATA, type Cascata } from '@/lib/escada/luzes';

/** Estado que mais de uma cena lê. Valores por quadro (câmera, rolagem) não passam por aqui. */
interface Site {
  /** Quantas vezes o /reboot foi pedido: cada uma toca a abertura de novo. */
  boots: number;
  /** Tempos da escada do boot. Quem mexe neles no modo dev os vê valer também no /reboot. */
  cascata: Cascata;
  dev: boolean;
  /** A tela de fim de jogo do /jogando está por cima do site. */
  wasted: boolean;
  /** Índice da cena em tela (0 = boot … 6 = canal). */
  cena: number;
  /** Parada da descida: −1 abertura, 0–3 níveis, 4 encerramento. */
  parada: number;
  /**
   * Metros abaixo do topo (um por dia até hoje) e a fração da escada já descida, de 0 a 1.
   * Mudam a cada passo da rolagem: assine, não renderize.
   */
  profundidade: number;
  descido: number;
  /** Projeto apontado, no painel ou na própria porta: é ela que abre na escada. */
  porta: string | null;
  /** Projeto aberto por cima da escada. Só `projetos/rota.ts` muda, junto com o endereço. */
  projeto: IdRegistro | null;
  /**
   * Como a câmera chega nele: `perto`, pela porta do nível em tela; `longe`, passando antes
   * pelo nível dele; `direto`, sem caminho (link, comando, ou vindo de outro projeto).
   */
  caminho: 'perto' | 'longe' | 'direto';
  comandos: boolean;
  /** Tecnologia sob o mouse ou foco, e a que ficou fixada. */
  tecFoco: string | null;
  tecFixa: string | null;
  /** Opção escolhida no terminal do canal (índice). */
  opcaoCanal: number | null;
  /** O âmbar do canal alcançou a barra de baixo, e a de cima? */
  ambarEmbaixo: boolean;
  ambarEmCima: boolean;
  clima: Clima | 'sem-sinal' | null;
}

export const useSite = create<Site>(() => ({
  boots: 0,
  cascata: CASCATA,
  dev: false,
  wasted: false,
  cena: 0,
  parada: -1,
  profundidade: 0,
  descido: 0,
  porta: null,
  projeto: null,
  caminho: 'direto',
  comandos: false,
  tecFoco: null,
  tecFixa: null,
  opcaoCanal: null,
  ambarEmbaixo: false,
  ambarEmCima: false,
  clima: null,
}));

const { setState: definir, getState: ler } = useSite;

export const site = {
  ler,
  definir,
  alternarDev: (dev = !ler().dev) => definir({ dev }),
  fixarTecnologia: (nome: string | null) =>
    definir((s) => ({ tecFixa: s.tecFixa === nome ? null : nome })),
};
