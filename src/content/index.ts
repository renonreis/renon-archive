import { en } from './en';
import { pt } from './pt';
import type { Conteudo } from './tipos';

/** Um idioma novo entra aqui, com um layout em `app/(xx)/xx`. Nenhum componente muda. */
export const conteudos = { pt, en } as const satisfies Record<string, Conteudo>;

/**
 * Os endereços da página, por idioma, para os buscadores. Quem não lê português cai no inglês.
 */
export const enderecos = { pt: pt.caminho, en: en.caminho, 'x-default': en.caminho };
