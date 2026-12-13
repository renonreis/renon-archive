'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { useConteudo } from '@/content/contexto';
import { useMovimentoReduzido } from '@/lib/navegador';
import { useSite } from '@/store/site';
import { PortaLateral, Paredes } from './Paredes';
import { Projeto } from './Projeto';
import {
  abrirProjeto,
  aoLado,
  endereco,
  ficouNaEscada,
  irmaos,
  seguirEndereco,
  voltarPraEmpresa,
} from './rota';
import { cliqueComum } from './useAbrir';

/** Quanto tempo a câmera leva até a sala, em ms. O mesmo vale em globals.css (`--atraso`). */
const ATRASO = { perto: 340, longe: 700, direto: 0 };

/**
 * A sala atrás da porta de um projeto. Abre por cima da escada, entre as barras, e a página
 * embaixo fica onde estava. Os cinco projetos ficam no HTML: buscadores e quem está sem JS
 * leem tudo.
 */
export function Projetos() {
  const { niveis, registros, textos } = useConteudo();
  const t = textos.registros;
  const aberto = useSite((s) => s.projeto);
  const caminho = useSite((s) => s.caminho);
  const reduzido = useMovimentoReduzido();
  // Ao fechar, o projeto continua na sala até ela sumir.
  const [visto, setVisto] = useState(registros[0].id);
  if (aberto && aberto !== visto) setVisto(aberto);
  const atual = registros.find((r) => r.id === visto)!;
  const empresa = niveis[atual.nivel];
  const vizinho = irmaos(registros, atual).length > 1 ? aoLado(registros, atual, 1) : null;
  const sala = useRef<HTMLElement>(null);

  useEffect(() => seguirEndereco(registros), [registros]);

  // Com a sala aberta o resto da página não recebe foco nem rolagem. As barras continuam valendo.
  const temSala = aberto !== null;
  useEffect(() => {
    if (!temSala) return;
    const { parentElement } = sala.current!;
    const cenas = [...parentElement!.children].filter((el) => el !== sala.current);
    document.documentElement.dataset.projeto = '';
    for (const cena of cenas) (cena as HTMLElement).inert = true;
    return () => {
      delete document.documentElement.dataset.projeto;
      for (const cena of cenas) (cena as HTMLElement).inert = false;
    };
  }, [temSala]);

  // O foco entra junto, e na saída volta pra linha do projeto que estava aberto.
  useEffect(() => {
    if (!aberto) return;
    const daSala = sala.current!;
    const texto = document.getElementById(`registros-${aberto}`)!;
    texto.scrollTop = 0;
    document.getElementById(`projeto-${aberto}`)!.focus({ preventScroll: true });
    return () => {
      // quem saiu pelo menu já está em outro lugar
      if (!ficouNaEscada()) return;
      const { activeElement } = document;
      if (activeElement === document.body || daSala.contains(activeElement))
        devolverFoco(endereco(aberto));
    };
  }, [aberto]);

  const sair = (acao: () => void) => (e: MouseEvent) => {
    if (!cliqueComum(e)) return;
    e.preventDefault();
    acao();
  };

  return (
    <section
      ref={sala}
      role="dialog"
      aria-labelledby={`projeto-${visto}`}
      hidden={!temSala}
      data-caminho={caminho}
      className="projeto fixed inset-x-0 top-[46px] bottom-0 z-25 bg-fundo md:top-14 md:bottom-[52px] md:z-10"
    >
      <Paredes />
      <div className="parede-do-fundo absolute inset-x-[17px] top-[21px] bottom-[calc(70px+env(safe-area-inset-bottom))] lg:inset-x-[8.333%] lg:top-[4.545%] lg:bottom-[6.06%]">
        {registros.map((r) => (
          <Projeto
            key={r.id}
            registro={r}
            aberto={r.id === visto}
            animar={r.id === aberto}
            atraso={reduzido ? 0 : ATRASO[caminho]}
          />
        ))}
      </div>
      <div className="portas-laterais absolute inset-x-0 bottom-0 flex h-[calc(70px+env(safe-area-inset-bottom))] border-t border-traco bg-fundo pb-[env(safe-area-inset-bottom)] max-lg:divide-x max-lg:divide-linha lg:contents">
        <PortaLateral
          lado="esquerda"
          href={`#nivel-${empresa.n}`}
          acao={t.voltar}
          nome={empresa.nome}
          onClick={sair(() => voltarPraEmpresa(atual))}
        />
        {vizinho && (
          <PortaLateral
            lado="direita"
            href={endereco(vizinho.id)}
            acao={t.entrar}
            nome={vizinho.nome}
            onClick={sair(() => abrirProjeto(vizinho))}
          />
        )}
      </div>
    </section>
  );
}

/** A linha só aceita foco quando o texto da escada reaparece: insiste por até 1,5 s. */
function devolverFoco(href: string) {
  const limite = performance.now() + 1500;
  const tentar = () => {
    if (document.documentElement.dataset.projeto !== undefined) return;
    const { activeElement } = document;
    if (activeElement && activeElement !== document.body && !activeElement.closest('.projeto'))
      return;
    const linha = document.querySelector<HTMLElement>(
      `#descida .quadro:not([data-lado]) a[href="${href}"]`,
    );
    linha?.focus({ preventScroll: true });
    if (document.activeElement !== linha && performance.now() < limite)
      requestAnimationFrame(tentar);
  };
  requestAnimationFrame(tentar);
}
