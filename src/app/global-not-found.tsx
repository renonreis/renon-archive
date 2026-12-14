import type { Metadata } from 'next';
import { LinhaDePrompt, Rotulo } from '@/componentes/Prompt';
import { Rico } from '@/componentes/Rico';
import { conteudos } from '@/content';
import { fontes } from './fontes';
import './globals.css';

const { pt, en } = conteudos;

export const metadata: Metadata = { title: '404 · renon.dev' };

/**
 * Esta página é uma só pro site inteiro, pronta desde o build, e não sabe que endereço falhou.
 * Então ela traz os dois idiomas, e o navegador escolhe antes da primeira pintura.
 */
const IDIOMA = `if(/^\\/en(\\/|$)/.test(location.pathname))document.documentElement.lang='${en.idioma}'`;

export default function NaoEncontrada() {
  return (
    <html lang={pt.idioma} className={fontes} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: IDIOMA }} />
      </head>
      <body>
        {[pt, en].map(({ idioma, caminho, textos }) => {
          const t = textos.naoEncontrada;
          return (
            <main
              key={idioma}
              lang={idioma}
              className={`min-h-svh flex-col justify-center px-margem ${idioma === en.idioma ? 'hidden in-[html:lang(en)]:flex' : 'flex in-[html:lang(en)]:hidden'}`}
            >
              <Rotulo>{t.rotulo}</Rotulo>
              <h1 className="mt-5 mb-7 font-serif text-[60px]/14 tracking-[-0.02em] md:text-[112px]/[100px]">
                <Rico>{t.titulo}</Rico>
              </h1>
              <div>
                {/* navegação completa de propósito: a página inicial é outro layout raiz */}
                <a href={caminho} className="group inline-block text-[13px]/5">
                  <LinhaDePrompt prompt={textos.prompt} seta="↑" cursor>
                    {t.voltar}
                  </LinhaDePrompt>
                </a>
              </div>
            </main>
          );
        })}
      </body>
    </html>
  );
}
