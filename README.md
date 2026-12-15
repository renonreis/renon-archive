[![Abertura do site: "Interfaces, e tudo o que as sustenta", com a escada em espiral ao lado](docs/capa.png)](https://renon.dev)

# renon.dev · Arquivo

Meu portfólio: uma escada em espiral que desce dez anos de carreira, de hoje até 2016. Cada nível é
uma empresa, e cada porta é um projeto.

[![CI](https://github.com/renonreis/renon-archive/actions/workflows/ci.yml/badge.svg)](https://github.com/renonreis/renon-archive/actions/workflows/ci.yml)

## O que tem dentro

- **A escada é Canvas 2D em TypeScript puro**, fora do React, sem biblioteca 3D.
- **O HTML sai pronto do servidor.** Sem JavaScript, ou com "reduzir movimento", nada fica escondido.
- **Dá pra usar pelo teclado**: `/` abre a linha de comando, `J` e `K` andam, `D` liga o modo dev,
  que mostra as linhas de construção do desenho.
- **Em português e em inglês**: trocar de idioma não tira ninguém do lugar em que estava.
- **O peso tem limite**: o CI falha se a página passar de 210 KB de JavaScript (gzip).
- **Acessibilidade e navegação são testadas** em Chrome, Android e iPhone a cada push.

Next.js 16, React 19, TypeScript, Tailwind 4, Zustand e Anime.js. O porquê de cada escolha está em
[docs/decisoes.md](docs/decisoes.md).

## Rodar

Pede Node 24 e pnpm.

```sh
pnpm install
pnpm dev        # http://localhost:3000
```

| Comando                                        | O que faz                                                             |
| ---------------------------------------------- | --------------------------------------------------------------------- |
| `pnpm build && pnpm start`                     | a versão que vai pro servidor                                         |
| `pnpm test`                                    | regras: percurso, conteúdo, comandos, clima                           |
| `pnpm test:e2e`                                | navegador: Chrome, Android e iPhone (WebKit). Pede `pnpm build` antes |
| `pnpm orcamento`                               | confere o limite de JavaScript. Pede `pnpm build` antes               |
| `pnpm lint` · `pnpm typecheck` · `pnpm format` |                                                                       |

Na primeira vez, os testes de navegador pedem `pnpm exec playwright install chromium webkit`.

## Onde mexer

```
src/
  app/          rotas, layout, /api/clima, 404
  cenas/        uma pasta por cena, na ordem da página
  projetos/     a sala de cada projeto, que abre por cima da escada
  moldura/      barras, atalhos, linha de comando
  componentes/  peças usadas por mais de uma cena
  content/      todo o texto, com tipo; nenhum componente tem frase própria
  lib/          escada, rolagem, comandos, clima
  store/        estado compartilhado entre cenas
```

| Quero mudar…                                                  | Arquivo                                                                        |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Textos, níveis, diário, inventário, contatos, "jogando agora" | `src/content/pt.ts`                                                            |
| Um projeto ou a prancha dele                                  | `src/content/pt-registros.ts`                                                  |
| Os anexos e o que há dentro de cada sala                      | `anexos`, `site`, `softlan`, `triquetra` e `servidor`, em `src/content/pt.ts`  |
| Nomes, empresa e assuntos que os buscadores leem              | `src/app/perfil.ts`                                                            |
| A foto                                                        | `node scripts/retrato.mjs foto.png [esquerda,topo,largura]` gera `retrato.png` |
| Cores, fontes, espaçamento                                    | `src/app/globals.css`, bloco `@theme`                                          |
| Ritmo da descida                                              | `src/lib/escada/percurso.ts`                                                   |
| Velocidade da rolagem entre paradas                           | `RIGIDEZ` em `src/lib/rolagem/mola.ts`                                         |
| Sensibilidade da roda e do trackpad                           | `src/lib/rolagem/gesto.ts`                                                     |
| Desenho da escada                                             | `src/lib/escada/geometria.ts`, `portas.ts`, `vista.ts`                         |

O inglês fica em `src/content/en.ts` e `en-registros.ts`, e a página em [`/en`](https://renon.dev/en).
Mudou um texto em português? Mude o par em inglês: se faltar uma frase, o TypeScript ou os testes
acusam. Medidas das pranchas, datas e onde cada tecnologia foi usada ficam só no português.

## Deploy

Roda num contêiner Docker, na minha VPS, atrás de um Traefik. Não há banco nem variável de ambiente.
O caminho do push até o ar, e como voltar atrás, está em [docs/deploy.md](docs/deploy.md).

## Licença

O código é [MIT](LICENSE). Textos, foto, desenhos dos projetos e a identidade do site são meus e não
entram na licença. O áudio e as marcas citadas são dos seus donos.
