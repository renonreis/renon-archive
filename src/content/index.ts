import { pt } from './pt';
import type { Conteudo } from './tipos';

/**
 * Para publicar em inglês: criar `en.ts` com um `Conteudo`, somar aqui e
 * duplicar `app/(pt)` como `app/(en)/en`. Nenhum componente muda.
 */
export const conteudos = { pt } as const satisfies Record<string, Conteudo>;
