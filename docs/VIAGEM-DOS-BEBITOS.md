# A viagem dos bebitos ✈️

## COMECE AQUI

**O que é.** A viagem de avião do Ari e do Renan (ideia do Renan, 2026-12-22): os dois vão até um aeroporto grande, fazem
o check-in, despacham as malas e entram no avião pelo corredor que acopla nele. **O destino foi escolhido em 2026-12-24**: um
resort de chalés na floresta, com o rio passando por baixo da casa principal e uma família de castores — o plano e o lugar,
já de pé, estão em `docs/CHALES.md` (`?aeroporto&chales`). O avião pousa no aeroportinho da cidade de lá, e de lá se vai de táxi (`docs/AEROPORTINHO.md`).

**Estado.** NO JOGO desde 2026-12-25 (o Renan: "pode colocar tudo no jogo oficial, o mapa… aeroportos, o villa koi, as quests"). Chega-se pela
história: com o carro ganho e **o Natal acabado**, o Capy arruma a mala no clube e convida os dois; o convite abre o aeroporto no mapa do
carro, na garagem de casa. (Enquanto o Natal dura ele não viaja: a piscina, a ceia e o dia 25 precisam dele — `podeViajar`, em
`eventos/aeroporto/feriasDoCapy/fase.ts`.) Para testar sem tocar no save do jogo, o ambiente de sempre continua:

- `https://renanmv0.github.io/AriStory/?aeroporto` abre direto no saguão, num save À PARTE
  (`aristory.save.v1.aeroporto`, que nasce como cópia do de verdade e nunca escreve nele);
- **`?aeroporto&estrada`** começa na estrada, de casa até o aeroporto, e **`?aeroporto&estacionamento`** no estacionamento, com o
  Bebito na vaga do coração (`eventos/aeroporto/atalhos.ts`);
- **`?aeroporto&convite`** começa a história do começo: a questzinha do Capy, no clube (ver "As férias do Capy", no fim);
- **`?aeroporto&mapa`** começa na garagem de casa, com o mapa de destinos do carro e o aeroporto ainda em "???" (`docs/BEBITO-MOBILE.md`, "O mapa de destinos");
- **`?aeroporto&destinos`** abre a sala dos destinos (a primeira vez), e **`?aeroporto&destinos&visto`**, com o destino já visto;
- a chave é `VIAGEM_NO_JOGO = true` em `src/eventos/ViagemDosBebitos.ts`; sem ela (ou com o `?semViagem`) as cenas nem
  são registradas, a rota não entra no menu do carro, e nenhuma porta do jogo leva a elas;
- **o elenco inteiro já está lá** (2026-12-22): a turma do saguão e da sala, o Ramón no alto-falante, a Amália na porta do
  avião e, na cabine, o Comandante Themba e a Clotilde (ver o elenco);
- **o avião decola**: entra-se nele, conhecem-se os pilotos, senta-se na fileira 12 e ele voa. No ar, pede-se aos pilotos para
  pousar: na ida é no aeroportinho, e na volta, no aeroporto grande.

**O caminho inteiro**: o convite do Capy no clube → a garagem → a estrada (`viagem-de-carro`, a rota `casa-aeroporto`) → `estacionamento-do-aeroporto` →
`aeroporto` (o saguão, com a `sala-dos-destinos` ao lado) → `sala-de-embarque` → `corredor-do-aviao` → `dentro-do-aviao`.

**Provisório, à espera do Renan:** TODAS as falas, os nomes das coisas (o Cafezinho da
Saudade…), os adesivos das malas e os textos das memórias são meus. Se ele der o texto, entra literal. **Do Renan** (2026-12-22): a companhia é a **WMB Airlines** ("Wash My
Belly", do meme do pibble) e o CEO é um **pibble filhote**. O rosto e as cores são os do desenho que ele
mandou, e as frases são "Wash my belly" e "Clean my belly".

**O que falta decidir (perguntas ao Renan):** quais adesivos das malas trocar pelos de verdade.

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
| Ramón, o papagaio | alto-falante | México | narra os voos como novela e deixa escapar fofoca | "¡Atención! …mas POR QUÊ?" | **pronto** |
| Amália, a cegonha | comissária | Portugal | trata todo passageiro como bebê; as palavras de Portugal confundem | "Ora, os meus bebitos!" | **pronta** |
| Comandante Themba, o avestruz | piloto | África do Sul | sonhador, discurso épico; nervoso, enfia a cabeça embaixo do painel | "Hoje nós voamos." | **pronto** |
| Clotilde, a galinha | copiloto | interior de São Paulo | prática e mandona, tem lista para tudo; em turbulência bota ovo | "Sonha depois, comandante. Cinto." | **pronta** |
| Pibble, o filhote | CEO da WMB Airlines | — (fala inglês de bebê) | minúsculo e mandão, fala de si em terceira pessoa; toda reunião tem a mesma pauta | "I am Pibble. Wash my belly." / "Clean my belly." | **pronto** |

A história dos dois pilotos: riram deles por serem aves que não voam, e a Clotilde fez a primeira lista da vida, com dois
itens ("1. voar, 2. juntos"), que está na foto do painel. É o primeiro voo dos dois. A Amália foi ensinada pela Dona
Preguiça.

**O que cada um faz em cena** (`src/eventos/aeroporto/turmaDoSaguao.ts` e `turmaDaSala.ts`):

- o Tião etiqueta as malas na cena do despacho; elogiado, tapa a cara, vira bolinha, sobe na esteira, some pela cortina e
  volta rolando do outro lado (também no "Falar com o Tião");
- a Dona Filó atende o "Cafezinho da Dona Filó": a primeira conversa, depois o pedido (café coado, pão de queijo, arepa)
  feito por ela, ou só uma prosa; de longe ela coa, ajeita o balcão e olha o movimento;
- a Agatha conduz a cena da segurança (a arepa no bolso) e, depois, conversa em cima do caixote de inspeção;
- o coala: os dois experimentam o travesseiro no pescoço e ele dorme antes de dizer o preço (não se compra nada ainda);
- a Dona Preguiça e o Tiquinho na vidraça, ele pulando na mureta; o Bento e o Beto perto da porta, com as malinhas deles, até
  a dupla entrar no avião (`EMBARCADOS`): daí em diante estão na fileira 13.
- o **Pibble**, no meio do saguão (`src/eventos/aeroporto/ceo.ts`, a mesa em `world/aeroporto/mesaDoCeo.ts`): a mesa de
  diretoria de mogno, a cadeira de presidente que ele nunca usou, o retrato oficial e, em cima da mesa, a BANHEIRA de pés
  de garra. Ele espera NO CHÃO, na frente da mesa, e de vez em quando pede com os braços para cima; na conversa diz "Wash my
  belly", toma distância, corre e se joga de CAMBALHOTA na banheira (ideia do Renan, 2026-12-22): a água espirra, o patinho
  voa, e ele passa a despachar de barriga para cima. Quando a dupla vai embora, pula fora e se sacode. A reunião: o que quer
  dizer WMB, e "Quem lava a barriga do chefe?" — um esfrega, a perninha dispara, a espuma cresce, o chuveirinho enxagua, a
  viagem é APROVADA e ele dorme no meio da ata. O logo (a cauda com a patinha) é o `logoDaWMB`, em `checkin.ts`;
  a CARA dele (`caraDoPibble.ts`, pintada em canvas) está nos dois lados da CAUDA do avião (pedido do Renan) e no retrato;

**Quem leva os dois até o céu** (`src/eventos/aeroporto/turmaDoVoo.ts`):

- o Ramón na cabine de locução da sala (a "Rádio Coração", `world/aeroporto/cabineDoRamon.ts`), tocando o "bim-bom" no
  xilofone. Os avisos dele saem no saguão, na sala e no corredor (`radioDoRamon.ts`), em dois pedaços, nunca por cima de uma
  fala; na sala ele toca e narra à vista, com o NO AR aceso. Conhecido, ele empresta o MICROFONE (declarar amor, agradecer a
  turma, imitar o Ramón);
- a Amália recebe na porta do avião, mostra as saídas e o cinto na decolagem e, no ar, serve na copa do fundo (o rebuçado,
  as natas, a mantinha);
- o Themba e a Clotilde nos comandos, sentados: a apresentação, a foto do painel e a promessa, as prosas. No ar, a primeira
  conversa é a TURBULÊNCIA: ele enfia a cabeça embaixo do painel e ela bota o ovo (que fica no colo dela).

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
WMB Airlines, o painel de comando com o botão "não aperte", e a Amália na porta aberta do avião.

**Dentro do avião** (`src/scenes/dentroDoAviao.ts`): o avião cortado como casinha de boneca, o nariz em `+X`. A cabine dos
pilotos, a entrada com a cozinha de bordo e os rebuçados, as cinco fileiras (a 12 é a dos dois: a janela, o cartão de
segurança para ler abraçado, encostar a cabeça), o banheiro que faz FUUUP e a copa. A mesma cena vale parada e voando (a flag
`VOANDO`). **A decolagem** (`eventos/aeroporto/decolagem.ts`) só sai depois de conhecer os pilotos e a promessa deles. Da segunda vez em diante ela é
mais curta e sem a conversa dos pilotos.

### A decolagem, passo a passo (pedido do Renan, 2026-12-22: "bem detalhada, com quem está pilotando apertando os botões pra ligar e checando tudo, ainda com a personalidade deles")

1. as instruções da Amália, a porta fechando, "me dá a mão";
2. **a partida** (`partidaDoVoo.ts`), com o painel apagado: a Clotilde pula do assento para o console e BICA — a bateria (as
   cinco telas acordam, uma por uma, com um coração carregando) e a fileira inteira no compasso ("Luz!" "Rádio!" "Ar!" "Café!"
   "Cintos!"), dando o visto na lista da tela do meio;
3. o Themba, de pescoço esticado até o painel do alto, dá bom dia para cada bomba, liga o LIMPADOR por engano ("O avião está
   acenando pra nós!") e levanta com o bico a tampinha vermelha de cada motor: por fora, a turbina acorda com uma baforada;
4. os manches juntos ("Esquerda!" "Direita!" "Puxa!"), o flape (a asa ESTICA, e os dois na janela comentam), o discurso dele
   nos alto-falantes cortado pela Clotilde com uma bicada, e o Ramón liberando a pista pelo rádio;
5. o corredor recua e o avião sai andando do portão;
6. na cabeceira falta o item trinta e oito, "Comandante: calmo?" — ele embaixo do painel, e a conversa deles;
7. **as manetes, juntos**: ela empurra com o corpo inteiro, em cima do console, ele põe a asa na outra; a corrida ("Oitenta
   nós!" "NÓS!"), a janela, "AGORA, comandante!", e ele puxa de olhos fechados;
8. o avião saindo do chão por fora, a alavanca do trem na bicada, as três pernas dobrando, e furar a nuvem;
9. "Hoje nós voamos.", o item um RISCADO, e os dois em cima das nuvens.

## A estrada até o aeroporto e o estacionamento (2026-12-23)

**Pedido do Renan:** "Faça a estrada ate o aeroporto, quando estivermos chegando perto poderemos ver avioes ou aterrisando ou
decolando, e faça o estacionamento do aeroporto, tem que ser algo chique com uma vibe premium pois aeroporto é coisa chique".

**A rota** (`casa-aeroporto` e `aeroporto-casa`, 1.000 m; `eventos/bebitoMobile/rota.ts`): o bairro e a avenida de sempre, uma VIA
EXPRESSA ajardinada e, nos últimos 350 m, a **avenida do aeroporto**, reta: o pórtico de asas brancas, palmeiras imperiais num
espelho d'água com jatos, lavanda, agapanto e capim na régua, postes em forma de asa, o fio de luz na guia e, à esquerda, a
pista de pouso inteira. O aeroporto só se liga à casa (é de lá que saem as malas), e o "Aeroporto" só entra no menu do carro com
`viagemNestaPagina()`. As outras rotas são as mesmas de antes, metro por metro.

**Os aviões** (`eventos/aeroporto/avioesNaEstrada.ts`), os da WMB:

1. a **Dona Preguiça atravessa a faixa** com o Tiquinho em cima da mala, devagar (`preguicaNaFaixa.ts`, a 232 m do fim). O carro
   para, e enquanto ela anda um avião passa POR CIMA da avenida e pousa: a sombra, o vento que deita as palmeiras, o carro nas molas, a
   fumacinha dos pneus. O alto da tela fica livre enquanto ele passa (nem aviso, nem fala), e só depois ela repara: "Olha, Tiquinho… um
   avião…", com ele já no chão;
2. o outro esperava na cabeceira: entra na pista **assim que o primeiro toca o chão**, corre do lado do carro e sobe em curva por
   cima do terminal, na frente de quem chega;
3. na volta para casa, um avião vem **de frente**, por cima dos dois.

A câmera da viagem se inclina um pouco para o avião da vez, mais com o carro parado, e nunca tira o carro do quadro. O teste mede quanto
cada um aparece: pousando, 20 s no computador e 12 s no celular em pé (até a largura inteira da tela); decolando, 30 s e 15 s.

**O estacionamento** (`scenes/estacionamentoDoAeroporto.ts`, peças em `world/aeroporto/estacionamentoPremium.ts`): a fachada do
terminal inteira (vidro com o saguão aceso atrás, o teto de madeira em onda, as colunas em árvore), a esplanada de granito, dois
espelhos d'água que refletem DE VERDADE (`core/espelhoDagua.ts`: o céu, o terminal e a dupla de cabeça para baixo), carros elegantes
debaixo de coberturas em asa com painel solar, e a cancela de luz. A **chegada** é animada (`eventos/bebitoMobile/noAeroporto.ts`): a
avenida, a cancela subindo, o corredor e a VAGA DO CORAÇÃO, com o nome BEBITOS no chão.

O que se faz lá (`eventos/aeroporto/noEstacionamento.ts` e `mirante.ts`):

- **o coração de sol**: a cobertura da vaga tem um furo em coração, e o sol desenha outro no chão, bem onde os dois descem;
- **a escultura**: um aviãozinho de papel, de aço, cujo rastro dá uma voltinha e faz um coração no ar;
- **o espelho d'água**: os dois se veem de cabeça para baixo;
- **o caixa**: a estadia custa um sorriso. "Sorriso aprovado. Troco: dois beijos.";
- **o manobrista**: "Volto já: fui manobrar um avião". E um avião passa por cima deles;
- **o carro do Pibble**: a vaga do CEO tem uma banheira de rodas, placa BELLY-1, e a buzina é um patinho;
- **o mirante**: sentados no banco, os dois veem um pouso (batem palma) e uma decolagem, e pode-se ver mais um;
- **a luneta**: aponta para o piloto do avião que espera, e ele pisca o farol.

**Provisório, à espera do Renan:** as falas, as placas dos carros, que contam de quem eles são (ZZZ-1010 é o do coala, CAFE-100 o da
Dona Filó, MAPA-2424 o dos gêmeos, VOO-1508 leva a data do namoro) e os textos das
memórias ("De Bebito ao aeroporto", "O coração de sol", "O estacionamento mais barato do mundo", "Primeira fila").

**Ideias guardadas (não fazer sem ele pedir):** o manobrista em pessoa, e os carros da turma do aeroporto no lote.

**O que já custou foto aqui:**

- **Chão gigante em dois triângulos come o decalque**: com 900 m (ou os 1.420 m da estrada), a conta de profundidade perde precisão no
  triângulo que passa por trás da câmera de cena, e a grama aparecia por cima do deque e do asfalto em um ângulo a cada oito. O
  `w.ground` ganhou `pedaco: [x, z]` (a estrada 30 × 10, o estacionamento 18 × 18): zero falhas em trezentos ângulos, e a mesma imagem.
- **Tudo o que passa por cima da pista fica a 7 m ou mais** (a câmera de perseguição vai a 4,7 m; em pé, a 6,4), e placa de frente para quem
  dirige é `rumoEm(s) + π`.
- **O motor não lê o `sunDir` da cena**: quem vira o sol é o `g.luzDoCeu({ sunDir })`, no primeiro quadro, e toda conversa que mexe na
  luz devolve o MESMO `sunDir` (sem isso o coração de sol mudava de lugar).
- **Copa de palmeira na altura da câmera**: em pé a câmera recua e sobe, e entrava nas folhas. A tomada em pé é escrita à parte.
- **Nuvem** (`world/aeroporto/nuvensAoLonge.ts`) só além de 150 m: mais perto, a câmera isométrica a veria por dentro. As do reflexo são
  outras, e moram só na camada do espelho.
- **O espelho d'água** só desenha o que foi marcado (`refletir`), e o corpo da dupla é achado pela marca `userData.gente`, dentro do grupo de
  quem joga e do de quem acompanha.
- **Peso**: o ponto mais pesado da avenida são 686 desenhos e 527 mil triângulos (o bairro da casa, que já existia, 446 e 355 mil, com mais
  sombra). As plantas de longe trocam de geometria a 46 m, e a foto é a mesma.

## O mapa do código

| arquivo (`src/world/aeroporto/`) | o que tem |
|---|---|
| `kit.ts`, `texturasDoAeroporto.ts` | a caixa macia, a tela acesa, a chapa com textura; granito, ripado, alumínio, pictogramas, placas |
| `malas.ts`, `adesivos.ts` | as duas malas (Ari: manteiga com couro; Renan: grafite com verde) e o atlas de adesivos |
| `estrutura.ts`, `checkin.ts`, `mobiliario.ts`, `lojas.ts`, `mapaDoMundo.ts`, `quatorzeBis.ts` | o saguão |
| `aviaoBebito.ts` | o avião de 27 m (a pele de anéis com a pintura num canvas; `AVIAO.porta` é onde o corredor encosta), o trenzinho, a esteira do porão, os cones, a torre |
| `cockpit.ts`, `telasDoCockpit.ts`, `comandosDoCockpit.ts` | a cabine de comando: as cinco telas num canvas vivo (velocidade, altura, horizonte, motores, a lista), os 24 botões do console e as 8 chaves do alto que afundam e acendem, manche, manetes, flape, trem, tampinhas e limpador |
| `foraDoAviao.ts` | o mundo lá fora: o pátio, a pista e as nuvens; as pás com inércia, o flape, o trem que dobra, o corredor que recua, a baforada, o véu de nuvem |
| `patio.ts` | `PatioDosAvioes` (o chão, as linhas, o horizonte, os aviões e a história das malas, `arrumar(0 a 3)`) e o `embasamento` do terminal |
| `salaDeEmbarque.ts`, `corredor.ts` | as peças da sala e do corredor |
| `cabineDoRamon.ts` | a cabine de locução: o tablado, a cortina, a mesa canelada, o xilofone que treme, o NO AR, o papel picado |
| `cabineDoAviao.ts` | o avião por dentro: `CABINE` (as medidas), `secao(x)` e `lateral(x, y)` (a conta do tubo, de onde sai tudo), a casca com as janelas furadas, as poltronas, os bagageiros, a cozinha de bordo, a copa, o banheiro, a porta |
| `cockpit.ts` | a cabine dos pilotos: o painel, os manches, as manetes de coração, as listas telefônicas da Clotilde, a foto |
| `foraDoAviao.ts` | o que se vê lá fora: o portão, a pista e as nuvens (um de cada vez), as asas, e o avião inteiro da tomada de fora |
| `cartaoDeSeguranca.ts` | o cartão do bolso da poltrona |

Em `src/eventos/aeroporto/`: `ajudantes.ts` (o relógio do jogo, a câmera de perto que desliza, sentar), `malasNaMao.ts` (as
malas rolando do lado de cada um), `cartaoDeEmbarque.ts`, `prosa.ts` (a conversa de perto: a dupla de lado, a câmera de perfil), `turmaDoSaguao.ts`,
`turmaDaSala.ts`, `turmaDoVoo.ts` (o Ramón, a Amália, os pilotos e os gêmeos a bordo), `radioDoRamon.ts`, `decolagem.ts` (e o pouso), `partidaDoVoo.ts` (os dois ligando o avião: cada bicada, cada chave, as manetes),
`tomadasDoVoo.ts` (as câmeras de dentro) e `elenco.ts`.

**As alturas casam**: o piso da sala é a soleira da porta do avião (2,62 m acima do pátio), então o pátio fica em
`CHAO_DO_PATIO`. O corredor sai da vidraça para `−Z`, vira para `−X` e o avião para com a porta (lado `+X`) na ponta dele.

**A estrada e o estacionamento** (`src/world/aeroporto/`): `avenidaDoAeroporto.ts` (o trecho premium, a palmeira imperial, os postes, o
pórtico, os jatos, a pista de pouso e a avenida montada, tudo no QUADRO dela: `x` o lado, `z` os metros até o terminal),
`fimDaAvenida.ts` (a esplanada que fecha a viagem de ida), `jardimPremium.ts` (as plantas em faixa, com a versão de longe, a sebe e a
bola aparadas), `terminalPorFora.ts`, `estacionamentoPremium.ts` (`PLANTA_PREMIUM`, a planta que a cena e a chegada leem),
`carrosElegantes.ts` (sedã, cupê, SUV, o táxi e a banheira do CEO) e `nuvensAoLonge.ts`. A viagem chama UMA classe,
`eventos/aeroporto/naEstrada.ts`.

## Testar

`node scripts/viagemAeroporto.mjs /tmp/va` (`SO=rotas|fora|ida|portas|volta`, `CEL=1`, `QUEM=ari|renan`): a viagem inteira com o piloto de teste,
cada avião medido na tela e fotografado em sequência, a chegada fase por fase, as portas, recarregar e a volta.

E `node scripts/aeroporto.mjs /tmp/ae` para as cinco cenas (`SO=fora|chegar|fazer|partida|voo|elenco|pibble|esteira|coplanar|peso`, `CENA=…`, `IDS=piano,globo`, `CEL=1`).
Peso na vista de entrada, com a turma: saguão 427 desenhos / 275 mil triângulos, sala 323 / 216 mil, corredor 215 / 109 mil, dentro do avião 491 / 310 mil (cinco
bichos, as asas e o pátio). A `partida` grava a decolagem inteira e mede a ponta do bico em cada botão (até 12 mm);
`VEZ=primeira|outra` separa as duas, para rodar ao mesmo tempo. Os sons do voo: `plimDoCinto`, `cacarejo`, `ventoDaCabine` (fundo, emendado) e `ovo`; a música das
nuvens é o clima `nas-nuvens`.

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
- **O avião não sai do lugar, quem anda é o mundo** (`ForaDoAviao`): a pista passa por baixo, desce e inclina. Só na tomada de
  FORA é o contrário (`mostrarPorFora`): o chão fica e o avião inteiro sobe; a cena esconde todo o interior nessa hora.
- **Lataria e parede de dentro são duas cascas**: a janela furada só na de dentro mostra a lataria por trás. A de fora para embaixo das
  janelas e abre no vão da porta (os anéis da `cascaDoAviao`).
- **Bagageiro em cima da parede das janelas** fazia sombra nela inteira e o avião ficava cinza: ele não faz sombra.
- **Conversa em corredor estreito**: não há lado para a câmera. Ela vem da frente, por cima do encosto da fileira de diante, e cada um
  olha para um ponto escrito à mão (`olham`, em `prosa.ts`), um pouco virado para a lente.
- **O que muda no ar** (onde a Amália fica, as falas, a música) é decidido no `build` pela flag `VOANDO`: a decolagem e o pouso acabam
  recarregando a cena por baixo da tela escura.

## O carrinho de bagagem que se empurra (2026-12-22)

Era uma volta filmada numa curva fixa: quem sentava ficava em pé dentro do chão e os dois atravessavam os móveis. O Renan pediu
para andar por aí carregando o outro e devolver o carrinho na fila. Agora (`eventos/aeroporto/passeioDeCarrinho.ts`) um senta, quem
se controla empurra (o motor troca de personagem se precisar, e destroca no fim), e só o "Devolver o carrinho" responde até lá. O
corpo do carrinho é do motor (`g.empurrarCarrinho`, `Player.empurrar`): vira em arco, bate em vez de atravessar, dá ré sozinho
quando a volta não cabe. Embalado, quem está sentado levanta os braços; nas batidas, reclama. As falas são provisórias.

## A corrida de carrinho contra o Bento e o Beto (2026-12-23)

O Renan aceitou a ideia: "faz sim, deixe engraçado e divertido". Três voltas no globo, com a largada e a chegada na fila dos
carrinhos, no mesmo carrinho e com a mesma física do passeio. Começa na fila (que agora pergunta "Passear por aí" ou "Corrida contra
o Bento e o Beto") ou na conversa com os dois, enquanto eles estão no saguão.

- **As regras** (`src/minigames/corridaDeCarrinho/`, sem three): a pista é uma curva fechada (`Pista`), a conta das voltas de quem joga
  só anda passando perto dela na ordem (`Contador`: cortar o globo não vale) e o carrinho deles (`Rival`) corre um pouco mais quando
  está atrás e se distrai quando está na frente. A cada derrota seguida, eles vêm 4% mais devagar. `scripts/corridaDeCarrinho.mjs` corre
  centenas de vezes: quem capricha ganha quase sempre, na média ganha umas 8 em 10, distraído perde mais do que ganha.
- **A cena** (`src/eventos/aeroporto/corridaDeCarrinho.ts`; as peças em `src/world/aeroporto/pecasDaCorrida.ts`): o JUIZ é o coala, que
  dorme no "dois" (a cabeça dele derruba a bandeira, e é isso que vale); o CAFEZINHO da Dona Filó dá pressa; a ESPUMA que escapou do banho do Pibble faz o carrinho rodopiar
  (`CarrinhoNaMao.pirueta`, no motor); na segunda volta os porquinhos fazem a TROCA DE TURNO e o Ramón elogia o TIÃO no alto-falante, que
  vira bolinha de vergonha e atravessa a pista; na última, o PIBBLE se deita no meio do caminho: dá para desviar, ou encostar, coçar a
  barriga e sair voando (os porquinhos nunca resistem). O Ramón narra tudo como novela, numa linha só embaixo do painel.
- **Os gestos** (skill de animação): toda pose dos porquinhos chega por peso. Embalado, quem empurra fica pendurado na barra, girando em
  volta das MÃOS (pelos pés, a cabeça atravessava a grade); na troca de turno cada um pula para fora por um lado e dá a volta (pelo meio,
  passavam um por dentro do outro); na barriga, quem empurra larga a barra, vai até o Pibble e coça. O Pibble sai do tapete antes de a
  última volta começar, e no chão tomba 22° (a pose deitada é a da banheira, que segura as costas dele). Passada a linha, os dois
  carrinhos vão parando, sem estalo. `FILME=troca,embalo,espuma,barriga,carinho,pirueta,chegada LADO=1.4` no teste filma quadro a quadro.
- **O prêmio**: na primeira vitória, a memória "Grande Prêmio do Saguão" e a roseta e a bandeirinha, que ficam no carrinho da dupla.
- Parado na pista por uns segundos aparece o "Desistir da corrida".
- A **cabine de fotos** foi para o lado da mureta da direita: no meio do saguão ela tapava a pista (e o Pibble) na câmera de sempre.
- Todas as falas são provisórias.

## A voz de verdade do Pibble (2026-12-22)

O Renan mandou o áudio do meme, cortado em quatro (`src/audio/gravados/`): "wash my belly", "clean my belly" (o rápido e o
arrastado) e o gritinho. As duas frases tocam sempre que ele as diz (a reunião, o banho, o 962 e o teste de som do Ramón), e o
gritinho no mergulho. O resto que ele fala, e o pedido de longe, continuam na vozinha desenhada.

## O orelhão que liga de verdade (2026-12-22)

Pedido do Renan: discar QUALQUER número e confirmar para ligar, com números que guardam segredos. O teclado é
`src/ui/tecladoDoOrelhao.ts` (até 11 teclas, apagar, ligar, desligar; o teclado do computador também disca, e nenhuma tecla do
jogo escapa); os números e as ligações são `src/eventos/aeroporto/orelhao.ts` (número novo: uma linha em `NUMEROS` e a ligação).

- **É mistério** (o Renan: "não aparecesse nada"): a tela não diz que há segredo nem quantos. O papel "Rabiscos na parede" só
  existe depois do primeiro acerto, e mostra só o que já foi achado. As pistas moram no mundo: o voo 67 que o Ramón anuncia, a foto
  214 do Bento, as LETRAS das teclas (um número pode ser palavra) e a telefonista, que fala quando o número não existe.
- **1508, a data do namoro: 15 de AGOSTO** (confirmada pelo Renan): quem atende é o Renan daquele dia; o painel de palhetas
  vira inteiro (15:08, portão ♥, "COM VOCE" em todo destino), a luz baixa e os dois dançam na frente dele. As falas são
  provisórias (o Renan pode mandar as dele, que entram literais). O número mora em `DATA_DO_NAMORO`.
- **Os outros**: 2828 (AU AU, o Walter), 6428 (MIAU, o Pelusa), 274 (ARI), 23456 (BEIJO), 67 (o Ramón e o Gatito), 962 (WMB, o
  Pibble) e 214 (o Bento e o Beto). Os oito dão a memória "Lista telefônica".
- **Ele toca sozinho** (pedido do Renan: "o orelhão tocando, e pode ser o Ramón testando o som de tudo"): passando a menos de
  4,5 m, o aparelho treme com os risquinhos e o "trrrim", até atenderem (uma vez só no save: `viagem:atendeu-o-ramon`) ou irem
  embora. O Ramón testa o bim-bom, o painel, o 14-Bis, o Pibble (que não é um som, é o presidente) e TODOS de uma vez.
- **0000, o número proibido** — o gancho de um VILÃO que ainda não existe (pedido do Renan: "um segredo mais sombrio… uma pessoa
  desconhecida respondendo: não ligue de novo"; o vilão fica para o futuro). A luz esfria, alguém respira, a voz "???" manda não
  ligar de novo, e a luz volta falhando. Na segunda vez: "Eu pedi."; da terceira em diante, a telefonista jura que o número nunca
  existiu. Na parede ele aparece RISCADO, "(não fomos nós que riscamos)". Não conta para a "Lista telefônica" nem dá memória; o que
  fica é a flag `viagem:discou-o-proibido`. Quem é a voz não está decidido: não dê nome, bicho nem gênero sem o Renan.
- Teste: `SO=orelhao CENA=aeroporto node scripts/aeroporto.mjs /tmp/ae` (`PARTE=toca|proibido|numeros|1508`, `VEZ=1|2`, `NUMEROS=67,214`, `CEL=1`).

## As férias do Capy, a questzinha que leva ao aeroporto (2026-12-25)

**Pedido do Renan:** "Vamos para questzinha, pode ser algum personagem do parque ou do clube que fala pra gente que esta indo
viajar e convida a gente pra ir no aeroporto". A escolha do personagem ficou comigo: o **Capy**, o salva-vidas do clube, que
sempre disse "eu não saio daqui mesmo". Ele vai para "um lugar com rio, cachoeira e ofurô": é tudo água, mas não é a água DELE.
A BOIA de unicórnio rosa na barriga dele é escolha do Renan. Todas as falas e os textos das duas memórias são provisórios.

**As fases** (`eventos/aeroporto/feriasDoCapy/fase.ts`) são três flags do save, e uma conta só (`ondeEstaOCapy`) diz onde ele
está — nunca em dois lugares (nem na estrada, de moto):

| onde | quando | o que tem |
|---|---|---|
| no clube, arrumando a mala | a dupla já tem o Bebito, e não é Natal nem Halloween | ele teima com a mala sozinho; "Falar com o Capy" é a cena do convite |
| no saguão, na fila vazia | depois do convite | anda o zigue-zague inteiro puxando a mala, chega na frente, não tem ninguém, e volta pro fim |
| no avião, na fileira 11 | a dupla entrou no avião | de boia; a conversa é de poltrona para poltrona |
| nos chalés, de molho | a dupla está no destino | numa tina só dele, ao lado do ofurô, de laranja na cabeça: aqui a questzinha fecha (memória e duas fichas) |
| de volta à cadeira | a dupla voltou do destino | de uniforme, com o pato de ajudante e três falas novas |

- **O convite abre o aeroporto no menu do carro** (`oAeroportoEstaAberto`): sem ele, o destino não aparece. Quem já andou pelo
  aeroporto (o save de teste do Renan) continua com ele aberto. Dizer "A gente vai pensar" também abre.
- **O próximo passo** mora no topo do diário e no cartãozinho do canto (`proximoPassoDoCapy`, o mesmo do Natal), e muda com o
  lugar: o carro, o totem, as malas, o embarque, os pilotos, o táxi, a água quente.
  Com o Bebito parado no Villa Lobos, no clube ou na escola, o passo diz onde ele ficou e manda buscá-lo: a estrada do aeroporto só sai
  de casa, e as malas estão lá.
- **O substituto**: o pato de borracha de viseira e apito, na cadeira de salva-vidas (`patoSubstituto`; o som é `patoDeBorracha`).
- **O folheto** (`g.lerCarta(folhetoMolhado())`) molhou: o nome e o endereço borraram. É o jeito de o lugar continuar sem nome até
  o Renan escolher um.
- **A roupa é um traje do próprio Capy** (`capy.vestir('uniforme' | 'ferias' | 'banho')`): as peças só nascem quando alguém pede,
  e o Capy de sempre tem as mesmas malhas (contado contra a versão de antes).
- As peças estão em `world/aeroporto/coisasDoCapy.ts`; o clube em `feriasDoCapy/noClube.ts`; o resto em `naViagem.ts`.

O que custou foto: a mala na corda corta a curva por dentro (as voltas da fila são largas por isso); a tina ficou primeiro
debaixo do telhado do chalé; no avião, em pé no corredor, um tapava o outro (os três sentados na mesma fileira resolveu), e no
celular em pé a câmera corta para quem fala; e a dupla solta no fim da cena não pode cair atrás do pergolado nem na piscina.

Testar: `node scripts/ferias.mjs /tmp/fe`.

## A sala dos destinos e o nome do resort (2026-12-25)

O pedido do Renan, palavra por palavra:

> Vamos colocar o nome do resort algo relacionado com peixe ou fish, e colocar alguns detalhes de peixe pelo lugar.
> E pode fazer um lugar no aeroporto grande para ver os destinos possíveis, que por enquanto só vai ter este resort. Depois
> que você me ajudar a pensar num nome para ele. Tem que ser um nome fofo, mas que soe bonito, que soe como um lugar chique. O
> lugar no aeroporto também precisa ser bonito e detalhado. E veja onde vai ficar melhor. Se é melhor colocar no hall principal
> mesmo ou outra salinha. O que você achar que faz mais sentido mesmo. Então avalie e veja o que acha melhor. E novamente no
> resort tem detalhes de peixe. Nos lugares não precisa encher de peixe, mas colocar alguns detalhes em alguns lugares, pois o
> seu Aquino, chefe do resort, adora peixes. […] o cap raro pode colocar com a boinha de unicórnio.

**Onde ficou, e por quê.** Numa salinha só dela (`sala-dos-destinos`), por um portal em forma de janela de avião à esquerda do
painel de partidas. O saguão já está cheio e é claro; a salinha pode ser azul-noite, e aí o destino é a única coisa acesa.

**O que tem lá** (`scenes/salaDosDestinos.ts`; as peças em `world/aeroporto/salaDosDestinos.ts` e `maqueteDoResort.ts`; o que se
faz em `eventos/aeroporto/destinos.ts`):

- no meio, a **ilha flutuante**: o resort inteiro em miniatura, com o rio correndo (o mesmo shader, com `escala`), a cachoeira caindo
  da borda, a roda d'água girando e as janelas acesas. Na primeira vez ela está coberta de nuvens, e os DOIS assopram; o aviãozinho leva a
  câmera em volta, anoitece na maquete, e o nome aparece;
- a **parede de avião**: três janelas com cortininha. A do meio mostra o resort; as outras duas estão fechadas ("em breve");
- o **painel da rota** (as lampadinhas correm da cidade até lá), a estante de folhetos (com o folheto molhado do Capy), as malas
  de quem já viajou e o sofá;
- memória: "O mundinho embaixo da nuvem". Depois dela o painel de partidas, o totem, o cartão de embarque e o portão mostram o NOME, no lugar de "???",
  e o próximo passo do diário deixa de sugerir a sala (ela é opcional: não trava o embarque).

**O nome é VILLA KOI**, com dois L (escolha do Renan, 2026-12-25). Koi é a carpa de jardim, e em japonês a mesma palavra dita é "amor".
Mora num arquivo só, `world/chales/nome.ts` (`placaDoNome` pinta o letreiro): a placa do pórtico, o cartão da cena, as memórias, o painel, o
folheto e a explicação do Seu Aquino leem dali.

**Testar:** `node scripts/destinos.mjs /tmp/de` (`SO=fora|saguao|primeira|outras|coisas|peso|coplanar`, `QUEM=renan`, `CEL=1`, `SEM_FOTOS=1`).

**O que já custou foto:** o vão de um portal que TOCA a borda da forma não é `hole` (a triangulação falha e a parede sai maciça): é o
contorno em ferradura. Janela aberta numa parede pintada precisa do furo NA PAREDE, e a vista mora para lá dela. E, na cena de assoprar, as
nuvens subiam na frente do Renan: a câmera foi para o alto, a ~125° dos dois.

## A viagem rápida

O Ari pediu um jeito de ir e voltar depressa, "sem ficar muito fora do que é o jogo"; o jeito é do Renan (2026-12-29): "uma
cutscene super rápida, mostrando 1 segundo no táxi, 1 no avião e um no Bebito Mobile… essa seria a opção de viagem rápida, mas
ainda poderíamos ir pelo caminho normal".

- **Abre** quando os dois são recebidos na Villa Koi (`RECEBIDOS`): a primeira ida é sempre a inteira. Vale para todo lugar que
  eles já conhecem, também do parque ao clube (só o corte do Bebito), e do aeroporto direto para qualquer um.
- **Onde se escolhe**: no mapa do carro, a placa laranja "Viagem rápida" ao lado da verde (tecla R), e a Villa Koi num postal com
  a linha tracejada do avião (para lá só há a rápida: a de sempre é ir ao aeroporto). Nos chalés, com o Caramelo do táxi: ele
  abre o mesmo mapa.
- **A cena** (`scenes/viagemRapida.ts`, ~5,5 s): táxi, avião e Bebito de verdade, com a dupla dentro. Indo, tudo passa da esquerda
  para a direita; voltando, ao contrário: os cortes emendam. Entre um e outro os olhos piscam (o véu `'pisca'`, `Ui.fade`), e é
  de olhos fechados que o corte seguinte se prepara. O fundo e a placa verde do corte do Bebito são do lugar aonde vão.
- **O save muda na partida** (`partirRapido`): quem recarrega no meio abre a página já no destino (`chegadaRapida`). O Bebito vai
  junto: indo para a Villa Koi, fica na vaga do aeroporto.
- As falas são PROVISÓRIAS: "Dá pra ir num piscar de olhos" / "Pisquei. Chegamos?" e a do primo do atalho, do Caramelo.
- O teste: `node scripts/viagemRapida.mjs /tmp/vr`; para ver, `?aeroporto&rapida`.
