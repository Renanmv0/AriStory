---
name: aristory-bicho
description: Criar ou ajustar um bicho do AriStory — gato, cachorro, passarinho, peixe, qualquer entidade viva que habita um cenário, anda sozinha, faz barulho e aceita carinho. Use quando pedirem "adiciona um bichinho", "põe um cachorro na casa", "cria o pet de alguém", ou para mexer no jeito de um que já existe (anda demais, mia pouco, não deixa fazer carinho).
---

# Adicionar um bicho ao jogo

> **Junto desta skill, carregue as `threejs-*` da tabela "REGRA DE TODA
> TAREFA" do `CLAUDE.md`** (`geometry`, `animation`). Elas são a técnica; esta é a regra do
> jogo. Peça feita só de caixa lisa é o jeito antigo.

Bicho é a terceira categoria de coisa que aparece em cena, e ela existe porque
as outras duas não servem:

| categoria | o que é | onde mora |
|---|---|---|
| **peça** (prop, móvel) | geometria PARADA que a cena posiciona | `world/props.ts`, `world/furniture.ts` |
| **personagem** | gente, montada por ficha no `CharacterRig` | `characters/` |
| **bicho** | ator vivo com estado próprio: decide para onde vai e muda sozinho de um quadro para o outro | `entities/bichos/` |

Bicho vai para `entities/` porque `entities/` é a pasta dos **atores** — o
Frisbee e o PingPong já moram lá pela mesma razão. E ele **não** usa o
`CharacterRig`: aquele monta gente em pé (cabeça grande, dois braços, duas
pernas em cápsula), e nada ali serve para quatro patas.

## O cérebro já está pronto — não escreva outro

`entities/bichos/Bicho.ts` é a classe base, e ela já resolve tudo o que é
comum:

- passear por uma área, escolhendo destinos e **contornando móveis**;
- parar, sentar e voltar a andar, com tempos sorteados;
- virar para onde anda, sem estalo;
- fazer barulho sozinho, espaçado;
- receber carinho (para, senta, fica contente, e o contentamento decai sozinho);
- sorteio com semente — mesmo build, mesmo passeio, então a foto do teste não
  muda sozinha.

Um bicho novo é **um arquivo de aparência**, não um cérebro novo.

## O contrato

```ts
export class Pelusa extends Bicho {
  constructor(area: AreaDoBicho) {
    super(area, { velocidade: 0.62, chanceDeSentar: 0.35, somCadaMin: 9, somCadaMax: 20 });
    this.montar();                    // o corpo, num método privado seu
    this.prontoParaAparecer('pelusa'); // etiqueta + sombra em toda malha
  }

  protected animar(dt: number, { andando, sentado, carinho, fase }: PoseDoBicho): void {
    // a pose do quadro, toda por seno
  }
}
```

**`montar()` é chamado pela SUBCLASSE, nunca pela base.** Um método abstrato
chamado do construtor da base roda antes de os campos da subclasse existirem, e
as listas de malha sairiam vazias.

Os parâmetros de `JeitoDoBicho` são o que separa um gato preguiçoso de um
cachorro elétrico: `velocidade`, `descansoMin`/`descansoMax`,
`chanceDeSentar`, `somCadaMin`/`somCadaMax`, `duracaoDoCarinho`, `semente`.
Nenhum é obrigatório.

## Como a cena liga

```ts
const pelusa = new Pelusa({
  minX: x0 + 0.8, maxX: W / 2 - 0.8,
  minZ: z0 + 0.9, maxZ: D / 2 - 0.8,
  proibido: [
    { x: -2.2, z: -1.75, r: 1.05 },   // a cama
    { x: 0.15, z: z0 + 0.22, r: 0.7 }, // a estante
  ],
});
w.add(pelusa.group);
pelusa.aoSoar = () => g0.som('miado');

const carinho = w.interact({
  id: 'quarto:pelusa',
  x: pelusa.x, z: pelusa.z, radius: 1.15,
  label: 'Fazer carinho no Pelusa', icon: '🐈',
  highlight: pelusa.group,
  onInteract: async (g) => { pelusa.receberCarinho(); /* … */ },
});

// SEM ISTO o balão fica onde ele nasceu e o carinho vira um ponto morto no chão
w.onUpdate((dt) => {
  pelusa.update(dt);
  carinho.moveTo(pelusa.x, pelusa.z);
});
```

Três coisas que a cena declara e o bicho não adivinha:

1. **A área e os obstáculos.** Repita aqui os móveis que já bloqueiam a dupla,
   em vez de o bicho ler o colisor do mundo: ele é menor e passa em vão que
   gente não passa, então quem decide o que é obstáculo *para ele* é quem monta
   a cena.
2. **O som.** O bicho sabe QUANDO fazer barulho, mas não conhece o motor de
   áudio — a cena liga `aoSoar` no `g.som(...)`.
3. **O `moveTo` no `onUpdate`.** É o que faz o prompt andar junto.

## Quanto o bicho anda sai do `descanso`, não da velocidade

`descansoMin`/`descansoMax` são o número que mais decide se o bicho parece
inquieto ou preguiçoso — mais que `velocidade`. Quase toda caminhada termina
chegando ao destino, e é a pausa DE CHEGADA que domina o relógio dele.

Essa pausa já foi um número cravado na base (`1,2 + sorte × 2,5`), e por isso a
ficha quase não valia: o Noel, configurado como elétrico com 0,2-0,7 s, ficava
parado os mesmos 1,2-3,7 s do gato — mediu 1,06 de caminhada em 17 s. Hoje ela
usa a ficha, e o mesmo Noel anda 2,0.

**A área também limita.** `novoDestino` só aceita destino a mais de 0,7 de onde
o bicho está: numa faixa curta demais, quase todo sorteio cai perto, as doze
tentativas falham e ele fica parado. É o mesmo mecanismo que segura um bicho de
posto — só que aí é de propósito.

## Bicho que PULA (o Walter no caixote da barraca)

O pulo é de quem monta a cena, e a POSE é do bicho: a cena leva o corpo
pelo ar (de serviço, sem missão: a posição num arco, `y` somando
`arco·4k(1−k)`, e o `rotation.y` para onde ele pula), e diz ao bicho em que
ponto do pulo ele está — o Walter tem `salto` (0 a 1; 0 é fora do pulo), e
o `animar` estica as patas da frente para a frente e as de trás para trás na
saída e troca na chegada, com o focinho subindo e descendo. O `update` da
base não mexe no `y`, então um bicho pode ficar em cima de um caixote
(`group.position.y`) e andar lá em cima com `seguir`. O arco tem que passar
da quina do caixote: com o arco baixo, o pé atravessava a beira dele
(`arco = 0,15 + 0,3 × desnível`).

## Bicho que NÃO FALA: o Walter late e mostra

O Walter **só late** (regra do Renan, no `CLAUDE.md`): a fala dele é "Au!", "Au, au!", "Auuu…", e o resto é
corpo. `walter.gesto(qual, vezes, depois)` toca um gesto POR CIMA da pose de sempre (passeando, sentado, no
carinho), sem acumular rotação: `latir` (um tranco de cabeça e orelha por "au"), `reverencia` (a mesura de garçom:
o peito desce nas patas da frente, o rabo desabalado — é como ele oferece o que traz), `murchar` (cabeça baixa,
orelhas grudadas, rabo quase parado) e `sacudir` (cachorro molhado). `depois` emenda um no outro
(`gesto('latir', 2, 'reverencia')`), e fora de serviço ele para de andar enquanto faz. Quem está do lado TRADUZ na
fala seguinte ("Ele trouxe chocolate quente pros dois times!"). Ver a torcida do curling
(`eventos/natal/torcidaNoCurling.ts`, `latir()`) e o biscoito do dia 25 (`eventos/natal/noParque.ts`).

## Bicho com POSTO, que não passeia

A girafa da portaria do clube fica parada na guarita, e isso **não pediu uma
linha de cérebro nova**. O `novoDestino` só aceita um destino a mais de 0,7 do
lugar onde o bicho está; a cena passa uma área menor que isso, as doze
tentativas falham, e ele volta para `parado` — respirando, olhando em volta e
fazendo barulho, que é tudo o que um porteiro precisa fazer.

```ts
const girafa = new Girafa({
  minX: GUARITA.x - 0.15, maxX: GUARITA.x + 0.15,
  minZ: GUARITA.z + 0.2,  maxZ: GUARITA.z + 0.5,
});
```

Nada de `enabled = false` nem de uma subclasse "BichoParado": a área é a
coleira.

## Bicho que vem em GRUPO, e bicho como EVENTO (o turno do Mania)

- **Três bichos, um cliente**: as coelhinhas do turno 5 são UMA ficha do
  elenco com `junto()` — a Luna é o cliente (balão, fila, paciência) e a Sol
  e a Estrella vão atrás dela andando e sentam nas outras cadeiras. Não são
  três clientes que por acaso sentam juntos: a conta, a paciência e a mesa
  são uma só, e é isso que faz a regra ("só comem quando os três pratos
  chegam") caber num campo.
- **O Pelusa no turno 6 não é cliente**, é evento: uma máquina de estados
  própria (`procurando → indo → deitado/fugindo`) no motor do turno, com o
  ponto de "psiu" andando com ele (`moveTo`). O gato ganhou uma pose nova,
  `deitar(true)` — o pãozinho: a barriga no tampo, as patas dobradas para
  dentro da barriga (sem atravessar o tampo),
  a cabeça baixa e o RABO DEITA JUNTO (em pé, de longe, ele vira antena).

## Bicho que entra numa cutscene

Bicho que participa de uma cena marcada **não pode continuar decidindo para
onde vai** — o cérebro sortearia um destino no meio da entrega. Para isso a base
tem três métodos, e nenhum deles mexe no passeio:

```ts
cachorro.entrarEmServico();                 // sai do passeio, a cena assume
await cachorro.irPara(VAO.x, VAO.z, 2.3);   // resolve quando ele CHEGA
await cachorro.irPara(COZINHA.x, COZINHA.z, 2.3);
cachorro.voltarAPassear();                  // devolve ele para a vida dele
```

De serviço ele não senta nem sorteia destino, **mas continua respirando,
virando e fazendo barulho**: parar de viver no meio de uma cutscene é o que faz
boneco parecer boneco.

`irPara()` anda em LINHA RETA e ignora a área e os `proibido`, de propósito:
quem conhece a planta é a cena. O Walter não vai reto do salão para a cozinha —
a cena o leva primeiro ao vão de serviço e só depois para dentro, porque em
linha reta ele atravessaria o balcão de passagem como fantasma. Passeio é uma
coisa; ordem é outra.

**Sempre devolva o bicho.** Se um caminho da cutscene puder terminar sem
`voltarAPassear()`, ele fica parado para o resto da sessão — o teste do garçom
mede exatamente isso, comparando a posição dele antes e depois de servir.

**Trocou o bicho de pai com `attach`? Apruma o giro.** O `attach` guarda o giro do mundo, mas o devolve pela
matriz: um bicho virado de meia volta (`rotation.y = π`) volta como Euler `(π, 0, π)`. A base e a cena só mexem no
`rotation.y`, e com o x e o z em π todo `encarar`/"olhar para" sai ESPELHADO — a Estella do flashback da boutique
ficava de costas para o Noel, com o `rotation.y` certinho no alvo. Depois do `attach`, refaça o giro só em Y pela
direção da frente (`aprumar` em `eventos/natal/naBoutique.ts`).

## Entregar documentos na portaria

`Bicho.membroDeEntrega` oferece o braço, asa, pata dianteira ou ponta da
tromba que segura o papel. O adaptador `VisitanteDeVerdade` conserva e restaura
a pose natural antes de cada `update`; o gesto só existe na portaria.
`pontoDaEntrega()` fornece o ponto real para `MesaDaPortaria.receber/devolver`.
A conferência continua no `Expediente`; não mudar espécie, marca ou cor para
fazer uma carteirinha errada combinar. Ver `docs/PORTARIA-BANCADA.md`.

## Bicho dentro de peça de balcão

Quem atende numa guarita, quiosque ou bilheteria some duas vezes: o telhado
tapa (a câmera olha em 34°, e cada 10 cm de beiral engole 15 cm de interior) e
a sombra dele escurece o que sobra. Três medidas resolveram a girafa, e valem
para o próximo:

1. a peça é RASA e o beiral avança pouco — 0,14 em vez dos 0,28 de um telhado
   bonito;
2. o vão da janela é grande, e o peitoril fica na altura do peito de quem tem
   1,75;
3. **a cabeça do bicho fica do lado de FORA da parede da frente**, debruçada
   sobre o balcão. Fora da parede é fora da sombra.

O teste mede exatamente isso (`scripts/guarita.mjs`): o `z` da cabeça contra a
parede da frente, e a altura dela contra o tampo do balcão.

**A mesma regra, dita de outro jeito, para qualquer posto: nada pode ficar
ACIMA e À FRENTE de quem trabalha ali.** "À frente" é `+X/+Z`, que é de onde a
câmera olha. A cadeira da salva-vidas nasceu com um toldo — cadeira de
salva-vidas de verdade tem — e a foto de longe voltou com um telhado vermelho e
ninguém embaixo. O encosto da mesma cadeira passa da cabeça dela e PODE ficar:
ele está em `-Z`, atrás, e vira fundo em vez de tampa. O que decide não é a
altura da peça, é de que lado da pessoa ela está.

`scripts/salvavidas.mjs` guarda isso medindo a geometria, e não a foto: procura
qualquer malha da cadeira acima da cabeça dela e do lado da câmera. A primeira
versão do teste tentava sumir com o bicho e comparar duas capturas — não
funciona, porque o cenário é vivo (a dupla respira, a água mexe) e duas fotos do
mesmo quadro já saem diferentes. O controle do próprio teste acusou isso.

## O sinal de `rotation.x` numa corrente de gomos

`rotation.x` POSITIVO leva o `+Y` local para o `+Z` — ou seja, INCLINA PARA A
FRENTE, para onde o bicho olha. Negativo deita para trás.

O pescoço da girafa nasceu com os quatro gomos negativos e se deitava por cima
do próprio lombo. Na foto isso não salta: bicho é simétrico, e a curva errada
parece só uma curva estranha. Quem pegou foi a MEDIDA — o `z` da cabeça estava
57 cm atrás da base do pescoço em vez de 60 à frente. Meça, não olhe.

## Modelar o corpo — o que o Pelusa já pagou em foto olhada

1. **Elipsoide, não cápsula girada.** `CapsuleGeometry` com
   `rotation.z = PI/2` põe o comprimento no eixo **X** — mas a cabeça e o rabo
   moram no **Z**, então o corpo sai atravessado em relação à própria cabeça, e
   de perto o bicho parece amassado de lado. `SphereGeometry(1)` com
   `scale.set(largura, altura, comprimento)` não tem eixo escondido.
2. **Cabeça grande.** Mesma régua chibi do resto do jogo. No tamanho que um
   bicho ocupa na tela, é a cabeça que faz ele ser lido como gato ou cachorro.
3. **Marca de cor é uma FAIXA, não um segundo corpo.** A mancha do lombo do
   Pelusa começou como uma cápsula do tamanho do corpo por cima, e lia como
   cobertor mal posto. Baixa e estreita.
4. **Rabo em gomos ENCADEADOS** (cada um filho do anterior), com velocidade e
   amplitude crescendo da base para a ponta. É a defasagem que faz a ponta
   chegar depois e a curva chicotear; gomo único balança uma barra rígida.
5. **Curva em S**: o primeiro gomo tomba para trás e os de cima voltam para a
   frente. Todos no mesmo ângulo dão uma antena reta.
6. **Pata encosta no chão.** `CapsuleGeometry(r, comp)` tem altura total
   `comp + 2r` — o centro vai em metade disso, senão o bicho flutua.
7. **Pegadinha de sinal**, a mesma do resto do projeto: peça da esquerda nasce
   em `x` negativo, então `rotation.z` **negativo** nela é que abre para fora.
   Vale para orelha, pata e perna.

## Irmãos: UMA classe e uma FICHA por bicho

A Luna, a Sol e a Estrella são a mesma coelha com fichas diferentes
(`entities/bichos/CoelhaDaTorcida.ts`): cor do pelo, orelha (dobrada, em pé,
caída), enfeite (a lua, o sol e a estrela: as três de céu), boca, olhar e escala moram na `FichaDeCoelha`, e cada
irmã é uma subclasse de uma linha (`class Sol extends CoelhaDaTorcida`). Bicho
parecido com outro que já existe ganha ficha, não cópia do arquivo. A
PERSONALIDADE também é modelo: o sorrisão e a orelha em pé da Sol, o olhar
sereno e a orelha caída da Estrella — ela é lida de longe antes da fala.

**Bicho que já existe sem ficha vira ficha antes do irmão.** O Rocco, o lobo
rival do Flynn, nasceu assim: o `Flynn.ts` ganhou a `FichaDeAtleta` (cores,
orelha, focinho, rabo, boca, sobrancelha, juba, pingente, pin e o uniforme
do time inteiro, até o escudo como função) e a `FICHA_DO_FLYNN` com os
números que estavam espalhados no código. A prova de que o Flynn não mudou
é a IMPRESSÃO DIGITAL do modelo montado (ordem e nome dos filhos, material,
vértices e caixa de cada malha), igual antes e depois, com e sem `fundir` —
a foto de longe não pega um milímetro. Daí o irmão é uma ficha e uma linha:
`class Rocco extends Flynn { constructor(a) { super(a, FICHA_DO_ROCCO); } }`.
O que muda o JEITO entra na ficha como escolha (`boca: 'de-lado'`,
`pingente: 'plaquinha'`, `juba: true`), e não como `if (rocco)` no corpo.
Cuidados que custaram foto: boca num focinho comprido tem que ficar NA PELE
do focinho (um ponto do elipsoide), senão some dentro dele; e o rabo dobrado
mais fundo atravessa o chão — meça o pé do último gomo.

**Dois bichos jogando JUNTOS** (o um contra um do Flynn e do Rocco,
`scenes/escolaUmContraUm.ts`): uma máquina de estados só para os dois e
para a bola (quem ataca, quem defende, a fase da bola), e a bola tem UM dono
por vez — no drible quem a põe a cada quadro é a pata (`bolaDoDrible`), na
pegada e no arremesso ela vai para a `maoDaBola` com `attach`, e no ar ela é
da cena. Três lições da foto: quem marca em pé, parado, NÃO pode andar com
`seguir` para gingar (bicho que anda vira para onde anda e marcaria de
lado) — a ginga é um deslize curto na posição; com a câmera de `+X/+Z`, a
jogada que fica na diagonal da câmera esconde um atrás do outro (a cesta da
esquerda foi espelhada para o outro lado da linha); e pausar para conversar
só num ponto SEGURO (ninguém no meio de um arremesso, a bola em alguma mão
ou no chão, e os dois perto), com quem tem a bola quicando no lugar.

**Bicho de muitos pedaços também se junta** (o Flynn e o Rocco, 140 e 158
malhas): a `fundir(this.group)` no fim do construtor, DEPOIS de dar nome a
todo pivô que a pose mexe (corpo, pernas, braços, gomos, orelhas, olhos,
pontas da faixa) — grupo sem nome ela trata como fixo, junta ao pai e ele
para de mexer. Prova: os mesmos triângulos e materiais com e sem
`?semFundir`, a caixa igual e a foto igual.

**Olhar calmo é um TRAÇO, não uma tampa.** A primeira pálpebra da Estrella
foi uma meia esfera de pelo por cima do olho: de longe passava, de perto era
um calombo marrom tapando o branco, com o cílio boiando acima — olho de sono.
O que funcionou: um arco fino e escuro (`TorusGeometry` com arco) abraçando o
alto da pupila, e o olho um tico mais fechado na própria piscada. Rosto se
olha DE PERTO (câmera na cabeça, `clip` no rosto), não no zoom do jogo.

## Bicho de duas patas com roupa (o Flynn)

O Flynn (`entities/bichos/Flynn.ts`) é o molde de um bicho em pé VESTIDO —
roupa de time por cima do corpo. Três coisas que a foto de perto pegou:

- **o tronco fica INTEIRO dentro da roupa.** Com o tronco de pelo mais alto
  que a casca da regata, os dois elipsoides se cortavam e o pelo furava o
  tecido em bicos serrilhados. O tronco menor que a casca nos três eixos, e
  um cilindro de pescoço saindo por cima: a gola tapa a junta;
- **tufo de topete visto de cima vira narina.** Dois cones curtos na testa
  apareciam, da câmera de 34°, como dois furos escuros — um focinho de
  porquinho no alto da cabeça. Saíram;
- **o que se pendura na frente tapa o que se estampa nela**: o apito cobria o
  número da regata, e o número desceu. Estampa, colar e pin, cada um na sua
  altura do peito, conferido de frente.

**Olho de bicho fofo é COLADO NA CARA.** O primeiro olho do Flynn eram três
esferas empilhadas para a frente (o branco, a íris, a pupila): saltava uns
2 cm do crânio, com o branco em volta, e de perto ficou um olhar arregalado
que o Renan achou assustador. O que funciona (o mesmo do Gatito): um grupo
POUSADO na superfície do crânio, virado pela normal do elipsoide
(`lookAt(ponto + normal)`), e tudo dentro dele achatado no `z` local — um
oval escuro, a cor do olho só como a metade de baixo, e dois brilhos. Sem
branco em volta.

**Atlético é proporção, não músculo.** A primeira versão tinha o corpo das
coelhinhas (perna curta e grossa, tronco redondo) e lia como mascote; o
Renan pediu "mais magro, com aparência mais atlética, e continuar fofo". O
que resolveu, sem tocar na cabeça: a perna 1,5× mais comprida e uns 20% mais
fina, o tronco mais estreito e mais alto, o short (a cintura) mais estreito
que o peito — o V — e os braços finos. A cabeça grande fica: é ela que
segura o fofo.

As estampas usam o kit da roupa de time (`letra`, `textoEmArco`, `estrela`,
`emblemaDosGatitos` de `world/uniformeDosGatitos.ts` e o `colar` de
`world/roupasDoJardim.ts`), posicionadas na casca da regata por uma função
de "ponto na casca" (`naRegata`) — o mesmo truque do `naFrente` da roupa da
dupla. E o rabo de raposa é a cadeia de gomos de sempre, com o primeiro
apontando para trás e para baixo e os outros dobrando para cima: um "J"
deitado, gordo no meio e com a ponta branca.

## Bicho que não é gente, e bicho com guarda-roupa (a Valentina)

A Valentina, a flamingo do marketing (`entities/bichos/Valentina.ts`),
nasceu no molde em pé do Flynn — cabeção redondo, tronco de gente, braços — e
o Renan reprovou: "não precisa basear o modelo dela igual dos outros da
escola, ela não ficou parecendo um flamingo, ficou bem feia". **O molde em pé
serve a bicho que se lê de pé** (coelha, raposa de atlética); ave pede o
corpo da ave. O que a fez virar flamingo:

- **a silhueta primeiro**: o ovo deitado, o pescoço em S, as pernas
  compridas com o joelho para trás, a cabeça pequena com o bico dobrado. O
  fofo entra por cima (cabeça 1,22×, olho colado, blush), sem trocar a
  silhueta;
- **pescoço vivo é UMA malha**: um tubo que afina (`tuboAfinado`), refeito a
  cada quadro por `moldarTubo` a partir dos ângulos de quatro gomos — curva
  sem emenda e dobra para examinar, posar e andar. Ele vai com nome (a
  `fundir` não o junta) e `frustumCulled = false`;
- **tubo feito à mão do avesso some por dentro**: com os triângulos na ordem
  errada, de frente via-se ATRAVÉS do pescoço — parecia um buraco no peito.
  A ordem que vira para fora é `a, a+1, b / b, a+1, b+1`;
- **roupa de ave é de ave**: blazer inteiro no ovo, de cima, virava um
  feijão azul — virou **bolero** (o peito e os ombros, as costas rosa e as
  asas à mostra). A saia é um **tutu** curtinho em volta da barriga (aberta
  demais, num corpo comprido, era abajur). O lenço vai no pescoço, um palmo
  acima da base;
- **o rosto vai na vaga do crânio**, não na ponta do pescoço: os óculos
  presos no grupo da cabeça (deslocado do crânio) sumiam dentro dele.

**A ROUPA POR FICHA** (o pedido: "fácil criar novas roupas"): o corpo não
tem roupa nenhuma; `world/looksDaValentina.ts` tem as medidas, as vagas
(`tronco`, `saia`, `pescoco`, `cabeca`, `asa`, `pe`, cada uma com o seu
referencial na tabela do arquivo), as peças e os looks. `vestir(look)`
troca em jogo: tira a peça velha de cada vaga, pendura a nova no pai certo,
junta, liga a sombra, acha quem balança (`userData.balanca`) e esconde o pé
pelado se houver sapato. Look novo é uma ficha nova no `LOOKS_DA_VALENTINA`.

## Bicho de balcão que mexe a panela (a Tia Liz da cantina)

A Tia Liz (`entities/bichos/TiaLiz.ts`, cena em `scenes/escolaCantina.ts`) é
ursa em pé ATRÁS de um balcão. O que custou medida:

- **O braço tem cotovelo** (`braco` → `antebraco`, cada um com nome): mão
  na cintura e mexer panela não saem de braço reto. Com braço de chibi
  (0,32 de alcance) a mão na cintura é a pata pousando NO LADO da barriga.
- **A concha mora no antebraço e fica em pé**: a cada quadro ela gira ao
  contrário do braço (`concha.rotation = −(braço + antebraço)`), e a cuia
  afunda na sopa. A cena põe ela atrás do caldeirão por conta (a pata fica
  0,26 à direita e 0,35 à frente do meio dela), e o `scripts/tiaLiz.mjs`
  MEDE a cuia dentro da panela — no navegador do teste a pose demora a
  assentar (espere a `misturaMexe` chegar perto de 1 antes de medir).
- **Cabelo cacheado** é calota de raiz + ~250 icosaedros miúdos girados ao
  acaso (bolota grande vira couve-flor), uma FRANJA de cachinhos na beira da
  calota (sem ela a raiz lê como faixa na testa) e molinhas em hélice
  (`TubeGeometry` numa espiral) caindo até o ombro. Tudo se junta no
  `fundir`, então é um desenho só por material.
- **Vapor na frente do rosto**: o caldeirão fica logo abaixo da cara dela;
  o vapor é fininho e some enquanto ela conversa.
- **Bicho atrás de uma JANELA** (a cozinha da Lanchonete dos Gatitos): com a
  câmera a 34°, quem está a 0,6 m atrás da parede aparece ~0,7 m MAIS ALTO no
  vão. A verga vai a 2,85 (com 2,55 a placa cortava os cachos), e nada fica
  pendurado na frente do vão — um toldinho tapou o rosto inteiro.

## Bicho que TRABALHA com as patas (a cozinha viva da Tia Liz)

A rotina da Tia Liz (fogão, tábua, caldeirão, passeio) e os cinco preparos
(`scenes/cozinhaDaLiz.ts`) são o molde de um bicho que pega coisas, usa e
devolve. O que vale para o próximo:

- **A pata vai a um PONTO, e a IK acha o braço.** `TiaLiz.maoPara(lado,
  ponto)` resolve ombro e cotovelo numa IK de dois ossos fechada (a
  distância dá o cotovelo, o `x` dá a abertura, o resto é um giro no plano);
  o alvo fora do alcance é puxado para a borda. `orientarMao` diz a pose do
  que a mão segura em relação ao CORPO (a faca de lâmina para a frente, a
  forminha virada), seja qual for o ângulo do braço. `inclinar` debruça o
  tronco e `olharPara` abaixa e vira a cabeça para o serviço.
- **Com ferramenta, o alvo é a PONTA**: a cena sabe onde fica a lâmina, a
  concha, o bico (no quadro da mão) e pede a pata em `ponta − giro·desloc`.
- **Cada utensílio tem CASA.** Pegar é a pata ir até ele, ele passar para a
  mão com `attach` (guarda o mundo) e assentar de pé; largar é o caminho de
  volta. Cancelar a rotina devolve tudo para casa na hora.
- **O relógio é o do JOGO e a coreografia é cancelável** (`Roteiro`): cada
  passo espera `durante(s, tick)`; quem chega para pedir comida faz todas
  as esperas falharem e ela larga a faca no ar. `g.wait` é de parede e não
  serve. O teste acelera tudo pelo `cozinha.vezes`.
- **O alcance desenha a planta**: a pata chega ~36 cm do ombro, então tudo o
  que ela usa mora na faixa de trás de cada móvel, e o PASSE (o pedaço livre
  ao lado do fogão) segura o prato enquanto as duas patas estão na
  frigideira. Ela anda entre os postos.
- **O cabeção tapa o peito**: visto de cima, tudo o que fica bem na frente
  dela some embaixo da cabeça. O prato anda DO LADO e vai para a frente,
  além do focinho, só para receber a comida.
- **A janela desenha a fila**: com a câmera em diagonal, quem está a 1,2 m
  atrás da parede aparece 1,2 m mais à direita no vão — os postos das pontas
  ficam dentro do que a janela mostra (o vão foi para 7,8 m).
- **Ao atender, ela acena** antes da primeira fala, e o aceno ganha da IK
  na pata direita (ela acena até de faca na mão).

## Bicho que treina com uma bola (o Flynn no ginásio)

O treino do Flynn (`montarOTreinoDoFlynn`, `scenes/escolaAtletica.ts`) é o
molde de um bicho que mexe num objeto da cena:

- **dobrar na cintura, não na origem.** O tronco gira em volta do quadril
  (`corpo.rotation.x = dobra`, o corpo recuado `h·sen` e erguido
  `h·(1−cos)`), e as pernas giram o mesmo ângulo ao contrário — ficam em pé,
  e os pés não saem do chão. Os ângulos dos braços na pegada são do MUNDO
  (`alvo − dobra`): é o que leva a pata até o chão com o tronco dobrado;
- **a bola é da cena; o bicho dá a MÃO e o RELÓGIO.** `maoDaBola` é um
  `Object3D` no meio das duas patas, refeito a cada quadro pela pose real
  dos braços (`braco.matrix`); `tempoNoArremesso` e as marcas `ARREMESSO`
  (`PEGA`, `SOLTA`) dizem quando prender (`maoDaBola.attach(bola)`) e
  soltar (`raiz.attach(bola)`). `attach`, e não `add`: ele guarda a
  posição e a escala do mundo — o corpo do Flynn tem escala 1,35;
- **corrida é cadência num relógio próprio** (`passada`), não `fase × 10`:
  mudar a frequência de um seno de relógio fixo faz a perna pular;
- **o treino anda por `seguir`, não por `irPara`**: parar no meio (a dupla
  na frente, a conversa) com `irPara` deixaria uma promessa sem resolver.



O `group` do bicho tem a origem nos pés. Girar a estrelinha nele faz o corpo
varrer o chão como um ponteiro. A estrelinha da Estrella gira o `corpo` em
torno de um ponto a `CENTRO_DA_VOLTA` do chão: `x = anda + h·sen(giro)`,
`y = h − h·cos(giro)` — e no fim o grupo anda o passo, para ela não voltar
de ré. Meça o ponto mais baixo da malha na volta inteira (o
`scripts/irmas.mjs` exige que nada passe de 3 cm abaixo do chão), e o salto
pelo pico (`medidaDoGesto`), não pela foto.

## Coreografia de cutscene: um relógio próprio, no bicho

A dança da festa da torcida (`dancarAFesta`, 10,8 s) é um "treino" com outra
coreografia: um `relogioDaFesta` que anda no `animar`, e uma função pura
`passoDaFesta(t)` que devolve braços, pernas, pulo e giro para cada segundo
(as três dançam o mesmo relógio, cada uma com o seu papel). As acrobacias
entram por MARCA de tempo (`passou(4.1)` → o salto da Sol), e o fim da
dança é o bicho que decide. Duas coisas que custaram um teste:

- **a cena NÃO cronometra a dança com `g.wait`**: ele é de relógio de parede
  (`setTimeout`), e o jogo anda mais devagar que a parede num celular lento ou
  no navegador do teste — o confete do salto final caía antes da hora. O que a
  cena quer sincronizar ela lê do bicho (`tempoNaFesta`) num `w.onUpdate`;
- **giro por `rotation.y` direto, não misturado**: a volta da Luna vai a 2π e
  volta a 0 de uma vez — é a mesma pose, ninguém vê. Misturar com
  interpolação desenrolaria a volta de ré.

Meça a dança pelos picos (`medidaDoGesto`, `giroDaFesta`) num laço que corre
até ela ACABAR, nunca por número de amostras: o navegador do teste roda o
jogo a ~1/5 da velocidade (`scripts/festa.mjs`).

## Coreografia de verdade: a POSE INTEIRA como conta pura (as coelhinhas no tablado)

A coreografia de Natal das coelhinhas (`eventos/natal/coreografiaDasCoelhas.ts`) é o molde de dança LONGA e fluida,
com vários bichos e um personagem de outra classe (o Noel) no mesmo número:

- **Uma função pura do relógio devolve a pose inteira** (`poseDaCoelha(quem, t)`, `poseDoNoel(t)`): lugar, giro,
  altura e cada junta. Nada de three e nada de estado — o teste sem navegador
  (`scripts/coreografiaDasCoelhas.mjs`) varre o relógio de 5 em 5 ms atrás de salto (o passo de meio milésimo anda
  pouco), velocidade, esbarrão (a folga entre dois corpos) e pé fora do palco, e fotografar um instante parado dá
  sempre a mesma imagem.
- **O bicho só VESTE a pose**: um campo `danca` (`CoelhaDaTorcida`, `Noel`) que, ligado, escreve as juntas no fim do
  `animar` e sai; o grupo (lugar, giro, altura) quem escreve é a cena. O pivô de cada conta é o mesmo do bicho (o
  tronco deita em volta do quadril e as pernas voltam; agachar desce o corpo o quanto o pé subiu).
- **Fluida = passos suaves + troca misturada**: cada trecho é uma conta suave, e a troca de um para o outro mistura os
  dois em meio segundo (`naFila`); o giro mistura pelo caminho curto (`desenrolar`) e mudar de direção andando mistura
  VETORES, não ângulos (misturar ângulos dava um pulo de 2π).
- **As orelhas e os pompons chegam depois**: a mesma conta lida um tico antes (0,09 s), e não uma mola — sem estado.
- **O relógio anda ANTES dos bichos** no quadro (`antesDoQuadro`, chamado pela cena antes do `update` da turma): a
  pose e o lugar são do mesmo instante.
- **Empréstimo sem briga**: o ensaio de todo dia só manda nelas quando estão no lugar e livres (`temMissao` do
  `Bicho`, a festa, a torcida); se outra cena move uma, ele larga na hora.

## Bicho de água (os patos, a garça e os tigres-d'água do lago)

O lago do Villa Lobos tem três bichos que não pisam no chão, e eles pediram
duas coisas novas à base — opcionais, e os bichos de sempre não mudam:

- **`area.dentro(x, z)`**: a forma da área quando ela não é retângulo. O pato
  só nada onde `agua.fundura(x, z) > 1,1` e fora da faixa do trapiche; o
  retângulo continua sendo onde o destino é sorteado.
- **`jeito.curva` (rad/s)**: nadar em curva. Quem tem isso não gira no lugar:
  segue em frente virando no máximo isso por segundo, e encolhe o passo com
  a curva fechada (sem isso ele orbita o alvo sem chegar). Pato que apontava
  e ia parecia carrinho de controle remoto.

**O pato** (`PatoDoLago`, fichas `PATO_BRANCO`, `PATO_CREME`, `PATINHO`): o
corpo nasce com o terço de baixo ABAIXO da linha d'água — o chão do mundo
esconde, e é isso que faz boiar. As asas deitam no LOMBO (no flanco, de
frente, liam como dois bracinhos). Os gestos de parado — mergulhar de cabeça
(tomba até o rabo ficar de pé), arrumar a pena, bater as asas, olhar em volta
— se desfazem se ele voltar a nadar; o teste põe o pato de serviço antes de
pedir um. Os patinhos são a mesma classe e seguem a mãe por `seguir()` (em
fila quando ela nada, em volta dela quando ela para). O que se mexe tem nome
e o resto vai pela `fundir()` DENTRO de cada parte: cada pato desenha ~8
vezes, e não 15.

**A garça** (`Garca`): as POSES DO PESCOÇO não foram chutadas — saíram de
uma busca (corpo + 4 gomos + cabeça) que pôs a cabeça e a ponta do bico onde
cada pose pede: espreitando, o S para a frente; no bote, o bico a 4 cm da
água e 57 cm à frente do pé. E o bote é MEDIDO no próprio bicho
(`bicoMaisBaixo`, o `medidaDoGesto` daqui): ele dura um piscar, e o navegador
do teste mostra poucos quadros. Pegadinha que custou uma rodada: o
construtor do `Bicho` põe o grupo em `y = 0` — a altura "dentro d'água"
(`-0,1`) tem que ser escrita DEPOIS dele; sem isso ela ficava em pé em cima
da água e o bico parava a 14 cm. O voo é um `irPara` de serviço, e a altura,
as asas abertas e as pernas para trás saem de quanto falta para chegar. Os
pontos de pesca ficam nos vãos da beira (longe de ninféia, pedra e tronco).

**Os tigres-d'água** (`TigreDagua`): não passeiam, então são uma máquina de
estados própria (sol, pulando, nadando só com a cabeça de fora, subindo). O
casco é canvas visto de cima, com o UV projetado de cima também.

## Peixe visto DE CIMA (a pescaria dos chalés, `world/chales/peixes.ts`)

- **A cara mora no lombo**: cor, listra e olho são desenhados para quem olha de cima; no tamanho das regras o peixe vira um
  risquinho, então ele é desenhado 1,3 vez maior. A sombra no leito é o que diz que ele está NO MEIO da água.
- **Um lote por espécie**, com o nado no vertex shader (`mergulhar(mat, { nada: true })` e o atributo `aNado`: a fase e a força
  por cópia). A água dos chalés é opaca (pinta o próprio fundo): `mergulhar` traz a peça para a frente dela e a tinge pela
  fundura.
- **Corpo comprido são três rodelas** (cabeça, meio, rabo) para um não nadar por dentro do outro, e o empurrão é uma VELOCIDADE
  que chega macia; virar também (`vira`), e o grandão vira mais devagar.
- **Pulo com impulso**: afunda um tico, acelera embaixo d'água, voa solto e freia lá embaixo (`alturaDoPulo`). E ele vai embora
  ATRAVESSANDO o poço, senão, no celular em pé, some antes de pular.
- **Nada de machucar** (pedido do Renan): sem anzol, sem puxar, sem tirar da água.

## Bicho de água em TERRA (a travessia da viagem de carro)

Os patos e os tigres-d'água do lago atravessam a faixa de pedestres da
estrada do Bebito Mobile (`eventos/bebitoMobile/travessia.ts`). A classe é a
mesma do lago; o que a terra pediu:

- **o pato do lago nasce com a barriga debaixo d'água** (o chão esconde): em
  terra ele SOBE (a caixa dele mede quanto) e ganha o que a água escondia —
  duas patinhas laranja penduradas num pivô na linha d'água, que batem no
  passo, e o gingado de lado (`rotation.z`);
- **a fila**: cada um anda o mesmo caminho, um tanto atrás do da frente
  (`atras`), um tico para o lado (`desvio`) — a mãe na frente;
- **a guia**: na calçada eles estão um degrau acima do asfalto, e descem e
  sobem a guia num passo;
- **de longe eles somem**: no tamanho do lago, vistos de trás do carro, os
  patinhos eram pontinhos — em terra eles crescem, mas a escala é um FATOR
  POR CIMA da ficha (`ficha.escala × fator`: a pata 1,35×, o patinho 1,6×;
  `pato.escala`), e nunca um número cravado por cima dela. A primeira versão
  trocava a escala por 1,55 e 1,7 e o patinho (ficha 0,52) ficava MAIOR que a
  mãe, a 3,3× do lago — o Renan reparou no celular. O teste
  (`SO=bichos` do `scripts/viagem.mjs`) exige o patinho com menos de 70% da
  altura da mãe;
- **sem os gestos de água**: o pato do lago, parado, mergulha o bico, bica a
  asa e bate as asas. Na calçada isso enfiava o bico no asfalto, então a cena
  desliga com `pato.gestosDeAgua = false`;
- **cada um reage do seu jeito à buzina**: a pata apressa o passo e reclama;
  a tartaruga se esconde no casco e para — é a piada. (Com o piloto de teste
  ligado a buzina é IGNORADA: o teste solta o piloto para apertar a tecla.)

**A tartaruga da estrada NÃO é o `TigreDagua`.** O do lago é um bicho de
tronco (toma sol, pula, nada); o que anda na faixa é a
`TartarugaDeEstrada` (`entities/bichos/TartarugaDeEstrada.ts`), e o do lago
ficou como estava. O que ela tem:

- **casco em relevo, tinta e relevo da MESMA conta**: a lista `PLACAS` pinta
  o canvas (claro no meio, junta escura, risco amarelo) e levanta a cúpula
  (cada placa uma bossa, cada junta um vale) — nunca se desencontram. A
  emenda da esfera é soldada (`mergeVertices`) antes das normais, senão
  sobra um risco de luz; a cúpula é uma só para todas as tartarugas;
- **quatro pernas de verdade**, cada uma num pivô no quadril, andando em
  diagonal; o passo vai por DISTÂNCIA andada (o pé não escorrega) e o corpo
  balança de lado (`rotation.z` só 0,04: com 0,06 um lado do casco descia
  1 cm do chão — a medida pegou, a foto não);
- **cabeça grande e fofa**, olho pousado no crânio (oval escuro com brilho,
  piscando), sorrisinho, mancha laranja atrás do olho e riscos amarelos no
  pescoço — o "tigre" do nome;
- **esconder no casco** (`esconder` de 0 a 1): cabeça, pescoço e pernas
  recolhem e o casco desce até o chão; vai rápido para dentro e devagar para
  fora.

## Fantasia de EVENTO, por fora da classe (a Estella de aranha)

Evento é camada: a classe do bicho não muda. A fantasia é uma função que
recebe o bicho MONTADO e pendura as peças nos grupos dele, achados pelo nome
(`cabeca-da-estella`) ou pela posição que a classe dá a eles
(`world/halloween/fantasiasDosBichos.ts`). O que se mexe (as patinhas de
feltro) balança sozinho num `onBeforeRender`, medindo a velocidade do
grupo no mundo — a pose do bicho continua a dele. O Pelusa dormindo usa o
`deitar(true)` que já existia, e a cena fecha os olhos DEPOIS do
`pelusa.update(dt)` (a pose do gato os deixa meio abertos). Cuidado de
câmera: o rabo deitado para trás aparece "para cima" na tela isométrica.

**As fantasias da festa** (`world/halloween/fantasiasDoParque.ts`) seguem
o mesmo molde, e deixaram três truques:

- **o que fica por baixo só fica invisível** (o chapéu do Mano, o corpo do
  Cookie debaixo do lençol, a boina do Jean-Luc): achado pelo nome ou pela
  posição (`filhoEm`), nada apagado;
- **lençol sobre bicho** (`lencolSobre`): a cúpula segue a casca da UNIÃO de
  elipsoides (um raio saindo do centro até a casca mais longe, mais a folga
  do pano) e da borda o pano cai reto até a barra, mais curta na frente. O
  que mexe separado leva pano separado: o capuz do Cookie é da CABEÇA (ela
  sobe quando ele sonha), o lençol é do corpo, e a barra do capuz desce por
  cima da emenda;
- **capuz de bicho** (`capuz` em `fantasiasDoClube.ts`): a esfera da
  cabeça um tico maior, com o FURO da cara (um cone de triângulos tirado
  em volta da direção do rosto) e cortada embaixo; a cor de baixo pintada
  nos vértices (a barriga do tubarão). A borda do furo (`bordaDoFuro`) é
  onde vão os dentinhos. Serve ao tubarão, ao dragão e ao que vier;
- **o que se mexe da fantasia usa o pivô que JÁ se mexe**: a manga do Noel
  mora dentro do grupo da asa, a atadura da perna dentro da perna do
  Walter, a flecha dentro do rabo da Josefina. E o gatilho de animação
  (`onBeforeRender`) só roda em MALHA — num grupo ele nunca é chamado;
- **quem veste é a etiqueta**: `fantasiarQuemEstaAqui(w)` acha o bicho pela
  `userData.peca` em qualquer cena, e a cena não sabe de fantasia nenhuma;
- **acessório branco em bicho branco some**: a máscara do Jean-Luc só se lê
  pelo contorno escuro (um tubo na borda do pedaço de esfera) e pelo aro do
  olho.

## Bicho que TRABALHA numa peça grande (o Gatito lavando o ônibus)

`eventos/gatitoLavaOOnibus.ts` é o molde de um bicho pequeno fazendo serviço numa peça enorme:

- **A pose é um peso a mais**, como o six seven (`esfregar(sim)` → `esfregaPeso`, 0 a 1): os dois somam no "de pé"
  (`dePe`), e o six seven ganha (o peso do esfregar é multiplicado por `1 − pe`). A pata da esponja faz a RODA com o
  `rotation.x` e o `rotation.z` defasados de um quarto de volta; a outra apoia na lataria; o corpo ginga junto.
- **O alcance decide a altura do apoio, e se MEDE assentado**: num caixote só, de pé, a esponja ficava abaixo do
  primeiro friso. O navegador do teste anda a ~1/10 do relógio, e a pose leva segundos de JOGO para assentar —
  medida cedo, a esponja parecia 50 cm mais baixa. Espere `jogo.elapsed` e meça a ponta (`pontaDaEsponja`).
- **O que é dele mora nele** (a esponja, escondida fora do serviço); o que é do lugar (os caixotes, o balde, a espuma
  na lataria, as bolhas) mora na camada.
- **Gesto somado por cima da pose** (a SACUDIDA de gato molhado, `sacudir()`): o corpo torce em volta da espinha e a
  cabeça vai junto; como a pose interpola a partir do valor do quadro anterior, o gesto TIRA o que somou antes de a
  pose rodar (`sacudidaAntes`) — sem isso a torção acumulava e o corpo ficava torto no fim.

## Ave com cauda que abre (o Pietro, o pavão motorista)

O Pietro (`entities/bichos/Pavao.ts`) é o motorista da limusine da Valentina. O que custou foto:

- **Cauda de pavão é LOTE de penas planas** (23, de dois lados), cada uma a lâmina verde em degradê de cor por
  vértice, a haste e o OCELO (três discos empilhados um fio acima: bronze, turquesa, miolo azul-noite). Fina demais,
  a cauda dobrada lia como um feixe de fios: as penas são largas (0,1 na ponta), as de cima mais curtas e abertas
  para os lados, em escama, para cada olho aparecer. A raiz fofa (coberteiras) fica EMBAIXO das penas: em cima,
  vista de trás, era um picles.
- **Dobrada e aberta são duas poses de cada pena**, misturadas por `slerp` (`leque`, 0 a 1, que anda devagar: abrir
  o leque é acontecimento). Aberta, cada pena aponta em roda, em pé atrás do corpo, com a lâmina virada para a
  frente (a base montada com `makeBasis`).
- **Uniforme de bicho**: o quepe é da cabeça (a copa larga, a pala, o cordão e o emblema dourados) e o topete sai por
  TRÁS dele; luva branca na PONTA DA ASA (é a asa que vai ao volante); a gravata-borboleta na base do pescoço, um
  dedo à frente da pele.
- **Risquinho branco embaixo da pala vira dente**: a faixa branca de cima do olho do pavão (que ele tem de verdade)
  ficava sob a sombra da pala e lia como um dentinho. Saiu; ficou a meia-lua de baixo.
- **Ao volante** (`aoVolante`, nasce `null`): as pernas para a frente, as asas nas dez e dez, a cabeça para onde a
  cena manda (giro negativo é o `−X`) e a cauda para o lado da porta.

## Muitos bichos de UMA classe, montados pela FOTO (os visitantes da portaria)

`entities/bichos/VisitanteDaPortaria.ts` monta dez espécies (hipopótamo,
alpaca, porquinho, tamanduá, preguiça, lontra, bode, coala, panda-vermelho,
texugo) numa classe só, porque o minigame da Portaria julga uma FOTO: o
`Retrato` do dia (espécie, cor, marca, penteado, enfeite) é o mesmo que o
pintor da carteirinha usa (`world/retratosDaPortaria.ts`), então o corpo e a
foto não se desencontram — a pinta no focinho da Alpacina, a pinta na orelha
esquerda do Bento, o chifre torto do bode, o narizão do coala estão nos dois.

- **O corpo sai de um PLANO por espécie** (quadril, tronco, crânio, pescoço,
  escala, grossura dos membros), o rosto e as orelhas de um `switch`, e o
  TRAÇO de cada personagem de um bloco próprio (a boia do Hipólito, a mochila
  do Tatá, o gorro do coala). Personagem que pede algo novo ganha um bloco,
  não uma classe.
- **Pousar na casca** (`pousar(obj, ângulo x, ângulo y, folga)`): olho,
  pinta, bochecha, sobrancelha e lente vão num ponto do elipsoide do crânio,
  virados pela normal. O que mora em cima de OUTRA peça (a máscara da
  preguiça, por cima da cara clara que avança 4 cm) precisa da folga dessa
  peça — com a folga do crânio, a cara clara tapou a máscara inteira.
- **O que a pata segura desce até o chão, não além**: a bengala da vovó
  nasceu com 32 cm e a pata dela fica a 17 cm do chão — atravessou o piso
  (o teste mede o ponto mais baixo de cada um).
- **O elevador lê o rosto** (`alturaDoRosto`), e não o alto da caixa.
- **Tique por ficha**: um ciclo de 6 s em que, parado, o bicho faz o gesto
  dele na segunda metade (`ciclo > 0,55`), somado por cima da pose — o
  chiclete do Beto escala até estourar, o texugo cruza um braço e abana o
  leque com o outro.

### Os mesmos visitantes com OUTRA ROUPA (o aeroporto)

O 5º argumento do construtor (`traje`: `turista`, `vendedor`, `aviador`, `passageira`) pendura uma roupa de
`entities/bichos/aeroporto/trajesDeViagem.ts` no corpo já montado, e desliga o que ela cobre (o colete e a gravata do
Bento). Sem ele o bicho é exatamente o da portaria. Lugar novo com gente conhecida = um traje novo, e não outra classe.

**A cena no comando** (`visitante.cena = { correndo, bracos, cabeca, bola }`; `null` devolve o tique): os porquinhos na corrida de carrinho do
aeroporto (`eventos/aeroporto/corridaDeCarrinho.ts`). O carrinho os leva, a classe só anima. O que o filme quadro a quadro ensinou:

- **quem se pendura gira em volta das MÃOS**: tombar pelo pé (a origem do grupo) jogava a cabeça dentro da grade. Tombe, e recue e suba o
  grupo no mesmo peso, para a cabeça ficar onde estava e as pernas irem para trás;
- **dois trocando de lugar não passam pelo meio**: cada um faz um arco por um lado (`x += lado · sen(π·e)`), senão se atravessam no ar;
- **deitar no chão não é deitar no móvel**: a pose da banheira do Pibble deixava ele boiando em cima do rabo. Meça o ponto mais baixo das
  costas e da cabeça e tombe o grupo até os dois pousarem juntos;
- com giro E tombo, `rotation.order = 'YXZ'`: o tombo é sempre para a frente dele.

## Bicho que TRABALHA num posto: o molde `Funcionario` (o aeroporto)

`entities/bichos/aeroporto/Funcionario.ts` é o molde para bicho em pé de feitio próprio (o Tião tatu, a Agatha coruja, a
Dona Filó vaca). A classe filha só desenha e escreve `trabalhar()`; o molde dá:

- **`levarMao(lado, ponto)`**: a IK de dois ossos no referencial do grupo; `null` solta o braço. O gesto é escrito em PONTOS
  ("a pata na cintura", "a lupa no olho"), e não em ângulos;
- **`aprumar(obj, mão, giro)`**: o que a pata segura (a lupa, o bule, a etiqueta) fica com aquele giro em relação ao corpo,
  seja qual for o ângulo do braço;
- **`remendo(ax, ay, raio(a), cor)`**: mancha de QUALQUER forma na casca do crânio ou do corpo (a mancha da vaca, o coração
  da coruja). Dois remendos empilhados pedem a `beira` do de cima acima do de baixo, senão a borda serrilha;
- **`olho(…, { contorno })`**: olho em cima de mancha escura some; o contorno claro devolve;
- **`tarefa`** é o que a cena pede ('coar', 'chorar', 'investigar'): a cena troca o texto e o bicho faz a pose.

A BOLINHA do Tião é uma segunda malha com as mesmas placas (o corpo encolhe para dentro dela num pulinho), e quem anda com
ela é a cena (`rolar(metros)` gira o miolo; o chapéu fica quieto em cima). A cabeça que dá a volta inteira (`girarACabeca`)
soma o giro POR FORA do alvo: interpolar até 2π faria o caminho de volta.

O molde cresceu com os quatro do voo (o Ramón papagaio, a Amália cegonha, o Themba avestruz, a Clotilde galinha):

- **`PescocoVivo`**: o pescoço comprido que afina e é remoldado a cada quadro entre o ombro e a cabeça (`moldar(base, sai,
  chega, nuca)`): a cabeça vai para um PONTO e o pescoço acompanha. É assim que o Themba enfia a cabeça embaixo do painel;
- **`casca(pai, meias, meio, { de, ate, folga, abre, painel }, cor)`**: roupa justa por cima do corpo redondo (blazer aberto na
  frente, colete, saia). Pluma que passa por dentro da roupa fura o pano: não desenhe pluma onde há roupa;
- **`sentado = true`**: as pernas vão para a frente, e quem põe a altura é a cena (o assento menos o quadril). O
  `VisitanteDaPortaria` ganhou o mesmo campo (o Bento e o Beto na fileira 13).

### Bicho que APERTA botão (a partida do avião, `eventos/aeroporto/partidaDoVoo.ts`)

Asa curta não alcança painel. Cada um aperta com o que tem, e o CONTATO é medido:

- **com o bico, de perto** (a Clotilde): ela anda em cima do console e tomba (`bicada = { k, alto }`); o `Clotilde.tombo(alto)` diz
  a quanto da mira ela para. O gesto é antecipação curta, batida seca (75 ms), pausa e volta pela METADE — em fila vira batuque;
- **com o bico, de longe** (o Themba): `mira = { p, x, y, k }` leva a ponta do bico ao ponto do mundo, com o pescoço vivo atrás:
  `k` 0 é namorar a um palmo, 1 é encostar;
- **com a pata num ponto do MUNDO**: `agarra[lado] = Vector3` (a alavanca que anda leva a pata junto);
- `pontaDoBico()` dá a ponta de verdade, e o teste cobra a distância até o botão. Pose rápida pede `pressaDoCorpo` alto: com a
  suavização de sempre o bico chega depois do som;
- o balão de grito (`GritoNoAr`) em tomada de perto: o tamanho sai da distância da lente, e ele se encolhe para dentro da tela.

## Bicho de barriga para cima (o Pibble, o filhote CEO)

`entities/bichos/aeroporto/Pibble.ts` tomba o corpo inteiro com o `dobra` do `Funcionario` (em volta do quadril), e
as pernas são escritas DEPOIS do `super.animar`, que as poria em pé: abertas e dobradas, com as almofadas viradas para a
câmera. `coceguinha` (0 a 1) é a barriga sendo lavada: uma perna só dispara e os olhos fecham. A barriga redonda tapa o que
se pendura no peito: a gravata acompanha a inclinação dela. O ROSTO veio do desenho do meme, e o que faz a cara é: os olhos
quase todos pretos, muito separados, com uma nesga de branco só do lado do nariz (duas elipses, a branca deslocada para
dentro); as bochechas caídas são dois gomos com o RISCO em volta (um tubo na beira do gomo); o nariz da cor do pelo com o
risco por trás; e a boca em arco para baixo. O pelo vira rosa na barriga em degradê, pela cor dos vértices. Na banheira ele
fica recostado (`dobra = -1.2`) com a cabeça virada para a câmera: deitado reto, a pata e o queixo tapavam o rosto. Quem lava é MONTADO numa âncora (`ridePlayer`) atrás da mesa — solto,
o colisor da mesa o empurrava para longe — e a esponja é `lavarNaCena(quem, 'esponja', 1)`: o `alto` 1 esfrega de lado a
lado, num tampo. Meça a esponja (`SO=pibble` do `scripts/aeroporto.mjs`).

**O MERGULHO** (do chão para a banheira em cima da mesa, `mergulhar` em `eventos/aeroporto/ceo.ts`) é o molde de pulo com
cambalhota: o grupo gira em `rotation.x` com a ordem `'YXZ'` (senão a volta sai torta quando ele está virado de lado), e
como a origem fica nos PÉS a posição compensa o giro em volta da barriga (`C·sen` para trás, `C·(1 − cos)` para cima). A
câmera lenta do alto é o próprio tempo entortado (`k + 0,62·sen(2πk)/2π`), não um segundo relógio. Antes do pulo ele recua,
corre e se achata; no ar abre braços e pernas (`'voar'`); o fim da cambalhota já cai na pose deitada. O colisor dele sai da
cena enquanto está em cima da mesa, e só volta para o chão com a dupla a mais de 1,5 m do posto.

## Bicho que troca de roupa e que puxa uma coisa (as férias do Capy)

- **Traje no próprio bicho** (`Capy.vestir('uniforme' | 'ferias' | 'banho')`): o `montar()` guarda numa lista as malhas do
  uniforme, e a roupa nova só é montada na primeira vez que alguém a pede. Quem nunca pede tem o modelo de sempre, com as mesmas
  malhas (conte contra a versão de antes).
- **Casca de roupa em bicho deitado** segue o corpo FATIA por fatia (`camisaDoCapy`: a cada `z`, o maior entre o tronco e a
  garupa, mais um dedo de folga). Uma esfera só, por cima, deixava o pelo furar a barra.
- **Puxar uma mala na corda** (`MalaPuxada`, `eventos/aeroporto/feriasDoCapy/coisas.ts`): ela só anda quando a corda estica, na
  direção de quem puxa, e por isso corta a curva por dentro — as voltas do caminho têm que ser largas.

## A cor da fala (todo bicho que fala tem a sua)

Sugestão do Ari: quando um personagem fala, a etiqueta do nome e o pontilhado
em volta do texto ganham a COR DELE. A cor mora no próprio bicho:

```ts
export class Mano extends Bicho {
  static readonly voz: VozDaFala = { nome: 'Mano', cor: P.falaMano };
```

(irmãs numa ficha só, como as coelhinhas, levam `voz` na ficha). A cor vem
da paleta (`P.fala…`, no bloco "A COR DA FALA") e precisa lembrar o bicho sem
repetir a de quem aparece junto. Depois, uma linha em `characters/vozes.ts`.
O `nome` é o mesmo que a cena passa para `g.say(falas, nome)`; quem não está
na lista fala no rosa de sempre. A letra da etiqueta escurece sozinha nas
cores claras (`Ui.pintarVoz`). É SÓ a fala: o resto da interface não muda de
cor, para não virar circo.

## A família de castores (o destino da viagem)

`entities/bichos/chales/Castor.ts` é uma classe e três fichas no molde dos funcionários do aeroporto (`Funcionario`: a IK das
patas, `conversando`, `olhar`). A cena só troca a `tarefa` (`roer`, `barro`, `nadar`, `empurrar`, `acenar`, `feliz`…) e ouve
`aoRoer`/`aoBater`; `bater()` é a rabada. **Castor não pode lembrar rato** (o Ari tem fobia): cara larga de bochecha gorda, os
dois dentões, a orelha miúda e o rabo de remo xadrez sempre à vista. Nadando, o corpo deita e só a cabeça, as costas e o rabo
ficam de fora; para conversar na beira, suba 13 cm, senão a água tapa a boca.

**O filhote ganhou a cara dele** (o Gravetinho, o recepcionista): `filhote: true` na ficha é a cabeça 10% maior, o sorriso, a boquinha
que abre quando `falando`, o segundo dente ainda nascendo e as boinhas de braço; o chapéu é o `barquinho` (`pularOChapeu()` no
susto). O que faz um personagem pequeno ser lembrado é UMA coisa na cabeça com história (o mapa do lugar dobrado), uma peça de roupa que
seja piada (boinha de braço num castor) e um defeito fofo (o dente). Boca em focinho de bolota: calcule o `z` pela esfera do
focinho, senão os cantos afundam nela e o sorriso vira bigode.

## A pose

Tudo por seno, como o resto do jogo. A base entrega `andando`, `sentado`,
`carinho` (0 a 1) e `fase` (o relógio dele). Três coisas que valem em qualquer
bicho:

- **andando**: patas em diagonal (dianteira esquerda com traseira direita), o
  corpo subindo de leve a cada passo;
- **parado**: as patas voltam ao lugar por interpolação (`Math.min(1, dt * 8)`),
  nunca por estalo, e a respiração é um seno lento;
- **carinho**: é aqui que o bicho fica fofo — olhos fechando (`scale.y`),
  orelhas abrindo, cabeça subindo para encostar na mão, rabo mexendo mais.

### Sentar de quatro patas, e as poses por PESO (o Pelusa, 2026-12-15)

O Pelusa sentava com `corpo.rotation.x = +0,34` e o Renan reparou que ele "dá
uma empinada": o `+` abaixa a FRENTE (o `+Y` vai para o `+Z`) em volta da
origem do corpo, que fica no chão — o traseiro subia, as patas de trás
flutuavam e as da frente entravam no chão. Gato sentado é o contrário: o
traseiro no chão e o peito para cima. O certo:

- **a pose sentada é desenhada no MUNDO e convertida uma vez** para o quadro do
  corpo (`montarSentado`): o corpo gira para TRÁS (`−0,5`) em volta do QUADRIL
  (`(0, 0,1, −0,1)`) e desce até o bumbum encostar; as patas da frente vão
  retas, em pé, embaixo do peito, e as de trás dobradas no chão do lado do
  quadril. A cabeça desfaz o giro do corpo (`−cx · 0,88`) para continuar
  olhando em frente. Meça o pé de cada pata (o vértice mais baixo no mundo):
  em pé, sentado, no meio da transição e deitado, todas a ±3 mm do chão;
- **cada pose é um PESO de 0 a 1 que anda devagar** (`sent`, `marcha`,
  `deitado`, `alcance`, por `1 − e^(−dt·k)`), e a pose do quadro é a mistura —
  sentar, levantar, deitar e esticar a pata nunca estalam, e o vaivém entre
  elas sai de graça;
- **o que dá vida, parado**: o olhar que muda de alvo a cada 2–6 s (a cabeça
  vai devagar), a piscada, uma orelha que treme de vez em quando, a respiração;
  andando, a passada em diagonal com a pata levantando só na IDA e o rabo de
  ponto de interrogação; sentado, o rabo enrolado no chão em volta das patas;
  no carinho, o ronrom (um tremor miúdo), a cabeça esfregando e as orelhas
  relaxando. O sorteio disso é um `xorshift` próprio da pose — o `sorte()` da
  base é do cérebro, e gastá-lo na pose mudaria o passeio;
- **no pãozinho as patas dobram para dentro da barriga**: o corpo desce 7 cm, e
  sem isso elas atravessavam o tampo da mesa por baixo;
- `estenderPata`, `pontaDaPata`, `tocarNoVidro` e `deitar` continuam com o
  mesmo contrato (o floco de feltro, a janela da primeira neve, a mesa do turno
  6, a casinha do quintal).

## O som

Efeito novo em `src/audio/efeitos.ts` — ver a skill `aristory-som`. O que o
miado ensinou: **um tom plano sai como apito de brinquedo; é a CURVA que faz
virar bicho.** O miado são duas sílabas coladas, a primeira subindo
(600 → 900 Hz) e a segunda descendo (1000 → 700 Hz), com um chiado por baixo
para tirar o ar de sintetizador.

Cuidado com o decaimento exponencial: `dur: 0.3` rendeu só 0,13 s de áudio
audível e virou um pio. Meça o `.wav` antes de dar por pronto.

## Validar

```bash
npm run typecheck
npm run build && npx vite preview --port 4173 &
node scripts/pelusa.mjs /tmp/pe     # o modelo do teste de bicho
node scripts/musica.mjs /tmp/som    # rende o som novo para ouvir
```

`scripts/pelusa.mjs` é o molde para o teste do próximo bicho. Ele mede, e não
só fotografa:

- a **trilha** soma distância de verdade (pega o bicho congelado);
- ele nunca sai da área nem entra num móvel;
- o ponto de interação está **em cima** dele (prova o `moveTo` — comparar
  posições, e não "o balão apareceu aqui": o bicho passeia, e qualquer canto
  pode ter ele em cima na hora do teste);
- ele faz barulho sozinho (pelo `Som.contagem`);
- o carinho funciona e ele fica quieto durante.

**Foto obrigatória**, e de PERTO: use `focusCamera` no grupo dele e
`setZoom(3)`. Os sete erros de modelagem acima só apareceram com a câmera
colada — de longe qualquer bolota parece um gato.

## Perguntar ao Renan

O bicho é de alguém de verdade. Não invente: **peça a foto**, o nome, de quem
ele é e o jeito dele (agitado, dorminhoco, medroso). As falas do carinho também
são dele — escreva um provisório, diga que é seu, e troque quando ele mandar.

## Bicho que anda DE QUATRO por ficha, e bicho que troca (o aeroportinho)

- **`QuatroPatas`** (`entities/bichos/aeroportinho/QuatroPatas.ts`): burrinha, cabrita e potro são fichas da mesma classe (cores,
  orelha, crina, chifre, cestos, `tipo`), com pasto, zurro, pulo, alerta e o galope. O Renan gosta que alguns bichos do jogo andem em
  quatro patas: para o próximo animal de casco, comece por uma ficha nova.
- **O Caramelo** (`Caramelo.ts`) corre de quatro e trabalha de pé: a passagem é um peso (`quatroPatas`), e o CHAPÉU é quem diz o cargo
  (`vestir('malas')`), num pulinho em que um sai e o outro entra. `EmCena` (`eventos/aeroportinho/oCaramelo.ts`) guarda o que toda
  cena dele pede: falar mexendo a boca, correr pelos pontos e chegar de pé, pular no caixote.
