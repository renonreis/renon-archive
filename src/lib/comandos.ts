import type { Conteudo, IdComando, Registro, Rico } from '@/content/tipos';
import { ANEXOS, BORDO, CANAL, DESCIDA, INVENTARIO, OPERADOR } from './rolagem';
import { normalizar, procurar } from './texto';

export type Acao =
  | { tipo: 'ir'; cena: number; tecnologia?: string; opcaoCanal?: number }
  /** Sem registro, o índice dos cinco. */
  | { tipo: 'projetos'; registro?: Registro }
  | { tipo: 'dizer'; texto: Rico }
  | { tipo: 'dev' }
  | { tipo: 'reboot' }
  /** A mesma página, no outro idioma. */
  | { tipo: 'idioma' }
  | { tipo: 'jogando'; texto: Rico }
  | { tipo: 'nada' };

/** Índice da opção "CV" no terminal do canal. */
export const OPCAO_CV = 3;

const lista = ({ comandos }: Conteudo) =>
  (Object.keys(comandos) as IdComando[]).map((id) => ({ id, ...comandos[id] }));

/** Entende uma linha digitada. Não toca em nada: quem executa é o componente. */
export function interpretar(linha: string, conteudo: Conteudo): Acao {
  const [bruto = '', ...resto] = linha.trim().replace(/^\//, '').split(/\s+/);
  const nome = normalizar(bruto);
  const argumento = resto.join(' ');
  const t = conteudo.textos.comandos;
  if (!nome) return { tipo: 'nada' };

  switch (lista(conteudo).find((c) => c.nome === nome)?.id) {
    case 'ajuda': {
      const nomes = lista(conteudo).map((c) => `**/${c.nome}**`);
      return { tipo: 'dizer', texto: `${nomes.join(' · ')}\n${t.teclas}` };
    }
    case 'topo':
      return { tipo: 'ir', cena: 0 };
    case 'reboot':
      return { tipo: 'reboot' };
    case 'descer':
      return { tipo: 'ir', cena: DESCIDA };
    case 'projetos': {
      if (!argumento) return { tipo: 'projetos' };
      const achado = procurar(conteudo.registros, (r) => r.id, argumento);
      return achado
        ? { tipo: 'projetos', registro: achado }
        : {
            tipo: 'dizer',
            texto: `${t.semRegistro} ${conteudo.registros.map((r) => r.id).join(', ')}`,
          };
    }
    case 'anexos':
      return { tipo: 'ir', cena: ANEXOS };
    case 'diario':
      return { tipo: 'ir', cena: BORDO };
    case 'stack': {
      if (!argumento) return { tipo: 'ir', cena: INVENTARIO };
      const todas = conteudo.inventario.flatMap((camada) => camada.tecnologias);
      const achada = procurar(todas, (tec) => tec.nome, argumento);
      return achada
        ? { tipo: 'ir', cena: INVENTARIO, tecnologia: achada.nome }
        : { tipo: 'dizer', texto: `${t.semTecnologia} “${argumento}”` };
    }
    case 'sobre':
      return { tipo: 'ir', cena: OPERADOR };
    case 'contato':
      return { tipo: 'ir', cena: CANAL };
    case 'cv':
      return { tipo: 'ir', cena: CANAL, opcaoCanal: OPCAO_CV };
    case 'jogando':
      return {
        tipo: 'jogando',
        texto: `${conteudo.textos.operador.jogandoAgora} **${conteudo.jogando}**`,
      };
    case 'dev':
      return { tipo: 'dev' };
    case 'idioma':
      return { tipo: 'idioma' };
    default:
      return {
        tipo: 'dizer',
        texto: `${t.desconhecido} /${bruto} · **/${conteudo.comandos.ajuda.nome}**`,
      };
  }
}

/** Comandos que começam com o que foi digitado. Depois do espaço, é argumento. */
export function sugerir(valor: string, conteudo: Conteudo) {
  if (/^\s*\S+\s/.test(valor)) return [];
  const inicio = normalizar(valor.trim().replace(/^\//, ''));
  return lista(conteudo).filter(({ nome }) => nome.startsWith(inicio));
}
