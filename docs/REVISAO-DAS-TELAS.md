# Revisão das telas (menus, armários, tudo que se abre)

> **Uma tela nova já nasceu neste espírito** (2026-12-25, pedido do Renan fora da revisão): o mapa de destinos do Bebito Mobile
> (`docs/BEBITO-MOBILE.md`, "O mapa de destinos"), um objeto do mundo dele no lugar da lista de botões. Está no jogo desde o mesmo
> dia, quando ele mandou ligar tudo: vale de referência para as outras.

## COMECE AQUI

**Decisão do Renan (2026-12-23): estas são as PRIMEIRAS mudanças a fazer depois do evento de Natal.** Em 2026-12-28 ele mandou
começar ("deixe-as muito bonitas e detalhadas"). Estado: **o item 1 inteiro e a primeira tela do item 2 (o guarda-roupa de casa)
estão no jogo.** No mesmo dia ele mandou seguir com TODOS os passos do plano, na ordem ("não se esqueça de fazer todos bem
detalhados, bonitos e polidos. Deixando extremamente bem feitos e ainda intuitivos"): os vestiários, o ateliê e as araras, e
depois os itens 3 a 7, uma tela por vez, cada uma publicada quando estiver pronta. O item 8 (o calendário) ainda se planeja com ele.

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

### 5. Mochila de tecido (médio)

- [ ] Mochila aberta, com costura e bolsos, no lugar do painel meio transparente; retrato do item e só o nome (a
      descrição ao tocar); as seis vagas de roupa alinhadas (hoje são cinco e o "Acessório" sobra); o dinheiro numa carteirinha.

### 6. Acabamento comum (médio)

- [ ] Ícones desenhados nos botões fixos, no lugar de emoji (o emoji muda de desenho em cada aparelho).
- [ ] Um jeito só de fechar, no mesmo canto. Hoje são sete: "✕", "fechar ✕", "fechar", "sair", "sair da arara",
      "voltar pro jogo" e "agora não".
- [ ] Seis tamanhos de letra, o menor com 13 px (hoje 39 diferentes), e três ou quatro arredondamentos (hoje 53).
- [ ] A letra de mão que pede Segoe Script/Segoe Print/Bradley Hand (nove lugares do `style.css`) passa a usar a Caveat e
      a Kalam, que o jogo já carrega.
- [ ] Frase de ajuda só na primeira visita.

### 7. Detalhes (pequeno)

- [ ] O rostinho de quem fala do lado do nome (`retratoDoFalante`, `world/retratoDoElenco.ts`, já existe). A caixa
      costurada e a cor de cada um ficam. Tirar o emoji das escolhas simples.
- [ ] Xadrez: tudo numa mesa, o retrato da Estella, as peças capturadas dos lados, peças desenhadas no lugar das letras.
- [ ] Computador: papel de parede dos dois, ícones desenhados, um post-it.
- [ ] Ferramentas da estufa: a silhueta da carta com a cor da raridade no lugar da parede de "?".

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
