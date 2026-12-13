'use client';

import { useEffect, useEffectEvent } from 'react';
import { useConteudo } from '@/content/contexto';
import { andar, CANAL, CENAS, cenaEmTela, ligarRolagem } from '@/lib/rolagem';
import { digitando } from '@/lib/teclado';
import { abrirProjeto, aoLado, fecharProjeto } from '@/projetos/rota';
import { site, useSite } from '@/store/site';
import { pintarBarras } from './ambar';
import { Comandos } from './Comandos';
import { Rodape } from './Rodape';
import { Topo } from './Topo';
import { useClima } from './useClima';
import { Wasted } from './Wasted';

/** O que fica em volta das cenas: barras, atalhos, linha de comando e malha do modo dev. */
export function Moldura() {
  const { registros } = useConteudo();
  const dev = useSite((s) => s.dev);
  const comandos = useSite((s) => s.comandos);
  const wasted = useSite((s) => s.wasted);
  useClima();

  useEffect(() => {
    document.documentElement.toggleAttribute('data-dev', dev);
  }, [dev]);

  useEffect(() => {
    const canal = document.getElementById(CENAS[CANAL]);
    const medir = () => {
      const novo = { cena: cenaEmTela(), ...pintarBarras(canal) };
      const atual = site.ler();
      if (
        novo.cena !== atual.cena ||
        novo.ambarEmbaixo !== atual.ambarEmbaixo ||
        novo.ambarEmCima !== atual.ambarEmCima
      )
        site.definir(novo);
    };
    medir();
    // depois do boot as barras deslizam para o lugar; medidas no caminho, sairiam erradas
    const aoChegar = (e: TransitionEvent) => {
      if (e.propertyName === 'translate' && (e.target as Element).matches('.barra')) medir();
    };
    addEventListener('transitionend', aoChegar);
    const desligar = ligarRolagem(medir);
    return () => {
      removeEventListener('transitionend', aoChegar);
      desligar();
    };
  }, []);

  useEffect(() => {
    const ligar = () => {
      document.documentElement.dataset.suave = '';
    };
    const opcoes = { once: true, capture: true };
    addEventListener('pointerdown', ligar, opcoes);
    addEventListener('keydown', ligar, opcoes);
    return () => {
      removeEventListener('pointerdown', ligar, opcoes);
      removeEventListener('keydown', ligar, opcoes);
    };
  }, []);

  const aoTeclar = useEffectEvent((e: KeyboardEvent) => {
    if (e.defaultPrevented || e.metaKey || e.ctrlKey || e.altKey || digitando(e)) return;
    const { tecFixa, projeto } = site.ler();
    const aberto = registros.find((r) => r.id === projeto);
    const andarOuTrocar = (passo: 1 | -1) =>
      aberto ? abrirProjeto(aoLado(registros, aberto, passo)) : andar(passo);
    switch (e.key.toLowerCase()) {
      case '/':
        e.preventDefault();
        site.definir({ comandos: true });
        return;
      case 'escape':
        if (aberto) fecharProjeto();
        else if (tecFixa) site.definir({ tecFixa: null });
        else site.alternarDev(false);
        return;
      case 'd':
        site.alternarDev();
        return;
      case 'j':
        andarOuTrocar(1);
        return;
      case 'k':
        andarOuTrocar(-1);
    }
  });
  useEffect(() => {
    addEventListener('keydown', aoTeclar);
    return () => removeEventListener('keydown', aoTeclar);
  }, []);

  return (
    <>
      <div aria-hidden className="malha" />
      <Topo />
      {comandos && <Comandos />}
      <Rodape />
      {wasted && <Wasted />}
    </>
  );
}
