'use client';

import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { Rico } from '@/componentes/Rico';
import { useConteudo } from '@/content/contexto';
import { interpretar, sugerir } from '@/lib/comandos';
import { NIVEIS } from '@/lib/escada/geometria';
import { irParaCena, irParaNivel } from '@/lib/rolagem';
import { abrirProjeto, ancoraDe, largarProjeto } from '@/projetos/rota';
import { site, useSite } from '@/store/site';
import { reiniciar } from './reiniciar';

const fechar = () => site.definir({ comandos: false });

export function Comandos() {
  const conteudo = useConteudo();
  const t = conteudo.textos.comandos;
  const campo = useRef<HTMLInputElement>(null);
  const [valor, setValor] = useState('');
  const [escolha, setEscolha] = useState(0);
  const [resposta, setResposta] = useState<string | null>(null);
  // na cena do /jogando só a resposta fica à vista
  const wasted = useSite((s) => s.wasted);
  const sugestoes = wasted ? [] : sugerir(valor, conteudo);

  // Devolve o foco a quem abriu, se ele não tiver ido para outro lugar.
  useEffect(() => {
    const antes = document.activeElement;
    campo.current?.focus({ preventScroll: true });
    return () => {
      if (antes instanceof HTMLElement && document.activeElement === document.body)
        antes.focus({ preventScroll: true });
    };
  }, []);

  const executar = (linha: string) => {
    const acao = interpretar(linha, conteudo);
    setValor('');
    setEscolha(0);
    switch (acao.tipo) {
      case 'dizer':
        setResposta(acao.texto);
        return;
      case 'dev':
        site.alternarDev();
        setResposta(site.ler().dev ? t.devLigado : t.devDesligado);
        return;
      case 'reboot':
        reiniciar();
        return;
      case 'jogando':
        // a resposta fica na tela enquanto o vermelho sobe
        setResposta(acao.texto);
        site.definir({ wasted: true });
        return;
      case 'idioma':
        location.assign(conteudo.outroIdioma.caminho + ancoraDe(site.ler()));
        return;
      case 'projetos':
        fechar();
        if (acao.registro) return abrirProjeto(acao.registro);
        largarProjeto();
        irParaNivel(NIVEIS);
        return;
      case 'ir':
        largarProjeto();
        site.definir({
          comandos: false,
          ...(acao.tecnologia && { tecFixa: acao.tecnologia }),
          ...(acao.opcaoCanal !== undefined && { opcaoCanal: acao.opcaoCanal }),
        });
        irParaCena(acao.cena);
    }
  };

  const aoTeclar = (e: KeyboardEvent) => {
    const passo = { ArrowDown: 1, ArrowUp: -1 }[e.key];
    if (passo && sugestoes.length) {
      e.preventDefault();
      setEscolha((escolha + passo + sugestoes.length) % sugestoes.length);
    } else if (e.key === 'Escape') {
      e.preventDefault();
      fechar();
    } else if (e.key === 'Tab' && !e.shiftKey && valor && sugestoes.length) {
      e.preventDefault();
      setValor(`/${sugestoes[escolha].nome} `);
    } else if (e.key === 'Enter') {
      e.preventDefault();
      executar(sugestoes.length ? sugestoes[escolha].nome : valor);
    }
  };

  return (
    <div
      role="region"
      data-rola
      aria-label={t.regiao}
      onBlur={(e) => {
        if (!e.currentTarget.contains(e.relatedTarget)) fechar();
      }}
      className="fixed inset-x-margem bottom-14 z-30 max-h-[calc(100svh-120px)] overflow-y-auto border border-traco bg-painel px-4 py-3 text-[13px]/[22px] md:bottom-[74px]"
    >
      <ul role="listbox" id="sugestoes" aria-label={t.sugestoes} className="mb-2 empty:hidden">
        {sugestoes.map(({ id, nome, descricao }, i) => (
          <li
            key={id}
            id={`sugestao-${id}`}
            role="option"
            aria-selected={i === escolha}
            // mousedown e não click: o campo não chega a perder o foco
            onMouseDown={(e) => {
              e.preventDefault();
              executar(nome);
            }}
            onPointerMove={() => setEscolha(i)}
            className="group flex cursor-pointer gap-4 text-apoio aria-selected:text-ambar pointer-coarse:py-1"
          >
            <span className="w-28 shrink-0 text-tinta group-aria-selected:text-ambar md:w-45">
              /{nome}
            </span>
            {descricao}
          </li>
        ))}
      </ul>
      <label className="flex items-center gap-2.5">
        <span aria-hidden className="text-discreto">
          {conteudo.textos.prompt}
        </span>
        <input
          ref={campo}
          value={valor}
          onChange={(e) => {
            setValor(e.target.value);
            setEscolha(0);
          }}
          onKeyDown={aoTeclar}
          type="text"
          role="combobox"
          aria-label={t.campo}
          aria-expanded={sugestoes.length > 0}
          aria-controls="sugestoes"
          aria-autocomplete="list"
          aria-activedescendant={sugestoes.length ? `sugestao-${sugestoes[escolha].id}` : undefined}
          autoComplete="off"
          autoCapitalize="off"
          spellCheck={false}
          placeholder={`/${conteudo.comandos.ajuda.nome}`}
          className="min-w-0 flex-1 caret-ambar outline-none placeholder:text-discreto pointer-coarse:text-base"
        />
      </label>
      <div aria-live="polite" className="whitespace-pre-line text-apoio">
        {resposta && <Rico forte="text-ambar">{resposta}</Rico>}
      </div>
    </div>
  );
}
