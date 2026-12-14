import type { Metadata, Viewport } from 'next';
import { conteudos } from '@/content';
import { ConteudoProvider } from '@/content/contexto';
import { fontes } from '../fontes';
import '../globals.css';

const conteudo = conteudos.pt;

export const metadata: Metadata = {
  metadataBase: new URL('https://renon.dev'),
  title: conteudo.meta.titulo,
  description: conteudo.meta.descricao,
  alternates: { canonical: '/' },
  openGraph: {
    type: 'website',
    locale: 'pt_BR',
    url: '/',
    siteName: 'renon.dev',
    title: conteudo.meta.titulo,
    description: conteudo.meta.descricao,
  },
  twitter: { card: 'summary_large_image' },
};

export const viewport: Viewport = {
  themeColor: '#0D0F10',
  colorScheme: 'dark',
  viewportFit: 'cover',
};

/**
 * Decide antes da primeira pintura se o boot toca: só na primeira visita da aba,
 * no topo da página, sem âncora e sem "reduzir movimento".
 */
const BOOT = `try{if(!sessionStorage.boot&&!location.hash&&scrollY<9&&!matchMedia('(prefers-reduced-motion: reduce)').matches)document.documentElement.dataset.boot='inicio'}catch{}`;

/**
 * Google Analytics, com a mesma tag do site antigo: o histórico continua na mesma propriedade.
 * Só conta em renon.dev (nem no localhost, nem nos testes) e só baixa depois que a página carregou.
 */
const ANALYTICS = `if(location.hostname==='renon.dev'){window.dataLayer=[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','GT-NGBRKG86');addEventListener('load',()=>{const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=GT-NGBRKG86';document.head.append(s)})}`;

/**
 * Sem JS a descida vira uma lista comum, as folhas aparecem abertas e as salas dos anexos
 * ficam embaixo da planta.
 * `@layer theme`: só uma camada anterior vence o `[hidden]` importante do Tailwind.
 */
const SEM_JS = `#descida{height:auto!important}.projeto,.projeto article,.parede-do-fundo{position:static!important;opacity:1!important;pointer-events:auto!important}.projeto article{padding:0 var(--margem) 96px;scroll-margin-top:80px;overflow:visible!important}.projeto article>div:first-of-type{position:static!important}.paredes,.paredes+div,.portas-laterais,.projeto button{display:none!important}.niveis-em-texto{padding:0 var(--margem) 96px}.niveis-em-texto li{position:static!important;width:auto!important;height:auto!important;clip-path:none!important;white-space:normal!important;margin-top:24px;max-width:640px;line-height:20px}@layer theme{.projeto[hidden],.projeto article[hidden],[role=tabpanel][hidden]{display:block!important}.interior[hidden]{display:flex!important}}.anexo{aspect-ratio:auto!important;overflow:visible!important}.planta{position:relative!important}.planta svg{height:auto!important}.interior{position:static!important;opacity:1!important;scale:1!important;pointer-events:auto!important;margin-top:32px}#anexos button:not([role=tab]){display:none}`;

export default function Layout({ children }: LayoutProps<'/'>) {
  return (
    <html
      lang={conteudo.idioma}
      className={fontes}
      data-scroll-behavior="smooth"
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT }} />
        <script dangerouslySetInnerHTML={{ __html: ANALYTICS }} />
        <noscript>
          <style dangerouslySetInnerHTML={{ __html: SEM_JS }} />
        </noscript>
      </head>
      <body>
        <ConteudoProvider valor={conteudo}>{children}</ConteudoProvider>
      </body>
    </html>
  );
}
