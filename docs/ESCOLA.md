# A Escola do Gatito — plano do cenário

> Documento de PROJETO. **Nada disto está no jogo ainda**: é o plano que o
> Renan pediu antes de construir. Quando uma etapa (§12) entrar, marque-a
> aqui, e deixe o `git log` ser a fonte da verdade do que de fato existe.
>
> "Escola do Gatito" é nome **provisório** — o nome de verdade é a primeira
> pergunta do §13.

## ⭐ COMECE AQUI — o plano em uma página

**O pedido.** O Ari é da Venezuela, mora no Brasil perto do Renan, fala
espanhol e inglês perfeitamente e está aprendendo português. Às vezes o Renan
dá aula para ele **fingindo ser o Gatito**, um gato de pelúcia que eles têm em
casa. A próxima área do jogo é uma **escola de cursos**: grande, espaçosa, com
várias salas — **sala de descanso, cafeteria, salas de aula e sala dos
professores** — e o Gatito é um professor da escola, engraçadinho e
bonitinho.

**A ideia que amarra tudo.** Quem joga o AriStory é o Ari de verdade. Então a
aula do Gatito no jogo **é uma aula de português de verdade**: o conteúdo sai
do que o Renan ensina em casa (§6). A escola é o cenário; a aula é o presente.

**Estado: construída, aberta e COM AULA.** O saguão com o corredor e o
refeitório, as cinco salas atrás das portas (Sala 1 de português, Sala 2 de
espanhol, descanso, professores e ginásio) e o Gatito já estão no jogo
(`scenes/escola*.ts`, `entities/bichos/Gatito.ts`). Chega-se de ônibus,
depois de conhecer a **Luna** — e as irmãs dela, a **Sol** e a **Estrella**
(§15) — no Villa Lobos (§10, §14). **A aula do Gatito existe** (§6): uma
das três chama no ginásio (a 1ª é a Luna, a 2ª a Sol, a 3ª a Estrella), o Gatito dá a aula em cima da mesa da
Sala 1, e a lição é uma **apostila de verdade**, de folhear — o Módulo 1, seis
lições (`minigames/aula/`, `ui/apostila.ts`, `scenes/escolaAula.ts`; como
escrever lição nova: a skill `aristory-apostila`). Terminar o módulo leva à
**festa da torcida** no ginásio, com a roupa de cheerleader de prêmio (§7),
e abre o **Módulo 2**, "Indo mais longe" — lições 7 a 12 (§6.5) — e, depois
dele, o **Módulo 3**, "Soltando a língua" — lições 13 a 18 (§6.6). No
refeitório mora o **Flynn**, a raposa presidente da atlética (§16) — e,
quando o Módulo 2 começa, ele muda para o ginásio e treina no meio da
quadra, e as coelhinhas vão para a lateral. No canto da entrada do saguão
mora a **Valentina**, a flamingo italiana do marketing dos Gatitos (§17) —
colega de turma do Módulo 3 em diante, e a aula 13 só é chamada depois de
conhecê-la. Na cozinha da Lanchonete dos Gatitos, no fundo do refeitório, mora a
**Tia Liz**, a ursa venezuelana da cantina (§18), que serve os cinco pratos
de casa pela janela.
As etiquetas (§5) e a formatura (§7) ainda não existem. Para testar sem jogar a missão,
`?cena=escola` continua valendo.

**O que este plano propõe** (tudo provisório até o Renan aprovar):

- **um andar só, grande**: 36 × 24, o dobro do Mania de Churrasco, com um
  corredor atravessando o prédio e as salas dos dois lados (§3);
- as divisórias de dentro são **meias-paredes** de ~1,1 m, o "corte de casa
  de bonecas" — é o que deixa a câmera isométrica ver todas as salas ao mesmo
  tempo (§3.2);
- **oito áreas**: recepção, corredor, cafeteria, sala de descanso, Sala 1
  (português, a do Gatito), Sala 2, sala de conversação e sala dos
  professores (§4);
- **placas bilíngues**: o nome da sala em português, grande, e em espanhol
  embaixo, pequeno — a escola já ensina só de andar por ela (§4);
- o Gatito é um **bicho** (`entities/bichos/Gatito.ts`) — e, no jogo, **um
  gato de verdade**, não uma pelúcia: a pelúcia da casa deles é de onde o
  Renan tirou a inspiração (a aparência sai dela), e só isso. Nenhuma fala
  chama ele de pelúcia. Na aula ele fica **em cima da mesa do professor**
  (§2);
- **etiquetas** com o nome em português coladas nos objetos da escola, que
  viram palavras num **caderno** (§5);
- a **Aula do Gatito**: lições curtas de perguntas, com estrelinhas, e errar
  nunca pune — o Gatito corrige com carinho (§6);
- no fim do curso, a **formatura**, com diploma pendurado no quarto do Ari
  (§7).

**O que falta saber do Renan** está no §13 — o nome da escola, a voz do
Gatito, o que ele ensina de verdade, quem trabalha na cafeteria e como se
chega lá.

---

## 1. A ideia

Não é escola de prova e nota vermelha: é um **curso livre aconchegante**, com
cheiro de café, onde errar é engraçado. A regra do jogo continua a mesma —
nada de derrota.

Três coisas separam este cenário dos outros:

1. **ele é o primeiro lugar que ensina alguma coisa a quem joga.** O parque, o
   clube e a estufa são lugares de passear e brincar; a escola tem uma
   atividade que muda a pessoa do outro lado da tela;
2. **ele é o primeiro interior com muitas salas.** A casa do Ari tem três
   cômodos, o Mania tem dois (cozinha e salão). Aqui são oito áreas, e a
   planta inteira precisa caber na câmera isométrica sem uma sala tapar a
   outra (§3.2);
3. **o professor foi inspirado na vida real.** O Gatito nasceu de uma pelúcia
   da casa deles, e a voz dele é a do Renan quando dá aula. O modelo sai das
   fotos da pelúcia; o jeito de falar tem que sair do Renan (§13). **Mas no
   jogo ele é um gato de verdade** (decisão do Renan, depois de a escola
   estar construída).

---

## 2. O Gatito

> **Decisão do Renan: no jogo, o Gatito é um GATO DE VERDADE.** A pelúcia foi
> só a inspiração — as fotos dela continuam sendo a referência da aparência
> (a meia cara caramelo, as orelhas de duas cores, a língua para fora), mas
> ninguém no jogo trata ele como pelúcia: nem a Luna, nem a dupla, nem as
> memórias. O que está abaixo sobre "jeito de pelúcia" (§2.4, §2.7) foi
> escrito antes dessa decisão; o pulinho está no jogo, e mudar para um andar
> de gato é a pergunta 18 do §13.
>
> **E ele é o DIRETOR da escola**, além de professor de português. Na
> primeira conversa ele se apresenta assim e convida a dupla para as aulas:
> o Ari diz que está interessado; o Renan diz que já sabe português, mas vai
> junto para acompanhar (pedido do Renan).

### 2.1 Como ele é (das três fotos que o Renan mandou)

As fotos **não entram no repositório** (invariante de zero asset). A descrição
abaixo é a referência — quem for modelar lê isto, e não precisa das fotos.

Uma pelúcia **deitada de barriga**, comprida como travesseiro de abraçar:
cabeça grande e redonda na frente, corpo de pão de forma atrás, as quatro
patas esticadas (as da frente para a frente, as de trás para trás).

| parte | como é |
|---|---|
| **corpo** | creme-branco, comprido, macio, sem pescoço — a cabeça encosta direto no corpo |
| **cabeça** | redonda e um pouco achatada, quase da largura do corpo. **Duas cores divididas por uma costura vertical**: um lado todo creme, o outro todo **caramelo**, da orelha até a bochecha |
| **orelhas** | pequenas, de ponta arredondada, bem separadas. **Uma de cada cor**: a do lado caramelo é caramelo, a do lado creme é **chocolate** |
| **olhos** | dois pontinhos pretos bordados, pequenos e bem afastados |
| **nariz** | pretinho, pequeno, em triângulo de ponta redonda |
| **boca** | um "w" bordado em preto, largo, sorrindo |
| **a linguinha** | **rosa, para fora** — é a marca dele. Se só um detalhe do rosto ficar bom, que seja este |
| **bigodes** | três riscos pretos de cada lado, na bochecha (os do lado caramelo, em cima do caramelo) |
| **manchas do corpo** | cada lado tem a sua cor: o lado da **cara caramelo** tem uma **mancha caramelo no ombro**; o lado da **orelha chocolate** tem uma **mancha chocolate no lombo, perto do quadril** |
| **rabo** | caramelo, fino, saindo do alto do traseiro e subindo em gancho |
| **patas** | quatro tocos brancos, sem dedo nenhum |
| **tecido** | veludo liso (não é pelo de bolotas como a Estella) |

**Os lados, dito do jeito que não erra:** olhando o Gatito **de frente**, a
metade caramelo da cara e a orelha caramelo ficam **à direita de quem olha**;
a orelha chocolate, à esquerda. Esquerda e direita já custaram quatro bugs a
este projeto (ver `CLAUDE.md`) — por isso o teste do §12 mede de que lado a
mancha ficou, em vez de só fotografar.

Cores de partida para a paleta (conferir na foto do jogo, porque o toon
clareia): creme `0xefe8da`, caramelo `0xc98a5c`, chocolate `0x5e4a3f`,
língua `0xe07a8e`, bordado `0x1e1a1c`.

### 2.2 Tamanho

Pelas fotos, a pelúcia de verdade deve ter uns 60–70 cm (chute meu). No jogo ela cresce um pouco para ser
lida pela câmera: **~0,9 de comprimento e ~0,45 de altura** (com a orelha),
batendo no joelho da dupla. Na aula ele fica **em cima da mesa do professor**
(0,76), e aí a cabeça dele chega na altura do peito de quem está sentado —
que é a altura de um professor olhando a turma.

Um Gatito gigante (do tamanho da dupla) também seria engraçado, mas deixa de
ser a pelúcia da casa deles. Recomendo o tamanho de pelúcia; a decisão é do
Renan (§13).

### 2.3 Como modelar — o que o projeto já pagou para aprender

- **A costura da cara é uma costura de verdade.** A cabeça são **duas calotas
  de esfera** (`SphereGeometry` com `phiStart`/`phiLength`) que se encontram
  num meridiano, uma creme e uma caramelo. Nenhuma sobrepõe a outra, então
  não há z-fighting — e é exatamente como a pelúcia é costurada.
- **Bordado é decalque, não bolinha.** Olho, nariz, boca, bigode e língua são
  planos, colados na cabeça: material com `{ decal: true }` mais
  `renderOrder` (ver `ToonOptions.decal` em `core/materials.ts`). Olho de
  esfera saltada vira olho de bicho de verdade, e o Gatito é bordado.
- **Mancha de corpo é faixa baixa, não segundo corpo** (lição do Pelusa, na
  skill `aristory-bicho`).
- **Elipsoide, não cápsula girada** — a mesma lição do Pelusa: o corpo é
  `SphereGeometry(1)` com `scale`.
- **Rabo em gomos encadeados**, com a curva em gancho.
- **Não pode parecer o Pelusa.** O Pelusa também é creme de gato. O que separa
  os dois de longe: a meia cara caramelo, as orelhas de duas cores, a silhueta
  de pão deitado (o Pelusa anda de pé) e o pulinho (§2.4).

A casa já tem uma pelúcia modelada — o enfeite "Pelusa de pelúcia" em
`world/decoracoes.ts` — e vale olhar antes de começar.

### 2.4 O jeito: pelúcia não anda, pula

O Gatito usa o cérebro pronto de `entities/bichos/Bicho.ts` (passear,
contornar móvel, fazer barulho, receber carinho) e só troca a pose:

- **andar é uma fila de pulinhos**: o corpo inteiro amassa antes de cada pulo
  (`scale.y` desce, `scale.x` abre), estica no ar, e amassa de novo ao cair.
  As patas não dão passo — pelúcia não tem junta;
- **parado**, ele "respira" com um amassa-e-solta bem lento;
- **o carinho é APERTAR**: o prompt diz **"Apertar o Gatito"** 🤗, e ele
  achata e volta, com a língua e o rabo balançando. Carinho em pelúcia é
  abraço, não cafuné;
- **ele não fecha o olho** (é bordado). Cochilo é a cabeça tombando de lado
  e um "zzz" subindo;
- quando ele **fala**, a cabeça dá um pulinho a cada frase. A boca não mexe —
  é bordada.

Uma piada que o modelo entrega de graça: pata de pelúcia não tem dedo, então
**ninguém sabe como ele escreve na lousa** — a letra aparece sozinha enquanto
ele pula na mesa. Proposta minha, para o Renan aprovar.

### 2.5 Onde ele fica

- **Posto na Sala 1**, em cima da mesa do professor, de frente para a turma
  e para a câmera. É onde a aula começa.
- **Fora da aula ele faz ronda**, do jeito da Estella: uma **fila** de pontos
  por corredor livre (Sala 1 → corredor → sala dos professores → corredor →
  recepção → cafeteria), andando só para o vizinho na fila, com pausa
  sorteada em cada ponto. `irPara()` anda em linha reta e ignora móvel, e a
  fila é o que garante que nenhum trecho atravessa uma carteira.
- **Na sala dos professores ele tem uma almofada**, e às vezes para ali para
  cochilar.
- **A sineta da recepção chama o Gatito**: tocou, ele vem pulando pela fila
  até o balcão, de onde estiver.

### 2.6 A voz

Tudo o que o Gatito fala é a voz do Renan quando finge ser ele — e por isso
**as falas dele são do Renan** (§13). Enquanto elas não chegam, qualquer fala
escrita por mim é rascunho declarado, para trocar literal quando ele mandar.
Só para dar o tom do rascunho:

> *"Bom dia, turma! Hoje a aula vai ser miaravilhosa."*
> *"Quase! Mas foi o erro mais fofo da semana."*
> *"Pode apertar. Professor também precisa de carinho."*

Uma piscadela possível, se o Renan quiser: o Ari reparar que o Gatito tem a
voz igualzinha à do Renan — e o Renan fingir que não sabe do que ele está
falando.

### 2.7 O som dele

Efeito novo em `audio/efeitos.ts` (skill `aristory-som`): um **miado de
pelúcia**, mais curto e mais agudo que o do Pelusa, com um sopro de ar por
baixo; e um **"fuf" abafado** a cada pulinho, que é o som de pelúcia caindo
em cima de alguma coisa.

---

## 3. A planta

### 3.1 O mapa

Vista de cima, **sem escala**. Na câmera do jogo o desenho aparece girado 45°:
o fundo (`-Z`) sobe para a direita e a esquerda (`-X`) sobe para a esquerda.

```
                FUNDO (-Z): parede alta — as lousas e o balcão do café moram nela
      x=-18          x=-9           x=0          x=8             x=18
  P    +--------------+--------------+------------+---------------+  z=-12
  A    |  SALA DOS    |   SALA 1     |   SALA 2   |   CAFETERIA   |
  R    |  PROFESSORES |  Português   |  (a        |  balcão,      |
  E    |  escaninhos, |  lousa, mesa |  decidir)  |  máquina de   |
  D    |  mesa grande,|  do Gatito,  |  lousa,    |  café, lousa  |
  E    |  almofada    |  carteiras   |  carteiras |  do cardápio; |
       |  do Gatito   |              |            |  mesinhas     |
  A    +--[portinha]--+----[vão]-----+---[vão]----+ . floreiras . +  z=-2
  L    |                     C O R R E D O R                      |
  T    |  armários   · · · · eixo z = 0, sempre vazio · · · · · · |
  A    +------[vão]-------+--------[vão]--------+                 +  z=+2
       |  SALA DE         |   SALA DE           |    RECEPÇÃO     |
 (-X)  |  DESCANSO        |   CONVERSAÇÃO       |  balcão, sineta,|
       |  sofá, pufes,    |   roda de pufes,    |  cadeiras de    |
       |  estante, janela |   cavalete          |  espera         |
       +------------------+---------------------+----[porta]------+  z=+12
                     FRENTE (+Z): mureta de 0,45 — a câmera vem daqui
```

| área | x | z | medida |
|---|---|---|---|
| sala dos professores | −18 a −9 | −12 a −2 | 9 × 10 |
| Sala 1 — Português | −9 a 0 | −12 a −2 | 9 × 10 |
| Sala 2 | 0 a 8 | −12 a −2 | 8 × 10 |
| cafeteria | 8 a 18 | −12 a −2 | 10 × 10 |
| corredor | −18 a 18 | −2 a 2 | 36 × 4 |
| sala de descanso | −18 a −6 | 2 a 12 | 12 × 10 |
| sala de conversação | −6 a 6 | 2 a 12 | 12 × 10 |
| recepção | 6 a 18 | 2 a 12 | 12 × 10 |

Para comparar: o Mania tem 24 × 18 e a estufa 30 × 22. A escola, com 36 × 24,
é o maior interior do jogo — o "bem espaçoso, muito grande" do pedido.

**Os dois eixos de passagem ficam vazios** (regra 11 da skill de cenário): o
**corredor em `z = 0`**, de ponta a ponta, e a **entrada em `x = 12`**, da
porta até o corredor. Nada em cima deles — nem peça, nem colisor.

### 3.2 Por que meia-parede — a conta da câmera

A câmera olha de cima em 34°, e uma peça de altura `h` esconde `1,5 · h` de
chão atrás dela. Uma parede interna de altura cheia (3,2) comeria **4,8 m** da
sala de trás — praticamente uma sala inteira sumida atrás de cada divisória.

Por isso o plano é o de casa de bonecas:

- **parede alta só por fora, em `-X` e `-Z`** (a convenção de interior do
  projeto), com as lousas, o balcão do café, a janela e os armários altos
  todos pendurados nelas — de frente para a câmera;
- **mureta de 0,45 por fora em `+Z` e `+X`**, como em todo interior;
- **divisórias de dentro em meia-parede de ~1,1**, com um arremate de
  madeira em cima para ler como "parede cortada". Ela esconde só ~1,6 m atrás
  de si, e a regra para montar cada sala é não pôr nada importante nessa
  faixa.

Isso decide onde vai cada sala, e não é gosto: **sala que precisa de parede
alta vai para a fileira do fundo** (as de aula, pela lousa; a cafeteria, pelo
balcão com prateleira; a dos professores, pelos escaninhos). **Sala que só tem
peça baixa vai para a frente** (descanso, conversação, recepção).

Alternativas descartadas:

- **dois andares, um de cada vez na tela** (o jeito da boutique da Estella):
  funciona, mas esconde metade da escola e pede escada. Fica guardado para
  uma ampliação (biblioteca? auditório para a formatura?);
- **uma cena por sala**, ligadas por porta: cada sala ficaria bonita, mas a
  escola perderia justamente o "grande e espaçoso" — seria uma fila de salas
  pequenas com tela preta entre elas;
- **parede de vidro**: prédio translúcido já foi cortado pelo Renan (skill de
  cenário), e vidro é o mesmo efeito com outro nome.

Meia-parede encostando em parede alta não pode ter face coplanar com ela —
espessura diferente, a mesma regra do batente da `interiorDoor`.

### 3.3 O chão de cada sala

Chão diferente é o que diz "outra sala" antes de qualquer placa. Todos em
`world/texturasDeChao.ts`, desenho quase branco (a regra de 0,88–1,0 de
luminosidade):

| área | piso |
|---|---|
| corredor e recepção | **granilite** — o piso de escola brasileira, cinza-claro com pedrinhas coloridas. Textura nova, `granilite(lado)` |
| salas de aula e dos professores | `assoalhoDeMadeira` (já existe) |
| cafeteria | `pisoDePlacas` (já existe), numa placa menor, de ladrilho |
| sala de descanso | carpete liso, com um tapete grande por cima |
| sala de conversação | madeira, com um tapete redondo no meio da roda |

**Cores da escola** — uma proposta com história: o **amarelo e o azul estão
nas duas bandeiras**, do Brasil e da Venezuela. A escola pode ser pintada
nesses dois (parede amarelo-manteiga, rodapé e arremate azuis), e o verde e o
vermelho entram só nos detalhes. O Renan decide.

---

## 4. Sala por sala

Toda sala tem uma **placa bilíngue** em cima do vão: português grande,
espanhol pequeno embaixo (*Cafeteria / Cafetería*, *Sala dos Professores /
Sala de Profesores*). É texto em `<canvas>`, o mesmo das placas do parque.

### Recepção

Por onde se entra (porta na mureta da frente, em `x = 12`).

- **balcão da secretaria** à direita do eixo da entrada, de frente para a
  porta (peça com frente olha para `+Z`), com a **sineta** em cima —
  "Tocar a sineta" 🛎️ chama o Gatito;
- **cadeiras de espera** encostadas na meia-parede da sala de conversação;
- um **bebedouro** e um vaso de planta;
- o **nome da escola** num capacho na porta e num totem baixo ao lado dela
  (fora do eixo), com o **logo sendo a cara do Gatito** — um círculo metade
  creme, metade caramelo, com a linguinha;
- é aqui que a primeira visita começa (§6.1, a matrícula).

### Corredor

O eixo da escola. Na ponta da esquerda, encostado na parede alta (`-X`, de
frente para a câmera):

- **armários de aluno** coloridos;
- o **mural de avisos** de cortiça, com a **"Palavra do dia"** — uma palavra
  sorteada a cada visita, dessas que o caderno guarda (§5);
- um relógio de parede.

### Sala 1 — Português (a sala do Gatito)

A sala mais caprichada, porque é onde o presente acontece.

- a **lousa** na parede do fundo, com o tema da aula escrito — uma lousa
  **que se redesenha** durante a aula (a `quadroDeGiz` de hoje escreve uma
  vez só; §8);
- a **mesa do professor** na frente da lousa, e o **Gatito em cima dela**,
  de frente para a turma e para a câmera. Nada alto entre ele e a câmera: as
  carteiras são baixas;
- **carteiras universitárias** (cadeira com prancheta, o móvel de curso
  livre), em duas ou três fileiras, viradas para a lousa. A dupla senta lado
  a lado na primeira fila;
- nas paredes: um **cartaz do alfabeto** ("A de abacaxi… G de Gato"), um
  mapa do Brasil, e **as bandeirinhas do Brasil e da Venezuela** penduradas
  lado a lado;
- um **varal de post-its** com palavras.

### Sala 2 — Espanhol, procurando professor

**Decisão do Renan:** a Sala 2 é de espanhol, mas **ainda sem professor**. A
dupla acabou de conhecer a escola; não faz sentido o nome do Ari já estar no
mural, na lousa e no escaninho. No jogo: o mural diz "Clase de español: ¡se
busca profesor!", a lousa diz "Se busca profesor", o escaninho de espanhol
tem a etiqueta em branco, e o Gatito comenta que está procurando alguém.

A virada de papel (o Ari fluente ensinando, o Renan de aluno) continua viva
como BRINCADEIRA na sala vazia — o Ari senta na mesa e dá uma aula de
mentira — e como gancho: diante da lousa ele diz "Hmm. Eu conheço alguém."
Se o Ari vai assumir a vaga um dia, e como, é decisão do Renan (§13,
pergunta 19).

### Sala de conversação

Curso de idioma costuma ter uma, e ela é a sala de peça baixa perfeita para a
fileira da frente:

- uma **roda de pufes** num tapete redondo;
- um **cavalete fininho** com um bloco de papel (o flip chart), no fundo da
  sala;
- é o lugar natural da **formatura** (§7).

### Cafeteria

No canto do fundo à direita, **aberta para o corredor** — em vez de parede,
floreiras baixas com vão no meio. Café de escola que se vê passando.

- **balcão com vitrine de doces** encostado na parede do fundo, a **máquina de
  café** atrás e o **cardápio escrito na lousa de giz** (`quadroDeGiz`, que já
  existe) pendurado acima;
- **quatro ou cinco mesinhas redondas** de duas cadeiras;
- o **cardápio** é pergunta (§13), mas a proposta é misturar os dois países:
  cafezinho, pão de queijo, bolo de cenoura, brigadeiro — e, do lado
  venezuelano, o que o Ari gostar (arepa? tequeños?);
- pedir segue o jeito da sorveteria do parque — pede no balcão e a comida
  vai para a mão dos dois —, pagando com a **carteira do casal**
  (`g.gastar`); depois é sentar numa mesinha e comer juntos;
- quem atende o balcão é pergunta (§13).

**No jogo hoje** (o refeitório construído, no fim do corredor): as mesas
compridas sentam a dupla **um em cada banco, de frente um para o outro**
(`facingParceiro` no `sentarOsDois`), e as **máquinas de lanche** — duas no
refeitório e uma na sala de descanso — entregam de verdade
(`maquinaQueEntrega`, em `escolaComum.ts`): R$ 3, o lanche cai da prateleira
até a gaveta, "Pegar o …" põe na mochila, e na mão ele se come (ou bebe) com
o E. São quatro: pacotinho de biscoito, chocolatinho, suco de caixinha e
salgadinho (`LANCHES_DA_MAQUINA`, em `world/itens.ts`).

### Sala de descanso

Na frente, à esquerda, a mais aconchegante.

- **sofá encostado na parede alta** (`-X`), de frente para a sala — e uma
  **janela** nessa parede;
- uma **estante alta** também na parede `-X`, com livros e jogos;
- **pufes**, um tapete grande, mesinha de centro, luminária de pé, plantas;
- uma **máquina de lanchinhos** (peça nova);
- ações: **sentar juntos no sofá** (a cena de sofá da casa), **deitar no
  pufe gigante** (`g.setLying`), e talvez um **cochilo de cinco minutinhos**
  que termina com o Gatito cutucando os dois.

### Sala dos professores

No canto do fundo à esquerda, o mais escondido — de propósito.

- **portinha de vaivém** na meia-parede, com uma plaquinha: *"Só professores
  (e gatinhos)"*. Ela fica **trancada até a primeira aula**; depois dela, o
  Gatito convida os dois para conhecer a sala;
- **escaninhos** na parede `-X`, um com o nome de cada professor;
- **mesa grande de reunião**, garrafa de café e canecas — a caneca do Gatito
  do tamanho dele;
- a **almofada do Gatito**, onde ele cochila;
- uma pilha de "provas para corrigir" e um mural com o plano das aulas;
- **o boletim do Ari**: um caderninho em cima da mesa, com o que o Gatito
  anotou sobre o aluno dele. É o lugar certo para um **recado do Renan** — o
  texto é dele.

---

## 5. As etiquetas e o caderno de palavras

Quem aprende idioma cola papelzinho nas coisas da casa. A escola faz isso:
**etiquetas amarelas com o nome em português** coladas nos objetos de todas
as salas — *porta, janela, cadeira, mesa, lixeira, relógio, geladeira,
xícara, sofá, almofada…*

- chegando perto, "Ler a etiqueta" 🏷️: o Ari lê em voz alta e o Renan comenta
  (uma linha de cada, a regra de conversa entre os dois);
- cada etiqueta lida entra no **caderno de palavras**, com a palavra, o
  espanhol e onde ela foi achada. É um colecionável de explorar, como as
  memórias do diário;
- o caderno abre na mochila ou na carteira da Sala 1, e as mesmas palavras
  caem nas perguntas da aula (§6).

A etiqueta é um decalque pequeno com texto em canvas (a mesma técnica da
placa), com o cuidado de sempre com face colada: `decal: true` e
`renderOrder`.

---

## 6. A Aula do Gatito — CONSTRUÍDA

> **No jogo.** O pedido do Renan: "o Gatito continua passeando pela escola
> enquanto não começou a aula. Para começar a aula, precisamos primeiro
> completar alguma missão lá dentro — por exemplo, falar com a Luna no
> ginásio" — e a aula em si como **"uma apostila mesmo, de verdade, igual uma
> escola de inglês"**, um livro de folhear em que a lição seguinte só abre
> com a anterior terminada. O que está abaixo é o que foi construído; o
> rascunho antigo (a aula de perguntas pela escolha do jogo, a matrícula na
> sineta) ficou para trás.

### 6.1 Como uma aula corre

Uma lição por aula, sempre neste ciclo (`scenes/escolaAula.ts`):

1. **a missão**: a lição da vez é a primeira da apostila sem estrela. No
   ginásio, a conversa com a Luna é a de sempre — e aí **o sinal toca**, e ela
   **avisa que a aula vai começar**, com falas da própria lição (a da lição 2
   fala de falsos amigos, a da 3 do Gatito procurando o novelo), e vai na
   frente guardar lugar (`aula-chamada`). Sem ter conhecido o Gatito, ela
   manda conhecer primeiro;
2. com a aula chamada, o Gatito **sai do saguão** e a Luna **do ginásio**:
   na Sala 1, ele está **sentado em cima da mesa do professor, de
   oculinhos**, e ela na ponta da primeira fila. A lousa mostra a lição;
3. a carteira do meio diz **"Sentar para a aula"**: a dupla senta, toca o
   **sinal**, o Gatito abre a aula e manda abrir a apostila — e o livro abre
   **na lição da vez**;
4. lição concluída, o Gatito fala das **estrelas** (três estrelas, ele faz o
   six seven; a Luna torce), as falas de encerramento, e os dois **descem e
   saem pela porta** — ele volta a passear pelo saguão, ela a treinar no
   ginásio. A primeira aula e o módulo completo viram **memória** no diário.
   Fechou o livro no meio? A aula continua chamada; sentar de novo retoma;
5. fora da aula, a mesma carteira vira **"Estudar a apostila"**: o livro abre
   onde parou, com as lições já dadas, para rever e refazer.

### 6.2 A apostila

O molde dos livros de curso de idioma (Interchange, English File) e dos de
português para quem fala espanhol (Mano a Mano): **situação antes da regra,
regra com o espanhol do lado, prática variada, e a autoavaliação no fim**.
Cada lição tem **quantas páginas o tema pedir** (pedido do Renan: "as aulas
só precisam ser dinâmicas e únicas") — no computador, em duplas; no celular,
uma página por vez. As seis do Módulo 1 têm quatro:

| página | o que tem |
|---|---|
| 💬 **Para começar** (a primeira de explicação) | título, os objetivos ("Nesta lição você vai…"), a **cena** em quadrinho (com o rosto de cada um, o modelo 3D fotografado) e as palavras da cena |
| 📐 **Como funciona** (uma ou mais) | a regra: texto, tabelas, 🇻🇪 × 🇧🇷, exemplos, ⚠️ Fique de olho!, 🐾 Dica do Gatito, 🇧🇷 Cantinho do Brasil |
| ✏️ **Mãos à obra!** (uma ou mais; `novaPagina` quebra) | os exercícios, de tipos variados |
| ✅ **Agora eu consigo…** | a autoavaliação ("can do"), as estrelas, o carimbo e o bilhete do Gatito |
| 📝 **Anotações** (só se a conta der ímpar) | a página pautada que fecha a dupla, para a lição seguinte começar na esquerda — e que dá para ESCREVER (pedido do Renan: só texto, sem desenho; o texto fica no save, por lição) |

**Os dez tipos de exercício**: múltipla escolha (com o desenho do "onde
está?"), bate-papo de celular, verdadeiro ou falso, ligar colunas, texto com
lacunas e banco de palavras, montar a frase, escrever, separar em grupos,
ache o erro e qual não combina.

**A trava**: uma lição só abre quando o Gatito a deu numa aula **e** a
anterior está concluída. O livro diz o porquê ("🔔 A lição 3 abre na próxima
aula do Gatito").

**Quem é o aluno é o Ari**, e a aula fala com ele pelo nome (`ARI.name`),
seja quem estiver no controle — porque quem está aprendendo português é ele
(a pessoa de verdade que joga). É a exceção consciente ao
`g.companionName()`. O Renan do jogo fica de colega do lado, torcendo e
soprando a resposta de vez em quando.

Ideia guardada para quando as etiquetas (§5) existirem: o Gatito **pula até
um objeto da sala** que tem etiqueta e pergunta o nome dele. Pergunta de
**ouvir** continua de fora: não há voz gravada (zero asset), e a
voz sintética do navegador muda de aparelho para aparelho.

### 6.3 Errar não pune

Não tem vida, não tem reprovação, não tem "tente de novo". Cada item é
conferido uma vez: errou, o livro mostra a certa e o Gatito explica o porquê,
e a lição segue. A nota é quanto saiu certo DE PRIMEIRA — terminar vale uma
estrela, 65% duas, 90% três —, o save guarda a **melhor** vez, e o "Refazer
os exercícios" recomeça a lição. Digitar sem acento vale (com aviso): o
teclado do celular esconde o acento, e a lição não é de digitação.

### 6.4 O Módulo 1 — seis lições, cada uma num lugar do jogo

O conteúdo é meu, pesquisado nos pontos que mais pegam quem fala espanhol
(falsos amigos, gênero trocado, contrações, o "ficar", o diminutivo); o que
vale mais, e ainda falta, é o que o Renan ensina ao Ari de verdade (§13,
pergunta 11) — as palavras em que ele tropeça viram exercício.

| # | lição | a situação | a língua |
|---|---|---|---|
| 1 | **Oi, tudo bem?** | o primeiro dia na Sala 1 | cumprimentos, você/o senhor, "a gente", nada de ¿ ¡ |
| 2 | **O jantar das confusões** | sexta à noite no Mania (o Walter só late) | falsos amigos: esquisito, propina, vaso, cena, embarazada, pelado… |
| 3 | **Cadê o novelo?** | caça ao novelo do Gatito pela escola | preposições de lugar, no/na/do/da/pelo, "cadê", "cerca" |
| 4 | **Na horta da Josefina** | sábado de colheita no clube | o leite, a árvore: gênero trocado, -agem; patilla, cambur, lechosa… |
| 5 | **Fica a dica!** | domingo no Villa Lobos | o verbo ficar e os seus cinco jeitos |
| 6 | **Tudo acaba em -inho** | o cafezinho da sala dos professores | diminutivo; saudade, cafuné, xodó, chamego |

A lição 2 paga o "esquisito" que a Luna conta no ginásio, e a 6 paga o
"C de cafuné?" do cartaz da Sala 1 ("Depois eu te mostro o que é", diz o
Renan). **"Do nosso jeito"** — as expressões de carinho dos dois — continua
esperando o Renan: só ele sabe quais são.

### 6.5 O Módulo 2 — "Indo mais longe" (CONSTRUÍDO)

Pedido do Renan: seis lições novas, no mesmo estilo, liberadas só depois do
Módulo 1 — "bem no estilo de escolinha de línguas", com temas como esporte e
viagem. É o A2 dos livros para hispanofalantes (Novo Avenida Brasil 2:
corpo, esporte, turismo; Brasil Intercultural: "É rotina todo santo dia!";
Mano a Mano), e cada tema traz a pegadinha previsível de quem fala espanhol.
A **numeração continua** (lições 7 a 12, como no Novo Avenida Brasil), e
todas as aulas são chamadas por `'qualquer'` uma das três.

| # | lição | a situação | a língua |
|---|---|---|---|
| 7 | **Um dia de Gatito** | a rotina do diretor, na sala de descanso | as horas ("são sete", sem artigo); acordo, levanto, tomo banho — sem o "me" |
| 8 | **Bola pra frente!** | a revanche de basquete no ginásio | jogar × brincar (que em espanhol é pular!) × tocar; quadra, time, placar, torcer |
| 9 | **Ai, que dor!** | o tombo do Ari na pista de gelo do Villa Lobos | o corpo ("as costas" não é a praia); tener → estar com fome, frio, dor |
| 10 | **Partiu, praia!** | a viagem planejada no ponto de ônibus | o futuro ir + verbo, sem o "a"; pegar o ônibus; amanhã, semana que vem |
| 11 | **Um cartão-postal do Rio** | as férias do Gatito, lidas no refeitório | o pretérito perfeito (fui, tive, fiz, vi) e o "he ido" ≠ "tenho ido" |
| 12 | **Quanto custa, Josefina?** | compras na lojinha da estufa | números e preços ("trinta e oito"); o plural de -ão, -l, -m (girassóis!) |

**Como o curso passa de um módulo ao outro** (`apostila.ts`): `MODULOS` é a
lista; a aula da vez é a primeira lição sem estrela do curso inteiro
(`licaoDaVezNoCurso`), então o Módulo 2 só tem aula com o 1 completo. A
festa da torcida acontece logo ao entrar no ginásio, e a Sol termina avisando
que agora vem o Módulo 2. Fora da aula, a carteira abre o livro do módulo da
última lição dada (`moduloAtual`), e o sumário tem o botão para **trocar de
apostila** (rever o Módulo 1 de dentro do 2). O fim do livro do 1 promete o
2; o do 2 diz "em breve: Módulo 3". Terminar o Módulo 2 dá a memória "O
Módulo 2 completinho". Teste: `scripts/modulo2.mjs`.

### 6.6 O Módulo 3 — "Soltando a língua" (CONSTRUÍDO)

Pedido do Renan: mais aulas de português, criativas e abordando mais tópicos.
Seis lições novas (13 a 18), liberadas só depois do Módulo 2, cada uma com um
lugar do jogo que as lições 1 a 12 ainda não usaram e a pegadinha previsível
de quem fala espanhol. Todas são chamadas por `'qualquer'` uma das três, e só
falam os que já têm rosto na apostila (Gatito, as três irmãs, Walter,
Josefina, o Ari e o Renan, e a **Valentina**, que entrou na turma depois: §17)
— o Flynn e a Estella, por exemplo, só são citados.

| # | lição | a situação | a língua |
|---|---|---|---|
| 13 | **De quem é isso?** | a caixa de achados e perdidos do saguão (as três presilhas das irmãs) | o "su" que vira dele/dela/de vocês; este/esse/aquele; neste, nisso, daquele; "Seu João" |
| 14 | **Mexa, misture, prove!** | o brigadeiro do Walter na cozinha do Mania (a Josefina lê a receita, ele late) | o imperativo (misture, mexa, ponha, faça) e o "não mexa"; medidas; os falsos amigos tirar e pronto |
| 15 | **Vira à esquerda, Sol!** | perdidos a caminho da piscina do clube, com o mapa de cabeça pra baixo | direções; virar (e não girar); a crase de "à direita"; ordinais (não existe "primer"); quarteirão; o "logo ali" |
| 16 | **Antigamente era assim** | a caixa de fotos antigas do depósito da escola | o imperfeito (era, tinha, fazia); -aba vira -ava; só o "nós" leva acento; costumava; imperfeito × perfeito |
| 17 | **Beleza? Valeu!** | o grupo da turma no celular | o português falado (tá, tô, pra, né, bora); o internetês (vc, pq, blz, vlw); kkkk e nunca jajaja ("já já já") |
| 18 | **Maior, melhor, lindíssimo!** | o campeonato de pedrinhas no lago, com a Sol exagerando | comparativos (mais… do que, tão… quanto); melhor/pior (nunca "mais bom"); "mais de dez"; -íssimo com dois s; ótimo e péssimo |

Cuidados que valem para o módulo, para a próxima leva de lições:

- **Rato nunca**, nem como falso amigo ("un rato" = um pouquinho) nem como
  emoji: o `scripts/apostila.mjs` reprova o Módulo 3 se achar. *(A lição 2 do
  Módulo 1 ainda tem o falso amigo "rato" com 🐭 — fica de fora da checagem
  até o Renan decidir se troca.)*
- **A infância do Ari e do Renan não se inventa**: a lição 16 conta o passado
  do Gatito e das irmãs; os dois só perguntam.
- Resposta ambígua é o maior risco de qualidade: `ordenar` aceita uma ordem só,
  `digitar` só perdoa acento, e `lacunas` não pode ter palavra que caiba em
  duas lacunas.

Como o curso passa do 2 ao 3: `MODULOS` ganhou o `MODULO_3`; a aula da vez
continua sendo a primeira lição sem estrela do curso inteiro; o fim do livro
do 2 agora promete "Agora vem o Módulo 3" e o do 3 diz "Em breve: Módulo 4".
Terminar o Módulo 3 dá a memória "O Módulo 3 completinho", e com o curso todo
feito o Gatito diz no saguão que o Módulo 4 ainda está no forno. Teste:
`scripts/modulo3.mjs` (a aula da 13, o livro de 13 a 18 no computador e no
celular, o sumário com os outros dois módulos e o fim do livro).

**Ideias para o Módulo 4**, se o Renan quiser seguir: os quatro "porquês" (por
que / por quê / porque / porquê) num programa de auditório do Gatito; o
clima e o gerúndio ("tá chovendo"); a colocação do pronome ("me dá", "te vi",
"vi ele"); a grafia que muda (ñ → nh, ll → lh, -ción → -ção, -dad → -dade); e
as expressões que não se traduzem ("cair a ficha", "pagar mico").

---

## 7. Prêmios e a formatura

- **CONSTRUÍDO — o uniforme dos Gatitos, prêmio da lição 3** (pedido do
  Renan): no fim da aula o Gatito diz que, por completar a lição, a dupla
  ganha o uniforme, e as sete peças vão para o guarda-roupa dos dois — boné
  com orelhinhas de gato, camiseta justa, camiseta larga, jaquetona de
  atlética, short, calça jogger e tênis, nas cores do time e com o emblema dos
  Gatitos (`world/uniformeDosGatitos.ts`, `PREMIOS_DA_APOSTILA` em
  `world/itens.ts`, teste `scripts/uniforme.mjs`).
- **CONSTRUÍDO — o vestiário da escola** (pedido do Renan: "para facilitar a
  troca de roupa"): uma porta com a placa VESTIÁRIO na parede do fundo do
  ginásio, no canto direito. Ela abre direto o painel do vestiário — o do
  clube, com a aba do guarda-roupa de sempre e a aba dos **Uniformes**, onde
  cada peça se veste ou se tira com um clique (trancada, dizendo a lição, até
  ser ganha). Não é cenário novo, só a porta.
- **CONSTRUÍDO — a festa da torcida, o fim do Módulo 1** (pedido do Renan:
  "as 3 coelhinhas chamam para comemorar no ginásio e fazem uma dança de uns
  10 segundos, uma cutscene inteira", e depois liberam "a roupa das
  cheerleaders"). No fim da lição 6 as três convidam a dupla para o ginásio
  (`escolaAula.ts`, flag `festa-da-torcida-convite`); na próxima entrada no
  ginásio com o módulo inteiro — vale também para quem já tinha terminado
  antes da festa existir — elas vão ao palco (o lugar de treino), falam,
  a Luna conta "¡Cinco, seis, siete, ocho!", a música vira a da festa
  (`'festa-da-torcida'`, com palmas no contratempo) e as três dançam 10,8 s
  juntas (`dancarAFesta`, em `CoelhaDaTorcida.ts`): o V alto e baixo, a onda
  dos braços, o SALTO da Sol, as DUAS estrelinhas da Estrella (para fora e de
  volta), o GIRO de uma volta inteira da Luna, os chutes, e o salto final das
  três com chuva de confete. Depois, felizes, dão a **roupa de cheerleader**
  — o mesmo modelo da delas, em quatro peças: o uniforme (top de decote em V
  com o vivo triplo, o laçinho, o G no peito e "GATITOS" nas costas, e a saia
  pregueada azul com o fundo das pregas amarelo), o shortinho com o meião
  listrado, o laço de torcida no cocuruto e os pompons
  (`world/torcidaDosGatitos.ts`, `PREMIOS_DA_FESTA` em `world/itens.ts`), na
  aba dos Uniformes do vestiário também. Memória no diário: "A festa da
  torcida". Teste: `scripts/festa.mjs`.
- **Estrelinhas somadas destravam roupa** no guarda-roupa dos dois
  (`g.ganharPeca`), no molde do chapéu de campeão. Propostas: a **tiara de
  orelhinhas do Gatito** (uma chocolate, uma caramelo), a **mochila da
  escola** e um **crachá de aluno**. Cada peça pela skill `aristory-roupa`.
- **Memória no diário** na primeira aula (*"A primeira aula do Gatito"*).
- **A formatura**, ao terminar todas as lições com pelo menos três estrelas:
  cerimônia na sala de conversação, os dois de **capelo** (chapéu de
  formatura, peça nova), o Gatito entregando o **diploma** — e o diploma vai
  **pendurado na parede do quarto do Ari** (peça nova: um quadro no molde do
  `pictureFrame`, com o texto em canvas). O discurso do Gatito e o texto do
  diploma são do Renan.
- Se o Renan mandar uma foto de uma aula de verdade com o Gatito, ela vira
  uma **memória pintada** do quadro do quarto (skill `aristory-memoria`).

---

## 8. Peças novas do kit

Tudo em `world/furniture.ts` (é interior), cada uma pela skill
`aristory-prop`:

| peça | observação |
|---|---|
| `meiaParede` | a divisória de ~1,1 com arremate — ou um ajuste no `w.wall` |
| `carteiraUniversitaria` | cadeira com prancheta; dá para sentar |
| `mesaDoProfessor` | com tampo firme para o Gatito ficar em cima |
| `lousaEscrevivel` | lousa que devolve `escrever(linhas)` para redesenhar o canvas durante a aula |
| `cartazDeParede` | canvas: alfabeto, mapa, "Palavra do dia" |
| `bandeirinha` | Brasil e Venezuela, em geometria simples |
| `etiqueta` | o post-it amarelo com texto (§5) |
| `placaDeSala` | bilíngue; talvez só um uso do `textSign`/`letreiro` que já existem |
| `balcaoDeCafeteria` | balcão com vitrine de doces |
| `maquinaDeCafe` | espresso com o bico e a xícara |
| `mesinhaDeCafe` | redonda, de duas cadeiras |
| `maquinaDeLanches` | a de moedinha, da sala de descanso |
| `armarioDeAluno` e `escaninhos` | corredor e sala dos professores |
| `mesaDeReuniao` | sala dos professores |
| `almofadaDoGatito` | a caminha dele |
| `sineta` | de balcão |
| `cavalete` | o flip chart da conversação |
| `relogioDeParede` | corredor |
| `diploma` | o quadro da formatura, com o texto em canvas, para o quarto do Ari |

**Reaproveitadas do kit:** `sofa`, `pufeDeLoja`, `bookshelf`, `coffeeTable`,
`floorLamp`, `pottedPlant`, `windowFrame`, `rug`, `chair`, `quadroDeGiz` (o
cardápio do café), `luminariaPendente`, `muralDeMemorias` (a cortiça do
mural), `caixaRegistradora`, `pictureFrame`, `wallShelf`, `interiorDoor`.

**Textura nova:** `granilite(lado)` em `world/texturasDeChao.ts`.

---

## 9. Som e música

Pela skill `aristory-som`:

- **clima de música `'escola'`**: tarde de estudo — andamento calmo, marimba
  macia, acordes de sétima maior;
- **efeitos novos**: o miado de pelúcia e o "fuf" do pulinho (§2.7), a
  **sineta** (ding de balcão), o **sinal** de começo de aula, o **chiado do
  giz**, a **estrelinha** do acerto, o "ops" gentil do erro (duas notas
  descendo), e o **vapor da máquina de café**.

Cada um com o `.wav` ouvido antes de dar por pronto (`scripts/musica.mjs`).

---

## 10. Como se chega — decidido: de ônibus, depois da Luna

O Renan escolheu o ônibus, e amarrou a abertura numa missão:

1. **o quadro de inscrições da arena de ping pong enche** (a flag
   `jean-luc-batido`, quando se ganha do Jean-Luc pela primeira vez);
2. a **Luna** aparece fazendo piquenique no gramado do lado da roda gigante,
   no lugar das florzinhas que o Renan apontou numa foto (§14);
3. **conversar com ela** abre a escola: flag `escola-aberta`, o aviso "Nova
   linha no ponto do clube: Escola do Gatito" e a memória "A torcedora dos Gatitos"
   no diário;
4. daí em diante **o ponto do clube ganha a linha da escola** (e só ele: desde
   2026-12-25 cada ônibus anda UMA parada, o desenho do Renan — ver
   `docs/ONIBUS.md`). O do parque continua indo só ao clube, e o da escola volta
   para o clube. Antes da Luna, no painel dos pontos a escola é "???".

`scripts/luna.mjs` joga isso de ponta a ponta. `?cena=escola` continua valendo
para testar sem a missão.

---

## 11. Onde cada coisa vai morar no código

| arquivo | o que mora lá |
|---|---|
| `src/scenes/escola.ts` | a cena (`id: 'escola'`), a planta do §3, as falas do lugar, a ronda do Gatito |
| `src/scenes/index.ts` | o registro da cena |
| `src/entities/bichos/Gatito.ts` | o corpo e a pose do Gatito (o cérebro é o `Bicho.ts`) |
| `src/minigames/aula/licoes/` | as lições da apostila, uma por arquivo (dados puros) |
| `src/minigames/aula/apostila.ts` | o módulo, a nota, a trava e o conferidor das lições |
| `src/ui/apostila.ts` | o livro de folhear: páginas, espiral, exercícios |
| `src/scenes/escolaAula.ts` | a aula na Sala 1: a Luna chama, o Gatito na mesa, abrir o livro, o fim |
| `src/world/furniture.ts`, `src/world/texturasDeChao.ts` | as peças e o granilite (§8) |
| `src/palette.ts` | as cores do Gatito e da escola |
| `src/audio/efeitos.ts`, `src/audio/musica.ts` | os sons e o clima (§9) |
| `scripts/escola.mjs`, `scripts/apostila.mjs`, `scripts/aula.mjs` | os testes: a escola, as lições (sem navegador) e a aula inteira |

---

## 12. Etapas

Uma de cada vez, com o Renan olhando e escolhendo a próxima — nunca três
emendadas.

1. **O prédio.** A cena com a planta, as meias-paredes, os pisos, os móveis e
   as placas; colisão; só por `?cena=escola`. Sem Gatito e sem mecânica.
   `scripts/escola.mjs`: foto de cada sala, o corredor percorrido de ponta a
   ponta sem esbarrar, os dois eixos livres, e nenhuma sala tapada pela
   divisória da frente. **O Renan olha as fotos e acerta a planta antes de
   qualquer mecânica.**
2. **O Gatito.** Modelo, pulinho, som, "Apertar o Gatito", o posto na mesa e
   a ronda. `scripts/gatito.mjs`: fotos de perto dos quatro lados para
   comparar com as fotos de verdade, o lado da mancha medido, a trilha somando
   distância, e ele nunca dentro de um móvel.
3. **A escola viva.** A cafeteria (pedir, pagar, sentar e comer), a sala de
   descanso (sofá, pufe), as etiquetas e o caderno, a sineta.
4. **A Aula do Gatito.** ✅ **Feita**: a missão da Luna, o Gatito na mesa, a
   apostila de folhear com o Módulo 1 e as estrelinhas (§6).
   `scripts/aula.mjs`. Ficou para depois: a matrícula na sineta e o conteúdo
   vindo do Renan (pergunta 11).
5. **A sala dos professores e o fim.** O convite, o boletim, os prêmios de
   roupa e a formatura com o diploma no quarto.

**Abrir a porta no mapa** (§10) pode entrar depois de qualquer etapa — é só
uma ligação, e o Renan decide quando a escola está pronta para o Ari ver.
Minha sugestão: depois da 2, para o Ari já conhecer o Gatito; ou guardar para
depois da 4, e a escola chegar inteira, de surpresa.

---

## 13. Perguntas para o Renan

O plano não inventa nada do que é da vida de vocês. O que falta, por etapa:

**Para começar (etapa 1)**
1. **O nome da escola.** "Escola do Gatito" é provisório. Tem algum nome de
   que vocês dois riam?
2. É **inspirada num lugar real** (um curso que um de vocês fez)? Se for, uma
   foto ou uma descrição muda a planta toda.
3. **Um andar grande** (o que eu recomendo) ou **dois andares**?
4. As **cores**: o amarelo e azul das duas bandeiras, ou outra ideia?
5. **A Sala 2** ensina o quê? Espanhol com o Ari de professor, inglês,
   outra coisa?

**Para o Gatito (etapa 2)**
6. Ele fica **exatamente como a pelúcia**, ou ganha um detalhe de professor —
   oculinhos redondos, gravatinha, crachá?
7. **Tamanho de pelúcia** (em cima da mesa) ou **gigante**?
8. **Como o Gatito fala** quando você é ele? Mia no meio das frases? Tem
   bordão? Fala devagar? Manda umas falas de verdade dele — elas entram
   literais.

**Para a escola viva (etapa 3)**
9. **Quem atende a cafeteria e a recepção?** Pode ser gente nova, um bicho
   que já existe fazendo bico (a Estella, que fala "cariños"? o Jean-Luc,
   que é francês e bem que podia dar aula também?), ou ninguém — só a sineta
   e o Gatito.
10. **O cardápio**: o que tem de Venezuela que o Ari ama? E o café dele, como
    é?

**Para a aula (etapa 4)**
11. **O que você ensina ao Ari de verdade?** Em que nível ele está, em que
    palavras tropeça, que erros engraçados ele já cometeu, que falsos amigos
    já pegaram ele?
12. ~~Só em português?~~ — respondido: "ele já entende português, então pode
    deixar a maioria escrita em português". A apostila explica em português,
    com o espanhol só na coluna do contraste.

**Para o fim (etapa 5)**
13. Quer escrever o **boletim do Ari**, o **discurso da formatura** e o
    **texto do diploma**? São os lugares que pedem a sua voz.

**E para abrir**
14. ~~Como se chega~~ — respondido: de ônibus, depois de conhecer a Luna
    (§10, §14).

**Sobre o Gatito, gato de verdade (§2)**
18. Ele ainda **anda aos pulinhos**, como foi pensado para uma pelúcia. Quer
    que ele passe a andar como gato (as quatro patas dando passo), ou o
    pulinho fica como o jeito dele?

19. A **vaga de professor de espanhol** da Sala 2: o Ari assume um dia
    (uma missão? um convite do Gatito?), ou ela fica aberta?

**Sobre a Luna (§14)**
15. ~~A aparência dela~~ — aprovada pelo Renan: pelo cinza-pérola, uniforme
    no azul e amarelo da escola, laço amarelo na orelha e a ponta de uma
    orelha dobrada.
16. ~~As falas~~ — o Renan manteve as do rascunho, sem ler: são surpresa
    para o Ari.
17. ~~Onde ela fica depois~~ — respondido: no ginásio, treinando a
    coreografia com os pompons (§14).

---

## 14. A Luna — a primeira personagem da escola

A coelhinha **cheerleader dos Gatitos**, a atlética da Escola do Gatito. O
nome, o time e o jeito são do Renan:

- **super fã dos Gatitos**, se anima quando fala deles — e, quando percebe
  que está falando demais, **fica tímida**;
- faz **aula de português** na escola, com o Gatito, há bastante tempo. A
  língua dela é o espanhol, e ela é da Venezuela — **mas ela não fala sobre
  isso**: é contexto, não assunto. Ela fala português, e o que escapa são as
  **expressões venezuelanas**;
- ela é a **primeira** personagem da escola; outras virão.

**Onde ela mora no código.** O corpo e os gestos em
`entities/bichos/CoelhaDaTorcida.ts` (um bicho, como o Mano: em pé, com
posto) — o mesmo corpo das irmãs (§15), montado pela ficha `FICHA_DA_LUNA`. O
piquenique, a conversa e a abertura da escola no `scenes/villaLobos.ts`
(procure "A LUNA E O PIQUENIQUE"). A toalha é a `toalhaDePiquenique` do kit,
nas cores dos Gatitos; a cesta (`cestaDePiquenique`) e a flâmula "GATITOS"
(`flamula`) são peças novas do kit.

**Os três jeitos dela**, que a conversa aciona entre uma fala e outra:
`torcer()` (pula e sacode os pompons no alto, em V), `ficarTimida()` (as
patas com os pompons na altura da boca, os olhos espiando por cima, as
orelhas caídas para trás e a bochecha mais corada) e sentada no piquenique.

**A câmera na conversa.** O piquenique fica dentro da zona da roda gigante,
que abre o enquadramento; durante a conversa a zona solta a câmera, que mira
nela em zoom 8, e devolve tudo no fim. Em toda conversa com ela (parque,
saguão, ginásio) a dupla é posta na DIAGONAL dela, fora da linha da câmera
(`posicionarParaConversar` em `escolaComum.ts`): quem chega para falar tende
a parar bem na frente, tapando a coelha.

**Onde ela mora, na ordem da história** (decisão do Renan):

1. **no piquenique do Villa Lobos**, depois do quadro encher, até o convite.
   Ela fica lá o resto daquela visita; na próxima vez que a dupla vier ao
   parque, a toalha foi recolhida e as florzinhas voltaram;
2. **na entrada da escola**, na primeira chegada depois do convite: ela
   espera onde a dupla desce do ônibus e dá o **resumo do lugar** — saguão,
   troféus, a escada do segundo andar fechado, Sala 1 (português, do
   Gatito), Sala 2 (espanhol), sala de descanso, sala dos professores,
   refeitório e ginásio —, fica tímida por ter falado tudo de uma vez, diz
   para procurá-la no ginásio e vai andando até lá (`luna-na-escola`);
3. **no ginásio**, de vez: treinando a coreografia (`treinar()`, quatro
   passos de dois segundos em loop — alto-e-baixo, V alto e V baixo, o giro
   e os chutes). Conversar para o treino; as falas se revezam, uma por
   conversa, e no fim ela volta a treinar.

A aparência e as falas estão aprovadas (§13, 15–17).

---

## 15. As irmãs da Luna: a Sol e a Estrella

**Pedido do Renan**: a Luna não faz piquenique sozinha. Ela tem duas irmãs
coelhinhas, de cores e jeitos diferentes, as três de origem venezuelana (e,
como a Luna, nenhuma fala disso: é contexto) e as três **cheerleaders dos
Gatitos**, treinando juntas no ginásio.

**A história delas com a Tia Liz** (Renan, 2026-11-17): a Tia Liz trabalhava
numa escola na Venezuela quando elas eram pequenas; o sonho das quatro era se
mudar do país; vieram para o Brasil, e a Tia Liz cuida delas aqui. Ela é DITA
uma vez, na estrada, no conversível da Tia Liz (`docs/CARROS-DA-ESCOLA.md` §2);
na escola, continua contexto.

| | a LUNA | a SOL | a ESTRELLA |
|---|---|---|---|
| jeito | super fã dos Gatitos, fala demais e fica tímida | **animada, fala alto, sempre muito feliz** (os gritos saem em maiúscula) | **calma, na dela, sempre preocupada com as duas** |
| pelo | cinza-pérola | **damasco** | **chocolate ao leite** |
| orelhas | a direita com a ponta dobrada | as duas bem em pé, compridas | as duas **caídas** dos lados |
| enfeite | laço amarelo e presilha de **lua** | presilha de **sol** | **estrelinha** dourada no alto da cabeça |
| rosto | boca em linha | **sorrisão** de boca aberta | olhar sereno (o traço escuro da pálpebra, o olho um tico mais fechado), sorriso pequeno |
| tamanho | 1,15 | 1,08 (a menor) | 1,21 (a mais alta: a que cuida) |
| gesto | torcer | o **SALTO** (`saltar`): agacha, sobe ~0,7 e abre as pernas no alto — o "toe touch" | a **ESTRELINHA** (`estrelinha`): a volta inteira de lado, braços e pernas em X, andando ~1,15 |

As cores e os traços são meus (o Renan pediu "cores diferentes"): a Sol
quente como o nome, a Estrella escura e tranquila, e cada enfeite é o próprio
nome. **O corpo é um só** (`CoelhaDaTorcida`), montado por ficha — o uniforme e
os pompons são os mesmos, é o time.

**Na história** (decisão do Renan):

1. **o piquenique** no Villa Lobos é das três, sentadas juntas na toalha — a
   Sol à direita da Luna na tela, a Estrella à esquerda. A **Luna fala
   primeiro** (a conversa de sempre), e as irmãs se apresentam no fim. A Sol e
   a Estrella também conversam, mas o convite é da Luna;
2. **a primeira ida à escola** continua só com a Luna (o tour da entrada);
3. **o ginásio muda com as aulas** (`irmasNoGinasio`): antes da primeira,
   só a Luna; depois dela, **a Luna e a Sol**; depois da segunda, **as três**.
   A Sol salta e a Estrella dá estrelinha sozinhas, de tempos em tempos,
   enquanto treinam;
4. **quem chama cada aula** é da lição (`aula.chama`): a 1 a **Luna** (como
   sempre), a 2 a **Sol** — ela mostra o salto e aí o sinal toca —, a 3 a
   **Estrella** — ela mostra a estrelinha. Falar com outra irmã, ela manda
   falar com a dona da aula. **Da 4 em diante a aula não tem dona**
   (`chama: 'qualquer'`, pedido do Renan enquanto a escola não ganha mais
   gente): falar com qualquer uma das três chama, ela torce, o sinal toca, e
   as três vão juntas na frente da dupla;
5. **na aula estão sempre as três**: a Luna na ponta da primeira fila, a Sol
   e a Estrella na segunda. No fim, as três saem juntas.

**Em aberto:** o pedido falava da "estrelinha da Luna"; foi lida como a da
**Estrella** (é ela quem chama a aula 3). O Renan não corrigiu, mas também não
confirmou — se for a Luna, é trocar quem faz o gesto em `apresentar`
(`escolaGinasio.ts`).

`scripts/irmas.mjs` guarda tudo isto, com o salto e a estrelinha medidos.

## 16. O Flynn — o presidente da atlética (CONSTRUÍDO)

Pedido do Renan: o **primeiro atleta da atlética dos Gatitos**, uma
**raposa**, o presidente, super entusiasta de esporte e muito respeitoso,
sempre de **bandana dos Gatitos**, e com vários acessórios do time — nas cores
dos Gatitos, com poucos detalhes de outra cor. Por enquanto ele fica no
**refeitório**, para a dupla conhecer.

**O modelo** (`entities/bichos/Flynn.ts`): bicho de duas patas, no molde das
coelhinhas, um pouco mais alto que elas (escala 1,35 — a cabeça na altura do
ombro da dupla) e de **corpo de atleta** (pedido do Renan, depois da primeira
versão: "mais magro, com uma aparência mais atlética", sem deixar de ser
fofo): perna comprida e fina, tronco estreito e alto, a cintura no short mais
fina que o peito e braços finos. A cabeça e o rosto ficaram como estavam — é
deles que vem o fofo. Raposa pelas orelhas em triângulo com a ponta marrom, o
focinho comprido creme com o nariz preto, as bochechas brancas com o tufo, as
"meias" marrons nas patas da frente e o rabo enorme em gomos, curvado para
cima, com a ponta branca. Sorrisão, e os olhos COLADOS NA CARA (oval escuro
com a metade de baixo âmbar e dois brilhos, como os do Gatito) — a primeira
versão, de esferas saltadas com o branco em volta, o Renan achou assustadora. **Os acessórios**: a bandana
azul com as listras amarelas, o emblema na frente e o nó atrás com as pontas
balançando; a regata azul com o **1** no peito (branco com borda amarela),
"GATITOS" em arco, "FLYNN" e o 1 nas costas, gola e cavas amarelas e o pin de
estrela; a **braçadeira de capitão** amarela com o "C"; as munhequeiras
brancas com a listra azul; o **apito** prateado no cordão **vermelho**; o
short marinho com a listra e o cordão do cós; o meião listrado; e o tênis
branco com a faixa **coral** e o cadarço amarelo. O vermelho e o coral são os
dois detalhes fora do time.

**O jeito** (`scenes/escolaAtletica.ts`): o mais animado da escola quando o
assunto é esporte, e o mais respeitoso — convida "sem pressão nenhuma", acha
lugar para todo mundo no time, comemora a vitória dos outros, dá os parabéns
ao time que ganhou dele, trata perder como aprender e lembra o nome de todo
mundo. Na conversa ele **acena** ao ver a dupla e **comemora** (punhos para
cima, pulinhos, o rabo a mil) nos "vão, Gatitos!". A apresentação termina no
apito, com a memória "O presidente da atlética"; depois, uma conversa de
esporte por vez, e uma sobre a coreografia das coelhinhas quando a festa da
torcida já aconteceu. **As falas são rascunho meu**, no jeito que o Renan
descreveu — as dele entram literais.

Ele anda pelo corredor do meio do refeitório, entre as duas colunas de mesas,
e é sólido para a dupla (um colisor que anda com ele). Teste:
`scripts/flynn.mjs`.

**No ginásio, do Módulo 2 em diante** (pedido do Renan: "ele fica na cantina
até nós terminarmos o primeiro módulo… logo quando começamos o segundo, ele
fica dentro do ginásio"). A regra é `flynnNoGinasio` (`escolaAtletica.ts`):
a lição 7 já chamada, aberta ou feita — e a festa da torcida já passou, que
é dela o meio da quadra. A partir daí o refeitório fica sem ele, e ele
**treina no meio da quadra**: corre até uma ponta, dobra na cintura, pega a
bola que espera no chão, sobe com ela no peito, pula e arremessa no alto do
pulo (sempre entra — é o presidente); vira de costas e atravessa a quadra
inteira até a outra cesta, e volta. Corre a 6,2 (a dupla anda a 4,4), "para
mostrar que é o presidente por um bom motivo". São **duas bolas**, uma por
ponta: a arremessada cai pela rede, quica e rola de volta para o lugar de
onde ele a pegou. A raia dele fica 1,6 à frente da linha das cestas (as marcas
do lance livre são da dupla, e atrás dela a tabela da direita o tapava); se a dupla para na frente, ele espera, e se
ela não sai, vira e vai para a outra cesta. Na conversa ele termina o
arremesso, para, e na primeira vez conta do treino; depois volta de onde
parou. **As coelhinhas** cedem o meio da quadra e ensaiam na **lateral**,
fora da quadra, na faixa da frente (em fila no `x`, de frente para a
câmera). Teste: `scripts/treino.mjs`.

---

## 17. A Valentina — a flamingo do marketing (CONSTRUÍDA)

Pedido do Renan: uma personagem nova para a escola, **bem vaidosa, bem
vaidosa mesmo, como uma boss girl** — julga a roupa dos outros, "porém ela
não é má: mesmo julgando, ela tenta dar um jeito de elogiar as pessoas".
Escolhida com ele: **flamingo**, nome **Valentina**, **italiana, de Milão**.
Ela é do time dos Gatitos e **trabalha no marketing** deles, e **faz a aula
de português junto com a dupla**. Como nenhum dos dois fala italiano, só
**algumas expressões** (ciao, allora, mamma mia, perfetto, andiamo, brava,
cara mia) — o teste conta: de duas a quatro falas na apresentação.

**O modelo** (`entities/bichos/Valentina.ts`): **não** é o molde em pé das
coelhinhas e do Flynn — a primeira versão era, e o Renan reprovou ("ela não
ficou parecendo um flamingo, ficou bem feia"). É um **flamingo de verdade**,
fofo: o corpo em **ovo deitado** com a frente um tico mais alta; o
**pescoço comprido em S** (uma malha só, um tubo que afina refeito a cada
quadro pelos ângulos de quatro gomos — curva, estica e abaixa sem emenda); a
cabeça pequena (1,22× a de verdade, que é ela que segura o fofo) com o
**bico grosso dobrado para baixo, claro com a ponta preta**; as **asas
dobradas** coral nos flancos com as primárias pretas por cima da cauda; e as
**pernas compridas** com o "joelho" que dobra para trás. Parada um tempinho,
ela fica **num pé só** (o "Z": a coxa para a frente e a canela dobrada rente
a ela, o pé escondido debaixo do tutu). O vaidoso: o olho colado na cara
com **delineado gatinho** e cílios, o blush, os **óculos de sol** empurrados
para o alto da cabeça e os **brincos de pérola**. Cresce 1,15 no fim: o alto
da cabeça chega perto do da dupla — modelo é alta.

**A roupa é FICHA** (`world/looksDaValentina.ts`, o pedido: "um modelo no
qual seja fácil criar novas roupas, bem detalhadas e bonitas"): um look é
uma ficha com uma função por vaga (`tronco`, `saia`, `pescoco`, `cabeca`,
`asa`, `pe`), cada uma recebendo as medidas e devolvendo a peça; o corpo
pendura cada uma no pai certo, junta os pedaços (`fundir`), liga a sombra,
balança o que pedir (`userData.balanca`) e esconde o pé de flamingo quando
há sapato. `valentina.vestir(look)` troca na hora. O kit tem a casca do ovo
(`Ovo`: o ponto e a normal em qualquer direção, o peito, a volta numa
altura, a geometria com decote em V e cortada atrás), a fita e o cordão
colados no peito (lapela, vivo), o anel e os arcos elípticos (barra, cós) e
o `colarComCima` (estampa em superfície deitada). **O look de sempre, "Gatitos
chique"**: o **blazer azul cortado em bolero** (veste o peito e os ombros e
para no meio das costas — de blazer inteiro, de cima, ela virava um feijão
azul) com o decote em V e a blusa branca, a lapela marinho com o vivo
amarelo, o abotoamento duplo dourado, o broche dos Gatitos e o lencinho no
bolso; o **tutu plissado** marinho com as duas listras amarelas; o **lenço de
seda** amarelo de bolinha e patinha amarrado no pescoço, com as pontas
balançando; o punho do blazer nas asas e a **bolsinha** amarela e azul na
asa esquerda; e o **scarpin** marinho de laço amarelo. O dourado das joias é
o único toque fora das cores do time.

**O posto** (`scenes/escolaMarketing.ts`): o canto da frente à direita do
saguão, perto da entrada, com o **banner de marketing dos Gatitos**
(`bannerDosGatitos`, `world/furniture.ts`: o roll-up com o emblema, o slogan
"aprender com estilo" e a assinatura dela). Ela desfila devagar ali e faz
pose em cada canto, e é sólida para a dupla.

**A conversa**: ela **repara na roupa de verdade** (`juizoDaRoupa`, pelo
`g.wearables` dos dois): o uniforme dos Gatitos nos dois, só num, os dois
combinando, roupa demais, nada, ou a peça mais ousada pelo nome — a crítica
primeiro e o elogio no fim, sempre. Na primeira vez, a apresentação (Milão,
o marketing, o banner que o Gatito não deixou ter glitter, e que vai fazer a
aula com eles) e a memória **"A diva do marketing"**; depois, o juízo da
roupa e uma conversa por vez. Os gestos: **examinar** (o pescoço desce e a
cabeça varre a roupa, o olho apertado), **posar** (o pescoço alto, a asa
aberta em leque, num pé só) e **encantar-se** (as asas batendo, o olho
fechado). **As falas são rascunho meu**, no jeito que o Renan descreveu.

**A aula**: do Módulo 3 em diante ela é da turma, junto da dupla e das
coelhinhas (pedido do Renan: "quero que ela participe das aulas junto de nós
e as coelhinhas") — sentada na carteira da segunda fila, atrás do Renan (as
pernas dobradas debaixo do corpo, como flamingo deitado), com uma fala na
carteira, e ela FALA NAS LIÇÕES: na abertura e no encerramento de cada aula
(13 a 18) e numa fala da cena de cada uma, no assunto da lição (o lenço que
é MEU na 13, o granulado dourado do brigadeiro na 14, o internetês no grupo
da turma na 17, a pedrinha "mais elegante" na 18). No livro ela tem o
retrato dela (`world/retratoDoElenco.ts`, o crânio aproximado — o pescoço
comprido deixava a cabeça pequena no círculo).
**A aula 13 só é chamada depois de conhecê-la**: sem isso, a coelhinha do
ginásio manda ir ao saguão. Com a aula chamada, o saguão fica sem ela. No
Halloween (as fases em que a escola está vazia) ela some junto com os
outros. Teste: `scripts/valentina.mjs` (`SO=modelo|look|passeio|conversa|aula`).

**Peso**: com a roupa, ela desenha 67 vezes por quadro (com a sombra) e
31 mil triângulos; sem juntar (`?semFundir`), 150.

## 18. A Tia Liz — a ursa da cantina (CONSTRUÍDA)

O pedido do Renan: uma **tia da cantina**, chamada **Liz** — uma referência à
mãe do Ari, a Lizbeth (ele mandou uma foto dela). "Uma ursa fofa, mas faça de
forma fofa para ela não achar ofensivo; ela pode ser rígida às vezes, mas no
fim das contas é carinhosa com os alunos." **Venezuelana**, com vibe
acolhedora de mãe. E a comida é a que a mãe fazia para o Ari, com as fotos:
**sopita, pasta com almôndegas, fororo, pabellón e torta tres leches**.
Dentro do jogo a homenagem **não é dita** (o Renan não respondeu se é
surpresa): ela é só a Tia Liz.

**O modelo** (`entities/bichos/TiaLiz.ts`): ursinha em pé, cabeça grande,
orelhas redondas saindo do cabelo, focinho claro, nariz de chocolate,
bochecha rosada, cílios e o **sorrisão de boca aberta** da foto. Da foto
também: os **cachos loiro-dourados** com a raiz escura (uma calota de raiz,
~250 cachinhos facetados por cima, a franja tapando a borda e as molinhas em
espiral de verdade caindo até o ombro), as **trancinhas rentes** do lado
esquerdo de quem olha terminando numa trança, a **blusa verde-oliva** de
manguinha bufante, gola padre e o **recorte em gota** com o botãozinho, o
**colar da Torre Eiffel** dourada (o arco é furo de verdade), o **anel**, o
**relógio** e as **unhas lilás**. Da cantina: o **avental** creme com a
barra nas três cores da bandeira da Venezuela e um coração no bolso, a
calça jeans e o tamanco lilás. Altura 1,70 (adulta, sem passar da dupla).
Gestos: **mexer a panela** (o jeito dela parada, a concha em pé dentro do
caldeirão), **servir**, **mãos na cintura** (a tia brava: a sobrancelha
franze e a boca aperta) e **acenar**.

**A cantina** (`scenes/escolaCantina.ts`, peças em
`world/cantinaDaTiaLiz.ts`): a **Lanchonete dos Gatitos** — pedido do Renan,
"igual às cantinas de escolas americanas": a cozinha é um cômodo próprio no
fundo do refeitório (2 m de fundo), e ela serve por uma **janela larga** na
parede da frente (`janelaDaCantina`): azulejo de florzinha azul embaixo,
moldura de inox, o **parapeito** de inox por onde sai a bandeja, o **trilho
de bandeja** na frente e a placa "Lanchonete dos Gatitos" na verga. A
janela vai até 2,85 porque a câmera olha de cima: quem está atrás da parede
aparece mais alto no vão (com 2,55 a placa cortava os cachos), e nada fica
pendurado na frente dela (um toldinho listrado tapava o rosto inteiro). Lá
dentro, o balcão encostado na janela com as cubas abertas (arroz, feijão
preto, carne desfiada, tajadas, pasta com almôndegas), o caldeirão da sopita
embutido (o vapor some quando ela conversa), a panelinha de fororo com as
canecas, o refratário da tres leches cortado em quadrados; e o fogão, a
geladeira, as prateleiras de potes e o quadro "Cardápio da Tia Liz" no
fundo, alto, aparecendo por cima da parede. **Ela ama o que faz**: cantarola
mexendo a panela, e fala da cozinha como quem fala de casa. O colisor fecha
a cozinha inteira.

**A conversa**: na primeira, a apresentação (pergunta se lavaram as mãos
antes do oi) e a memória **"A tia da cantina"**; depois, um assunto por vez
(o Flynn e os três pratos, o Gatito de oculinhos, "buen provecho", a
Valentina e a almôndega escondida — só depois de conhecê-la…). Sempre o
**cardápio** no fim: ela serve o prato (as duas bandejas no parapeito), a tela
escurece e a dupla aparece sentada na mesa mais perto, lado a lado no banco
do fundo (de frente para a câmera), cada um com a sua
bandeja (prato, guardanapo e suco); a comida **encolhe a cada garfada** e
eles comentam. A tres leches antes do almoço leva bronca — e sai do mesmo
jeito. **Provar os cinco** dá a memória **"Comida de casa"**. As falas são
rascunho meu, no jeito que o Renan descreveu; espanhol só o de casa (épale,
mi amor, mijo, ¡eso!, caraotas, tajada, jojoto, auyama).

**A cozinha viva** (pedido do Renan: "enquanto ela está na cozinha, que
fique alternando entre andar pela cozinha, cozinhar no fogão e cortar
legumes numa tabuazinha; e cada prato pedido com uma animação específica,
bem detalhada; e quando for atender a gente, que acene"). O corpo de baile
mora em `scenes/cozinhaDaLiz.ts`, e as peças em `world/cozinhaDaTiaLiz.ts`:

- **A fila da cozinha**, da parede da esquerda para a direita: o **fogão
  dela** (esmalte creme de quatro bocas, girado: os botões para ela, as
  chamas acendendo de verdade), o **passe** (a ponta livre do balcão, com a
  pilha de pratos e os potinhos de queijo, manjericão e tostadinho), as
  cubas na ordem do serviço (pasta, arroz, feijão, carne), o caldeirão da
  sopita no meio (onde ela atende), as tajadas, e a **bancada de preparo**
  (tampo de madeira, a tábua de corte, o refratário da tres leches, a
  jarrinha, o polvilhador e os morangos). A janela foi para 7,8 m de vão: a
  câmera olha em diagonal, e quem está a 1,2 m atrás da parede aparece 1,2 m
  mais à direita — a fila cabe inteira no que a janela mostra.
- **A rotina**, sem parar: o **fogão** (acende a boca, segura a frigideira
  do refogado, sacode — o refogado pula e o óleo espirra — e mexe com a
  espátula; ou dá voltas no fororo da panelinha com a colher de pau), o
  **passeio** (espiar o refeitório pela janela, o cardápio, a geladeira, as
  panelas da prateleira), a **tábua** (segura o legume, pica rodela por
  rodela com a faca, varre para a tigela, e o próximo é o pimentão) e o
  **caldeirão** (mexer a sopita cantarolando). O som da cozinha só toca com
  a dupla perto da janela.
- **Atender**: ela larga o que estava fazendo (cada utensílio volta para a
  casa dele), vem ligeira até a janela do caldeirão e **acena** antes da
  primeira fala.
- **Os cinco preparos** (dois pratos de cada vez, o segundo mais ligeiro;
  ela diz as falas do prato cozinhando, e cada prato pronto desliza pela
  janela até a bandeja que espera no parapeito):
  - **sopita**: a tigela da pilha; a concha mergulha, dá a volta e sobe;
    por cima da tigela ela inclina e o caldo cai num fio (duas conchadas, o
    caldo subindo); a pitada de coentro e a colher;
  - **pasta**: o prato no passe; o pegador torce o espaguete na cuba e deita
    o ninho; no fogo, a frigideira do molho, sacudida (as almôndegas pulam);
    ela leva a frigideira até o prato e põe almôndega por almôndega e o
    molho; a pitada de queijo e a folha de manjericão;
  - **pabellón**: as tajadas viram uma por uma na frigideira (sobem, dão
    meia volta no ar e caem douradas) e vão para o prato; depois a linha: a
    forminha enche de arroz e vira no prato (o domo), a colher do feijão, o
    pegador da carne desfiada;
  - **fororo**: a caneca no passe; a colher de pau no creme, o vapor; ela
    levanta a panelinha pelo cabo e despeja num fio grosso; a pitada de
    tostadinho e o polvilhador de canela sacudindo;
  - **tres leches**: a espátula risca o quadrado do canto do refratário,
    entra por baixo e levanta o pedaço; a jarrinha dá a volta derramando os
    três leites; três morangos do potinho; a canela.

**O que ficou para depois na cozinha** (a escolha é do Renan):
- em alguns passos o cabeção dela, visto de cima, tapa o que está nas patas
  (o prato já anda do lado e só vem para a frente para receber a comida);
- no fororo, a panelinha passa perto do focinho dela na hora de despejar;
- cada pedido leva uns 30 a 40 s de cena (dois pratos, o segundo 1,7× mais
  ligeiro): dá para encurtar o segundo prato se ficar comprido;
- ideia em aberto: ela reagir a quem passa perto da janela enquanto trabalha.

No Halloween (a escola vazia) ela some junto com os outros, e a cozinha
para quieta. Teste: `scripts/tiaLiz.mjs`
(`SO=modelo|posto|pratos|conversa|cozinha|preparos`).
