# Revisão das telas (menus, armários, tudo que se abre)

> **Uma tela nova já nasceu neste espírito** (2026-12-25, pedido do Renan fora da revisão): o mapa de destinos do Bebito Mobile
> (`docs/BEBITO-MOBILE.md`, "O mapa de destinos"), um objeto do mundo dele no lugar da lista de botões. Está no jogo desde o mesmo
> dia, quando ele mandou ligar tudo: vale de referência para as outras.

## COMECE AQUI

**Decisão do Renan (2026-12-23): estas são as PRIMEIRAS mudanças a fazer depois do evento de Natal.** Em 2026-12-28 ele mandou
começar ("deixe-as muito bonitas e detalhadas") e depois seguir com TODOS os passos, na ordem ("não se esqueça de fazer todos bem
detalhados, bonitos e polidos. Deixando extremamente bem feitos e ainda intuitivos"). Estado: **os itens 1 a 7 estão no jogo.** Falta
só o item 8 (o calendário), que se planeja com ele pelas perguntas do `CALENDARIO-DE-EVENTOS.md`.

- A revisão com as fotos e os três rascunhos (armário, menu e diário): abra `docs/revisao-das-telas/index.html` no
  navegador. A mesma página está em https://claude.ai/artifact/5jAqQ8UoYJxGDWLEcEPoUg (só o Renan abre).
- O pedido dele, literal: "ficar mais visualmente agradável, ficar com menos cara de IA, mas não é necessário, só um
  toque a mais isso". É o jogo inteiro, o normal, e não só o Natal.
- **Uma tela por vez**, com foto de antes e depois no computador e no celular (em pé e deitado). O guarda-roupa
  de casa é o modelo de acabamento das outras.
- O que já serve às próximas: `--accent-letra` (o rosa de onde vai letra), `ui/primeiraVez.ts` (a frase de ajuda só na primeira
  visita), os desenhos de cada parte do corpo (`DESENHO_DA_PARTE`), e `porRetrato(moldura, peca, tinta)` para pôr a foto de
  qualquer roupa em qualquer cartão. Teste: `scripts/guardaRoupa.mjs`.

## A ideia

O jogo tem duas famílias de tela. As que parecem um OBJETO daquele mundo estão ótimas e são o modelo: cardápio, escala do
Walter (lousa), inscrições (mural), apostila, Bebito book, cartas do jardim, livro da estufa, lojinha da Josefina, Papita
Delivery. As genéricas são o mesmo cartão creme com pílula, emoji e frase de ajuda: menu, controles, backup, mochila,
diário, quadro de memórias, guarda-roupa, vestiários, ateliê e araras. O trabalho é levar as segundas para o jeito das
primeiras.

## A ordem sugerida

### 1. Consertar o que atrapalha (pequeno) — FEITO em 2026-12-28

- [x] Celular: os botões 📖 🎒 🔁 ✨ ficam por cima da caixa de fala e das escolhas. Esconder os três primeiros na conversa.
- [x] Celular: o balão de interação mostra a tecla "E" e a fala mostra "clique / E", que não existem lá.
- [x] As dicas brancas do alto somem em fundo claro (contraste 1,6 no quarto).
- [x] Celular deitado: o menu corta no "Recomeçar" e o "voltar pro jogo" fica escondido embaixo.
- [x] Celular deitado: as cartas do jardim aparecem cortadas em cima e embaixo na foto (conferir se dá para rolar).
- [x] Guarda-roupa: chapéu alto (cozinheiro, bruxo) sai cortado no alto do boneco (`characters/Previa.ts`).
- [x] Ateliê: o texto diz que prêmios e uniformes "ficam com as cores deles" (dois lugares em `ui/atelie.ts`). Mudou em
      2026-12-15: hoje só as peças de `PECAS_SEM_TINTA` (`world/tintas.ts`) ficam de fora.
- [x] "Recomeçar o jogo" é o único botão rosa do menu. Destacar o "voltar pro jogo" e deixar o recomeçar pequeno, no fim.
- [x] Letra branca no rosa `--accent` tem contraste 2,5 (o recomendado é 4,5): um rosa mais escuro só onde vai letra.
- [x] Armário no celular: letras de 9 e 10 px nas vagas, e botões de 28 px de altura (o confortável é ~44).

### 2. Retrato de verdade em cada roupa (grande, o maior ganho) — feito em 2026-12-28

- [x] Guarda-roupa, vestiários do clube e da escola, ateliê e araras da boutique e da estufa: a foto do MODELO no lugar do
      retângulo com emoji (`world/retratoDeRoupa.ts`: só o que está na tela, guardado; a peça tingida ganha foto nova).
- [x] O guarda-roupa de casa (`ui/guardaRoupa.css`, `ui/moveis.ts`): o móvel do quarto na tela — a cornija, a porta verde com o
      espelho em arco, os seis nichos com ícone desenhado, o varão e as prateleiras; as folhas abrem ao entrar.
- [x] Cada lugar com a sua cara: ferro e azulejo no vestiário do clube, azul e amarelo dos Gatitos no da escola, a bancada de tinta
      com os potes nas prateleiras no ateliê (`ui/atelie.css`), o provador de cortina e as peças no cabide na boutique e a treliça
      na estufa (`ui/arara.css`). O tema é uma palavra: `vestirOMovel(painel, 'casa' | 'clube' | 'escola' | 'atelie' | 'boutique' | 'estufa')`.
- [x] As seis caixas pontilhadas viraram nichos com ícone; "Comprar" e "Vestir" só aparecem com uma peça escolhida.

### 3. Diário em forma de álbum (médio) — feito em 2026-12-28

- [x] O álbum (`ui/diario.ts`, `ui/diario.css`): capa de pano, papel, a folha que vira, um capítulo por lugar com a divisória
      colorida, as fotos coladas com fita e a letra de mão. A foto é a do PRÓPRIO MOMENTO: o jogo a tira quando a memória nasce
      (`core/fotosDasMemorias.ts`) e guarda no aparelho (IndexedDB, fora do save e da nuvem); a memória de antes do álbum, ou de
      outro aparelho, ganha o retrato de quem estava lá (`rostoDoElenco`) ou um adesivo. O que falta é uma cantoneira vazia. O
      próximo passo é um bilhete colado na folha de rosto.
- [x] O quadro de memórias do quarto é o da parede (`ui/quadroDeMemorias.ts` e `.css`): cortiça, moldura de madeira, tachinha,
      bilhete e a fileira das outras embaixo. Carta e convite (`g.lerCarta`) abrem só como papel.

### 4. Menu novo (pequeno) — feito em 2026-12-28

- [x] O letreiro de lampadinhas com a placa de ferro do parque pendurada (`ui/menu.css`), botões com ícone desenhado
      (`ui/icones.ts`), a chavinha do som, e os controles só do aparelho em uso, com as teclas (ou os botões) desenhadas.

### 5. Mochila de tecido (médio) — feito em 2026-12-28

- [x] A mochila de lona aberta (`ui/mochila.css`): a etiqueta de couro, o zíper, o forro com os bolsos costurados, o retrato de
      cada item (`porRetratoDoItem`, `world/retratoDeRoupa.ts`: o modelo da mão, fotografado), só o nome no cartão e a descrição no
      bolso da frente ao tocar, as seis vagas de roupa alinhadas e a carteira de couro. A do Ari é verde-musgo e a do Renan,
      grafite.

### 6. Acabamento comum (médio) — feito em 2026-12-28 (`ui/acabamento.css`)

- [x] Ícones desenhados nos botões fixos do celular (`ui/icones.ts`); o do caderno de figurinos é um vestido no cabide, para não se
      confundir com o diário. As teclas do canto da tela também são desenhadas.
- [x] Um jeito só de fechar: a chapinha vermelha com o ✕, no alto à direita (`fechar-x`; `no-canto` para a folha que rola inteira
      e `na-tela` para o livro aberto na mesa). Com uma tela dessas aberta, o ☰ some. Ficaram de fora, de propósito, o "Voltar pro
      jogo" do menu (é a ação principal dele) e o ✕ do mapa do carro (já é um ✕ no mesmo canto).
- [x] Nenhuma letra abaixo de 13 px. Os tamanhos caíram de 46 para 19, e não para seis: placar, título e número grande de minigame
      pedem os deles; o texto corrido usa 13, 14, 15, 16 e 18. Os cantos do `style.css` têm quatro degraus (6, 10, 14 e 18), mais o
      24 das folhas grandes.
- [x] A letra de mão é a Caveat e a Kalam, que o jogo já carrega.
- [x] A frase de ajuda só na primeira visita: `jaSabe`/`aprendeu` para uma linha, e `ajudaDaTela(tela, html)` para a explicação
      comprida, que depois vira um "Como funciona" dobrado (`ui/primeiraVez.ts`).

**Cuidado com CSS novo:** nome comum de classe (`.capa`, `.paginas`, `.tinta`) existe em mais de uma tela. Regra solta num arquivo novo
vaza para as outras (o diário desmanchou o livro da estufa assim). Comece toda regra pela classe da tela, ou por `:where(.tela)`.

### 7. Detalhes (pequeno) — feito em 2026-12-28

- [x] O rostinho de quem fala do lado do nome (`mostrarRosto`, `Ui.ts`): o modelo de verdade, fotografado na primeira fala de cada um
      e depois de o texto já estar na tela. Quem não é do elenco (o narrador, a voz do orelhão) fica sem. As escolhas perderam o
      emoji (ele continua no texto do botão, escondido: é por ele que os testes a acham).
- [x] Xadrez (`ui/xadrez.css`, `ui/pecasDeXadrez.ts`): uma mesa de madeira só, o retrato da Estella, as canaletas das capturadas dos
      lados, as peças em SVG, a do último lance deslizando, e o ✕ que pergunta "Desistir mesmo?" no meio da partida.
- [x] Computador: os dois no papel de parede (`world/papelDeParede.ts`), os ícones desenhados (`ui/iconesDoComputador.ts`), o post-it
      (o texto é provisório) e a moldura do monitor com o ✕.
- [x] Ferramentas e livro da estufa: o vulto da carta na moldura da cor da raridade (`desenharVulto`, `ui/telaDeCartas.ts`).

### 8. O calendário de parede (ideia nova, a planejar)

- [ ] Os eventos e as datas dos dois num calendário da casa do Ari, no estilo novo: ver `CALENDARIO-DE-EVENTOS.md`.

## O que não fazer

Não refazer as telas que já funcionam nem a cor da fala; não encher de textura (papel e madeira na moldura, o miolo
limpo para ler); não mudar tudo de uma vez.

## Onde mora

Quase tudo está em `src/ui/Ui.ts` (o HTML das telas nasce no começo do arquivo) e `src/ui/style.css`; à parte, `atelie.ts`,
`mesaDeXadrez.ts`, `painelDoQuintal.ts` (o computador), `lojaDaJosefina.ts`, `arsenal.ts` e `livroDeCartas.ts`. Os testes que
leem estas telas, para rodar depois de cada mudança: `menu`, `backup`, `conta`, `mochila`, `itens`, `roupas`, `vestimenta`,
`vagas`, `rolagemDoArmario`, `tinta`, `vestiario`, `uniforme`, `lojinha`, `memorias`, `xadrez`, `quintal`, `celular`, `joystick`.

## O que a revisão não viu

O painel do turno do Mania, a mesa da portaria e um iPhone de verdade (o celular foi o navegador de teste). Os números
(contraste, letra, tamanho de botão) foram medidos nesse navegador, em 390 × 844 e 844 × 390. O "teste" nas fotos do
diário é do save de teste, e não do jogo.
