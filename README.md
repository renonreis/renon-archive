# renon.dev · Arquivo

Portfólio de Renon Reis: uma escada em espiral, quatro empresas, dez anos de carreira.

Next.js 16 (App Router), React 19, TypeScript, Tailwind 4, Zustand e Anime.js. A escada é
Canvas 2D em TypeScript puro, fora do React.

## Rodar

```sh
pnpm install
pnpm dev                          # http://localhost:3000
```

| Comando                                        | O que faz                                                             |
| ---------------------------------------------- | --------------------------------------------------------------------- |
| `pnpm build && pnpm start`                     | a versão que vai para o servidor                                      |
| `pnpm test`                                    | regras: percurso, conteúdo, comandos, clima                           |
| `pnpm test:e2e`                                | navegador: Chrome, Android e iPhone (WebKit). Pede `pnpm build` antes |
| `pnpm orcamento`                               | falha se a página passar de 210 KB de JS (gzip)                       |
| `pnpm lint` · `pnpm typecheck` · `pnpm format` |                                                                       |

Na primeira vez, os testes de navegador pedem `pnpm exec playwright install chromium webkit`.

## Onde mexer

| Quero mudar…                                                  | Arquivo                                                                        |
| ------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| Textos, níveis, diário, inventário, contatos, "jogando agora" | `src/content/pt.ts`                                                            |
| Um projeto ou a prancha dele                                  | `src/content/pt-registros.ts`                                                  |
| Os anexos e o que há dentro de cada sala                      | `anexos`, `softlan`, `triquetra` e `servidor`, em `src/content/pt.ts`          |
| A foto                                                        | `node scripts/retrato.mjs foto.png [esquerda,topo,largura]` gera `retrato.png` |
| Cores, fontes, espaçamento                                    | `src/app/globals.css`, bloco `@theme`                                          |
| Ritmo da descida                                              | `src/lib/escada/percurso.ts`                                                   |
| Velocidade da rolagem entre paradas                           | `RIGIDEZ` em `src/lib/rolagem/mola.ts`                                         |
| Sensibilidade da roda e do trackpad                           | `src/lib/rolagem/gesto.ts`                                                     |
| Desenho da escada                                             | `src/lib/escada/geometria.ts`, `portas.ts`, `vista.ts`                         |

```
src/
  app/        rotas, layout, /api/clima, 404
  cenas/      uma pasta por cena, na ordem da página
  projetos/   a sala de cada projeto, que abre por cima da escada
  moldura/    barras, atalhos, linha de comando
  componentes/ peças usadas por mais de uma cena
  content/    todo o texto, com tipo; nenhum componente tem frase própria
  lib/        escada, rolagem, comandos, clima
  store/      estado compartilhado entre cenas
```

Os nomes dos componentes são os mesmos que aparecem no modo dev do site (tecla `D`).

## Decisões

- **Valores por quadro não passam pelo React.** Câmera, placas e régua escrevem direto no
  DOM/canvas; o Zustand guarda só o que muda de vez em quando (cena, parada, projeto aberto).
- **O HTML sai do servidor no estado final.** Sem JavaScript, ou com "reduzir movimento",
  nada fica escondido. O boot só toca na primeira visita da aba.
- **O boot é um roteiro só**, em `src/cenas/boot/roteiro.ts`: os tempos ficam no topo do arquivo e
  `VELOCIDADE` encurta ou estica tudo junto. Qualquer tecla, toque ou rolagem pula; `/reboot` repete.
  A escada acende à parte, um nível por vez: a cadência está em `src/lib/escada/luzes.ts` e
  pode ser mexida na própria página, no modo dev.
- **`/jogando` derruba o site**: tela de "wasted", som e reboot, em `src/moldura/Wasted.tsx`. O áudio
  só é baixado nessa hora, e os tempos da cena foram medidos nele.
- **A página anda de parada em parada.** São 12: boot, as seis telas da descida
  e as cinco cenas finais. Com mouse ou trackpad, um gesto é uma parada, e quem move
  é `src/lib/rolagem`. No toque, o encaixe é o `scroll-snap` do navegador, com a classe `parada`.
  Cena mais alta que a janela rola livre por dentro e para na borda. Com "reduzir movimento", a
  rolagem é a comum.
- **Texto que troca no mesmo lugar sai antes de o outro entrar** (classes `quadro` e `entrada`,
  em `globals.css`): 120 ms para sair, o novo começa aos 90 ms. São transições, então dá para
  voltar no meio do caminho.
- **O canal é uma folha âmbar que sobe por trás das barras.** `src/moldura/ambar.ts` pinta nelas
  só a parte que a folha já cobriu.
- **"Reduzir movimento" tira o deslocamento, não o esmaecimento** (`--mover: 0`).
- **Projeto não é cena: é uma sala que abre por cima da escada** (`src/projetos`). A câmera entra
  pela porta dele (`vista.aproximar`), a página embaixo não anda, e fechar devolve tudo como estava.
  Os cinco também estão no índice, no fim da escada (`/#registros`).
- **Quem abre e fecha é o endereço** (`src/projetos/rota.ts`): abrir empilha uma entrada no
  histórico, trocar de projeto com `J` e `K` reaproveita a mesma, e um Voltar sai da sala.
- **O que não é empresa fica fora da escada**, em `src/cenas/anexos`: uma planta com a escada
  vista de cima e uma sala por projeto. Dá pra entrar nas que estão em `SALAS`, no `Anexos.tsx`.
- **Cada nível e cada projeto tem endereço próprio** (`/#nivel-03`, `/#registros-printi`).
- **O nível 00 é hoje**, e a conta cresce pro passado.
- **Um nível da escada é uma empresa; um projeto é uma porta no patamar dela.** A lista `projetos` de
  cada nível, em `pt.ts`, desenha as duas coisas: as linhas do painel e as portas
  (`src/lib/escada/portas.ts`). Cabem até três. A Contabilizei mostra números em vez de lista, e
  a porta dela vem do `destino`.
- **Em Tecnologias a escada é outra**: 9 níveis em vez de 4. Cliente e produto contam como empresa
  (`locais`, em `pt.ts`), e cada tecnologia diz em `onde` os patamares que acende.
- **O clima passa por `/api/clima`**, com cache de 15 minutos: a Open-Meteo não vê os visitantes.

## Publicar em inglês

1. Criar `src/content/en.ts` com um objeto `Conteudo`. O TypeScript aponta o que faltar.
2. Somar em `src/content/index.ts`. Os testes de conteúdo passam a valer para ele também.
3. Copiar `src/app/(pt)` para `src/app/(en)/en`, trocando `conteudos.pt` por `conteudos.en`.
4. Declarar os dois endereços em `alternates.languages` nos layouts e no `sitemap.ts`.

## Publicar

```sh
docker build -t renon-dev .
docker run -d --name renon-dev --restart unless-stopped -p 127.0.0.1:3000:3000 renon-dev
```

O contêiner escuta só na própria máquina; o servidor web da VPS fica na frente, com proxy
para `127.0.0.1:3000`. Não há variável de ambiente nem banco.
