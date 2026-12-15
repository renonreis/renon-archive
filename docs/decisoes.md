# Decisões

Por que o site é feito assim. Os nomes dos componentes são os mesmos que aparecem no modo dev
(tecla `D`).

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
- **A página anda de parada em parada.** São 16: boot, as seis telas da descida, a planta e as
  quatro salas dos anexos, e as quatro cenas finais. Com mouse ou trackpad, um gesto é uma parada, e quem move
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
  Onde a cena cabe na tela, ela prende ali como a descida, e cada parada abre a sala seguinte;
  onde não cabe (celular, janela estreita), ela fica solta e as salas abrem no clique.
- **A sala A1 é este site**, feito com agentes. Ela conta a troca do ícone da aba e
  separa quem fez cada passo: âmbar cheio é decisão minha, borda âmbar é dos agentes, tracejado
  é o CI. Os rascunhos ficam em `src/cenas/anexos/rascunhos`. As três colunas (eu, agentes, CI)
  só aparecem com 660 px de sala, que é o que cabe cada nota numa linha; abaixo disso o caminho
  usa a grade estreita, com quem fez o passo escrito na caixa e as notas quebrando linha.
- **Cada nível e cada projeto tem endereço próprio** (`/#nivel-03`, `/#registros-printi`).
- **O nível 00 é hoje**, e a conta cresce pro passado.
- **Nenhuma ponta da escada fica solta.** Degrau fecha na coluna e na borda, montante vai da borda ao
  corrimão, e `tests/unit/escada.test.ts` cobra isso. O traço muda de cheio para tracejado no ponto
  exato em que passa para trás, e linhas seguidas viram um caminho só (`vista.ts`).
- **Um nível da escada é uma empresa; um projeto é uma porta no patamar dela.** A lista `projetos` de
  cada nível, em `pt.ts`, desenha as duas coisas: as linhas do painel e as portas
  (`src/lib/escada/portas.ts`). Cabem até três. A Contabilizei mostra números em vez de lista, e
  a porta dela vem do `destino`.
- **Em Tecnologias a escada é outra**: 9 níveis em vez de 4. Cliente e produto contam como empresa
  (`locais`, em `pt.ts`), e cada tecnologia diz em `onde` os patamares que acende.
- **O clima passa por `/api/clima`**, com cache de 15 minutos: a Open-Meteo não vê os visitantes.
- **Dois idiomas, duas páginas**: português em `/`, inglês em `/en`. Ninguém é redirecionado pelo
  idioma do navegador: quem recebe um link vê o que o link diz, e troca no alto da tela, no mesmo
  ponto em que está. As âncoras (`#nivel-03`) são iguais nos dois; os comandos, não (`/anexos`,
  `/side`).
- **Trocar de idioma carrega outra página**, porque cada uma tem o próprio `<html lang>`. Pra não
  parecer, o navegador prepara a outra quando o mouse chega no link (`speculationrules`, em
  `Documento.tsx`) e troca com um esmaecimento (`@view-transition`). Onde não há suporte, é um link.
- **O 404 traz os dois idiomas**: ele é um só, pronto desde o build, e um script de uma linha
  escolhe qual aparece, pelo endereço.
- **Quem lê sem ver a tela entende de quem é o site.** Os dados estruturados ficam em
  `src/app/perfil.ts`, com os nomes antigos junto do atual. O `/llms.txt` sai do mesmo conteúdo da
  página: não existe texto só pra robô.
- **Texto que é desenho não fica no HTML.** As linhas da abertura, as placas e a régua da escada são
  escritas pelo CSS (`src/componentes/Enfeite.tsx`). Nos testes, ache-as por `data-texto`.
