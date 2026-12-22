# A viagem dos bebitos ✈️

## COMECE AQUI

**O que é.** A viagem de avião do Ari e do Renan (ideia do Renan, 2026-12-22): os dois vão até um aeroporto grande, fazem
o check-in, despacham as malas e entram no avião pelo corredor que acopla nele. **Para onde vão ainda não foi
decidido** ("depois vamos pensar para onde vamos").

**Estado.** ESCONDIDO, em ambiente de teste (pedido dele: "faça tudo em um ambiente de teste, não no jogo oficial"):

- `https://renanmv0.github.io/AriStory/?aeroporto` abre direto no saguão, num save À PARTE
  (`aristory.save.v1.aeroporto`, que nasce como cópia do de verdade e nunca escreve nele);
- a chave é `VIAGEM_NO_JOGO = false` em `src/eventos/ViagemDosBebitos.ts`; sem ela e sem o `?aeroporto` as três cenas nem
  são registradas, e nenhuma porta do jogo leva a elas;
- **sem personagens** por enquanto (pedido dele: "sem personagens, mas terão novos personagens depois"): os balcões
  estão vazios e tudo se faz sozinho. Os postos já existem para quem chegar.

**As três cenas** (o caminho): `aeroporto` (o saguão) → `sala-de-embarque` → `corredor-do-aviao` (até a porta do avião).

**Provisório, à espera do Renan:** TODAS as falas, os nomes das coisas (a companhia "Bebito Air", o Cafezinho da
Saudade…), os adesivos das malas e os textos das memórias são meus. Se ele der o texto, entra literal.

**O que falta decidir (perguntas ao Renan):** o destino; por onde se chega (o menu do Bebito Mobile, com a estrada até o
aeroporto — "nós vamos dirigindo até um aeroporto"); quem são os personagens novos do aeroporto; e quais adesivos das
malas trocar pelos de verdade.

## O elenco do aeroporto (PLANO, nada disto está no jogo)

**Escolhas do Renan (2026-12-22):** o tatu no despacho, a vaca mineira no café, a coruja na segurança, o papagaio no
alto-falante, a cegonha comissária, o avestruz piloto e a galinha copiloto ("pois ela também não voa"). Cada um com
personalidade própria, ALGUNS de outro país (não todos), e parte da galera da fila do clube (a portaria) trabalhando
aqui, "para dar mais profundidade" — não todos.

**Proposta minha, à espera do OK dele** (nomes, nacionalidades, manias e bordões):

| quem | posto | de onde | jeito | bordão provisório |
|---|---|---|---|---|
| Tião, o tatu | despacho | Ceará | leva mala a sério como se fosse gente; com elogio, vira bolinha de vergonha | "Mala boa é mala bem tratada." |
| Dona Filó, a vaca | café | Minas | calma no meio da pressa; chora na despedida dos outros | "Uai, avião espera. Café esfria." |
| Agatha, a coruja | segurança | Inglaterra | detetive: deduz a vida da pessoa pelo raio-X | "Elementar, bebitos." |
| Ramón, o papagaio | alto-falante | México | narra os voos como novela e deixa escapar fofoca | "¡Atención! O que vou contar vai chocar vocês…" |
| Amália, a cegonha | comissária | Portugal | trata todo passageiro como bebê; as palavras de Portugal confundem | "Ora, os meus bebitos!" |
| Comandante Themba, o avestruz | piloto | África do Sul | sonhador, discurso épico; nervoso, enfia a cabeça embaixo do painel | "Hoje nós voamos." |
| Clotilde, a galinha | copiloto | interior de São Paulo | prática e mandona, tem lista para tudo; em turbulência bota ovo | "Sonha depois, comandante. Cinto." |

A história dos dois pilotos: riram deles por serem aves que não voam, e um prometeu ao outro que voariam juntos.

**Da fila do clube** (fichas em `src/minigames/portaria/personagens.ts`): o Bento no check-in e o Beto no portão (parece o
mesmo porquinho nos dois lugares); o coala na banca dos travesseiros de pescoço (testa o produto); a Dona Alpacina no
duty free (os penteados são teste de produto); o texugo no balcão de reclamações (reclama junto); e a Dona Preguiça, que
não trabalha mais: foi a primeira aeromoça dali e ensinou a Amália. Reservas: o panda-vermelho ao piano (só toca se
ninguém olha) e o Seu Hipólito "testando" as poltronas de massagem.

## As cenas e o que se descobre

**O saguão** (`src/scenes/aeroporto.ts`, 44 × 30, inspirado em Guarulhos): o check-in no totem (com a escolha dos
assentos e o cartão de embarque), pesar as malas no balcão, despachar as duas (a cena das malas na esteira), o painel de
palhetas, o globo dos destinos, a plastificadora, o passeio no carrinho de bagagem, a cabine de fotos, o orelhão, o
câmbio, os relógios do mundo, o bebedouro, o 14-Bis, os achados e perdidos, o café, os postais, o travesseiro de pescoço
e os bancos. Lá fora, a rua com o Bebito Mobile e o ônibus. O embarque só abre com o check-in feito e as malas
despachadas. Na porta da rua, "Começar de novo" refaz o aeroporto (só no teste).

**A sala de embarque** (`src/scenes/salaDeEmbarque.ts`, 46 × 20): a vidraça inteira para o pátio, com os dois aviões, o
corredor por fora, a torre e a cidade. A segurança (o arco apita: é a arepa no papel-alumínio), o portão ♥ e o 07, as
fileiras de cadeiras, a árvore de tomadas, a esteira de andar (leva de verdade: `g.correnteza`), o piano a quatro mãos, as
poltronas de massagem, o duty free, o aviãozinho de brincar, as letras PARTIU (foto), os dois binóculos e o "Olhar os
aviões": o trenzinho trazendo as malas dos dois, que sobem a esteira do porão uma atrás da outra.

**O corredor** (`src/scenes/corredorDoAviao.ts`): o "L" suspenso sobre o pátio, com janelas de verdade, os cartazes da
Bebito Air, o painel de comando com o botão "não aperte", e a porta aberta do avião. A história para ali.

## O mapa do código

| arquivo (`src/world/aeroporto/`) | o que tem |
|---|---|
| `kit.ts`, `texturasDoAeroporto.ts` | a caixa macia, a tela acesa, a chapa com textura; granito, ripado, alumínio, pictogramas, placas |
| `malas.ts`, `adesivos.ts` | as duas malas (Ari: manteiga com couro; Renan: grafite com verde) e o atlas de adesivos |
| `estrutura.ts`, `checkin.ts`, `mobiliario.ts`, `lojas.ts`, `mapaDoMundo.ts`, `quatorzeBis.ts` | o saguão |
| `aviaoBebito.ts` | o avião de 27 m (a pele de anéis com a pintura num canvas; `AVIAO.porta` é onde o corredor encosta), o trenzinho, a esteira do porão, os cones, a torre |
| `patio.ts` | `PatioDosAvioes` (o chão, as linhas, o horizonte, os aviões e a história das malas, `arrumar(0 a 3)`) e o `embasamento` do terminal |
| `salaDeEmbarque.ts`, `corredor.ts` | as peças da sala e do corredor |

Em `src/eventos/aeroporto/`: `ajudantes.ts` (o relógio do jogo, a câmera de perto que desliza, sentar), `malasNaMao.ts` (as
malas rolando do lado de cada um) e `cartaoDeEmbarque.ts`.

**As alturas casam**: o piso da sala é a soleira da porta do avião (2,62 m acima do pátio), então o pátio fica em
`CHAO_DO_PATIO`. O corredor sai da vidraça para `−Z`, vira para `−X` e o avião para com a porta (lado `+X`) na ponta dele.

## Testar

`node scripts/aeroporto.mjs /tmp/ae` (`SO=fora|chegar|fazer|esteira|coplanar|peso`, `CENA=…`, `IDS=piano,globo`, `CEL=1`).
Peso na vista de entrada: saguão 318 desenhos / 232 mil triângulos, sala 255 / 151 mil, corredor 215 / 109 mil.

## O que já custou foto

- **Clarão de janela em granito claro estoura em branco**: a `claridadeDaJanela` saiu da sala; a vidraça já faz a luz.
- **A sala boiava no céu**: um andar de cima com o pátio embaixo precisa do prédio debaixo dele (`embasamento`) e do
  pátio dando a volta.
- **Tomada que atravessa o prédio** (da vidraça para o trenzinho) passa por dentro do corredor: corte por baixo da
  tela escura.
- **Couro mosqueado (`couro()`) numa poltrona inteira vira pedra**: a textura é da escala da mala; móvel grande é liso com o
  vivo da costura.
- **Dois virados para a mesma peça**: a câmera vem do outro lado dela (o piano por trás, o arco por dentro), senão só se
  veem as nucas.
