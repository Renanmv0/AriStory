---
name: aristory-som
description: Mexer no som do AriStory — música de fundo, efeito sonoro de uma ação, volume, mudo. Use quando a tarefa for "criar um som para X", "a música está alta/repetitiva", "mudar o clima musical de um cenário" ou "ligar som numa mecânica nova".
---

# O som do AriStory

**Som GRAVADO pode entrar quando o Renan mandar o arquivo** (decisão dele, 2026-12-22, com o áudio do meme do pibble): mora em
`src/audio/gravados.ts` e `src/audio/gravados/*.mp3` (mono, cortado rente com `ffmpeg`, pico em −1,5 dB, fade de 12 ms na entrada e
70 ms na saída), só baixa na cena que pede (`carregarGravados`), e a receita em `efeitos.ts` toca o sintetizado se ele não chegou.
Nivele pela FORÇA (rms), e não pelo pico: voz gravada com o mesmo pico soa quatro vezes mais alta que o `tom()`; o alvo é ~0,045.
Para saber que frase é cada pedaço sem ouvir: o espectro do `ffmpeg` (o "sh" chia até 9 kHz) e o `pocketsphinx` com o áudio desacelerado.

**Fora isso, nada de arquivo de áudio.** Mesma regra dos modelos: não entra `.mp3`, `.wav`
nem biblioteca de som. Tudo é desenhado na hora com osciladores e ruído da Web
Audio API. Os `.wav` que os scripts geram são só para você ouvir — eles ficam
em `/tmp`, nunca no repositório.

| arquivo | o que é |
|---|---|
| `src/audio/nucleo.ts` | `tom()`, `chiado()`, `nota()` — os tijolos |
| `src/audio/efeitos.ts` | a tabela `EFEITOS`: um som por ação |
| `src/audio/musica.ts` | o sequenciador e os `CLIMAS` (um por cenário) |
| `src/audio/Som.ts` | a fachada: mudo, volume, clima, `play()` |

## Criar um som novo

1. Acrescente o nome em `SomNome` e a receita em `EFEITOS`
   (`src/audio/efeitos.ts`):

```ts
pulo: ({ ctx, destino, t }) => {
  tom(ctx, destino, { freq: nota(72), glide: nota(84), quando: t, dur: 0.14, vol: 0.1, tipo: 'triangle' });
  chiado(ctx, destino, { quando: t, dur: 0.12, vol: 0.05, freq: 900, glide: 2600 });
},
```

2. Toque de dentro da cena com `g.som('pulo')`, ou do motor com
   `this.audio.play('pulo')`.
3. Ouça: `node scripts/musica.mjs /tmp/som` gera `/tmp/som-efeitos.wav` com
   **todos** os efeitos em fila, um por segundo.

### O que faz um som ficar fofo aqui

- **Afinação pentatônica** (0, 2, 4, 7, 9 semitons a partir do dó). Som solto
  em frequência qualquer briga com a música; na pentatônica tudo combina.
- **Curto**: 60 a 300 ms. Só memória e recomeço passam disso.
- **Volume baixo**: 0.05 a 0.15. O que toca muito (passo, letra de diálogo)
  fica em 0.035–0.05, senão cansa em um minuto.
- **Duas camadas**: um `tom` afinado + um `chiado` filtrado. É o chiado que dá
  a textura (pano, água, papel) e o tom que dá o humor.
- **Variação na mão**: `g.som('teclaDoOrelhao', 7)` passa o `n` em vez da contagem (cada tecla do orelhão tem o tom dela).
- **Variação**: a receita recebe `n`, um contador. Use `n % 2` para alternar
  timbres — repetir idêntico vira metrônomo (é o que o `passo` faz).
- **Som que se repete rápido e tem que soar contínuo** (a mangueira atira três
  vezes por segundo): `chiado({ …, sustenta: 0.6 })` segura o volume por 60% do
  `dur` antes de cair, e com `dur` maior que o intervalo um sopro emenda no
  outro — um jorro, e não uma fila de "fsh". Sem isso o som pulsa.
- **Cada ferramenta do jardim tem o seu jato**: o som é escolhido em
  `disparar()` (`minigames/jardim/jato.ts`) pela forma do jato — `tiro` toca
  `tiroPistola`, a linha da mangueira (`jato.daMangueira`) toca `mangueira`, a
  `nevoa` do borrifador toca `borrifada`, o cone do regador toca `jato`.
  Ferramenta nova = uma receita e uma linha ali.

## Música

Ela não é um loop gravado: um sequenciador escreve compasso a compasso, com
acordes maj7/m7, melodia de marimba presa à pentatônica e suingue nas colcheias.
Cada cenário tem um clima em `CLIMAS`, escolhido pelo **id da cena**:

```ts
'villa-lobos': { bpm: 100, tonica: 36, giro: [maj7(0), maj7(5), m7(9), dom7(7)],
                 melodia: 0.8, chocalho: true, escala: PENTA },
```

Cena nova sem clima cai no `padrao`. Para dar um clima próprio, acrescente uma
entrada com o `id` da cena.

**Clima que não é de cena** — um minigame pode trocar a música enquanto dura,
com `g.trocarMusica('id')`, e devolver a da cena com `g.trocarMusica(null)`. É
o que a defesa da estufa faz (`'rodada-do-jardim'`, ligada e desligada pela
`RodadaDoJardim`).

**Festa** (`'festa-da-torcida'`, a dança das coelhinhas no fim do módulo):
120 bpm, reto, bumbo, chocalho e a chave `palmas` — três chiados curtinhos
colados (o "clap" de várias mãos) no contratempo, nos tempos 2 e 4. O pico
dela fica abaixo do da rodada do jardim.

**A noite na clareira** (`'noite-na-clareira'`): canção de ninar de caixinha,
66 bpm em fá, marimba rara e sem chocalho; a cena liga quando anoitece e
devolve quando o dia volta. Os sons dela: `ziper` (os dentinhos passando
por cima de um "zzzz" que sobe; `n` par sobe, ímpar desce — fechar e abrir),
`grilo` (três trinadinhos a ~4,4 kHz, bem baixo: é fundo, tocado pela cena a
cada 1,4–4 s de noite) e `passarinho` (dois piados na pentatônica, de manhã).
O **Bebito book** (o caderninho da barraca) tem dois: `rabisco` (a caneta no
papel, uma letra — um risquinho de chiado agudo de ~50 ms a 0,032, que o
caderno toca no máximo a cada 45 ms; o `n` muda o filtro) e `caneta` (o
clique duplo da esferográfica quando a caneta troca de mão e quando o
elástico sai e volta).

**A etapa D da clareira** tem a música de dançar e uma família de sons:

- **`'danca-lenta'`** (o radinho): a balada de baile — 66 bpm em sol, o giro
  I–vi–ii–V das músicas de dançar agarradinho, e a chave `arpejo` no
  `Clima`: as notas do acorde uma por colcheia, subindo e descendo, num
  "plim" de caixinha (seno com um harmônico curtinho), e o acorde vira um
  fundo comprido no primeiro tempo em vez do comping. O suingue de sempre
  deixa tudo num 12/8 preguiçoso. A batida do radinho (`BATIDA_DO_RADINHO`)
  e o balanço da dança (`entities/DancaLenta.ts`) usam os mesmos 66.
- **o fogareiro**: `faisca` (o piezo), `chamaAcende` (o "fum" do gás
  pegando), `chamaApaga` (o "puf"), `gasDoFogareiro` (o chiado contínuo,
  emendado como a mangueira, ~0,016 — é fundo), `tampaTremendo`, `despejar`,
  `fritar` (a manteiga e as arepas no budare), `colherNaCaneca` e `virar`
  (o "tuc" da espátula);
- **o radinho**: `radioLiga` (o clique e a estática varrendo a sintonia),
  `radioDesliga` e `antena` (os gomos estalando, subindo);
- **o pote**: `vagaLume` (o "plim" de vidro de quando ele entra, a nota sobe
  com o `n`, e a tampa de lata fechando) e `soltarVagaLumes` (a tampa
  estalando e um arpejo brilhante subindo);
- **as estrelas**: `constelacao` (um carrilhão de vidro descendo, quando eles
  acham o coração) e `estrelaCadente` (um "fiiu" agudo descendo e um
  brilhinho no fim).

**O lago do Villa Lobos** (`scenes/villaLobos.ts`, `montarOLago`):

- `quique`: o "tic" seco da pedrinha na água e um plim por cima, subindo na
  pentatônica com o `n` — os quiques de uma pedra vêm em fila, então a
  sequência inteira vira uma escadinha acelerando;
- `ploft` (a pedra afundando: o "plop" redondo e a bolhinha depois) e `tibum`
  (forte demais: entra de bico e espirra);
- `peixePula` (o "tchup" de sair e o de voltar, alternando pelo `n`), `ploc`
  (o tigre-d'água caindo do tronco), `gota` (o mouse tocando a água) e
  `moeda` (o "tlin" da moedinha girando no ar);
- `garca`: garça não canta, GRASNA — um "kraac" rouco em duas sílabas
  (dente-de-serra grave e abafado, um quadrado uma quinta acima e chiado
  áspero por baixo, senão vira buzina); `asas`: três sopros graves, um por
  batida;
- `piado`: o "piu" do patinho, agudinho e subindo (às vezes dois).

Picos medidos no `.wav`: `tibum` 0,20 (o mais alto, de propósito), `garca`
0,14, `ploft` 0,12, `peixePula` 0,09, `ploc` 0,09, `quique` 0,07, `gota`
0,06, `moeda` 0,05, `piado` 0,03 e `asas` 0,02 (é fundo: toca junto do
grasnado, quando a garça levanta voo).

**O carro por dentro** (`docs/BEBITO-MOBILE-DENTRO.md`): `roncoNoCarro` (um ciclo de
respiração: puxa o ar — um chiado grave que sobe, com o motorzinho da garganta embaixo — e
solta devagar; o cochilo toca três em fila, o `n` alterna a força) e `cantarolarKuduro` (o
"lá-lá-lá" do Ari cantarolando Dança Kuduro: oito notas sincopadas na pentatônica menor a 130
bpm, uma onda triangular macia com o "ar" por cima — como a música soa na cabeça de quem canta
baixinho; NÃO é a melodia nem a letra). A porta usa o `portaDoBebito` que já existia (o `n`
alterna abrir e bater).

**O ônibus da festa de Halloween** (`eventos/halloween/chegadaDoOnibus.ts`):

- `buzina`: o "fon-fon" simpático de ônibus de bairro, não sirene — duas
  notas de terça graves (mi e sol da pentatônica) juntas, em dente-de-serra
  abafado (a corneta) com um quadrado baixinho uma oitava acima (o metal),
  em duas buzinadas (a segunda mais comprida);
- `motorDoOnibus`: um "brum" grave descendo com o ronco do escapamento
  (chiado passa-baixa); a cena toca em fila enquanto ele anda, mais
  espaçado quando ele freia;
- `freioDoOnibus`: o tranco grave e o "pssshh" do freio de ar;
- `portaDoOnibus`: o sopro da porta pneumática e o "clac" das folhas no
  fim (`n` par abre, ímpar fecha).

Picos no `.wav`: `buzina` 0,11, `motorDoOnibus` 0,08, `freioDoOnibus`
0,08 e `portaDoOnibus` 0,08.

**O Bebito Mobile** (`eventos/bebitoMobile/presente.ts`) — carro pequeno,
e não ônibus: tudo mais agudo e mais curto que a família do ônibus.

- `buzinaDoBebito`: o "bi-bi" de carrinho antigo, duas buzinadas curtas;
- `motorDoBebito`: o "pó-pó-pó" de motorzinho; a cena toca em fila (a cada
  ~0,34 s) enquanto o carro anda, e o `n` alterna o timbre para não virar
  metrônomo;
- `portaDoBebito`: o "clec" do trinco e o "tum" abafado da lata (`n` par
  abre, ímpar bate).

- `freadaDoBebito`: o pneu cantando curtinho (dois apitos de borracha
  descendo, com o chiado) e o tranco no fim — na freada forte e na freada
  sozinha da faixa de pedestres;
- o clima **`'viagem-de-carro'`** (a estrada): música de janela aberta — a
  família do parque, maior, 112 bpm, com bumbo e chocalho; sem tensão, o que
  avisa do perigo é a pista. A cena escolhe pelo id, sozinha;
- `portaoEletrico`: o portão de correr da garagem — o "clac" do contator e
  o zumbido grave do motorzinho (dente-de-serra abafado), com a roldana no
  trilho por cima; toca quando ele começa a abrir ou a fechar.

Picos no `.wav`: `buzinaDoBebito` 0,13, `motorDoBebito` 0,05 (é fundo),
`portaoEletrico` 0,06 (é fundo) e `portaDoBebito` 0,08 abrindo e ~0,11
batendo (a primeira versão saiu com 0,047, metade da porta de casa; dobrada,
a batida passou da buzina e voltou um pouco).

**O salão da abóbora** (a festa surpresa, `eventos/halloween/noSalao.ts`):
dois climas e dois sons. `'abobora-no-escuro'` é o suspense de desenho de
antes da surpresa (58 bpm em mi menor, o acorde comprido, a marimba
raríssima e o tique-taque); a cena liga no primeiro quadro e devolve a da
cena (`g.trocarMusica(null)`) no "SURPRESA!". O clima da cena,
`'casinha-da-abobora-salao'`, é a festa de Halloween fofa: 112 bpm em ré
menor com o suingue de sempre, o pizzicato correndo, bumbo, chocalho e as
palmas. `luzesAcendendo` é o "tec" do interruptor e um arpejo de vidro
subindo (uma nota por fio de luzinha que pega); `surpresa` são três
línguas de sogra desenrolando (dente-de-serra abafado subindo um tico, cada
uma fora do tempo da outra, com o chiado de papel) e o estouro do confete.
`fotoFlash` é a foto de todos (a 6d): o zumbido do flash carregando,
subindo, e o "clic-clac" duplo do obturador no fim.

**A lavagem do ônibus** (`esfrega`, o Gatito esfregando, `eventos/gatitoLavaOOnibus.ts`): dois chiados de pano
molhado (o "fsh-fsh", o segundo mais curto) e, com `n` par, o rangidinho agudo da fibra no metal. É fundo, tocado a
cada ~0,9 s com a dupla perto: pico 0,035 no `.wav`, abaixo do passo (0,05).

**O uivo do Rocco** (`uivo`, o lobo dos Dogões na estrada da escola): uivo
SUSTENTA, e o `tom()` decai sozinho — então é montado à mão: uma serra
abafada (a garganta) e um seno uma oitava abaixo (o peito), a nota subindo
do "a" até o "uuu", segurando e caindo, com um LFO na frequência (o vibrato
de ~5,5 Hz, que faz soar bicho e não sirene). A queda é em RETA até perto do
fim: em rampa exponencial o "uuu" caindo sumia antes de se ouvir. Pico 0,11
no `.wav` (a primeira versão saiu com 0,18, alto demais perto das buzinas).

**A chegada do Capy de moto** (a ceia de Natal, `eventos/natal/chegadaDoCapy.ts`):

- `roncoDaMoto`: o motor passando "a milhão" — montado à mão (o `tom()` decai sozinho): duas serras desafinadas e
  um quadrado uma oitava acima, a nota subindo até ele passar e caindo depois (o Doppler), o volume tremendo a
  ~32 Hz (o pipoco do escapamento) e o vento por cima; `n` par de longe (1,9 s), ímpar de perto (1,1 s);
- `derrapagemNaNeve`: dois chiados compridos de neve arada (grave e agudo) e o pneu cantando baixinho;
- `apitoDeQueda`: o apito de desenho descendo, com vibrato, enquanto ele voa;
- `pofNaNeve`: o baque abafado e o sopro de neve; `n` par o mergulho, ímpar (mais leve) a saída.
- `aceleradaDaMoto` (o PRELÚDIO, `eventos/natal/preludioDaChegada.ts`): a acelerada na saída de cada drift — duas
  subidas de giro (aos 0,05 s e aos 0,33 s), o tremor de escapamento de ~32–42 Hz, um passa-baixa que abre e
  fecha, e três pipocos graves no fim. Pico ~0,08, o mesmo do ronco. O prelúdio toca DOIS roncos: o `Som.play`
  conta por nome, e um número par deixa o ronco da alameda (de longe, `n` par) e o de perto como eram.

Picos medidos um a um (num `OfflineAudioContext` só dele: na fila do `.wav` o ronco de longe, de 1,9 s, vaza
para a vaga da derrapagem e a soma engana): `roncoDaMoto` 0,12 de longe e 0,10 de perto (a primeira saiu com 0,15,
acima da buzina), `derrapagemNaNeve` 0,07, `apitoDeQueda` 0,07 e `pofNaNeve` 0,16 no mergulho (o tombo, o ápice da
cena — abaixo do `tibum`) e 0,09 na saída.

**O show do Jean-Luc no gelo** (`eventos/natal/showNoGelo.ts`, NATAL.md §5.11): três climas trocados no relógio do
show — `show-no-gelo` (o balé de caixinha: 112 bpm em ré, arpejo, sininho e guizo), `show-no-gelo-suspense` (o rufar
antes do quádruplo: 132 bpm, reto, pizzicato e tique, quase sem melodia) e `show-no-gelo-final` (as luzes coloridas:
bumbo, palmas, sininho) — e dois sons: `aplausos` (uns trinta estalinhos de palma, cada mão num filtro, mais juntos no
começo e rareando, e um "uuh!" de dois tons por baixo; o `n` muda a semente) e `rufar` (o rulo de caixa que acelera e
cresce por 1,9 s, e o prato). Picos: `aplausos` 0,07 e o `rufar` de 0,04 a ~0,07 no fim (a primeira versão saiu com
0,03 nos dois: o filtro do chiado come o volume); os climas 0,24–0,37.

**O curling no rio congelado** (`eventos/natal/jogoDeCurling.ts`, NATAL.md §5.12): três sons. `pedraDeslizando` é o
ronco do granito no gelo — um chiado passa-baixa de ~240 Hz sustentado e um seno de ~60 Hz por baixo, 0,6 s, que a
cena emenda a cada ~0,42 s enquanto a pedra anda (o `n` alterna o filtro: a pedra não vira metrônomo); `pedraBatendo`
é o "toc" de pedra em pedra (um estalinho de chiado agudo, um triângulo descendo, um quadrado curtinho abafado e o
baque de 170→80 Hz); `varrer` é o "fsh" da escova, um chiado agudo de 0,1 s que alterna o vai e o vem pelo `n`. Picos
no `.wav`: `pedraDeslizando` 0,045 (é fundo, como o passo), `varrer` 0,05 e `pedraBatendo` 0,13 (o impacto, abaixo
do `tibum`).

**Os chalés do rio** (`eventos/chales/`): `rioCorrendo` e `cachoeira` são FUNDO que cresce com a distância — a cena toca a cada
1,15 s e o `n` (1 longe, 6 na beira) é a força, com o `sopro()` (`nucleo.ts`: ruído que entra e sai devagar, para uma volta
emendar na outra sem pulsar); `roer` (os dentes na madeira), `raboNoBarro` (o "tuum" molhado) e `eco` (o "ê-ôô" embaixo da
casa, quatro vezes, cada uma mais fraca). Clima `chales`: 74 bpm, arpejo de caixinha.

**As balas na cesta** (`balas`, a caça de doces ou travessuras,
`eventos/halloween/caca.ts`): seis toquinhos secos de triângulo, cada um
descendo de tom (o plástico oco da cestinha), mais fracos e mais juntos, e
um "plim" de duas notas no fim. Toca em todo lugar que dá bala (o doce, a
travessura, a abóbora escondida). Pico 0,08 no `.wav` — a primeira versão
saiu com 0,03 e sumia perto do `pegar` (0,095).

Medidos no `.wav`: o clique do radinho e o "puf" da chama saíam baixos
demais (~0,03) — o filtro estreito do `chiado` come quase todo o ruído, e o
volume dele precisa compensar.

**O Natal** (docs/NATAL.md §5.5): três climas com duas chaves de dezembro — `sinos` (a melodia num sininho de
celesta: a fundamental soa 1,1 s e o brilho é a 3ª e a 4ª harmônicas curtinhas, fora acima de 1 kHz) e `guizo` (o
guizo de trenó no contratempo, no lugar do chocalho: dois chiados metálicos a 8,6 e 7 kHz quase juntos, e um "tlin"
no 2 e no 4; medido no `.wav`, a mesma energia acima de 6 kHz que o chocalho do parque). `natal-na-neve` (o parque e
o clube nevados, 100 bpm em sol), `ceia-de-natal` (pelo id da cena, 88 bpm em ré, o rhodes de sempre) e
`noite-de-natal` (a sala esperando a meia-noite, 64 bpm em fá, arpejo de caixinha, sem percussão). Picos 0,29–0,33.

**A sessão de fotos do Noel** (a boutique no Natal, `eventos/natal/naBoutique.ts`): `obturador` é o clique de câmera
de estúdio, curto para tocar em rajada — o "clic" do espelho subindo, o "clac" 60 ms depois e o zumbido do filme
avançando até 0,2 s (o `n` alterna o tom). Pico 0,06, junto do `fotoFlash` (0,057).

**O avião da viagem dos bebitos** (`eventos/aeroporto/`): `plimDoCinto` (duas notas de vidro, a segunda mais baixa), `cacarejo` (três
"có" curtos e o "CÓÓ" que sobe e segura: triângulo com um quadrado uma oitava acima), `ventoDaCabine` (o sopro de fundo,
emendado a cada 3,4 s, só voando) e `ovo` (o "plop" e dois toquinhos). O clima `nas-nuvens`: 76 bpm em fá, com o arpejo.
A partida: `tecla` (o "tac" do bico; o `n` sobe a pentatônica, e a fileira vira batuquinho), `chavinha` (o "cléc" de metal),
`telasLigando` (cinco sininhos), `motorPartindo` (o assobio que sobe, o "fuuum" do fogo e o sopro), `limpador`, `manete` (os
dentinhos do trilho), `tremRecolhendo` (o motorzinho e o "tum" das tampas) e `furaNuvem`. Picos de 0,03 a 0,12.

**A estrada e o estacionamento do aeroporto**: o que passa por cima de quem ouve não é um tom que decai, é uma `passagem()`
(`nucleo.ts`): um sopro que cresce até o `pico` e vai embora, com o filtro abrindo e fechando (`freq: [longe, em cima, longe]`).
`aviaoPassando` (7 s, enche tudo aos 2,7 s, com o assobio da turbina caindo de tom na passagem, 0,19), `aviaoSubindo` (o empuxo da
decolagem, 0,12), `pneuNaPista` (os dois "iiic" do toque e o chiado, 0,17) e `patinhoDeBorracha` (a buzina do carro do Pibble, 0,11). O
avião começa a soar ANTES de aparecer: a cena toca o som pelo relógio do pouso, e o `pico` cai na hora em que a sombra passa.

**A corrida de carrinho** (`corrida-de-carrinho`, no aeroporto): o clima mais rápido do jogo, 146 bpm, trocado por `g.trocarMusica` enquanto a
corrida dura. Pico 0,36 e força média 0,043, na faixa da viagem de carro e da rodada do jardim.

**A roda da sorte e a pescaria dos chalés**: a máquina de madeira (`mordidaDaFicha`, `alavancaDeMadeira`, `catraca`,
`bolotaNoCopo`, `copoAtira`, `bolotaNoFunil`, `bolotaRolando`, `sininhoDaCalha`, `bolotaNaPalha`, `bolotaTreme`, `bolotaAbre`), a
fanfarra de cada raridade (`sorteComum` 0,14, `sorteRara` 0,17, `sorteDourada` 0,17, `sorteSecreta` 0,15), `moedinhas`; e a água
mansa (`peixinhoCurioso`, `peixinhoTroca`, `peixinhoMastiga`, `peixinhoBeijo`, `peixinhoSusto`, `cestinhaDesce`, `cestinhaSobe`,
`tralhaNoBalde`, `fichaNoBalde`), de 0,04 a 0,13. Para medir só os seus: `SONS=a,b node scripts/musica.mjs /tmp/som`.

**O aeroportinho e o táxi** (`docs/AEROPORTINHO.md`): `zurro` (a burrinha: o "í" rouco puxando o ar e o "ó" soltando),
`motorPipoco` (o motor velho falhando), `manivela` (um meio giro de ferro; a cena toca em fila) e `cascos` (o galope em três
tempos, 1,5 s, para emendar). Picos: 0,12, 0,14, 0,06 e 0,08. O clima `aeroportinho` é a tarde de interior: 84 bpm em sol, pico
0,33. `CLIMAS=aeroportinho node scripts/musica.mjs …` rende só a música pedida.

**Clima pela conta da cena**: quando o clima não é o do id, a cena diz qual com `musica: (g) => clima | undefined`
no `SceneDef` (como o `outfit`); o motor relê ao entrar e a cada `g.trocarMusica(null)` — a casa volta à música de
sempre quando a meia-noite amanhece só por isso.

**Tensão sem perder o fofo** (o pedido do Renan para a defesa da estufa): a
marimba e os acordes com sétima continuam, e entram chaves opcionais no
`Clima` — `reto` (sem suingue), `ostinato` (pizzicato em colcheias), `bumbo`
(macio, no 1 e no 3) e `tique` (bloco de madeira, relógio de cozinha). O resto
da tensão é harmonia: tom menor, e um dominante no fim do giro que pede
resolução. Nada de metal, nada de percussão pesada. Cuidado com o pico: o
bumbo cai junto com o baixo no primeiro tempo, e os dois somados estouravam o
nível dos outros climas.

Coisas que já custaram foto (ou melhor: ouvido):

- **A melodia tem que caminhar**, não sortear nota solta: passo curto na escala
  com puxão de volta no meio. Sorteio puro soa pentatônica aleatória, agradável
  e sem memória.
- **Registro**: a marimba vive em `tonica + 31` (uma oitava e meia acima dos
  acordes). Mais agudo que isso apita e cansa.
- **O relógio é o do `AudioContext`**, nunca o do jogo: agendar por
  `requestAnimationFrame` engasga a cada quadro perdido.

## Regras que não dá para esquecer

- **Autoplay**: navegador nenhum toca som antes de a pessoa encostar na página.
  O `Som` só monta o `AudioContext` no primeiro clique/tecla; até lá `play()` é
  um no-op. Nunca assuma que há áudio no primeiro quadro.
- **Volume e mudo** moram em `localStorage`, por aparelho (`aristory.volume`, de 5 a 100; `aristory.som`, `0` é mudo), e
  têm o controle do menu (`Som.setVolume`, `Ui.setVolume`). O padrão é 70, que é o nível em que os picos daqui foram
  medidos; 100 é 1,6 vez isso, e o teto (`ligarComProtecao`) segura o que passar de 0,8. Teste: `scripts/volume.mjs`.
- **O ganho nasce em quase zero.** O padrão do `GainNode` é 1, e o envelope
  só vale a partir de `quando`. Quando `quando` cai um fio acima de uma
  amostra inteira (o `currentTime` do jogo mais 10 ou 20 ms faz isso), o
  Chromium liga a fonte uma amostra antes do envelope: uma amostra de ruído
  passava com volume cheio, um estalo de até 0,9 nos chiados passa-alta (o
  jato do regador estalava em ~1 de cada 8 jatos). `tom()` e `chiado()` já
  fazem `ganho.gain.value = 0.0001`; nó novo montado à mão faz igual. O
  `scripts/musica.mjs` toca cada efeito nesses instantes e reprova o estalo.
- `Som.contagem` conta quantas vezes cada efeito tocou — é como os testes
  verificam som sem ouvir.

## Validar

```bash
npm run build && npx vite preview --port 4173 &
node scripts/audio.mjs             # o áudio acorda, a música toca, cada ação dispara o seu som
node scripts/musica.mjs /tmp/som   # rende os .wav e mede nível, silêncio e passeio da melodia
```

Mudança de som **precisa** de arquivo ouvido antes de ser dada como pronta —
o equivalente sonoro da foto conferida.

**O Pibble** (o CEO do aeroporto): `pibble` é a vozinha de bebê pedindo, quatro sílabas agudas ("wash my bel-ly", 560–900 Hz em
triângulo, com um sopro no começo de cada uma), e `pibbleFeliz` o gritinho que sobe e segura. Picos 0,11 e 0,10.
