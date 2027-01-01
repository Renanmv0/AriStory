# Os chalés do rio 🏡

O destino da viagem dos bebitos.

## COMECE AQUI

**O pedido do Renan (2026-12-24), palavra por palavra:**

> A minha ideia é com que tenha alguma questzinha no clube ou no Vila-Lobos, onde alguém vai falar que tem um aeroporto
> próximo, que a gente deveria ir lá para ver os destinos. Lá no aeroporto teria um lugar que a gente veria os destinos
> possíveis, que por enquanto vai ser que vai ser um resort de férias, pode-se dizer assim. Eu quero que tenha uma vibe de um
> chalé onde tem um rio grande passando, o rio em movimento muito bem detalhado. O chalé seria um condomínio de casas, então
> vários chalés, teria um principal grandão, que eu acho que é uma vibe ele passar por cima do rio, então tem duas pernas de
> cada lado da casa no rio, isso é a principal. E eu acho fofo ter alguns castores construindo barragem, mordendo lenhas em
> volta. […] Então seria um negócio bem natural, com bastantes árvores, como se fosse uma floresta com flores, troncos de
> árvore jogados no chão. E ainda não sei o que pode ter lá. Pode criar coisas, depois eu julgo se gosto ou não. Mas como no
> aeroporto, eu quero que seja um lugar divertido de se explorar, mas que passe uma vibe mais relaxante. A minha ideia é que
> depois tenha algum mistério para fazer lá, uma missãozinha mais secreta, assim. […] depois a gente vai adicionar mais
> personagens. Ainda quero adicionar coisas ao aeroporto […] Claro que no destino a gente vai chegar em um aeroporto menor,
> onde nós pegaríamos um táxi para esse chalé. Ainda não decidi o nome do condomínio de chalés, ou do resort no caso.

**Estado: a etapa 1, o LUGAR; o gacha (os chaveiros, a roda d'água, as moedinhas, a pescaria, a CACHOEIRA
ACIMA e o OFURÔ LOTADO) e o PEDIDO DO DIA; o CHALÉ VIP, a CASA GRANDE com o dono do
condomínio e o CHALÉ DO CORAÇÃO, por fora e por dentro.** NO JOGO desde 2026-12-25, junto com a viagem
(`docs/VIAGEM-DOS-BEBITOS.md`). Os atalhos do ambiente de teste continuam:

- `https://renanmv0.github.io/AriStory/?aeroporto&chales` abre direto lá, no save à parte (`aristory.save.v1.aeroporto`);
- `…/?aeroporto&chales&casa` abre dentro da casa grande (a primeira visita ao dono); `…&coracao`, no chalé dos dois, já com a chave;
- `…/?aeroporto&chales&chegada` toca a **cena de abertura** outra vez (sem isso ela só toca uma vez por save); `&semChegada` pula;
- `…/?aeroporto&chales&vip` abre dentro do Chalé VIP; `…/?aeroporto&chales&chaveiros` dá um de cada chaveiro (a chave junto);
- `…/?aeroporto&ofuro` abre direto no Ofurô Lotado;
- `…/?aeroporto&chales&semChegada&pedido=esconde` abre com o **pedido do dia** que se quer ver (os ids estão em `pedidoDoDia/pedidos.ts`);
- `…/?aeroporto&cachoeira` abre direto na subida da Cachoeira Acima; `…/?aeroporto&chales&semChegada&em=-0.7,34.2`, no pé dela;
- a chave é a da viagem (`VIAGEM_NO_JOGO = true` em `src/eventos/ViagemDosBebitos.ts`): sem ela a cena nem é registrada;
- chega-se de táxi, vindo do aeroportinho da cidade de lá (`docs/AEROPORTINHO.md`): o táxi para no estacionamento de terra, e a cena de
  abertura começa quando os dois cruzam o pórtico (pedido dele, 2026-12-24). Volta-se pelo mesmo táxi.

**A ideia inteira, em etapas** (a ordem é escolha dele, depois de julgar o lugar):

1. ✅ o condomínio de chalés: o rio, a casa grande, a mata, os castores e o que se faz lá fora;
2. ✅ a chegada: o aeroporto pequeno, o táxi e o estacionamento de terra (`docs/AEROPORTINHO.md`), com o avião indo de verdade para lá;
3. ✅ no aeroporto grande, o lugar de ver os destinos (2026-12-25): a sala dos destinos, com o resort numa ilha flutuante
   (`docs/VIAGEM-DOS-BEBITOS.md`, "A sala dos destinos e o nome do resort");
4. ~~a questzinha no clube ou no Villa-Lobos: alguém conta que tem um aeroporto perto~~ — FEITA (2026-12-25): o Capy de férias
   (`docs/VIAGEM-DOS-BEBITOS.md`, "As férias do Capy"), que termina aqui, com ele de molho numa tina ao lado do ofurô;
5. ✅ por dentro: o Chalé VIP, a casa grande (com o DONO do condomínio) e o chalé dos dois;
6. mais MINIGAMES de ficha (as ideias em "Os próximos minigames de ficha", abaixo: ele escolhe), mais personagens e o MISTÉRIO do hóspede,
   que ainda NÃO se revela (ver a decisão dele, no item 4 de "O gacha, os chaveiros e o chalé especial").

**Perguntas ao Renan:** os nomes e as falas dos castores, do urso e do peixe; o que fica, o que sai e o que falta no lugar;
quais dos próximos minigames; e qual é a MARCA do hóspede misterioso.

**O que ele pediu depois (2026-12-24)**, palavra por palavra — o detalhe em "O gacha, os chaveiros e o chalé especial":

> Queria implementar algum sistema de gacha pra ele querer voltar e jogar novamente, então algum minigame ou atividade que de
> algum tipo de recurso que ele usa pra rodar um gacha […] E o misterio hospede do ultimo chale

> Acho que a secreta pode ser uma entrada para o chalé especial, um chale maior e mais bonito que quero que voce faça. que
> podemos enfeitar com os premios, mas tambem quero podemos gamhae chaveiros que andem na nossa cintura que podemos colocar em
> um novo mini slot de chaveiros que quero que adicione no inventario. Ele fica pendurado na nossa cintura, dai teriam
> variações e raridades que ele teria que colecionar.

> Depois, preciso que em algum lugar do condomínio chalés tenha um lugar para vermos qual chaveiros já temos e as silhuetas
> com ??? dos que ainda não desbloqueamos, inclusive queria mais chaveiros, gostei bastante dos de personagens, mas queria
> outros de outras coisas, como um do cinnamorol, um de frisbee e vários outros que façam referências a outras coisas do jogo

> pode fazer a roda d'agua! Uma animação bem bonita e bem feita pra tirar as capsula que vem os chaveiros, vamos fazer alguns
> minigames que vão dar as fichas, pode ser um de pescar, mas vamos tentar fazer de forma que nao parece que estamos machucando
> os peixes, mas irao ter mais minigames depois

> Inclusive ao pegar chaveiros repetidos, ganhamos uma outra moedinha que podemos trocar por chaveiros que ainda nao temos, mas
> tem que ser bastante moedinhas para trocar por um novo, ainda mais nos raros

> Vamos fazer com que o gacha seja somente de chaveiros, porem o premio secreto do gacha (que é pra ser o mais raro) sera um
> chaveiro com uma chave mesmo, dai poderiamos falar com o dono do condominio dentro do predio central e ele nos dara o parabens
> e diz que é o premio secreto, acesso ao Chale VIP! Mas por agora foque em construir o chale maior! Nao precisa ser grande como
> o predio central, mas um chale mais espaçoso e mais premium

> O predio central (que fica acima do lago) tem as janelas como desenhos mesmo, gostaria que fossem modelos na parte de dentro,
> mas ao entrar pela porta sera outro ambiente (igual voce fez no chale vip). E o chale de coração é o primeiro que vamos usar
> entao faça o interior dele tambem, mas menor do que o VIP claro. Antes de podermos entrar nele temos que falar com o dono do
> condominio, que vai ser um Ursão alto e bem vestido, que é viciado em peixes, ele tem aquarios e quadros de peixes, mas ele não
> come, so adora eles. Ele tem um aquario em cima da mesa com um peixe de estimação que fala engraçado, ele tenta falar com um
> secretário chique mas sempre fala um fato interessante sobre peixes depois, uma curiosidade aleatoria sobre algum peixe. O Urso
> é bem vestido e parece intimidador mas é gente boa, fala serio sobre o condomínio mas mais animaod falando sobre peixes

> Eu queria que criasse uma cena de abertura quando vamos a primeira vez pra lá. Então quando aparecemos no chalé a primeira
> vez, o gravetinho, ele recebe a gente e fala pra falar com o seu Aquino na casa principal. Ele fala rapidinho o que tem no
> condomínio pra gente fazer. Mantém a personalidade dele bem única. Uma característica para ele, como os outros castores também
> têm. Algum detalhe na cabeça, alguma roupinha específica, algo que deixe ele bonitinho e único e memorável.

E a descida de boia fica como está: "Por enquanto vamos deixar so a animação mesmo".

**O nome do resort é VILLA KOI**, com dois L (escolha do Renan, 2026-12-25; `world/chales/nome.ts`).

**Provisório, à espera dele:** os nomes dos castores (Seu Toco, Dona Tora, Gravetinho), do
urso (Seu Aquino) e do peixe (Nemésio), TODAS as falas e os textos das memórias. O nome só aparece escrito na prancha do pórtico e no cartão da cena.

## O lugar

Do norte para o sul, seguindo a água: a **cachoeira** e o poço com o **cais da boia** → a **casa grande** por cima do rio, com
uma perna de pedra em cada margem, a varanda, a roda d'água e as luzinhas → as **pedras de pular** → a **ponte** de madeira
com os corações → o **remanso** com a toca dos castores → a **barragem** → o rio de baixo, 60 cm mais fundo, que some na
floresta. Seis chalezinhos (o do coração é o dos dois), a fogueira, o ofurô, a rede, o pórtico de troncos, os lampiões.

**O que se faz** (todas em `src/eventos/chales/`):

| onde | o quê |
|---|---|
| o cais | **descer o rio de boia** (`descerORio.ts`): os dois numa boia de dois lugares, sem apertar nada, ~45 s — a cachoeira, o ECO debaixo da casa grande, o pulo por cima das pedras, deitar para caber embaixo da ponte ("Ponte pede beijo!"), o remanso, e o Gravetinho empurrando os dois para a margem |
| a pedra do meio | a **foto** com a casa grande atrás, e o castor penetra |
| a ponte | olhar a casa grande |
| a barragem | a **Dona Tora** e a missão dos **cinco gravetos** (`obraDosCastores.ts`): um brilhinho em cima de cada um na mata, o maço cresce na mão de quem joga; com os cinco, a família termina a obra, põe o coração de gravetos (que FICA) e bate o rabo |
| a árvore roída | o **Seu Toco** e o "MADEIRAAA!" (é amanhã) |
| a prainha | chamar o **Gravetinho**, que fica "dez minutos" embaixo d'água |
| o ofurô | de roupa de banho, "sopa de bebito" |
| a mata | a rede, a fogueira, três troncos de sentar, e a **roda de cogumelos** que acende um por um, e em que um fica aceso para sempre a cada ~8 chaveiros (`eventos/chales/aRodaDeCogumelos.ts`) — a semente do mistério: ninguém explica |
| a chegada | a **recepção do Gravetinho** (abaixo) e o **mural dos chaveiros** |
| as portas | a **casa grande** (aberta: é lá que se fala com o dono), o **chalé do coração** (só com a chave que ele dá) e o Chalé VIP |

Memórias: "O recepcionista oficial", "Rio abaixo", "Nós três no rio", "Sopa de bebito", "Padrinhos da barragem", "O mural dos chaveiros", "A carpa que cospe".

## A cena de abertura: o recepcionista oficial

Na primeira vez que os dois CRUZAM o pórtico, vindos do estacionamento (`src/eventos/chales/chegada.ts`, 42 falas PROVISÓRIAS): o lugar visto por
trás deles; um balcãozinho de graveto com a placa "RESEPSÃO" a carvão e ninguém; quem joga toca o sininho; um barquinho de papel
NAVEGA atrás do tampo ("Barquinho navega na ÁGUA, bebito") e, embaixo dele, pula o **Gravetinho**: "Recepcionista, guia,
salva-vidas e VICE-DONO!" ("O dono ainda não sabe").

- **O jeito dele**: tem pressa de tudo, aumenta tudo e se deu o cargo sozinho. **Na cabeça**, o barquinho de papel dobrado do mapa
  do condomínio (`world/chales/barquinho.ts`), com uma folha de vela; **nos braços**, as boinhas que a mãe obriga ("Mas você é um
  castor." "FALA ISSO PRA ELA!"); **na boca**, um dentão e outro ainda nascendo. O chaveiro dele é igual;
- **a visita-relâmpago**: numa respirada só (fala acelerada), um corte por frase e os três em cada lugar — a boia, a roda d'água, a
  pescaria, o ofurô, o pai na árvore, a **Cachoeira Acima** (pedido do Renan, 2026-12-25: ele sobe os degraus de água aos pulos
  enquanto fala, e no último vira para a tela de braços para cima) e a barragem "que eu fiz SOZINHO", com a Dona Tora ouvindo.
  Quem já viu a abertura vê de novo pelo sininho ("O que tem pra fazer aqui?"). `SO=visita` do `scripts/chales.mjs` testa só ela. Os cogumelos e o último chalé
  ficam de fora, de propósito: são segredo;
- **o recado**: a chave do chalé está com o **Seu Aquino**, na casa grande; "Ele é… GRANDE". Que ele é um urso, ninguém conta. Quem já
  conhecia o dono (o save de antes) ouve outra fala;
- "aqui é proibido correr", e ele sai correndo para o rio. Fica a memória "O recepcionista oficial" e o prompt **"Tocar o
  sininho"**: ele aparece de novo e refaz a visita, se pedirem.

O balcão é `world/chales/recepcao.ts` (`naRecepcao(lado, y, frente)` dá os lugares em volta dele). Ele fica do lado de dentro do
pórtico, à esquerda de quem entra, e não tapa a trilha nem o mural. Quem volta de dentro de um chalé não é recebido: a cena olha se a dupla está no pórtico.

## O gacha, os chaveiros e o chalé especial

Por partes, nesta ordem:

1. ✅ **os chaveiros** (o mini slot, a coleção, os 127 modelos (79 na primeira leva, 48 na segunda), o balanço na cintura e o mural da chegada) — só no `?aeroporto`;
2. ✅ **a roda d'água** é a máquina (a ficha entra, a roda pesca uma bolota, a bolota abre num chaveiro), com as
   **moedinhas** dos repetidos, e ✅ **a pescaria sem anzol**, o primeiro minigame que dá fichas. "Irao ter mais minigames
   depois": **quais, ele diz**;
3. ✅ **o Chalé VIP** (o lugar): maior e mais premium, por fora e por dentro. **Falta a história que ele decidiu**: levar a chave ao
   DONO DO CONDOMÍNIO, dentro do prédio central, que dá os parabéns e libera o acesso. **Quem é o dono, ele ainda não disse.** Até lá
   a própria chave abre a porta (`temAcesso`, em `eventos/chales/chaleVip.ts`, é o único lugar a mudar). E falta enfeitar o chalé
   com os prêmios escolhidos à mão: hoje as três redomas mostram sozinhas os chaveiros mais raros da coleção;
4. **o hóspede misterioso** do último chalé. **NÃO REVELAR** (decisão do Renan, 2026-12-25), palavra por palavra:

   > O mistério do hóspede continuará um mistério ainda por um tempo, tendo dicas em alguns lugares, talvez alguma coisa que sempre
   > lembre ele. Então, tipo, em cada lugar que a gente for, vai ter uma pista que você saiba que é esse personagem secreto, mas ainda
   > não vamos revelar, só num grande momento.

   **Em 2027-01-01 ele decidiu o grande momento:** o segredo de quem completa os 127 chaveiros, o avesso da Villa Koi, com o plano inteiro em
   `docs/O-AVESSO.md` (nada no jogo ainda). Até lá, e fora dele, continua sem dizer quem é. **A regra:** todo lugar NOVO da viagem ganha uma pista com a MESMA marca, sem ninguém explicar. As pistas
   de hoje: o ÚLTIMO CHALÉ, que desde 2027-01-01 fica um pouco afastado dos outros, no fim de uma trilha sem lampião (pedido do Renan: "de forma
   que de curiosidade de ir la ver"), com a luz mais forte do condomínio, uma xícara quente no degrau e a porta em que se bate (`eventos/chales/ultimoChale.ts`:
   a luz apaga e volta; respondem de dentro; a xícara); a luz dele, sempre acesa (e a da maquete da casa grande, que pisca sem ter fio); o Seu Aquino mudando de assunto
   ("Paga em dia."); e o livro de visitas ("Vim por uma noite. Já faz tempo."); e a lanterna acesa com a xícara
   quente na beira da Cachoeira Acima, aos 35 m (já com a marca abaixo). **A marca que eu sugeri, à espera dele:** uma luzinha acesa que
   ninguém acendeu, com uma xícara ainda quente do lado (ele acabou de sair).

### Os próximos minigames de ficha (ele escolheu o primeiro, 2026-12-25)

**A primeira leva foi recusada** (fotógrafo da mata, barquinho de papel, quiz do Nemésio, esconde-esconde, torre de pedras, tapa-goteira, coral dos
sapos): calma demais. Palavra por palavra:

> Não gostei muito das ideias. Eu até gostei delas, mas gostaria de uma coisa que ele achasse mais divertido. Pense como um design de jogos. Crie
> alguém que pesquise na internet sobre minigames de outros jogos que fizeram mais sucesso, minigames que aparecem em eventos de jogos, coisas que
> podemos nos basear para criar mais minigames aqui.

**O que a pesquisa mostrou** (pelos resumos da busca: a rede daqui não abre as páginas): os minigames queridos têm um gesto só, entendido na hora; o
"mais um ou paro?"; a queda que é a piada; recomeço imediato com recorde; sorte com controle; e um motivo para voltar amanhã.

**As regras dele que valem para todos:** nada de apertar na hora certa, nada que pareça machucar bicho, nada que lembre rato, a descida de boia continua
só animação. Paga ~3 fichas por partida (a régua da pescaria), com bônus por recorde, e ninguém sai sem nenhuma.

**As cinco propostas** (nomes provisórios), na ordem em que eu faria:

1. ✅ FEITA (ver "Cachoeira Acima", abaixo) — **Cachoeira Acima** ([Crossy Road](https://en.wikipedia.org/wiki/Crossy_Road), feito em cima do "só mais uma"): pular de tronco em tronco cachoeira acima, um
   toque por pulo; o tronco afunda depois de pisado, a espuma sobe atrás, e as fichas ficam nos troncos piores. Caiu, desce tudo de volta e recomeça na hora.
   A bandeirinha do recorde fica na pedra. O par vem atrás e às vezes fica pendurado: voltar para buscar ou seguir? A ligação com o nome é uma LENDA
   DE VERDADE, chinesa, que o Japão adotou: a carpa que sobe a cachoeira vira dragão ([Longmen](https://en.wikipedia.org/wiki/Longmen_(mythology))).
2. **Tronco Maluco** (o [esporte dos lenhadores](https://en.wikipedia.org/wiki/Logrolling_(sport)) e os minigames de derrubar do Mario Party): dois num tronco
   boiando, correndo para o outro cair. Rivais em fila, cada um com um truque; no fim o Seu Aquino pisa e o tronco afunda.
3. **Só Mais Um Tesouro** ([Deep Sea Adventure](https://thethoughtfulgamer.com/2018/11/28/deep-sea-adventure-review/)): mergulhar com um ar só para os dois; cada achado
   pesa e gasta mais ar. Cuidado: a crítica do original é ficar igual toda vez, então cada mergulho tem um acontecimento sorteado.
4. **Gangorra do Castor** ([Monkey Target](https://www.nintendolife.com/news/2021/10/bonito-days-is-basically-monkey-balls-monkey-target-but-transformed-into-a-full-game)):
   o Seu Toco pula numa ponta, quem joga voa e plana de guarda-chuva até as boias; quanto menor a boia, mais vale.
5. **A Palestra do Seu Aquino** (o [cinema do Yakuza: Like a Dragon](https://gamefreaks365.com/best-mini-games-in-yakuza-like-a-dragon/)): trezentos slides de
   peixe e os dois lutando contra o sono. Lá o original é de apertar na hora: aqui teria que ser de arrastar. É a mais engraçada e a que gasta mais rápido.

Descartadas na pesquisa: entregas e corridas (já há a de carrinho), quicar bolinha (repete a roda da sorte), cozinha a dois (é o Mania), pega-pega e cartas
(dependem de gente ou são longos demais).

### Os chaveiros (parte 1, feita)

- **O que são**: 26 figuras em três raridades (comum, rara com um detalhe a mais, dourada inteira de ouro com faíscas) e a
  secreta, a **chave do chalé**: 79. A turma (com o Cinnamoroll) e as coisas do jogo: a casquinha, o Bebito Mobile, as duas
  metades do coração, o cogumelo, o frisbee, a roda gigante (que gira andando), o patim (o raro é o de gelo), o peão e o cavalo
  da Estella, a barraca da clareira, o pote de vaga-lumes, o radinho, a abóbora, a arepita, o brigadeiro (o raro é o beijinho),
  o avião da WMB, o orelhão e o six seven. As fichas em `src/world/chaveirosData.ts` (sem three), os modelos em
  `src/world/chaveiros/` (`figuras.ts` e `coisas.ts`, com a `forja.ts` de ferramenta). A comum tem o metal de aço, a rara o rosé, a dourada o ouro. O "meio coração" são duas metades: o
  Ari leva a do "R", o Renan a do "A". Nomes provisórios.
- **Onde ficam**: um MINI SLOT só dele no alto da mochila — não é uma sétima vaga de roupa (`SLOTS_ROUPA` é lida pelas lojas,
  pelo ateliê e pelos armários). Tocar nele abre a coleção (`src/ui/painelDeChaveiros.ts`): o boneco de perto na cintura e as
  figuras, uma por linha; a que falta é uma sombra "???".
- **No save**: `chaveiros?: { tem, usa }` (`core/SaveState.ts`). A coleção é do CASAL, com a conta de repetidos (`tem`), e cada
  um pendura o seu (`usa`). O campo só nasce com o primeiro chaveiro: o save do jogo oficial não muda.
- **No corpo**: `src/characters/ChaveiroNaCintura.ts`, um pêndulo de duas partes empurrado pela mudança de velocidade do gancho
  no mundo (vale andando, na boia, no carro, sem a cena saber). Ele se acomoda na roupa medida (`medirPorBaixo`) e na coxa, some
  no traje de banho e deita em cima da perna de quem senta.
- **Para dar um**: `g.ganharChaveiro(id)` devolve quantos deste há agora (1 é novo); `g.quantosChaveiros(id)`.
- **O mural** (`src/world/chales/muralDeChaveiros.ts`, a conversa em `src/eventos/chales/mural.ts`): um painel de tábuas com
  telhadinho na chegada, de frente para a trilha. Cada figura é uma coluna, da comum à dourada (a medalhinha da esquerda); os que
  os dois têm ficam pendurados no pino, balançando, os que faltam são sombra com "???", a chave tem um nicho aceso só dela, e a
  placa diz quantos são. "Ver os chaveiros" leva a câmera até ele (no celular em pé ela passeia de ponta a ponta) e dali se
  escolhe um para a cintura. No computador o mouse diz o nome e o clique balança. São os mesmos retratos do painel, num atlas só:
  127 chaveiros em dois desenhos, em três faixas de 14 (a de baixo é a coleção da vovó).
- **Ver agora**: `?aeroporto&chales&chaveiros` põe um de cada na coleção do save de teste, sem precisar da roda.
- **Chaveiro novo**: uma linha em `chaveirosData.ts` e uma função em `chaveiros/coisas.ts`; o painel, o retrato, o mural (cabem
  42 figuras em três faixas; hoje são todas) e o corpo saem sozinhos. Até uns 24 mil triângulos e 5 desenhos; figura funda
  demais não assenta no colo de quem senta: `chato` achata (a barraca).

### A segunda coleção e a roda da vovó (2026-12-28, pedido do Ari pelo Renan)

O pedido: um chaveiro do Noel, mais chaveiros, "se colocarmos tudo na mesma roda d'água vai ficar muito difícil pegar tudo", a Hello Kitty (de que ele
gosta), a Rubina (a melhor amiga dele, a partir de fotos que ficam FORA do repositório, que é público) e um botão para pular a animação.

- **A coleção**: 16 figuras em três raridades, 48 chaveiros, em `src/world/chaveiros/turma.ts` — o Noel em três roupas (de leque aberto e avental; de
  Papai Noel, com o raro entalado na árvore; e a prova de roupa da Estella, de rena e de presente), a Hello Kitty (a rara de moranguinho), a Rubina (a
  rara de palhacinha), e quem da turma ainda não tinha o seu: o Mano, a Estella, a Gina, o Gatito, o Flynn, a Valentina, a Tia Liz, a Luna, a Sol, a
  Estrella e o Seu Aquino com o Nemésio. O Pibble já era da primeira. Nomes PROVISÓRIOS.
- **Onde**: a **roda da vovó**, logo depois da ponte, na outra margem (`RODA_DA_VOVO` em `planta.ts`). É a mesma máquina, em rosa, lilás, manteiga e menta,
  com uma castora de coque prateado, óculos, pérolas e xale. A ficha e a moedinha são as mesmas; as garantias são contas DELA (`vovo` no save da roda); a
  chave do chalé só sai da do vovô. A coleção dela leva uns 120 giros. No código, tudo da roda vive num `palco`, e a segunda é o palco noutro lugar.
- **As festas**: na primeira vez que sai o Noel, a Rubina ou a Hello Kitty, os dois comemoram com falas deles (`FESTAS`, em `girarARoda.ts`; PROVISÓRIAS).
- **Pular**: o botão "Pular" no canto de baixo (ou a tecla P), nas duas rodas, da ficha até a bolota tremer: um clarão, a bolota já está no ninho e o prêmio
  sobe. Nada muda na sorte: o chaveiro já estava no save.

### A roda da sorte (parte 2, feita)

- **Onde**: num deque na beira do rio, do lado da casa grande (`RODA_DA_SORTE` em `planta.ts`; "🎡 Pescar uma bolota").
- **O que acontece**: um dá a ficha ao CASTOR DE MADEIRA (o vovô), o outro puxa o rabo dele, e a roda dispara. Os copos passam
  pelo rio, um pesca uma BOLOTA, ela cai no funil, desce a calha em espiral batendo nos sininhos e para no ninho, na frente dos
  dois. Ali a cor dela vai mudando (o suspense), ela treme, a casca abre, e o chaveiro sobe girando num raio de luz. Comum leva
  ~9 s; rara e dourada, ~17 s; a secreta, ~20 s. Segurar o E apressa, e o botão Pular (ou o P) vai direto ao prêmio.
- **As contas** são puras, em `src/minigames/rodaDagua/` (mudar a sorte é mudar `SORTE` ali): dourada 10% e rara 28% num giro
  qualquer; no máximo 5 giros sem rara e 10 sem dourada; em 60% das vezes a roda escolhe entre os que FALTAM; a chave do chalé
  vem entre o 25º e o 50º giro (escolha do Renan, 2026-12-27; era do 12º ao 30º, perto demais). A coleção inteira leva uns 190 giros. O chaveiro e a ficha já estão no save quando a roda começa
  a girar: fechar o jogo no meio não perde nada.
- **As MOEDINHAS**: um repetido vira 1 (comum), 3 (rara) ou 8 (dourada). Um que falta custa 15, 40 ou 90, escolhido na sombra
  do painel ou do mural. A chave não se compra.
- **As fichas**: a primeira do dia é da casa (está no pé do castor); as outras vêm dos minigames (`g.ganharFichas(n)`).
- **No save**: `roda?: RodaNoSave`, que só nasce com a primeira ficha — o save do jogo oficial não muda.
- **O código**: a máquina em `src/world/chales/rodaDaSorte.ts` e `bolotas.ts`, a cena em `src/eventos/chales/girarARoda.ts`, o
  cartão em `src/ui/cartaoDaSorte.ts`, a troca em `src/ui/painelDeChaveiros.ts`.

### A pescaria sem anzol (parte 2, feita)

- **Onde**: um tablado com duas almofadas na beira do remanso (`src/world/chales/pesqueiro.ts`; "🎣 Pescar sem anzol").
- **A ideia**: na ponta da vara não tem anzol, tem uma CESTINHA com uma migalha de pão. Quem joga leva a cestinha pela água, vista
  de cima; o peixe que confia (o coração dele enche) encosta o nariz, deixa na cestinha o que achou no fundo, come a migalha, dá
  um beijinho de bolha e vai embora pulando. Ninguém é fisgado, puxado nem sai da água. Cestinha com pressa assusta: ele foge com
  um "!", passa um tempo desconfiado e volta. Não há hora certa de apertar nada.
- **Quem nada ali**: a bolotinha (enxerida, não tem medo, quase só traz tralha), o lambari, a carpa, o listrado (tímido, quase
  sempre com ficha) e o BIGODUDO (raro, no máximo um por rodada, três fichas).
- **Uma rodada**: cinco migalhas, ~1 minuto, ~3 fichas para quem vai com calma e ~2 para quem corre. A tralha (a bota, a colher,
  o patinho, os óculos, a xícara, o guarda-chuvinha) o Gravetinho leva no fim: três valem uma ficha, e ninguém sai sem nenhuma.
  O que vem na cestinha entra no save na hora. O E (✨ no celular) guarda a vara no meio.
- **O código**: as regras em `src/minigames/pescaria/` (sem three; no celular em pé o poço é mais alto e mais estreito,
  `POCO_EM_PE`), a cena em `src/eventos/chales/pescaria.ts`, os peixes em `src/world/chales/peixes.ts`, a vara em
  `varaDeCestinha.ts`, o placar em `src/ui/placarDaPescaria.ts`.
- **Provisório**: todas as falas, os nomes dos peixes e a memória "Pescaria sem anzol".
- **Minigame novo de fichas**: `g.ganharFichas(n)` na hora em que se ganha, e `mostrarBolsa(g.roda())` para a conta aparecer.

### Cachoeira Acima (o minigame, feito em 2026-12-25)

**O pedido, palavra por palavra:**

> Então vamos fazer o cachoeiro acima. Faça em uma região do lago que não está sendo usada para não ocupar lugar de mais nada dentro por agora. E faça do
> jeito que você achar melhor. Pode fazer um jogo complexo com várias mecânicas, apesar da ideia principal ser simples, mas com animaizinhos passando. A
> pergunta que você fez a 2 pode fazer do jeito que você acha que vai funcionar melhor. E gaste um bom tempo para fazer um minigame bem feito. Os minigames
> são para ser bem divertidos, dinâmicos, bem feitos e que ele queira jogar mais vezes.

- **Onde**: no rio de baixo, na margem do pórtico, depois da barragem — não havia nada ali (`src/world/chales/pocoDaSubidaPlanta.ts`, `POCO`). No pé
  ficam a cachoeira em degraus sumindo numa nuvem, a PEDRA com a carpa que vira dragão riscada ("🪨 Olhar a pedra" conta a lenda) e a tabuinha do
  recorde. "🐟 Subir a cachoeira" leva para uma cena só dela (`cachoeira-acima`), que não pesa nos chalés.
- **O gesto**: um só. Um toque (ou ↑, espaço, E) pula um degrau para cima; arrastar (ou as setas) vai de lado ou para trás. Nada de apertar na hora certa.
- **A pressa** é a ESPUMA, que sobe atrás e nunca para. Caiu ou foi pego, os dois descem de boia rindo, e "De novo!" recomeça na hora.
- **O que se pisa**: a laje de pedra, o tronco que corre, o tronco PODRE (aguenta um, e não dois), a ninfeia, a tartaruga (algumas mergulham, com aviso),
  a capivara (com a laranjinha na cabeça). **O que atravessa**: a família de patos (bronca de "quack"), a lontra que desce assobiando. **O que ajuda**: o cogumelo
  que joga para cima, o sapo no ombro que pesca os prêmios com a língua, o coração (a boia de volta), as cinco ESCAMAS que chamam a CARPA DOURADA, e o portão a
  cada 50 m, onde a carpa vira DRAGÃO e leva os dois pelas nuvens. Ninguém se machuca: em bicho se pega carona.
- **A dois** (a decisão que ele deixou comigo): quem joga é um; o outro vem atrás pelo mesmo caminho e é a REDE — quem cai na água ganha a boia dele, uma
  vez. Só que às vezes ele fica PENDURADO: dá para voltar e puxar (o abraço para o tempo e empurra a espuma) ou seguir sem rede, e ele volta mais adiante.
- **Os lugares** mudam com a altura: a mata, o bambuzal, a tarde de bordos com o portão vermelho, a noite de lanternas, a aurora de cerejeiras e as nuvens. No
  caminho aparecem o Gravetinho (12 m, "ATÉ AQUI EU JÁ VIM (de boinha)") e o Seu Aquino batendo palmas (26 m).
- **A pista do hóspede** está aos 35 m: a lanterna acesa que ninguém acendeu e a xícara ainda quente. Na volta, os dois estranham e ninguém explica.
- **Fichas**: as do caminho, uma por altura (25, 50, 100, 150, 200, 300 m), uma pelo recorde e duas pela missão do dia (oito missões, a mesma o dia todo). Quem
  tentou nunca volta sem nenhuma. **Cada uma entra no save na hora em que é ganha** (`Subida.pagar`), e o recorde junto: fechar o
  jogo no meio da subida não perde nada (antes, só as do caminho; as outras esperavam o fim). O total aparece no resultado ("Na
  bolsa"), no alto da tela na volta à beira do rio (`mostrarBolsaUmPouco`) e no painel dos chaveiros, do lado das moedinhas.
- **O balanço** (`scripts/cachoeira.mjs`, milhares de subidas de robô): quem está começando sobe ~36 m e ganha ~2,6 fichas em ~40 s; quem joga normal, ~78 m e
  ~3,5 fichas; quem joga bem, ~147 m e ~6; o afobado para nos 19 m. Nunca há beco sem saída.
- **O código**: as regras em `src/minigames/cachoeira/` (`fileiras`: o caminho por semente; `index`: a subida; `piloto`: os robôs), sem three. A cena em
  `src/scenes/cachoeiraAcima.ts`; quem a toca, em `src/eventos/chales/cachoeira/` (`subida` manda, `corpos` põe a dupla, `palco` monta e recicla as fileiras,
  `zonas` as cores, `cameos`, `noPe` a entrada); as peças em `src/world/chales/cachoeiraAcima/`; o placar em `src/ui/placarDaCachoeira.ts`.
- **O motor ganhou** o gesto de cena (`gestosNaCena` no `SceneDef` e `g.gesto()`): o toque e o arrasto viram direção, sem joystick, e a tecla
  segurada continua pulando.
- **Provisório**: todas as falas, os gritos em balão, as missões, a marca da pista e as memórias "De baixo parecia pequena" e "A carpa que virou dragão".

### Ofurô Lotado (o minigame, feito em 2026-12-29)

**O pedido, palavra por palavra:**

> Agora pode começar pelo minigame do ofurô lotado. Eu quero que seja extremamente bem feito, que tenha uma boa física, que seja muito detalhado e
> bonitinho e intuitivo de se jogar. Quero que a premiação de fichas seja correta e que faça sentido, não seja tão poucas, não sejam muitas. E que os
> desenhos das pessoinhas no ofurô seja muito bem feito. E os personagens que mais gostamos.

- **O jogo**: um hóspede por vez, na nuvem de vapor em cima da tina. Arrasta (ou move o mouse, ou ← →) e solta: ele cai na água. **Dois iguais que se
  encostam se abraçam e viram o hóspede seguinte, maior.** Transbordou, todo mundo pula para fora rindo e a partida acaba. Ninguém se machuca nem some.
- **A ordem** (`HOSPEDES`, em `src/minigames/ofuro/index.ts`): patinho, Gravetinho, Pelusa, Josefina, Pibble, Noel, Gatito, Walter, Capy (com a boia de
  unicórnio), Cookie e o Seu Aquino de touquinha. Dois Seu Aquinos se abraçam, a tina esvazia inteira e vem o prêmio grande.
- **Onde**: na mata, atrás do ofurô redondo (`LUGARES.lotado`), uma tina de verdade com dez hóspedes de molho e a placa "LOTADO (cabe mais um)".
  "🛁 Encher o ofurô" leva à cena dela (`ofuro-lotado`), que não pesa nos chalés. O Gravetinho mostra o lugar na visita-relâmpago.
- **O MENU** (2026-12-29, pedido do Renan: "não ficou muito claro quais missões que tínhamos para fazer"; `src/ui/menuDoOfuro.ts`): interagir com a tina
  abre a missão do dia numa plaquinha de madeira (quanto falta, o prêmio, o carimbo "FEITA"), o que dá ficha, o recorde e quem já entrou, com "Encher a tina"
  ou, se ficou uma no meio, "Continuar a tina" e "Começar outra". Dentro do jogo, o botão do canto (no lugar do "Sair") mostra a missão andando e abre o mesmo
  menu com a tina parada; é por ele que se sai. Só a primeira vez tem a conversa antes. As contas do menu: `eventos/chales/ofuro/guardada.ts`.
- **A física** (`src/minigames/ofuro/fisica.ts`): bolas macias num passo fixo de 1/120 s, com peso por tamanho, atrito, rolar, e a ÁGUA: o nível sobe com quem
  entra, empurra para cima e freia. A mesma semente dá a mesma partida.
- **A RABADA do Seu Toco** (F, ou o botão): sacode a tina e junta quem estava quase se encostando. Começa com uma, ganha outra a cada 18 hóspedes, guarda duas.
- **O que ajuda a ler**: a linha pontilhada até onde ele cai, o anel que fica rosa quando vai haver abraço, quem vem depois, e a família inteira do lado,
  com "?" em quem ainda não entrou. Nada de apertar na hora certa: dá para pensar o tempo que quiser.
- **A tina FICA GUARDADA** (`aristory.ofuro-no-meio`): sair no meio, fechar o jogo ou recarregar, e ela está do jeito que ficou.
- **Fichas**: na cabeça de um hóspede de vez em quando (paga no abraço dele), uma por hóspede grande que estreia na partida (do Gatito em diante), uma pelo
  recorde e duas pela missão do dia (sete missões, `missoes.ts`). **Cada uma entra no save na hora.** A partida normal rende ~6 em ~3 min: ~2 por minuto, um pouco menos
  que a pescaria com calma (~3), porque ninguém tem pressa aqui; quem solta correndo ganha menos (há um tempo mínimo entre duas fichas de cabeça).
- **O balanço** (`scripts/ofuro.mjs`, partidas de cinco robôs): afobado ~3 fichas e ~520 pontos; normal ~6 e ~960; bom ~7 e ~1200; mestre ~8 e ~1400. O Seu
  Aquino é raro de propósito.
- **O código**: as regras em `src/minigames/ofuro/` (`fisica`, `index`, `missoes`, `piloto`), sem three; a cena em `src/scenes/ofuroLotado.ts`; quem a toca em
  `src/eventos/chales/ofuro/` (`partida` manda, `hospedes` desenha os bichinhos em lote, `dupla` põe os dois e o Seu Toco, `naBeira` a entrada e a volta); as
  peças em `src/world/chales/ofuro/` (`bichinhos`, `cenario`, `naMata`); a água em `src/core/aguaDoOfuro.ts`; o placar em `src/ui/placarDoOfuro.ts`.
- **A água são três folhas**: o fundo saturado ATRÁS dos hóspedes, um véu fino na frente e a tampa. Uma folha só, na frente, lavava os rostos.
- **No celular o dedo é lido pelos eventos de TOQUE**, e não pelos de ponteiro: segurar parado para mirar é um toque longo, que o Safari cancela.
- **Provisório**: todas as falas, os gritos em balão, a placa, as missões e as memórias "Cabe mais um" e "De terno no ofurô".

### O pedido do dia (feito em 2026-12-29)

Pedido dele: "Por enquanto, quem faz pedido são os 5 moradores, ou o Nemésio, ou o Aquino, ou o Gravetinho, ou a Dona Tora, ou o seu Toco."
Um morador por dia deixa um recado na **caixinha da entrada**, pede uma coisinha simples e paga **uma ficha**: sempre há um motivo para passar lá.

- **Quinze pedidos, três de cada um**: *Seu Toco* (os óculos, a marmita que está com a Dona Tora, os três cones), *Dona Tora* (a colher de pau, os três
  lenços que o vento levou, o pão de mel para o Seu Aquino), *Gravetinho* (o barquinho de papel, as três pedras mágicas, o **esconde-esconde** com ele),
  *Nemésio* (o monóculo que caiu pela janela, o censo do resort — olhar, contar e voltar com o número —, o memorando para o Seu Aquino, que está na
  mesma mesa) e *Seu Aquino* (a gravata de peixinhos, dar bom dia para a Lurdes, a carpa da fonte, e as três folhas do relatório).
- **As contas**: os cinco se revezam, então cada um pede uma vez a cada cinco dias, e o mesmo pedido só volta em quinze (com a coisa noutro lugar). O dia
  vira à meia-noite do aparelho. Antes de conhecer o Seu Aquino, só os três castores pedem. Uma ficha por dia, uma vez só, nos dois aparelhos: o save
  guarda números que só crescem, com a data na frente (`estado.ts`), porque os progressos de dois aparelhos se juntam pelo maior. Aparelho com o relógio
  atrasado vale pelo último dia que o save viu.
- **Dois jeitos de começar**: ler o recado (a bandeirinha da caixinha fica em pé quando há um novo) ou falar direto com quem pede (o rótulo dele muda).
  O próximo passo aparece no cartãozinho do canto e no diário, só dentro do resort.
- **Cada recado é um papel**, na letra de quem escreveu (`recados.ts`, com o pintor das cartinhas da árvore dos desejos): o do Seu Toco foi mordido, o da
  Dona Tora tem florzinha, o do Gravetinho é o mapa do resort do avesso, o do Nemésio molhou e o do Seu Aquino tem o carimbo "É SÉRIO".
- **O que se procura brilha** no chão, no vão entre as trilhas (`LOCAIS`, em `world/chales/pedidoDoDiaPlanta.ts`), e depois vai na mão de quem joga até a entrega.
- **Fica até o fim do dia**: o Seu Toco de óculos, os cones em volta da árvore. O Nemésio fica sem o monóculo até ele voltar.
- **Onde está o código**: `src/eventos/chales/pedidoDoDia/` (`pedidos` os textos e as regras, `estado` o save e a conversa, `recados` os papéis, `noResort` a
  caixinha, as coisas e o esconde-esconde) e `src/world/chales/pedidoDoDia.ts` (as peças). As cenas de cada morador perguntam `conversar(g, quem, …)` antes
  da prosa de sempre. Pedido novo: uma ficha em `PEDIDOS` (três por morador, para o rodízio de quinze fechar) e, se for coisa nova, uma peça.
- **Provisório**: todos os textos dos quinze, o nome "Lurdes" da carpa da fonte e as memórias "Boa vizinhança" e "Já são de casa".

### O que fazer: a caderneta de carimbos (feita em 2026-12-29)

Pedido do Renan: um menu do que há para fazer, começando pela Villa Koi ("para ver como vai ficar com os minigames de lá"). O plano
dele é maior: um menu em que se escolhe a REGIÃO, com tarefas diárias em cada lugar que rendam prêmios a quem quiser. Por ora há uma
região só, e a tela abre direto nela.

- **O objeto:** uma caderneta de carimbos, capa de pano azul com ondas. Na página **Hoje**, as quatro coisas do dia (a ficha do vovô,
  o pedido do dia, a missão da cachoeira e a do ofurô), cada uma com o que ela dá; feita, ganha um carimbo vermelho com a data, que
  bate uma vez só. Na página **Minigames**, os quatro, com a figurinha do modelo de verdade, como se joga, o recorde e onde ficam.
- **Onde abre:** depois da recepção do Gravetinho, em todas as cenas do resort: o botão do canto (a conta do dia, "2/4"), a tecla
  **O** e "O que fazer" no menu da pausa. O **Mostrar** leva a câmera até o lugar, com um alfinete, e volta.
- **Não muda prêmio nenhum:** ela só lê o que já existia. Sem relógio, sem contagem e sem "vocês perderam". O que os dois ainda não
  descobriram é "???" com a pista do lugar. Os textos são provisórios.
- **O código:** a tela em `ui/caderneta.ts` (e `.css`), os carimbos em `ui/carimbos.ts`, as figurinhas em
  `world/chales/figurinhasDosJogos.ts`. O CONTEÚDO de cada região é um arquivo em `eventos/oQueFazer/`: `villaKoi.ts` é o molde, e
  região nova entra na lista de `regioes.ts`. Os carimbos já vistos são um número que só cresce, com a data na frente
  (`caderneta:villa-koi`), para juntar dois aparelhos sem erro.
- **Falta (com o Renan):** a escolha da região, quando houver a segunda, e as tarefas diárias dos outros lugares.

### O Chalé VIP (parte 3, o lugar feito)

- **por fora** (`src/world/chales/chaleVip.ts`, medidas em `VIP` na `planta.ts`), no alto do lado de lá, perto da cachoeira: a
  empena de vidro até o chão, a ala de pedra com jardim no telhado, o deque com fio de luz, o sofá da mesa de fogo, a banheira de
  hidromassagem e a chave de latão pendurada na fachada. Sem a chave: a porta e a banheira são só conversa, e o sofá é de todos;
- **por dentro** (a cena `chale-vip`, `src/scenes/chaleVip.ts`; peças em `src/world/chales/chaleVipPorDentro.ts`, medidas em
  `SALAO`): um salão de 14 por 10,8 m com o janelão da cachoeira, a cozinha com ilha, a cama de dossel no tablado, o sofá em arco em
  volta do fogo suspenso, a vitrola, a poltrona de leitura, a banheira solta e as três redomas dos prêmios;
- **o que se faz** (`src/eventos/chales/dentroDoVip.ts`): a chegada da primeira vez (com câmera), o sofá, a cama (beijinho,
  conchinha, cochilar), as redomas, a vitrola que toca a dança dos dois, a cozinha e a banheira. Memórias: "O Chalé VIP", "A cama
  de roupa", "Para dois", "Fogueira com botão" e "O sabor é rosa". Falas e textos PROVISÓRIOS.

## A casa grande e o dono do condomínio

**As chaves** (`src/eventos/chales/acesso.ts`): o Seu Aquino dá a do chalé do coração na primeira conversa; e, com o chaveiro que é
uma chave (o prêmio secreto da roda) na coleção, a conversa seguinte com ele são os PARABÉNS, que liberam o Chalé VIP. O chaveiro
sozinho não abre mais a porta (quem já tinha entrado continua entrando).

- **por fora** (`world/chales/casaGrande.ts`): as janelas não são mais pintura. Atrás da vidraça grande mora um salão de verdade
  (`SalaoDaCasaGrande`, em `salaoDaCasaGrande.ts`): o aquário aceso com os peixes nadando, a mesa com o Nemésio de miniatura, o
  mezanino de livros, os retratos, a lareira embaixo da chaminé, o lustre. Atrás de cada janelinha, um cômodo de 95 cm de fundo
  (`comodo('cozinha' | 'leitura' | 'quarto' | 'despensa' | 'aquario')`) com cortina, prateleira e abajur: a parede tem o furo;
- **por dentro** (a cena `casa-grande`, medidas em `GABINETE`): o gabinete verde do dono. O aquário-parede de 6 m com sete espécies
  (`aquarios.ts`), a coluna dos cavalos-marinhos que dançam, a das águas-vivas, os retratos de peixes ilustres, a vigia no chão
  com o rio passando embaixo, a maquete do condomínio (a luz do último chalé está acesa) e a mesa de audiência;
- **o Seu Aquino** (`entities/bichos/chales/Aquino.ts`): 2,40 m, terno risca de giz, colete vinho, gravata de peixinhos. Seco no
  condomínio, em festa nos peixes; **nunca comeu nenhum**. Pose por `tarefa`; a chave aparece na pata (`naPata`);
- **o Nemésio** (`world/chales/peixeSecretario.ts`): o secretário, de monóculo, bigode e gravata-borboleta. Fala de escritório e não
  aguenta: "A propósito!". As dezesseis curiosidades de `eventos/chales/curiosidades.ts` são **verdadeiras** — uma nova também
  tem que ser. Peixe não tem pálpebra: ele não pisca, e se gaba disso;
- **o que se faz** (`eventos/chales/dentroDaCasaGrande.ts`): a primeira visita (o urso de costas), a audiência (condomínio, peixes ou
  só um oi), o Nemésio, a comida do aquário, os cavalos-marinhos, as águas-vivas, a galeria, a vigia e a maquete.

## O chalé do coração, por dentro

A cena `nosso-chale` (peças em `world/chales/nossoChalePorDentro.ts`, medidas em `RANCHO`): um cômodo só de 7,8 por 6,8 m debaixo do "A",
um terço do VIP. A janela de coração, as duas claraboias, a cama com a colcha de retalhos, o fogareiro vermelho, o sofazinho, a
cozinha de boneca, a mesinha com a cesta de boas-vindas (biscoito em forma de estrela: em forma de peixe o Seu Aquino não
consegue) e o livro de visitas, onde o hóspede do último chalé também assinou, sem nome. O que se faz está em
`eventos/chales/dentroDoNossoChale.ts`: a primeira vez, a cama (beijinho, conchinha, cochilar), o sofá, a cesta, a cozinha e o livro.

## Os guarda-roupas dos chalés

Pedido do Renan (2026-12-28): "na villa koi, possui algum lugar com guarda roupa? se não seria legal um lugar dentro dos chales!". Não
tinha nenhum; agora tem um em cada chalé em que se entra. É o MESMO guarda-roupa de casa (`g.abrirGuardaRoupa()`: as roupas dos dois, os
prêmios e as compras). Peças em `world/chales/guardaRoupas.ts`, o que se faz em `eventos/chales/guardaRoupas.ts`:

- **no chalé do coração** (`ArmarioDoRancho`, `RANCHO.armario`): o armário azul no canto entre o sofazinho e o fogareiro, com a carcaça
  numa forma só que acompanha a inclinação do telhado, a porta de coração furado (espelho por dentro) que se abre para quem chega, as três
  gavetas ("Ari", "Renan" e "meias sem par") e os dois roupões de peixinho pendurados do lado. A porta é RETA em cima de propósito: com a
  ponta alta, aberta, ela atravessava o telhado;
- **no VIP** (`ClosetDoVip`, `SALAO.closet`): o closet aberto de cedro e aço entre a cozinha e a vitrola, no lugar da primeira das três
  janelas (a planta foi para o lado da poltrona), com o espelho de corpo inteiro, os roupões de frente e a luz em fio que acende sozinha;
- **a roupa pendurada é a de VERDADE da dupla** (`RoupasNoArmario`, a cor da ficha e a tinta do ateliê): uma de cada um, revezando, por
  comprimento e por cor, com os gorros e as botas nas prateleiras. Ela se refaz quando a dupla volta a andar depois de fechar o painel. Com
  o armário quase vazio entram algumas peças emprestadas, só de enfeite;
- na primeira vez, uma conversa curta com a câmera de perto (falas e memórias PROVISÓRIAS: "Meias sem par" e "Roupão de peixinho"); depois,
  abre na hora. O teste é o `scripts/chales.mjs` (`SO=coracao` e `SO=vip`, com `IDS=guarda-roupa` só ele).

**Os roupões viraram roupa de verdade** (pedido do Renan, 2026-12-28: "viram roupas de verdade sim, se for mais de uma peça faça virar um
conjunto"). São três peças, em azul e em vermelho (`world/roupaoDePeixinho.ts`): o ROUPÃO felpudo (gola xale, cinto amarrado, o peixinho
saindo do bolso, as duas carpas do resort nas costas), as PANTUFAS que são peixes gordinhos de olhão, e a TOALHA enrolada na cabeça
(esconde o cabelo e deixa os cachinhos da frente de fora, na cor de quem veste). Dois cartões na aba 👗 Conjuntos (`CONJUNTO_DE_PEIXINHO`),
e o ateliê pinta as seis.

- **O presente** (`eventos/chales/roupoes.ts`, a flag `chales:roupoes`): no primeiro guarda-roupa de chalé que se abre (também para quem já
  tinha aberto antes), um bilhete do Seu Aquino no bolso; as seis peças vão para os dois, e a pergunta "Vestir os roupões agora?" já os põe no
  corpo. A memória é "Oito olhos no chão". O bilhete e as falas são PROVISÓRIOS.
- **O gancho é de verdade**: o roupão pendurado (e a pantufa na prateleira do VIP) some enquanto alguém está com o daquela cor
  (os grupos `peixinho-azul` e `peixinho-vermelho`).
- **O Seu Aquino repara** na primeira audiência em que alguém vai de roupão (`chales:aquino-viu-o-roupao`).

**Trocar o chaveiro no guarda-roupa** (pedido do Ari, 2026-12-28): um GANCHO no pé do espelho mostra o da cintura e abre a coleção por cima do
armário, em todo guarda-roupa do jogo (`Ui.mostrarGancho`; fica fora da aba de piscina e do ateliê). A lista de roupas não ganhou nada. E, no
quadro e na roda, o nome do outro (e o T) troca de pessoa: a cena trava quem joga, e a troca ignorava o toque.

## Os peixes do Seu Aquino (2026-12-25)

Pedido do Renan: "nos lugares não precisa encher de peixe, mas colocar alguns detalhes em alguns lugares, pois o seu Aquino, chefe do
resort, adora peixes". São seis, um por canto (`world/chales/peixesDoAquino.ts`, as conversas em `eventos/chales/osPeixes.ts`):

- a **prancha do pórtico**, com o nome do resort e os dois peixinhos se beijando;
- as **carpas de pano** (o koinobori) na beira do rio, perto da ponte: três, nadando no vento ("A preta é você. A laranja sou eu.");
- a **fonte da carpa**, entre a casa grande e a fogueira: fazer carinho nela faz ela cuspir em quem fez; memória "A carpa que cospe";
- o **cata-vento** da casa grande, que era de castor e virou carpa;
- a **almofada de peixe** no sofazinho do chalé do coração, e a **torneira de latão** da banheira do Chalé VIP.

E o Seu Aquino explica de onde vem o nome (é a primeira das conversas sobre o condomínio), com uma curiosidade VERDADEIRA do Nemésio.

## O mapa do código

- `src/world/chales/planta.ts` — **o rio é UMA conta**: por onde ele passa, a largura, a margem, o nível (com o degrau da
  barragem), a altura em que se pisa e o lugar de cada coisa. Tudo o que pergunta "é água?" pergunta aqui. `s` é quanto se
  desceu do rio, `l` é o lado;
- `src/core/aguaDoRio.ts` — a água (o toon estendido): a correnteza anda em `s` e desvia do que fura a água, a espuma da
  beira e das pedras, o fundo de seixos que aparece no raso, `marola(x, z, força)` e `rastro(vaga, …)` (0 é o Gravetinho, 1 é
  a boia); e a água que cai (a cachoeira, as bicas da barragem);
- `src/world/chales/`: `terreno` (o gramado, o barranco em que se pisa, a malha do rio), `cachoeira`, `casaGrande`,
  `nome` (o nome do resort e o letreiro), `peixesDoAquino`, `chalezinho` (uma ficha por chalé, `JEITOS`), `travessias` (a ponte, as pedras, o cais, a boia), `trilhas`, `floresta`
  (tudo em lote por pedaço do mapa), `barragem`, `cantinhos` (o pórtico, os lampiões, o ofurô, a roda da fogueira, a árvore
  roída), `muralDeChaveiros`, `recepcao`, `barquinho`, `construcao` e `kit` (as peças de madeira e pedra que as outras usam);
- `src/entities/bichos/chales/Castor.ts` — uma classe e uma ficha por castor, no molde dos funcionários do aeroporto;
- `src/eventos/chales/`: `osPeixes`, `castores` (a vida deles), `colisores` (onde se anda), `descerORio`, `obraDosCastores`, `oQueFazer`, `chegada`, `mural`, `girarARoda`, `pescaria`, `cachoeira/`;
- `src/scenes/chales.ts` só monta. Os sons são `rioCorrendo`, `cachoeira`, `roer`, `raboNoBarro` e `eco`; a música, o clima
  `chales`.

## Testar

`scripts/chales.mjs` (~1 min por parte): FORA, ANDAR (a varredura de onde se pisa: ninguém na água fora da ponte, das pedras
e do cais, e todo prompt alcançável), CHEGADA (a cena de abertura fala por fala, recarregar sem repetir, o sininho), BOIA (tomada por tomada), FAZER (cada interação, com foto de cada fala), OBRA (a missão
inteira, recarregando no meio), CASA (a primeira visita ao dono, fala por fala), CASA2 (cada canto da casa
grande e os parabéns do prêmio secreto), CORACAO (sem e com a chave, a primeira vez, cada canto e a saída), VIP (a porta sem e com a chave, a primeira vez lá dentro, cada canto do salão, o peso e a saída) e PESO. **O relógio é do teste**: a página não desenha sozinha, cada passo do jogo é de 0,05 s
e só a foto desenha — por isso a descida de um minuto roda em segundos.

`node scripts/chaveiros.mjs /tmp/chv` testa os chaveiros (`SO=fora|save|painel|corpo|fotos|mural`, `IDS=` no corpo, `CEL=1`);
`node scripts/roda.mjs /tmp/ro`, a roda e as moedinhas (`SO=regras|giro|troca|peso`); `node scripts/pescaria.mjs`, as contas da
pescaria sem navegador (cinco jeitos de jogar, 300 rodadas cada); `node scripts/pescariaCena.mjs /tmp/pc`, a pescaria na tela
(`SO=primeira|manche`, `CEL=1`); `node scripts/cachoeira.mjs`, as regras da Cachoeira Acima sem navegador; e
`node scripts/cachoeiraCena.mjs /tmp/ca`, ela na tela (`SO=fora|pe|jogar|subir|lugares`, `CEL=1` com toque de verdade, `SEMENTE=`, `QUEM=renan`).
`node scripts/ofuro.mjs`, a física e o balanço do Ofurô Lotado sem navegador (`N=` partidas por robô), e `node scripts/ofuroCena.mjs /tmp/of`, ele na tela
(`SO=fora|menu|beira|jogar|robo|fotos`, `CEL=1` em pé, `CEL=deitado`).
`node scripts/pedidoDoDia.mjs /tmp/pd`, o pedido do dia (`SO=regras|lugares|jogar|recados`, `QUAIS=esconde,censo`, `CEL=1`, `QUEM=renan`).

## O que já custou foto

- **Risco de bochecha que cai do nariz para os lados vira BOCA TRISTE** (o Ari reparou no Pibble do chaveiro e do ofurô). A
  bochecha de buldogue só se lê com o risco dando a volta inteira nela, como no Pibble do aeroporto; em figura pequena, o fio do
  nariz e o sorriso subindo pelas bochechas.
- **Castor não pode lembrar rato** (o Ari tem fobia): cara larga de bochecha gorda, os dois dentões, a orelha miúda e, na
  frente de tudo, o RABO DE REMO xadrez. Foto de perto a cada mudança.
- **Árvore alta só no `−X` e no `−Z`**: uma bétula de 4 m tapava o Seu Toco dali a 7 m. A árvore que ele rói é nova e baixa
  por isso, e a mata do lado da câmera começa depois da divisa.
- **A câmera que anda junto com a boia bate no mundo**: na ponte e na casa ela vira tomada PARADA, rio abaixo, com os dois
  vindo. No celular em pé, recuar demais punha a câmera dentro da ponte: lá quem abre é a lente.
- **Fala no passeio é grito em balão** (`GritoNoAr`), e não caixa: a caixa pararia o rio.
- **O barro da barragem passava na frente das bicas** e a água lia como retalho: nas bicas o dique afunda até embaixo.
- **O teste congelava o jogo entre duas falas**, e quem estava se virando aparecia de costas na foto: hoje ele anda um
  segundo antes de fotografar.
- **Peixe se vê DE CIMA**: a cor e o desenho vão no lombo, a cabeça é grande e a sombra no leito é o que diz que ele está no meio
  da água. No tamanho de verdade virava risquinho: 1,3 vez.
- **A água é opaca** (ela pinta o próprio fundo): o que nada usa `mergulhar()` de `core/aguaDoRio.ts`, que o traz para a frente da
  superfície e o tinge pela fundura.
- **Corpo comprido não é uma bola**: com uma distância só, o nariz de um peixe entrava no rabo do outro. São três rodelas por
  peixe (`apertoEntre`), e o empurrão é uma velocidade que chega macia.
- **O pulo precisa de impulso**: saindo já na velocidade cheia, era um tranco de 24 cm num quadro. Ele afunda um tico, acelera
  dentro d'água, voa solto e freia lá embaixo.
- **Tranco se mede pela MUDANÇA do passo** de um quadro para o outro, e não pelo tamanho dele: subir depressa não é tranco.
- **No salão do VIP, quem conversa fica AO LADO da peça, nunca entre ela e a câmera**: na primeira versão os dois tapavam as redomas, a
  vitrola e a ilha, e a coifa do fogo tapava o Ari no sofá. No celular em pé, três dessas tomadas têm câmera própria (`emPe`).
- **Tomada sem `fixa` recua sozinha no celular em pé**, e com uma cabeça atrás dela a câmera entrava no cabelo do Ari e na nuca do
  urso: metade da conversa era um borrão marrom, só no celular. Tomada com alguém ou alguma coisa atrás é `fixa` e tem a versão `emPe()`.
- **Quem acompanha se vira para quem joga** assim que é solto: para ele ficar de frente para a câmera, `g.holdCompanion` num ponto à
  frente dele, e `g.freeCompanion()` no fim.
- **O interior atrás de uma janela é UMA malha** (`juntarClaros`): cada cor com brilho próprio era um desenho a mais, e a vista da casa
  foi de 393 para 632. Com a cor nos vértices (e a luz de dentro multiplicada nela) ficou em 419, com o aquário vivo, a mesma imagem.
- **Foto de fora comparada com a de antes pede a MESMA ordem de tomadas**: a área da sombra segue a dupla, e a casa fora dela clareia.
- **Varal na altura do rosto de quem atende tapa o rosto**: a cordinha de folhas do balcão subiu para 1,8 m, e na câmera de sempre ela
  ainda lê como enfeite.
- **Sorriso em focinho de bolota**: os cantos da boca ficavam DENTRO do focinho e sobrava um bigode triste. Os pontos do traço saem da
  conta da esfera do focinho, um fio para fora.
- **Corte rápido com os três em cena**: cada tomada foi conferida com a dupla ao lado do assunto, e não atrás dele nem entre ele e a
  câmera; no celular em pé, a mesma tomada com a lente mais aberta.
- **O peso** (vista de longe): 315 a 419 desenhos (o salão do VIP, 260; a casa grande por dentro, 294; o chalé do coração, 226) e 424 a 633 mil triângulos. A mata é toda em lote, e as madeiras de um mesmo
  veio viram uma malha só com a cor nos vértices (`juntarCores`, `world/fundir.ts`): um quarto dos desenhos a menos, a mesma
  imagem pixel a pixel.
- **Peixe em pé se lê de PERFIL**: a carpa da fonte, de costas para a câmera, era um fuso cinza. O giro põe o perfil para a câmera de sempre, e
  os bigodinhos é que separam carpa de tubarão. Lampião na frente da fonte pediu a tomada pelo outro lado.
- **O que voa alto (as carpas de pano) pede a dupla EMBAIXO**, virada para a câmera: do lado do mastro, no celular em pé, ela saía do quadro.
