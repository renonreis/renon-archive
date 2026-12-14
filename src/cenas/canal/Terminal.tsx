'use client';

import { useEffect, useEffectEvent, useRef, useState } from 'react';
import { Cursor, Prompt } from '@/componentes/Prompt';
import { useConteudo } from '@/content/contexto';
import { OPCAO_CV } from '@/lib/comandos';
import { CANAL } from '@/lib/rolagem';
import { digitando } from '@/lib/teclado';
import { site, useSite } from '@/store/site';

const semProtocolo = (url: string) => url.replace(/^https?:\/\/(www\.)?/, '');

export function Terminal() {
  const { contato, textos } = useConteudo();
  const t = textos.canal;
  const escolhida = useSite((s) => s.opcaoCanal);
  const [copia, setCopia] = useState<'ok' | 'falhou' | null>(null);
  const opcoes = useRef<(HTMLElement | null)[]>([]);

  // Na ordem de `opcoes` no conteúdo. Sem endereço = copia o e-mail.
  const enderecos = [null, contato.linkedin, contato.github, contato.cv[0].url];

  const copiar = async () => {
    try {
      await navigator.clipboard.writeText(contato.email);
      setCopia('ok');
    } catch {
      setCopia('falhou');
    }
  };

  const aoTeclar = useEffectEvent((e: KeyboardEvent) => {
    if (e.metaKey || e.ctrlKey || e.altKey || digitando(e)) return;
    if (site.ler().cena !== CANAL || !/^[1-4]$/.test(e.key)) return;
    e.preventDefault();
    opcoes.current[Number(e.key) - 1]?.click();
  });
  useEffect(() => {
    addEventListener('keydown', aoTeclar);
    return () => removeEventListener('keydown', aoTeclar);
  }, []);

  const classe =
    'text-apoio hover:text-tinta focus-visible:text-tinta aria-current:text-tinta flex min-h-11 w-full items-center justify-between transition-colors md:min-h-0';

  return (
    <div
      data-spec="<Terminal /> · 420px"
      className="self-center bg-fundo px-6 py-5.5 text-[13px]/6.5 text-tinta"
    >
      <div>
        <Prompt>{t.abrir}</Prompt>
      </div>
      {t.opcoes.map((opcao, i) => {
        const href = enderecos[i];
        const conteudo = (
          <>
            <span>
              <span className="text-ambar">[{i + 1}]</span> {opcao.nome}
            </span>{' '}
            <span className="text-discreto">{opcao.detalhe}</span>
          </>
        );
        const comum = {
          ref: (el: HTMLElement | null) => {
            opcoes.current[i] = el;
          },
          'aria-current': escolhida === i || undefined,
          className: classe,
        };
        return href ? (
          <a
            key={opcao.nome}
            {...comum}
            href={href}
            target="_blank"
            rel="noopener"
            onClick={() => site.definir({ opcaoCanal: i })}
          >
            {conteudo}
          </a>
        ) : (
          <button
            key={opcao.nome}
            {...comum}
            type="button"
            onClick={() => {
              site.definir({ opcaoCanal: i });
              void copiar();
            }}
          >
            {conteudo}
          </button>
        );
      })}
      <div aria-live="polite">
        {escolhida !== null && (
          <div key={escolhida} className="entra">
            <div>
              <Prompt>{t.opcoes[escolhida].comando}</Prompt>
            </div>
            <Resposta
              enderecos={
                escolhida === OPCAO_CV
                  ? contato.cv
                  : [enderecos[escolhida]].filter((url) => url !== null).map((url) => ({ url }))
              }
              copia={copia}
              email={contato.email}
              textos={t}
            />
          </div>
        )}
      </div>
      <div className="text-discreto">
        {t.escolha}
        <Cursor />
      </div>
    </div>
  );
}

function Resposta({
  enderecos,
  copia,
  email,
  textos: t,
}: {
  /** Vazio = a opção copia o e-mail. */
  enderecos: readonly { url: string; idioma?: string }[];
  copia: 'ok' | 'falhou' | null;
  email: string;
  textos: { copiado: string; falhaCopia: string; abrindo: string };
}) {
  if (enderecos.length)
    return enderecos.map(({ url, idioma }) => (
      <div key={url} className="truncate">
        <span className="text-ambar">→</span> {idioma && `${idioma} `}
        <a href={url} target="_blank" rel="noopener" className="text-ambar underline">
          {semProtocolo(url).split('?')[0]}
        </a>
      </div>
    ));
  if (!copia) return <div>…</div>;
  return (
    <div>
      <span className="text-ambar">{copia === 'ok' ? `✓ ${t.copiado}` : t.falhaCopia}</span>{' '}
      <a href={`mailto:${email}`} className="select-all">
        {email}
      </a>
    </div>
  );
}
