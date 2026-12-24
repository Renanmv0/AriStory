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

**Estado: a etapa 1, o LUGAR; o gacha (os chaveiros, a roda d'água, as moedinhas e a pescaria); e o CHALÉ VIP, por fora e por dentro.** ESCONDIDO, no mesmo ambiente de teste do aeroporto:

- `https://renanmv0.github.io/AriStory/?aeroporto&chales` abre direto lá, no save à parte (`aristory.save.v1.aeroporto`);
- `…/?aeroporto&chales&vip` abre dentro do Chalé VIP; `…/?aeroporto&chales&chaveiros` dá um de cada chaveiro (a chave junto);
- a chave é a da viagem (`VIAGEM_NO_JOGO = false` em `src/eventos/ViagemDosBebitos.ts`): sem ela a cena nem é registrada;
- por enquanto se sai pelo pórtico, de volta ao saguão do aeroporto.

**A ideia inteira, em etapas** (a ordem é escolha dele, depois de julgar o lugar):

1. ✅ o condomínio de chalés: o rio, a casa grande, a mata, os castores e o que se faz lá fora;
2. a chegada: o aeroporto pequeno e o táxi até o pórtico;
3. no aeroporto grande, o lugar de ver os destinos (o globo e o painel de palhetas já existem no saguão), e o avião que
   passa a ir de verdade para lá (hoje ele dá uma volta e pousa no mesmo lugar);
4. a questzinha no clube ou no Villa-Lobos: alguém conta que tem um aeroporto perto;
5. por dentro: ✅ o Chalé VIP; faltam a casa grande (é lá que vai morar o DONO do condomínio) e o chalé dos dois;
6. mais personagens (o dono do bilhete "Volto já. Fui ver o rio." é a porta aberta para um) e o MISTÉRIO.

**Perguntas ao Renan:** o nome do resort; os nomes e as falas dos castores; o que fica, o que sai e o que falta no lugar; e
que tipo de mistério ele imagina.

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

E a descida de boia fica como está: "Por enquanto vamos deixar so a animação mesmo".

**Provisório, à espera dele:** o nome da cena ("Os chalés do rio"), os nomes dos castores (Seu Toco, Dona Tora, Gravetinho),
TODAS as falas e os textos das memórias. Não há placa com nome em lugar nenhum do resort, de propósito.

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
| a mata | a rede, a fogueira, três troncos de sentar, e a **roda de cogumelos** que acende um por um — a semente do mistério: ninguém explica |
| a chegada | o **mural dos chaveiros** (abaixo) |
| as portas | o chalé do coração e a casa grande, trancados |

Memórias: "Rio abaixo", "Nós três no rio", "Sopa de bebito", "Padrinhos da barragem", "O mural dos chaveiros".

## O gacha, os chaveiros e o chalé especial

Por partes, nesta ordem:

1. ✅ **os chaveiros** (o mini slot, a coleção, os 79 modelos, o balanço na cintura e o mural da chegada) — só no `?aeroporto`;
2. ✅ **a roda d'água** é a máquina (a ficha entra, a roda pesca uma bolota, a bolota abre num chaveiro), com as
   **moedinhas** dos repetidos, e ✅ **a pescaria sem anzol**, o primeiro minigame que dá fichas. "Irao ter mais minigames
   depois": **quais, ele diz**;
3. ✅ **o Chalé VIP** (o lugar): maior e mais premium, por fora e por dentro. **Falta a história que ele decidiu**: levar a chave ao
   DONO DO CONDOMÍNIO, dentro do prédio central, que dá os parabéns e libera o acesso. **Quem é o dono, ele ainda não disse.** Até lá
   a própria chave abre a porta (`temAcesso`, em `eventos/chales/chaleVip.ts`, é o único lugar a mudar). E falta enfeitar o chalé
   com os prêmios escolhidos à mão: hoje as três redomas mostram sozinhas os chaveiros mais raros da coleção;
4. **o hóspede misterioso** do último chalé (a luz que acende sozinha, os castores que mudam de assunto). Quem é: **ele ainda
   não disse** (sugeri alguém tímido e fofo, que se esconde da voz do orelhão).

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
  79 chaveiros em dois desenhos.
- **Ver agora**: `?aeroporto&chales&chaveiros` põe um de cada na coleção do save de teste, sem precisar da roda.
- **Chaveiro novo**: uma linha em `chaveirosData.ts` e uma função em `chaveiros/coisas.ts`; o painel, o retrato, o mural (até 26
  figuras em duas faixas; a 27ª abre a terceira) e o corpo saem sozinhos. Menos de 10 mil triângulos e 5 desenhos; figura funda
  demais não assenta no colo de quem senta: `chato` achata (a barraca).

### A roda da sorte (parte 2, feita)

- **Onde**: num deque na beira do rio, do lado da casa grande (`RODA_DA_SORTE` em `planta.ts`; "🎡 Pescar uma bolota").
- **O que acontece**: um dá a ficha ao CASTOR DE MADEIRA (o vovô), o outro puxa o rabo dele, e a roda dispara. Os copos passam
  pelo rio, um pesca uma BOLOTA, ela cai no funil, desce a calha em espiral batendo nos sininhos e para no ninho, na frente dos
  dois. Ali a cor dela vai mudando (o suspense), ela treme, a casca abre, e o chaveiro sobe girando num raio de luz. Comum leva
  ~9 s; rara e dourada, ~17 s; a secreta, ~20 s. Segurar o E apressa.
- **As contas** são puras, em `src/minigames/rodaDagua/` (mudar a sorte é mudar `SORTE` ali): dourada 10% e rara 28% num giro
  qualquer; no máximo 5 giros sem rara e 10 sem dourada; em 60% das vezes a roda escolhe entre os que FALTAM; a chave do chalé
  vem entre o 12º e o 30º giro. A coleção inteira leva uns 190 giros. O chaveiro e a ficha já estão no save quando a roda começa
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

## O mapa do código

- `src/world/chales/planta.ts` — **o rio é UMA conta**: por onde ele passa, a largura, a margem, o nível (com o degrau da
  barragem), a altura em que se pisa e o lugar de cada coisa. Tudo o que pergunta "é água?" pergunta aqui. `s` é quanto se
  desceu do rio, `l` é o lado;
- `src/core/aguaDoRio.ts` — a água (o toon estendido): a correnteza anda em `s` e desvia do que fura a água, a espuma da
  beira e das pedras, o fundo de seixos que aparece no raso, `marola(x, z, força)` e `rastro(vaga, …)` (0 é o Gravetinho, 1 é
  a boia); e a água que cai (a cachoeira, as bicas da barragem);
- `src/world/chales/`: `terreno` (o gramado, o barranco em que se pisa, a malha do rio), `cachoeira`, `casaGrande`,
  `chalezinho` (uma ficha por chalé, `JEITOS`), `travessias` (a ponte, as pedras, o cais, a boia), `trilhas`, `floresta`
  (tudo em lote por pedaço do mapa), `barragem`, `cantinhos` (o pórtico, os lampiões, o ofurô, a roda da fogueira, a árvore
  roída), `muralDeChaveiros`, `construcao` e `kit` (as peças de madeira e pedra que as outras usam);
- `src/entities/bichos/chales/Castor.ts` — uma classe e uma ficha por castor, no molde dos funcionários do aeroporto;
- `src/eventos/chales/`: `castores` (a vida deles), `colisores` (onde se anda), `descerORio`, `obraDosCastores`, `oQueFazer`, `mural`, `girarARoda`, `pescaria`;
- `src/scenes/chales.ts` só monta. Os sons são `rioCorrendo`, `cachoeira`, `roer`, `raboNoBarro` e `eco`; a música, o clima
  `chales`.

## Testar

`scripts/chales.mjs` (~1 min por parte): FORA, ANDAR (a varredura de onde se pisa: ninguém na água fora da ponte, das pedras
e do cais, e todo prompt alcançável), BOIA (tomada por tomada), FAZER (cada interação, com foto de cada fala), OBRA (a missão
inteira, recarregando no meio), VIP (a porta sem e com a chave, a primeira vez lá dentro, cada canto do salão, o peso e a saída) e PESO. **O relógio é do teste**: a página não desenha sozinha, cada passo do jogo é de 0,05 s
e só a foto desenha — por isso a descida de um minuto roda em segundos.

`node scripts/chaveiros.mjs /tmp/chv` testa os chaveiros (`SO=fora|save|painel|corpo|fotos|mural`, `IDS=` no corpo, `CEL=1`);
`node scripts/roda.mjs /tmp/ro`, a roda e as moedinhas (`SO=regras|giro|troca|peso`); `node scripts/pescaria.mjs`, as contas da
pescaria sem navegador (cinco jeitos de jogar, 300 rodadas cada); `node scripts/pescariaCena.mjs /tmp/pc`, a pescaria na tela
(`SO=primeira|manche`, `CEL=1`).

## O que já custou foto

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
- **O peso** (vista de longe): 309 a 393 desenhos (o salão do VIP, 253) e 382 a 560 mil triângulos. A mata é toda em lote, e as madeiras de um mesmo
  veio viram uma malha só com a cor nos vértices (`juntarCores`, `world/fundir.ts`): um quarto dos desenhos a menos, a mesma
  imagem pixel a pixel.
