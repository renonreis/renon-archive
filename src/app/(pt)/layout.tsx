import { conteudos } from '@/content';
import { Documento, metadados, tela } from '../Documento';

const conteudo = conteudos.pt;

export const metadata = metadados(conteudo, 'pt_BR');
export const viewport = tela;

export default function Layout({ children }: LayoutProps<'/'>) {
  return <Documento conteudo={conteudo}>{children}</Documento>;
}
