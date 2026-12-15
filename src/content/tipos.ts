import type { Cascata } from '@/lib/escada/luzes';

/**
 * Contrato do conteúdo. Cada idioma é um objeto `Conteudo` completo:
 * se faltar uma frase na tradução, o TypeScript acusa.
 *
 * Marcação aceita nos textos marcados como `Rico`:
 *   *âmbar itálico*   **destaque**
 */
export type Rico = string;

export type Metrica = readonly [valor: string, rotulo: string];

export type IdRegistro = 'sicredi' | 'printi' | 'scaleops' | 'dsaas' | 'contabilizei';

/** Um trabalho feito dentro de uma empresa. Na escada, é uma porta do patamar. */
export interface Projeto {
  id: IdRegistro;
  nome: string;
  anos?: string;
  resumo: string;
}

interface NivelBase {
  n: string;
  area: string;
  /** A empresa. */
  nome: string;
  ano: string;
  etiqueta: string;
  /** `MM.AAAA`. É daqui que sai a profundidade do nível: um metro por dia até hoje. */
  inicio: string;
  fim: string;
  titulo: Rico;
  texto: string;
}

/** Empresa que trabalha pra clientes mostra os projetos; a de produto próprio, os números. */
export type Nivel = NivelBase &
  (
    | {
        /** Do mais novo pro mais antigo, até três: é o que cabe no patamar. */
        projetos: readonly Projeto[];
        projetosRotulo: string;
        papel: string;
      }
    | {
        projetos?: undefined;
        metricas: readonly Metrica[];
        /** Para onde o link do painel leva. `porta`: o nome escrito em cima dela, na escada. */
        destino: { projeto: IdRegistro; porta: string } | { bordo: string };
      }
  );

/* ---------- pranchas ---------- */

export type PontoXY = readonly [x: number, y: number];
export type Caixa = readonly [x: number, y: number, largura: number, altura: number];

export interface No {
  id: string;
  titulo: string;
  /** Título curto para a versão em pé. */
  tituloCurto?: string;
  linhas: readonly { texto: string; forte?: boolean }[];
  linhasEmPe?: No['linhas'];
  estilo?: 'ambar' | 'duplo' | 'tracejado';
  nota?: string;
}

export interface Aresta {
  /** Pontos da linha, ou um caminho SVG pronto. */
  caminho: readonly PontoXY[] | string;
  ambar?: boolean;
}

export type Cota =
  | { eixo: 'v'; em: readonly [x: number, y1: number, y2: number]; texto: string; sub?: string }
  | { eixo: 'h'; em: readonly [x1: number, x2: number, y: number]; texto: string };

export interface Planta {
  largura: number;
  altura: number;
  usuario?: PontoXY;
  nos: Readonly<Record<string, Caixa>>;
  encaixe?: Caixa;
  arestas: readonly Aresta[];
  cotas: readonly Cota[];
}

export interface PranchaSpec {
  usuario?: { rotulo: string; sub: string };
  encaixe?: string;
  nos: readonly No[];
  /** Mesmo conteúdo, duas disposições: deitada (desktop) e em pé (celular). */
  deitada: Planta;
  emPe: Planta;
}

export interface Registro {
  id: IdRegistro;
  n: string;
  nome: string;
  anos: string;
  /** A linha do índice, no fim da escada. */
  resumo: string;
  /** Índice do nível correspondente na escada. */
  nivel: number;
  folha: string;
  meta: string;
  titulo: Rico;
  problema: Rico;
  acao: Rico;
  resultado: Rico;
  metricas: readonly Metrica[];
  prancha: PranchaSpec;
}

/** Trabalho fora de empresa: projeto próprio ou freela. É uma sala ao lado da escada. */
export interface Anexo {
  /** Também escolhe a sala no desenho (`cenas/anexos/Planta.tsx`). */
  id: 'site' | 'softlan' | 'triquetra' | 'servidor';
  n: string;
  nome: string;
  /** O nome curto escrito dentro da sala. */
  etiqueta: string;
  meta: string;
  texto: string;
  tecnologias: readonly string[];
  url?: string;
  /** O texto da porta, nas salas em que dá pra entrar (`SALAS`, em `cenas/anexos/Anexos.tsx`). */
  entrar?: string;
}

/** Quem fez um passo, na sala deste site: cada um tem a sua coluna. */
export type Quem = 'eu' | 'agentes' | 'ci';

/** A sala deste site: o caminho de um pedido de verdade, do pedido até o ar. */
export interface SalaSite {
  /** Os nomes das três colunas. */
  quem: Record<Quem, string>;
  passos: readonly {
    quem: Quem;
    nome: string;
    nota: string;
    /** O passo que abre os rascunhos. */
    rascunhos?: true;
  }[];
  /** A legenda ao lado do primeiro passo. */
  nota: string;
  links: readonly { texto: string; url: string }[];
  /** O que aparece ao abrir as propostas. */
  rascunhos: {
    abrir: string;
    voltar: string;
    titulo: string;
    /** Para quem não vê a grade. */
    descricao: string;
    propostas: string;
    propostasNota: string;
    /** As quatro propostas, na ordem da grade: a primeira é a que ficou. */
    nomes: readonly [string, string, string, string];
    escolha: string;
    escolhaNota: string;
    testes: string;
    noAr: string;
  };
}

/** Uma caixa do desenho da Softlan. */
export interface Peca {
  rotulo: string;
  nome: string;
  nota: string;
  /** Sobre o que foi feita, no canto oposto ao rótulo. */
  base?: string;
}

/** A sala da Softlan: o caminho do dado, do cartório até a tela e o PDF. */
export interface SalaSoftlan {
  origens: readonly [Peca, Peca];
  coletor: Peca;
  /** A legenda da seta que sai do coletor. */
  consulta: string;
  painel: Peca;
  contas: Peca;
  saidas: readonly [Peca, Peca];
  deploy: { rotulo: string; passos: readonly string[] };
}

/** Um dos três arcos do nó: o item do menu e a legenda do desenho que ele abre. */
interface Arco {
  nome: string;
  nota: string;
  texto: string;
}

/** A sala da Triquetra: cada arco abre um desenho. */
export interface SalaTriquetra {
  /** Dois valores, um nome só, o mesmo botão. */
  design: Arco & {
    modos: readonly [claro: ModoToken, escuro: ModoToken];
    rotulo: string;
    token: readonly [string, string];
    exemplo: string;
  };
  /** As partes de um componente, e quem cuida do quê. */
  tecnologia: Arco & {
    exemplo: string;
    camadas: readonly [nossa: Etapa, base: Etapa];
  };
  /** Da mudança até o projeto que usa. */
  produto: Arco & {
    passos: readonly Etapa[];
    links: readonly { texto: string; url: string }[];
  };
}
interface ModoToken {
  nome: string;
  token: string;
}
interface Etapa {
  rotulo: string;
  nome: string;
}

/** Uma caixa dentro do desenho do servidor. */
export interface Maquina {
  rotulo: string;
  nome: string;
  nota?: string;
  url?: string;
  /** `aqui`: é este site. `estudo`: experiência, não serviço. */
  estilo?: 'aqui' | 'estudo';
}

export interface EntradaBordo {
  data: string;
  texto: string;
  nivel: number;
}

export type IdLocal =
  | 'raio'
  | 'sicredi'
  | 'printi'
  | 'scaleops'
  | 'dsaas'
  | 'meiuca'
  | 'contabilizei'
  | 'freelance'
  | 'evonline';

/**
 * Onde uma tecnologia foi usada. Aqui, ao contrário da carreira, cada cliente e cada produto
 * conta como uma empresa e tem o próprio patamar.
 */
export interface Local {
  id: IdLocal;
  nome: string;
  etiqueta: string;
}

export interface Camada {
  nome: string;
  tecnologias: readonly { nome: string; onde: readonly IdLocal[] }[];
}

export type IdComando =
  | 'ajuda'
  | 'reboot'
  | 'topo'
  | 'descer'
  | 'projetos'
  | 'anexos'
  | 'diario'
  | 'stack'
  | 'sobre'
  | 'contato'
  | 'cv'
  | 'jogando'
  | 'dev'
  | 'idioma';

export interface Conteudo {
  /** A etiqueta BCP 47: vai no `<html lang>` e formata os números. */
  idioma: string;
  /** O endereço da página neste idioma. */
  caminho: string;
  /** O link pra mesma página no outro idioma. O `rotulo` é lido por leitores de tela, já nele. */
  outroIdioma: { idioma: string; caminho: string; sigla: string; rotulo: string };
  meta: { titulo: string; descricao: string };
  /** Nomes das sete cenas, na ordem da página. */
  cenas: readonly [string, string, string, string, string, string, string];
  niveis: readonly Nivel[];
  registros: readonly Registro[];
  anexos: readonly Anexo[];
  site: SalaSite;
  softlan: SalaSoftlan;
  triquetra: SalaTriquetra;
  servidor: {
    /** Quem recebe as visitas e manda cada uma pro lugar certo. */
    porta: { nome: string; nota: string };
    maquinas: readonly Maquina[];
  };
  bordo: readonly EntradaBordo[];
  /** Do mais novo pro mais antigo. O primeiro é hoje: nível 00, no topo da escada. */
  locais: readonly Local[];
  inventario: readonly Camada[];
  contato: {
    email: string;
    linkedin: string;
    github: string;
    /** O primeiro é o do idioma da página: é ele que abre no topo e no contato. */
    cv: readonly { idioma: string; url: string }[];
  };
  jogando: string;
  /** O que se digita muda com o idioma; o que o comando faz, não. */
  comandos: Readonly<Record<IdComando, { nome: string; descricao: string }>>;
  textos: {
    /** O começo de toda linha de terminal. */
    prompt: string;
    /** Antes do número, onde "Nível" não cabe: N00. */
    siglaDoNivel: string;
    /** O que é texto nas etiquetas do modo dev. */
    specs: { titulo: string; retrato: string };
    pular: string;
    marca: string;
    /** O link do alto da tela, que abre o PDF em outra aba. */
    curriculo: string;
    navegacao: string;
    teclas: {
      dev: string;
      sairDev: string;
      comandos: string;
      navegar: string;
      trocar: string;
      fechar: string;
      descer: string;
      topo: string;
    };
    hud: {
      local: string;
      elevacao: string;
      nivel: string;
      profundidade: string;
      folha: string;
      anexos: string;
      entradas: string;
      camadas: string;
      aberto: string;
      arquivo: string;
    };
    boot: {
      regiao: string;
      /** `fundo`: a linha termina com a profundidade do último nível. */
      log: readonly { status?: string; texto: string; fundo?: boolean }[];
      /** A máquina ligando, antes do título. */
      partida: Record<
        | 'sistema'
        | 'local'
        | 'video'
        | 'memoria'
        | 'nivel'
        | 'profundidade'
        | 'canal'
        | 'pularTecla'
        | 'pularToque',
        string
      >;
      /** Painel do modo dev. */
      cascata: Record<keyof Cascata | 'regiao' | 'aceso' | 'acender' | 'padrao', string>;
      completo: string;
      rotulo: string;
      titulo: Rico;
      texto: string;
      acao: string;
    };
    descida: {
      regiao: string;
      rotulo: string;
      titulo: Rico;
      texto: string;
      fimTitulo: Rico;
      /** O índice dos projetos, no último degrau. */
      fimRotulo: string;
      fimOrdem: string;
      fimAcao: string;
      nivel: string;
      profundidade: string;
      abrirRegistro: string;
      lerBordo: string;
      aqui: string;
      degraus: string;
    };
    registros: {
      /** O comando no alto da sala; o projeto vem em seguida. */
      abrir: string;
      fechar: string;
      /** As portas das paredes: o nome da empresa, ou do projeto, vem em seguida. */
      voltar: string;
      entrar: string;
      problema: string;
      acao: string;
      resultado: string;
      prancha: string;
      escala: string;
      folha: string;
      revisao: string;
      fecharTeclado: string;
      fecharToque: string;
    };
    anexos: {
      rotulo: string;
      titulo: Rico;
      /** Legendas do desenho. */
      torre: string;
      aqui: string;
      sair: string;
      /** O menu dentro da sala da Triquetra. */
      arcos: string;
      /** Dentro da sala do servidor. */
      voce: string;
      dns: string;
    };
    bordo: { rotulo: string; titulo: Rico; texto: string; irParaNivel: string };
    inventario: {
      rotulo: string;
      titulo: Rico;
      dica: string;
      exemplo: string;
      lugar: string;
      lugares: string;
      fixado: string;
      /** Depois da contagem, com um nível apontado na escada. */
      tecnologias: string;
    };
    operador: {
      rotulo: string;
      citacao: Rico;
      /** Quem eu sou, uma coisa por linha. */
      /** `resposta`: o texto é uma charada, e ela fica escondida até o clique. */
      linhas: readonly { rotulo: string; texto: string; resposta?: string }[];
      revelar: string;
      esconder: string;
      retrato: string;
      agora: string;
      umidade: string;
      lido: string;
      jogandoAgora: string;
    };
    canal: {
      rotulo: string;
      titulo: string;
      convite: string;
      /** O e-mail vem em seguida, escrito por extenso. */
      disponivel: string;
      abrir: string;
      escolha: string;
      opcoes: readonly { nome: string; detalhe: string; comando: string }[];
      copiado: string;
      falhaCopia: string;
      abrindo: string;
    };
    comandos: {
      regiao: string;
      campo: string;
      sugestoes: string;
      teclas: Rico;
      semRegistro: string;
      semTecnologia: string;
      desconhecido: string;
      devLigado: string;
      devDesligado: string;
      /** Lido por leitores de tela quando o /jogando derruba o site. */
      wasted: string;
    };
    clima: { sintonizando: string; semSinal: string; codigos: Readonly<Record<number, string>> };
    naoEncontrada: { rotulo: string; titulo: Rico; voltar: string };
  };
}
