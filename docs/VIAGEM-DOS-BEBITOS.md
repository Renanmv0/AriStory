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
- **a primeira turma já trabalha lá** (2026-12-22): o Tião no despacho, a Dona Filó no café, a Agatha na segurança, o
  coala dos travesseiros, a Dona Preguiça com o Tiquinho na vidraça e o Bento e o Beto de turistas. Ainda faltam o
  papagaio, a cegonha e os dois pilotos (ver o elenco).

**As três cenas** (o caminho): `aeroporto` (o saguão) → `sala-de-embarque` → `corredor-do-aviao` (até a porta do avião).

**Provisório, à espera do Renan:** TODAS as falas, os nomes das coisas (a companhia "Bebito Air", o Cafezinho da
Saudade…), os adesivos das malas e os textos das memórias são meus. Se ele der o texto, entra literal.

**O que falta decidir (perguntas ao Renan):** o destino; por onde se chega (o menu do Bebito Mobile, com a estrada até o
aeroporto — "nós vamos dirigindo até um aeroporto"); e quais adesivos das
malas trocar pelos de verdade.

## O elenco do aeroporto

**Escolhas do Renan (2026-12-22):** o tatu no despacho, a vaca mineira no café, a coruja na segurança, o papagaio no
alto-falante, a cegonha comissária, o avestruz piloto e a galinha copiloto ("pois ela também não voa"). Cada um com
personalidade própria e ALGUNS de outro país (não todos). Da fila do clube, só estes: "Use o koala vendendo travesseiros
de pescoço. A dona preguiça, vamos fazer ela de cliente, então ela vai ficar vendo os aviões com o tiquinho […] na janela
de vidro. Coloque o Bento e Beta de passageiros também, então eles no saguão principal com as malinhas deles e eles
vestidos de turista." (A Alpacina, o texugo, o Seu Hipólito e o panda-vermelho ficaram de fora.)

Os nomes, as nacionalidades, os bordões e TODAS as falas são proposta minha, que ele aceitou para começar ("qualquer coisa
mudamos depois").

| quem | posto | de onde | jeito | bordão provisório | estado |
|---|---|---|---|---|---|
| Tião, o tatu | despacho | Ceará | leva mala a sério como se fosse gente; com elogio, vira bolinha de vergonha | "Mala boa é mala bem tratada." | **pronto** |
| Dona Filó, a vaca | café | Minas | calma no meio da pressa; chora na despedida dos outros | "Uai. Avião espera. Café esfria." | **pronta** |
| Agatha, a coruja | segurança | Inglaterra | detetive: deduz a vida da pessoa, e a cabeça gira quase a volta inteira | "Elementar, bebitos." | **pronta** |
| o coala | travesseiros de pescoço | — | testa o produto: dorme no meio da venda | "…hã? Ah. Oi." | **pronto** |
| Dona Preguiça e Tiquinho | clientes, na vidraça | — | ela foi a primeira aeromoça dali e hoje vem acenar; ele, de touca de aviador, quer ser piloto e não fala | "Ah, meu bem… no meu tempo…" | **prontos** |
| Bento e Beto | passageiros, no saguão | — | o certinho com planilha de descansar; o desencanado com a mala que não fecha | "Tudo nos conformes." / "Relaxa." | **prontos** |
| Ramón, o papagaio | alto-falante | México | narra os voos como novela e deixa escapar fofoca | "¡Atención! O que vou contar vai chocar vocês…" | plano |
| Amália, a cegonha | comissária | Portugal | trata todo passageiro como bebê; as palavras de Portugal confundem | "Ora, os meus bebitos!" | plano |
| Comandante Themba, o avestruz | piloto | África do Sul | sonhador, discurso épico; nervoso, enfia a cabeça embaixo do painel | "Hoje nós voamos." | plano |
| Clotilde, a galinha | copiloto | interior de São Paulo | prática e mandona, tem lista para tudo; em turbulência bota ovo | "Sonha depois, comandante. Cinto." | plano |

A história dos dois pilotos: riram deles por serem aves que não voam, e um prometeu ao outro que voariam juntos. A Amália
foi ensinada pela Dona Preguiça.

**O que cada um faz em cena** (`src/eventos/aeroporto/turmaDoSaguao.ts` e `turmaDaSala.ts`):

- o Tião etiqueta as malas na cena do despacho; elogiado, tapa a cara, vira bolinha, sobe na esteira, some pela cortina e
  volta rolando do outro lado (também no "Falar com o Tião");
- a Dona Filó atende o "Cafezinho da Dona Filó": a primeira conversa, depois o pedido (café coado, pão de queijo, arepa)
  feito por ela, ou só uma prosa; de longe ela coa, ajeita o balcão e olha o movimento;
- a Agatha conduz a cena da segurança (a arepa no bolso) e, depois, conversa em cima do caixote de inspeção;
- o coala: os dois experimentam o travesseiro no pescoço e ele dorme antes de dizer o preço (não se compra nada ainda);
- a Dona Preguiça e o Tiquinho na vidraça, ele pulando na mureta; o Bento e o Beto perto da porta, com as malinhas deles.

**O código dos bichos** (`src/entities/bichos/aeroporto/`): `Funcionario.ts` é o molde (braço de dois ossos que leva a pata a
um ponto, o que ela segura sempre aprumado, a cabeça que persegue, o remendo de pelo na casca); `Tiao.ts`, `Agatha.ts` e
`Filo.ts` são os três; `trajesDeViagem.ts` veste os visitantes da portaria (turista, vendedor, aviador, passageira) sem mudar
a versão deles do clube. As malinhas são `world/aeroporto/malasDaTurma.ts`. O elenco pelo nome curto é
`eventos/aeroporto/elenco.ts` (o teste monta cada um por ele).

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
malas rolando do lado de cada um), `cartaoDeEmbarque.ts`, `prosa.ts` (a conversa de perto: a dupla de lado, a câmera de perfil), `turmaDoSaguao.ts`,
`turmaDaSala.ts` e `elenco.ts`.

**As alturas casam**: o piso da sala é a soleira da porta do avião (2,62 m acima do pátio), então o pátio fica em
`CHAO_DO_PATIO`. O corredor sai da vidraça para `−Z`, vira para `−X` e o avião para com a porta (lado `+X`) na ponta dele.

## Testar

`node scripts/aeroporto.mjs /tmp/ae` (`SO=fora|chegar|fazer|elenco|esteira|coplanar|peso`, `CENA=…`, `IDS=piano,globo`, `CEL=1`).
Peso na vista de entrada, com a turma: saguão 427 desenhos / 275 mil triângulos, sala 278 / 177 mil, corredor 215 / 109 mil (sem ela eram 318 / 232 mil,
255 / 151 mil e 215 / 109 mil).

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
- **Conversa com bicho baixinho**: com a câmera atrás da dupla, as duas cabeças tapam tudo. A conversa é de PERFIL: a dupla em
  fila na linha da conversa, com uma cabeça inteira entre os dois, a câmera do lado, e o quadro baixo por causa da caixa de
  fala (`prosa.ts`). Balcão pede a tomada escrita à mão, e o bicho num estrado.
- **Tatu lê como rato** com rabo fino e focinho comprido (o Ari tem fobia): o Tião é dourado, de focinho curto, orelha de
  folha e rabo grosso de anéis; quem faz ler tatu é o casco em placas.
