import type { Metadata } from 'next';
import { LinkPrompt, Rotulo } from '@/componentes/Prompt';
import { Rico } from '@/componentes/Rico';
import { conteudos } from '@/content';
import { fontes } from './fontes';
import './globals.css';

const { idioma, textos } = conteudos.pt;
const t = textos.naoEncontrada;

export const metadata: Metadata = { title: `${t.rotulo} · renon.dev` };

export default function NaoEncontrada() {
  return (
    <html lang={idioma} className={fontes}>
      <body>
        <main className="flex min-h-svh flex-col justify-center px-margem">
          <Rotulo>{t.rotulo}</Rotulo>
          <h1 className="mt-5 mb-7 font-serif text-[60px]/14 tracking-[-0.02em] md:text-[112px]/[100px]">
            <Rico>{t.titulo}</Rico>
          </h1>
          <div>
            {/* navegação completa de propósito: a página inicial é outro layout raiz */}
            <LinkPrompt href="/" seta="↑" cursor>
              {t.voltar}
            </LinkPrompt>
          </div>
        </main>
      </body>
    </html>
  );
}
