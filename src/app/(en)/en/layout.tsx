import { conteudos } from '@/content';
import { Documento, metadados, tela } from '../../Documento';

const conteudo = conteudos.en;

export const metadata = metadados(conteudo, 'en_US');
export const viewport = tela;

export default function Layout({ children }: LayoutProps<'/en'>) {
  return <Documento conteudo={conteudo}>{children}</Documento>;
}
