import type { IdRegistro, Registro } from '@/content/tipos';
import { NIVEIS } from '@/lib/escada/geometria';
import { CENAS, cenaEmTela, DESCIDA, irParaNivel } from '@/lib/rolagem';
import { site } from '@/store/site';

/*
 * O projeto aberto mora no endereço: `/#registros-printi`. Abrir empilha uma entrada no
 * histórico, trocar de projeto reaproveita a mesma, e fechar volta pra página onde ela estava.
 */

export const endereco = (id: IdRegistro) => `#registros-${id}`;

/** A entrada atual do histórico foi criada por quem estava na escada: fechar é voltar uma. */
let empilhado = false;

/** Ao fechar, a página continua na escada? Se não, ela está indo pra outra cena. */
let ficou = true;
export const ficouNaEscada = () => ficou;

/** Leva a câmera pelo caminho certo. Fora da Carreira não há porta à vista: a sala só aparece. */
function mostrar({ id, nivel }: Registro) {
  const { projeto, parada } = site.ler();
  const naEscada = cenaEmTela() === DESCIDA;
  if (!projeto && !naEscada) irParaNivel(nivel, true);
  site.definir({
    projeto: id,
    caminho: projeto || !naEscada ? 'direto' : parada === nivel ? 'perto' : 'longe',
  });
}

export function abrirProjeto(registro: Registro) {
  const { projeto } = site.ler();
  if (projeto === registro.id) return;
  if (projeto) {
    history.replaceState(history.state, '', endereco(registro.id));
  } else {
    empilhado = cenaEmTela() === DESCIDA;
    history.pushState(history.state, '', endereco(registro.id));
  }
  mostrar(registro);
}

/** Os projetos da mesma empresa, na ordem das portas. */
export const irmaos = (registros: readonly Registro[], { nivel }: Registro) =>
  registros.filter((r) => r.nivel === nivel);

/** O projeto da porta ao lado. Depois do último, volta pro primeiro. */
export function aoLado(registros: readonly Registro[], atual: Registro, passo: 1 | -1) {
  const todos = irmaos(registros, atual);
  return todos[(todos.indexOf(atual) + passo + todos.length) % todos.length];
}

/** O endereço da parada em que a escada ficou. */
function daParada(parada: number) {
  if (parada < 0) return '#descida';
  return parada >= NIVEIS ? '#registros' : `#nivel-0${parada}`;
}

/** O endereço do que está em tela. Vale nos dois idiomas: as âncoras são as mesmas. */
export function ancoraDe({ projeto, cena, parada }: ReturnType<typeof site.ler>) {
  if (projeto) return endereco(projeto);
  if (cena === DESCIDA) return daParada(parada);
  return cena ? `#${CENAS[cena]}` : '';
}

/** Fecha e devolve a página como estava. */
export function fecharProjeto() {
  if (!site.ler().projeto) return;
  ficou = true;
  site.definir({ projeto: null });
  if (empilhado) history.back();
  else history.replaceState(history.state, '', daParada(site.ler().parada));
  empilhado = false;
}

/** Sai pela porta da empresa: mesmo que a sala tenha sido aberta pelo índice, volta no nível. */
export function voltarPraEmpresa({ nivel }: Registro) {
  if (site.ler().parada === nivel) return fecharProjeto();
  irParaNivel(nivel, true);
  ficou = true;
  site.definir({ projeto: null });
  history.replaceState(history.state, '', `#nivel-0${nivel}`);
  empilhado = false;
}

/** Fecha sem voltar: quem chama já vai levar a página pra outro lugar. */
export function largarProjeto() {
  if (!site.ler().projeto) return;
  empilhado = false;
  ficou = false;
  site.definir({ projeto: null });
  history.replaceState(history.state, '', location.pathname + location.search);
}

/** Segue o endereço: link direto, voltar e avançar do navegador, e os links do menu. */
export function seguirEndereco(registros: readonly Registro[]) {
  const seguir = () => {
    const pedido = registros.find((r) => location.hash === endereco(r.id));
    if ((pedido?.id ?? null) === site.ler().projeto) return;
    empilhado = false;
    ficou = !CENAS.some((cena) => location.hash === `#${cena}`);
    if (pedido) mostrar(pedido);
    else site.definir({ projeto: null });
  };
  seguir();
  addEventListener('hashchange', seguir);
  return () => removeEventListener('hashchange', seguir);
}
