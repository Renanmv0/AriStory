---
name: aristory-prop
description: Adicionar uma peça nova ao kit de cenário do AriStory — árvore, banco, poste, móvel, veículo, brinquedo. Use quando faltar um objeto para montar uma cena, ou quando pedirem "cria um X" (bicicleta, churrasqueira, pedalinho, guarda-sol…).
---

# Criar uma peça nova para o kit

> **Junto desta skill, carregue as `threejs-*` da tabela "REGRA DE TODA
> TAREFA" do `CLAUDE.md`** (`geometry`, `textures`, e `lighting` se a peça acende). Elas são a técnica; esta é a regra do
> jogo. Peça feita só de caixa lisa é o jeito antigo.
>
> E bonito **e leve**: na cena, passe a peça por `fundir()` (`world/fundir.ts`)
> depois do acabamento — `w.add(fundir(acabar(w.place(peca(), …), …)))` — e
> use `InstancedMesh` no que se repete. Sem perder nenhum detalhe. Ver
> "Qualidade é bonito E leve" no `CLAUDE.md`.
>
> Para a `fundir` saber o que NÃO juntar: dê NOME ao grupo que se mexe
> (`dobradica`, `tambor`) e à malha que a cena procura ou troca (`tela`,
> `cupula`), e ponha em `userData` o que um teste mede (`livro`). Malha
> transparente e decalque ficam de fora sozinhos.

Duas caixas de peças:

- `src/world/props.ts` — externo: natureza, parque, rua, praia.
- `src/world/furniture.ts` — interno: móveis, eletrodomésticos, decoração.

Peça grande e animada ganha arquivo próprio (ver `src/world/ferrisWheel.ts`).

## Contrato

Toda peça é uma função que devolve um `THREE.Group` com **a base em `y = 0`**,
**olhando para `+Z`**, centrada em `x = 0, z = 0`. Quem posiciona é a cena, com
`w.place()`. A função nunca adiciona nada ao mundo e nunca cria colisor.

```ts
export function guardaSol(cor: number = P.fabricRed): THREE.Group {
  const g = new THREE.Group();

  const haste = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 2.2, 8), toon(P.wood));
  haste.position.y = 1.1;
  g.add(haste);

  const lona = new THREE.Mesh(new THREE.ConeGeometry(1.4, 0.5, 12), toon(cor));
  lona.position.y = 2.2;
  g.add(lona);

  return g;
}
```

## Regras

1. **`toon(cor)` e `flat(cor)`** de `src/core/materials.ts`. Materiais são
   cacheados por cor — criar material solto estoura a memória e quebra o estilo.
2. **Cores da paleta** (`src/palette.ts`). Falta uma? Adicione lá, com nome.
3. **Parâmetro de cor com anotação explícita**: `cor: number = P.wood`. Sem o
   `: number` o TypeScript infere o literal da paleta e a função só aceita
   aquela cor exata.
4. **Poucos polígonos.** `SphereGeometry(r, 10, 8)`, `CylinderGeometry(…, 8)`,
   `IcosahedronGeometry(r, 1)`. O jogo roda em celular.
5. **Estilo fofo**: cantos arredondados (cápsula e esfera antes de caixa),
   proporções exageradas, poucos detalhes e bem legíveis de longe.
6. **Nada de arquivo externo** — o repositório é 100% procedural. A única
   textura permitida é a desenhada em tempo de execução num `<canvas>`, como
   em `textSign()`: continua sendo código, nenhum `.png` entra no repositório.
   **Mas placa de poste com o nome do lugar NÃO entra**: o Renan tirou todas
   ("Pista de gelo", "Frisbee!", "Clube!", "Piscina", e antes a "Sucos") por
   redundantes — o lugar bem feito já diz o que é. Texto legível mora na peça
   (o letreiro do quiosque, o painel do ônibus); placa só quando ela mesma é a
   graça (a "Proibido nadar" do lago, que tem conversa).
7. Escala: uma pessoa tem 1,75 unidade. Banco 0,48 de assento, porta 2,1 de altura.

## Peça com balcão

Quiosque, banca, bar: a câmera olha de cima em 34°, então **toldo ou telhado
avançado passa na frente do que está no balcão e esconde tudo**. A regra que
funcionou no `kiosk()`: o toldo para *antes* da metade da frente do balcão, e a
vitrine (as cubas de sorvete, as jarras de suco) fica na borda da frente, do
lado de fora da sombra do toldo. Depois de mexer, confira com
`node scripts/quiosque.mjs /tmp/q`.

Vidro fechado por cima de comida é armadilha: some no toon shading e ainda
tapa o que está dentro. Cuba aberta lê muito melhor de longe.

## Z-fighting: nunca encoste face com face

Duas superfícies opacas no MESMO plano, com área em comum, brigam pelo mesmo
pixel: a GPU não tem como desempatar e a peça serrilha e pisca conforme a
câmera gira. É o defeito visual mais comum do kit, e ele **não aparece de
longe** — só com a câmera colada.

O par perigoso é o que aponta para o MESMO lado (as duas faces `min`, ou as
duas `max`). Face contra face oposta — uma caixa terminando onde a outra
começa — é empilhamento normal e não serrilha.

A correção é sempre a mesma família: **sobrepor de leve em vez de encostar.**

- peça de dentro (detalhe, letreiro, listra): avance ou recue 1–2 cm da face
  que ela decora;
- peça em cima (laje, tampo): desça um pouco para dentro do que ela cobre;
- peças com a mesma dimensão (moldura e parede, degrau e apoio): dê 4–5 cm de
  diferença, para fora ou para dentro, em vez de casar o número.

Já mordeu em: livros na estante, listras do quadro de preços do quiosque,
moldura de madeira contra a parede do quiosque, laje contra o topo da parede,
degrau contra apoio na arquibancada, e fundo contra laterais da estante.

**`node scripts/zfighting.mjs` acha isso sozinho.** Ele mede as caixas de cada
peça etiquetada (`g.userData.peca = 'nome'`) em espaço local e lista os pares
coplanares com a área compartilhada. Etiquete a peça nova e rode: é mais
barato que caçar na foto.

Decalque de chão é o caso em que coplanar é o mecanismo, e não o bug — ali o
`polygonOffset` do `WorldBuilder` resolve, e o detector ignora quem o tem.

## Peça amassada (pedra, terreno)

Geometria de sólido do three (`DodecahedronGeometry` e companhia) **não é
indexada**: cada triângulo tem os próprios vértices. Amassar vértice por
**índice** rasga os cantos que deviam ser compartilhados e a pedra vira caco de
vidro. Sorteie o ruído pela **posição** arredondada — assim o mesmo canto recebe
o mesmo empurrão em todos os triângulos que o usam. É o que `rock()` faz.

## Peça animada

Devolva uma classe com `group` e `update(dt)`, como a `FerrisWheel`. A cena
chama `w.onUpdate((dt) => peca.update(dt))`.

## Peça que MUDA com o jogo: receita, e não peça

Quando a mesma coisa precisa existir em várias versões que o jogador destranca
jogando, ela sai de `props.ts` e ganha **arquivo próprio**, com uma função que
recebe um `estilo` e devolve aquela versão. Hoje é o caso de um só, e ele é o
modelo a copiar: `src/world/regador.ts`.

O regador é a arma do minigame do jardim, e cada carta que melhora ele **mexe
na peça da mão** — o bico estica de verdade, o crivo alarga, o corpo engorda,
a mangueira aparece enrolada. Nada de ícone de buff no canto da tela: neste
projeto todo modelo é geometria procedural, então o upgrade aparece no objeto.

As regras que valeram ali, e que valem para a próxima:

- **Números contínuos para o que repete, booleano para o que é único.** Cartas
  comuns repetem (pegar "Bico mais longo" três vezes tem que esticar três
  vezes), então elas são `0 a 1`; carta única é `true/false`.
- **Estágios visíveis**, e a cor é o que os separa de longe. Mude a FERRAGEM
  antes do corpo: trocar só o corpo faz os estágios parecerem objetos
  diferentes, e trocar só a ferragem não dá salto no último.
- **`props.ts` continua exportando o atalho** (`regador()` devolve o de
  fábrica), para quem só quer a peça largada num canto não precisar saber que
  existe uma receita.
- **O teste monta as versões lado a lado e mede**, porque é fácil escrever uma
  carta que não muda nada e impossível notar isso olhando uma foto só. Ver
  `scripts/regador.mjs`.

## Pano que dobra (edredom) e tapete com franja

Tecido não é caixa sobre caixa. O `edredom()` (`furniture.ts`) é uma folha
plana medida em metros que é DOBRADA em volta do colchão: o que passa da
largura faz um quarto de volta na quina e cai reto, e o UV é o comprimento do
pano — o matelassê segue a dobra sem esticar. Nas quinas do pé a dobra maior
manda e a menor só puxa um pouco (somadas inteiras, a ponta furava o chão).

O `tapete()` é uma forma de canto arredondado extrudada, com o desenho inteiro
pintado em canvas na proporção dele (borda e losango só existem uma vez,
então nada de azulejo), e a franja é um `InstancedMesh`: ~100 fiozinhos numa
malha só, cada um com giro e comprimento sorteados. O `rug()` antigo continua
para quem só quer mancha de cor.

A cama (`bed()`) manteve as alturas da antiga de propósito: a cena de deitar
do quarto conta com o topo do edredom perto de 0,68.

## Móvel oco, vaso torneado e folha instanciada (o quarto do Ari)

- **Armário que abre tem que ser OCO** (`armario()`): laterais, fundo, rodapé,
  cornija e prateleiras, e não um bloco — porta entreaberta num bloco mostra a
  própria madeira. Pela fresta aparecem o varão, as roupas nos cabides e a
  roupa dobrada. Moldura de porta: as réguas em pé ficam ENTRE as deitadas e
  são mais grossas, senão as faces da frente coincidem nas quinas.
- **Vaso é `LatheGeometry`**: meia dúzia de pontos de perfil (pé, barriga,
  borda virada) girados no eixo (`plantaDeEspada()`).
- **Folha é geometria própria** (`folhaDeEspada()`): a silhueta de lança
  dobrada em calha e curvada para fora, e as nove folhas são UM
  `InstancedMesh` com cor por instância (`setColorAt`, material
  `toon(0xffffff)`).
- **Estante com enfeite** (`estanteDeLivros()`): o contrato do `quarto.mjs`
  continua — carcaça como malha filha direta, livro num pivô com
  `userData.livro` —, e os enfeites moram num GRUPO, fora da conta.

`SO=armario,estante node scripts/zfighting.mjs` caça faces coplanares só
nessas peças (a lista inteira passa de cinco minutos).

## Os móveis da casa do Ari (`world/moveisDaCasa.ts`)

A sala e a cozinha têm peças PRÓPRIAS (`rackComTv`, `pia`, `armarioAereo`,
`geladeira`, `mesaDeJantar`, `cadeiraDeJantar`, `sofaFofo`, `mesinhaDeCentro`,
`abajurDePe`, `maquinaDeLavar`, `prateleiraDeParede`, `jiboiaEmVaso`), e não as
do `furniture.ts` reescritas: a escola usa as antigas (o Mania ganhou as
dele, em `world/moveisDoMania.ts`). O tamanho
por fora é o das antigas, para colisor e interação não mudarem. O que deixa
fofo: quina arredondada em tudo (`macia()`), pé palito, puxador, e um sinal de
gente morando (ímãs na geladeira, chaleira no fogão, almofada torta).

- **Pé que gira nasce com a origem na PONTA DE BAIXO** (`pePalito`: a
  geometria é transladada `alto/2` para cima). Com a origem no meio, o
  `pe.position.set(x, 0, z)` de quem usa enterrava metade do pé e a mesa, as
  cadeiras, a mesinha e o sofá flutuaram; e o giro de abrir o pé levantava a
  ponta do chão. Vale para toda perna, pé e haste que a peça posiciona e gira.
- A porta da rua (`portaDaRua`) segue o contrato da `interiorDoor` (folha na
  `dobradica`, centrada na linha da parede) e pede um vão de `largura + 0.2`.
- A TV tem a malha `tela`, e `telaDeTvLigada()` é o show desenhado em canvas.
- A máquina tem o grupo `tambor`, que a cena gira enquanto lava.
- A jiboia é um `InstancedMesh` de folhas de coração (`ShapeGeometry`
  dobrada): as de dentro sobem quase em pé, as de fora abrem, e um terço cai
  pela borda. Folha nascida na borda do vaso vira roseta rente à terra.
- `acabar()` agora decide o UV por triângulo em peça curva (tudo que não é
  `BoxGeometry`), então dá veio e tecido nas peças de quina macia também.

## Prédio de rua: a fachada da lojinha (`world/lojaDeRoupas.ts`)

A loja da Estella no Villa Lobos é o exemplo de PRÉDIO por fora (a casa do
Ari é o de móvel). O kit que nasceu com ela serve a qualquer fachada:

- **Parede é forma com furo**, e não caixa com desenho: `THREE.Shape` com
  `holes` (vitrine, porta com bandeira em arco, janela de arco), extrudada na
  espessura (`ExtrudeGeometry`). O vão ganha o "batente" de reboco por dentro
  de graça, e não há emenda de caixa na fachada. O caixilho mora DENTRO do vão
  e entra 1 cm no reboco (casado com o furo, as faces de dentro brigam).
- **Moldura com perfil** (`world/molduras.ts`): `contorno(perfil, hx, hz,
  vaos)` dá a volta no prédio com um perfil `[saída, y]` (plinto, rodapé,
  faixa entre andares, cornija com `cavetinho()`, capeamento da platibanda
  com saída negativa para descer por dentro). A quina sai em meia-esquadria
  sozinha, a normal segue a curva, e `vaos` corta a frente ou o fundo na porta.
- **Parede com textura** (`world/texturasDeFachada.ts`): `reboco()`,
  `rebocoComFrisos()` (o térreo) e `tijolinho()` (o rodapé — pinta o tijolo
  com `P.lojaTijolo` sobre branco, com o material creme: rejunte é claro, e
  multiplicar só escurece). O UV é `uvDeParede(geo, x, y, z)`
  (`world/acabamento.ts`): `v` SEMPRE na altura (o friso não fica em pé no
  montante estreito) e lido na posição da peça (o friso do montante continua
  na linha do da parede ao lado). `BoxGeometry` continua `BoxGeometry`.
- **Quadro por parede**: um grupo sem nome por face (`FRENTE`, `DIREITA`,
  `FUNDOS`, `ESQUERDA`) com a face de fora em `z = 0`. A janela é montada uma
  vez e serve às quatro; a `fundir()` atravessa grupo sem nome.
- **O que se repete é um lote** (`Lote`: flor, folha, lâmpada do letreiro,
  palheta de veneziana) — um `InstancedMesh` para o prédio inteiro, cor por
  cópia, a matriz levada do quadro da parede para o da peça.
- **O vidro do prédio é UMA malha** (juntado à mão: transparente não entra na
  `fundir()`), com `renderOrder` acima da luz pintada da vitrine — o vidro grava
  profundidade, e pintado antes ele apagaria a poça de luz atrás dele.
- **Toldo de lona**: gomos que embarrigam entre as varetas, aba recortada em
  meia-lua, e o mesmo avanço de 1,05 (a conta da câmera da Estella).
- O tamanho por fora e o plano da fachada são os de antes: colisor, porta,
  posto da Estella e `scripts/estella.mjs` continuam valendo.

`?semFundir` + uma caixa envolvente por malha (no quadro da peça) acha face
coplanar também em peça arredondada e extrudada — o `zfighting.mjs` só mede
`BoxGeometry`, e depois da `fundir()` sobram poucas.

## Prédio de telhado: o Mania de Churrasco por fora (`world/restauranteDoClube.ts`)

O restaurante do clube é o exemplo de prédio de TELHADO (a lojinha da Estella
é de platibanda). Usa o mesmo kit dela — `Lote`, `extrudar`, `retangulo`,
`moldeEmArco`, `moldeReto`, `quina`, `geoFlor` e `geoFolha` são exportados de
`lojaDeRoupas.ts` — e acrescenta:

- **A conta da fachada é 0,95 por metro, e não 0,67.** A câmera padrão vem
  pela DIAGONAL: para avançar 1 m em `z`, o raio anda √2 no chão, e cai
  `tan(34°) · √2 ≈ 0,95`. O 0,67 só vale com a câmera girada de frente. É a
  conta de tudo que avança da fachada (beiral, toldo, marquise): com a
  testeira do beiral em 4,82 e 62 cm para fora, a fachada some acima de
  ~4,25, e o letreiro mora abaixo disso; o toldo da janela (ponta em 3,0, 86
  cm para fora) tapa a janela acima de ~2,2; e o lampião da direita da porta,
  a 2,4, caía inteiro na sombra do toldo vizinho — desceu para 2,05.
- **Telha colonial em geometria** (`aguaDeTelhas`): cada água é uma malha de
  fiadas que sobem um pouco de cima para baixo e se sobrepõem, com o LÁBIO em
  pé fechando a boca entre uma fiada e a de baixo — é o lábio, na sombra do
  toon, que desenha a linha da fiada; a canaleta é um cosseno (cava nas
  pontas, onde a testeira cobre). A cumeeira é uma fila de troncos de cone que
  se engolem. ~14 mil triângulos as duas águas: a parte mais pesada do
  prédio, e a que mais mudou a cara dele.
- **Peça animada e fundida ao mesmo tempo**: a cabeça do exaustor eólico é um
  grupo com NOME (`eolico`, a `fundir()` junta as aletas lá dentro e ele
  continua girando) e a fumaça da chaminé é um `InstancedMesh` com
  `semSombra` e `frustumCulled = false` (as bolotas andam). A classe devolve
  `group` e `update(dt)`, e a cena faz `w.add(fundir(w.place(mania.group, …)))`.
- **Tijolo de churrascaria**: `tijolinho(lado, cor)` recebe o barro; o
  restaurante usa o `P.churrascoTijolo` da parede da grelha lá dentro, para
  o prédio e o salão serem a mesma casa.
- **Janelas vizinhas não se tocam**: peitoril e caixa de toldo param antes do
  meio do vão entre duas janelas. Passando disso, o peitoril de uma encostava
  no da outra, face com face (achado medindo a caixa envolvente de cada malha
  no quadro da parede — o `zfighting.mjs` não mede quadro girado).
- **A mesa da área externa** (`mesaDoRestaurante`) guarda as três medidas que
  a cena da mesa usa (`MESA_DO_RESTAURANTE`): tampo em 0,775 (o prato pousa em
  0,78), cadeira a 1,02 do centro e assento em 0,485 (a pose de sentado). A
  TOALHA XADREZ (`toalhaXadrez()`, a cor vem pintada na textura) são duas
  malhas — o tampo com o UV no chão, a saia com o UV desenrolado —, cai pouco
  do lado das cadeiras (senão engole o joelho de quem senta) e desce nas
  quatro pontas, nas diagonais. As cadeiras perdem a etiqueta dentro da mesa,
  para a `fundir()` juntar a madeira das quatro com a da mesa.
- **O porta-temperos é lote**: três frascos e três bicos, cor por cópia.

## A boutique da Estella por dentro (`world/moveisDaBoutique.ts`)

A segunda reforma da loja ("chique, mas confortável, bem organizada") é o
exemplo de INTERIOR de comércio. O que serve para a próxima loja:

- **A arara pendura o CATÁLOGO, e não cores soltas** (`world/roupasNaArara.ts`).
  `araraDaBoutique(fila)` recebe a fila de `world/itens.ts` e pendura as peças
  dela: a cor e o detalhe saem da ficha (`ItemDef.cor`/`corDetalhe`), e o tipo
  sai do `slot` (`tipoNaArara`: vestido é tronco com `pernasNuas`, regata é
  tronco com `bracosNus`…). Quem abre a arara de vestidos vê no painel os
  vestidos pendurados nela. O que não pendura (gorro, bota, pulseira, cartela)
  vai para duas prateleiras de carvalho entre os montantes. As peças da
  coleção nova têm silhueta por id (`TIPO_POR_ID`: saia, casaco, vestido
  longo, jardineira, sapatilha, bota alta…), e o mezanino vende também em
  dois móveis que mostram o que vendem do mesmo jeito: a VITRINE DE JOIAS
  (`vitrineDeJoias(largura, pecas)` — o colar, a tiara e o relógio sob o
  vidro) e a MESA DE CHAPÉUS (`mesaDeChapeus(pecas)`, redonda de dois andares:
  chapéus nas cabecinhas de mármore, bolsas no tampo, lenço em cima).
- **Roupa é silhueta estofada, em instância.** Cada peça é a forma dela
  (`Shape`) extrudada com bisel e as normais alisadas (`mergeVertices` sem UV);
  o detalhe (gola, punho, renda, cós) é uma segunda silhueta um fio mais
  GROSSA, que atravessa o pano. Doze camisas são um `InstancedMesh` (a classe
  `Vitrine`), e a arara anota em `userData.roupas` quantas peças mostra — é o
  que o `scripts/lojinha.mjs` conta.
- **Organizado é**: três tamanhos de cada peça (dois quando a fila passa de
  seis), em bloco de cor, todas no mesmo cabide de madeira, de lado; na
  premium, uma peça de cada, DE FRENTE (o gancho é giratório) — e de lado
  quando o arco tem mais de duas. E a plaquinha da seção em cima de cada arara —
  DUAS faces de costas uma para a outra: o plano `DoubleSide` mostra o verso
  espelhado.
- **Boiserie** (`boiserie(comprimento, altura)`): rodapé, friso e cornija com
  perfil (`frisoReto`, uma extrusão do perfil com a ponta em meia-esquadria
  nos cantos de dentro) e os quadros de moldura (o `contorno()` de pé). Branca
  na parede rosa-claro. `semQuadro` tira os quadros atrás de móvel alto.
- **Furo de arco extrudado** para o que tem vão: os provadores (a fachada é o
  contorno com as portas recortadas até o chão — porta que toca a borda é
  recorte no contorno, não `hole`) e a estante de nichos (aí é `hole`: o nicho
  não toca a borda). A parede do vão sai do próprio furo.
- **Canelado sem ripa**: a frente do balcão é uma forma com a borda em
  meias-luas, extrudada para cima — o toon desenha cada canelura.
- **Capitonê de verdade**: o pufe é torneado e cada botão afunda o tampo em
  volta dele (um sino nos vértices); o toon desenha a covinha.
- **A luz que se vê no salão claro**: o lustre doura o tapete com a `tintaDeLuz` (que multiplica) além da poça
  (que soma e quase some no rosa-claro), e cada móvel tem a SOMBRA DE CONTATO num lote por andar
  (`sombrasDeContato`, ver "Luz que se vê" na skill de cenário).
- **A escada rolante ANDA** (`world/escadaRolante.ts`, classe com `update`): os
  degraus são três `InstancedMesh` (piso, espelho, quina) reposicionados a
  cada quadro; no plano das pontas o espelho encolhe a zero e o degrau some
  debaixo da placa pente. O corrimão é UM tubo com a volta nas duas pontas. A
  esfera envolvente dos degraus é a do lance inteiro (eles andam).

## O Mania de Churrasco por dentro (`world/moveisDoMania.ts`)

A reforma da cozinha e do salão ("melhore todos os objetos, os móveis, a
iluminação — mantenha as funcionalidades") é o exemplo de RESTAURANTE por
dentro. Cada peça nova ocupa o lugar da antiga, com o mesmo tamanho por fora
e a MESMA etiqueta (`churrasqueira`, `fogao-industrial`, `pia-industrial`,
`bancada-inox`, `balcao-de-passagem`, `estante-de-bebidas`,
`placa-de-fachada`, `quadro-empregado-do-mes`) — o `mania.mjs`, o
`mesas.mjs`, o turno e os colisores da cena continuam valendo. As medidas
que a cena e o turno usam moram em comentário e constante:

- o BALCÃO tem o tampo em 1,15 (1,06 de corpo + 0,09 de granito), que é
  onde o prato pronto espera, a louça é largada e o osso do Walter fica;
- a MESA (`mesaDoSalao`, `MESA_DO_SALAO`) tem a toalha em 0,812 — entre a
  louça suja (pousa em 0,8) e o prato servido (0,82) —, as cadeiras em
  `x = ±0,55, z = ±0,95` com o assento em 0,50 (a pose de sentado), e o
  vasinho no grupo `floreira` com o atalho em `userData.floreira`.

O que deu a cara nova, e serve para o próximo restaurante:

- **Churrasqueira de alvenaria com NICHO EM ARCO**: a frente é uma forma com
  os dois furos (`arco` de `lojaDeRoupas.ts`) extrudada na profundidade do
  nicho, e o miolo de trás é uma caixa — o fundo do nicho é a face dele, com
  a fuligem por cima. A lenha é casca (cilindro aberto) e corte (disco na
  ponta) em dois lotes; a brasa é três lotes (apagada, acesa, viva), porque
  o `glow` é do material, e a cor por cópia não acende.
- **Inox escovado é textura** (`inoxEscovado`): faixa deitada larga e fraca,
  no lado mais comprido da chapa (o `uvEmMetros` acerta sozinho).
- **Cuba de verdade**: o tampo da pia é uma forma com os furos, deitada; a
  cuba é uma caixa ABERTA com a normal para dentro (`cubaAberta`), 3 mm por
  fora do furo — de cima se vê o fundo e o ralo.
- **Moldura e almofada** no balcão: montante mais grosso que a travessa, e
  a almofada é um retângulo extrudado com BISEL largo (o chanfro é o
  degrau de luz do toon).
- **Garrafa, tecla, pote, botão, comanda, tempero: tudo lote**, a cor por
  cópia. O rótulo é um cilindro dos mesmos gomos da garrafa, e por isso a
  garrafa NÃO gira (girada, ela fura o rótulo pelas arestas).
- **`torneado()` acerta o sentido do perfil sozinho** (pela área): o
  `LatheGeometry` só vira a face para fora com o perfil anti-horário, e
  escrito de cima para baixo a peça nasce do avesso. Foi assim que a cúpula
  do pendente saiu BRANCA (via-se o forro, e o teal de fora sumia). O forro
  pede `avesso = true`.
- **Toalha de mesa retangular** (`toalhaRetangular`): o contorno de quina
  redonda amostrado com o comprimento acumulado; a saia cai pouco no meio de
  cada lado e mais nas quatro pontas, com a dobra só embaixo. A ordem dos
  índices é a do pano redondo do clube — invertida, a toalha some (só
  sobravam os riscos das pontas) e o tampo de madeira aparece.
- **Quina de até 2 cm em um degrau só** (`macia`): 108 triângulos em vez de
  300 por caixa, e a mesma imagem. Cilindro cuja tampa encosta em outra
  coisa (pé de cadeira, travessa, barra de grelha) nasce sem tampa.
- **A porta de serviço fecha o resto do vão** (`portaDeServico`): o vão da
  parede tem 2,2 e a porta 1,1, e sobrava um buraco dos dois lados. Os dois
  panos e o alto de reboco moram na peça, sem colisor novo. A folha continua
  na `dobradica`.

### As melhorias do turno (mesmo arquivo)

As peças que a escala do Walter vende (§13.6 de `docs/MINIGAME-RESTAURANTE.md`)
seguem o princípio do regador: a melhoria é uma coisa que se VÊ. A cena monta
todas e mostra só as compradas (`mostrarMelhorias`), sem remontar a cena.

- **A bandeja na mão** (`bandejaDeGarcom`): a origem é a MÃO, o prato fica um
  dedo acima e um tico à frente. O que a dupla carrega pousa no grupo
  `carga`, nas vagas de `VAGAS_DA_BANDEJA`, a 0,46 do tamanho de mesa (o
  prato de mesa não cabe dois numa bandeja). Quem põe na mão é o motor do
  turno, por `g.segurarNaCena` — nada de item de mochila.
- **Coisa de mão no corpo chibi é maior que a de verdade**: o bloquinho de
  comandas do tamanho real virou um risquinho na cintura; com 1,7× ele lê.
- **Lousa de giz: linha CURTA.** `escreverAGiz` tira o tamanho da letra da
  altura da linha; "Aguarde aqui" numa linha estourou a lousa do cavalete.
  Mais linhas = letra menor.
- **Peça de chão nunca colada na mureta**: o cavalete nasceu no canto da
  direita e a mureta (do lado da câmera) engolia metade dele.
- **Coisa que toca anima por `InstancedMesh`**: as notas do rádio são um lote
  de quatro, refeito no `update` (a cena só chama enquanto ele está à vista).
- **Carrinho, tubo e borda**: o tubo que atravessa a bandeja para 3 mm
  abaixo do tampo (rente, as tampas brigam), e as bordas compridas param
  antes das curtas.
- **O peso**: 904 → ~500 desenhos por quadro na vista de longe, e os
  triângulos de ~35 mil para ~170–195 mil — a mesma régua da boutique
  (~170 mil). No Chromium sem placa as duas rodam igual (~2 q/s).

- **A plaquinha de funcionários do mês** (`plaquinhaDosFuncionarios`): a
  mesma família do quadro do Walter (moldura dourada de bisel, a arte em
  canvas sob o vidro), deitada e menor — o do patrão continua o maior da
  parede. Os rostinhos são pintados com a pele e o cabelo das fichas
  (`characters/cast.ts`), então mudar o Ari muda a plaquinha. Em cima do
  quadro ela ficava espremida no teto e a câmera cortava; embaixo do
  lampião, entre ele e o quadro, a luz dele cai nela.

As faces coplanares de peça arredondada não aparecem no `zfighting.mjs`
(ele mede só `BoxGeometry`). Aqui elas foram caçadas com a caixa envolvente
de cada malha no quadro da peça, com `?semFundir` — e eram as de sempre:
espelho de bancada com a ponta no plano da do tampo, o alto do batente no
plano do alto da verga, a pilastra da estante com o topo no da tábua de
cima, a ponta das tábuas do lambri na do rodapé.

## A barraca da clareira (`world/acampamento.ts`)

O acampamento atrás do lago do Villa Lobos (`docs/ACAMPAMENTO.md`) é o
molde de peça que se ENTRA sem virar cena nova:

- **Domo de geometria própria** (`cascaDoDomo`): planta de superelipse
  (`|x/a|⁴ + |z/b|⁴`, retângulo de quina redonda), perfil de quarto de elipse
  e o pano CEDENDO entre as varetas (`entreVaretas`) — é o que faz ler barraca
  e não meia bola. No polo os vértices coincidem: a normal deles é posta à
  mão para cima, senão o topo fica com um ponto preto.
- **A porta é furo de verdade**: o quadradinho cujo meio cai dentro do D
  não entra no índice; o sobreteto tem o furo 5 cm maior e a beira creme da
  barraca de dentro aparece em volta. A porta, a aba e os rolos são
  desenhados no plano e assentados na lona por `naFrente` (busca do ângulo).
- **O TETO SAI.** Tudo acima de 42 cm mora no grupo `teto`; a costura entre o
  laranja e o cinza passa exatamente ali, então o corte cai numa emenda que a
  barraca já tem. A cena esconde o grupo, deita os dois na âncora (a da cama
  do quarto) e olha de cima com `setCameraOmbro`: casinha de boneca.
- **A casca cresce, o recheio não.** A barraca é desenhada em metros de
  barraca de verdade e um grupo interno a cresce 10% (perto do corpo chibi
  ela parecia de criança); os colchões e a âncora são filhos da raiz e
  ficam do tamanho de quem deita.
- **Miudeza de cima da mesa se junta com a mesa**: tirando a etiqueta de
  peça do fogareiro, da panelinha e das canecas, a `fundir()` junta material
  por material com a mesinha (o alumínio, o esmalte).
- Samambaias de um lugar inteiro são UM lote (`samambaias([...])`).
- **Arbusto florido** (`arbustoFlorido(escala, semente, cores)`), ~1 m: sete
  bolotas amassadas pela POSIÇÃO em dois verdes (um domo, as de fora mais
  baixas), folhinhas em lote escapando do contorno e flores (`geoFlor`, de
  `lojaDeRoupas.ts`) deitadas na copa pela normal, com o miolo — os três em
  lote, as flores com a cor sorteada de `cores`. Nasceu no lugar das duas
  árvores que tapavam o sol nascendo da porta da barraca: onde a câmera de
  cena precisa olhar por cima, arbusto, e não árvore.
- **A porta FECHA** (`fecharPortaDaBarraca(raiz, k)`): o pano do sobreteto
  é a casca do domo dentro do D, em COLUNAS da direita (o lado do rolo) para
  a esquerda — fechar é mostrar colunas (`setDrawRange`), atrás do puxador
  que corre pelo contorno do D, com o zíper (um tubo) se desenhando junto. O
  pano é cortado no corte do teto, como a barraca, e fica 1,2% para fora da
  lona (a sobra não é coplanar).
- **A barraca ACENDE** (`acenderBarraca(raiz, acesa)`): a lona troca pelo
  mesmo pano com `glow` (os pares ficam em `userData.lonas`), o globo da
  lanterna acende, o halo e a poça quente lá dentro aparecem — a poça na
  altura de cima dos sacos de dormir, senão os colchões a escondem — e o
  leque de luz vaza pela porta enquanto ela está aberta. O **varal**
  (`acenderVaral(varal, k)`) acende lâmpada por lâmpada pela cor do halo de
  cada uma.
- **Muitas luzes num desenho** é o `brilhoEmLote` (`core/materials.ts`): um
  `InstancedMesh` de quadradinhos que o vertex shader vira para a câmera; o
  tamanho é a escala da cópia e a força é a cor dela (somada: preto é
  apagado). O `Sprite` não se instancia. Os halos do varal, os vaga-lumes e
  as estrelas (`world/noite.ts`) usam ele, sempre com `semSombra`.

## A etapa D da clareira: o fogareiro, o radinho e o pote

Três peças que SE MEXEM o tempo todo, e o molde de cada uma:

- **A cozinha do fogareiro** (`world/cozinhaDeAcampamento.ts`, a classe
  `CozinhaDoFogareiro`): a cena só chama `preparar(prato)` e `update(dt)`; a
  cozinha faz o prato inteiro no relógio dela. O que voa do caixote para a
  mesa e volta é um grupo com nome (fronteira da `fundir()`), registrado com
  a casa dele (pai, posição e giro) e devolvido EXATAMENTE para lá. A chama é
  o shader `ChamaDeGas` (`core/shaders.ts`: aditivo, a base presa e a ponta
  dançando, a fase de cada linguinha pela posição no mundo) e ABAFA com
  panela em cima — o cone encolhe e as linguinhas deitam para fora; alta, a
  ponta furava o budare. Sprite novo nasce VISÍVEL e do tamanho de um metro
  (a faísca do acendedor era um clarão branco em cima da mesa, de dia e de
  noite): esconda no construtor o que só aparece num momento. O coador de
  pano senta 3,4 cm ACIMA da boca da caneca (rente, só se via o arame). O
  que vai para a mão na canga (a arepa, o garfo) sai na escala da cozinha
  (`ESCALA_DA_COZINHA`), senão vira um pontinho.
- **O radinho de pilha** (`world/radinho.ts`, `Radinho`): ligar é uma
  COREOGRAFIA de promessas (o botão, o led, o mostrador piscando, a antena
  que levanta e estica gomo por gomo, a agulha que passa do ponto e volta —
  a curva de "voltar" é a `easeOutBack`), e cada `ligar`/`desligar` pega uma
  VEZ e para no meio se outro chegou depois (sem isso, o `ligar` velho
  acendia o led de volta). O led aceso e o apagado são DUAS malhas com nome
  (trocar material em malha juntada não pode); o mostrador aceso é luz
  pintada. Tocando, o corpo (`corpo`, com nome) pulsa no tempo da música
  (estica e achata: o volume se conserva) e as notinhas são UM lote (colcheia
  extrudada com bisel, cor por cópia, encolhendo até sumir).
- **O pote de vaga-lumes** (`world/poteDeVagaLumes.ts`): o vidro torneado
  transparente fica fora da `fundir()` sozinho; a tampa é um grupo com nome
  e dobradiça (`tampa`). Na mão, vai PELA ALÇA (um grupo em volta com o pote
  pendurado embaixo): segurado pelo fundo, a mão atravessava o vidro. Os
  soltos (`VagaLumesSoltos`) de TODOS os pontos são três lotes — os pontos,
  os halos (`brilhoEmLote`) e as poças de luz no chão (`luzNoChao` com cor
  por cópia).

## O lago do Villa Lobos (`world/lagoDoParque.ts`)

- **O trapiche** (`trapiche()`, constantes em `TRAPICHE`): tábua por tábua
  atravessada, com fresta, cada uma num de três tons e um tico mais comprida
  ou curta que a vizinha (a mão de quem pregou); as vigas entram 4 mm nas
  tábuas (encostar seria face coplanar); as estacas saem da água e as duas da
  ponta sobem como cabeço, uma com o rolo de corda; guarda-corpo só na metade
  de terra (a ponta é aberta, é de onde se senta); a boia salva-vidas com
  faixas que são arcos de toro um tico mais grossos que o anel. Veio pelo
  `acabar` e tudo pela `fundir()`: ~120 peças, meia dúzia de desenhos.
  `alturaNoTrapiche(lz)` é o relevo da rampinha (a cena passa para o
  `g.relevo`).
- **As ninféias** (`Ninfeias`, `coloniaDeNinfeias`): quatro lotes (folha,
  flor, miolo, botão). A folha tem a FENDA (disco com um gomo faltando) e a
  borda virada para cima, e o veio é canvas; rosa e branca são a MESMA flor
  com cor por cópia. Pétala de flor miúda é esfera 6×4 (a flor tem 23): 8×6
  dobrava os triângulos da cena sem ninguém ver diferença. Flor e botão não
  fazem sombra (`userData.semSombra`), a folha faz. Elas boiam, e
  `balancar(x, z)` sacode as de perto quando passa uma marola.
- **O taboal** (`taboal(tufos, vento)`): folha, haste e espiga em lote com o
  material do `Vento` (`core/shaders.ts`). A espiga já NASCE na altura da
  ponta da haste (em vez de ser filha dela) e divide a matriz da haste: as
  duas balançam juntas sem conta nenhuma.
- **Os seixos** (`seixosDaBeira`): um lote de icosaedro achatado com cor por
  cópia, na linha d'água; os de dentro d'água afundam até só a corcova
  aparecer. Sem sombra (5 cm não fazem sombra que se veja).
- **O tronco dos tigres-d'água** (`troncoDoLago`, `TRONCO`, `topoDoTronco`):
  deitado com o fundo abaixo da água (o chão do mundo esconde), corte claro
  com anéis 2 mm à frente da tampa, toco de galho e musgo.
- **As peças que voam**: `pedrinhaDeQuicar`, `moedinha`, `peixeQuePula`,
  `libelula` (do tamanho de verdade não se vê: a cena usa 2,4×).

## A passarela da beira do rio (`world/beiraDoRio.ts`)

A passarela de 33 m sobre a margem do rio do Villa Lobos, na família do trapiche do lago:

- **Medidas que a cena usa moram na peça** (`PASSARELA`: o `x`, as pontas, a largura, a altura do deque, o degrau,
  onde ficam as duas escadas e onde ficam os postes): o relevo (`alturaNaPassarela`), os colisores do guarda-corpo
  e as cordas do Natal leem dali.
- **Tábua por tábua** atravessada, com fresta e três tons, as vigas e as estacas; o degrau da terra é uma fileira
  de tábuas meia altura com calços; a escada tem três degraus e as duas longarinas.
- **Guarda-corpo de corda**: os postes só do lado da água, e a corda entre eles é uma CATENÁRIA (`TubeGeometry` por
  pontos que cedem no meio), aberta onde as escadas descem.
- **Lampião a cada três postes**: o ferro do banco, o vidro aceso (`toon` com `glow`), o halo e a poça pintados —
  luz de verdade nenhuma. E a boia salva-vidas.
- Tudo pelo `acabar` (veio) e pela `fundir()`: 135 caixas, zero pares coplanares (`SO=passarela-do-rio`).
- O que mora na linha d'água é lote: os seixos (`seixosDoRio`, semente própria — o sorteio do parque não anda), os
  tufos e as pedras (`rock`).

## A loja de patins do Villa Lobos (`world/lojaDePatins.ts`)

O segundo prédio de rua feito com o kit da lojinha da Estella, e o molde de
loja PEQUENA de um andar só (platibanda, sem telhado à vista):

- **As medidas que a cena usa moram na peça** (`LOJA_DE_PATINS`: o prédio,
  até onde vão a floreira e o degrau, e o balcão do aluguel). A cena monta os
  colisores e o ponto do "Alugar patins" lendo dali, e o
  `scripts/lojaDePatins.mjs` confere que todo vértice da loja na altura do
  corpo (25 cm a 1,9 m) cabe nos colisores — a primeira loja tinha os números
  copiados à mão, e dava para atravessar o balcão.
- **Porta que toca o rodapé é recorte no contorno da parede de cima**, e não
  furo: o tijolinho vai dos dois lados dela, e embaixo fica a soleira de pedra.
- **Toldo raso e alto** (0,95 por metro, a câmera da diagonal): a saia em
  meia-lua tem uma meia-lua por listra, e o `x` em metros é o `u` da lona e
  da saia — a listra continua de uma para a outra. O braço do toldo corre
  por baixo da lona: descendo da parede, ele pousava no vidro.
- **O que se vê pelo vidro está perto dele**: a câmera de cima enxerga só
  ~1,2 m para dentro da vitrine e ~0,5 m da janela do aluguel (o tablado, a
  parede de exposição e o escaninho moram aí). O fundo da loja fica vazio.
- **`patinsRetro()`** é o patins de vitrine (bota de cano alto com quina
  macia, biqueira, lingueta, cadarço cruzado, raia, placa, eixos, rodas com
  cubo e freio). O `patins()` do kit continua sendo o do pé da dupla. O
  gigante do telhado é o mesmo, a 4,1×, numa travessa de dois pés.
- A luz pintada lá dentro é do tamanho da loja: maior, a poça saía pela
  parede e acendia a calçada.

## O banco de praça (`world/bancoDePraca.ts`)

O banco do parque e do clube (`w.banco` usa ele por padrão; o reto antigo,
`bench()`, fica para o vestiário da escola, com `modelo: 'reto'`):

- **Ferro fundido é CURVA, não grossura**: cada barra da cabeceira é um
  `TubeGeometry` numa `CatmullRomCurve3` (`'centripetal'`): a perna da frente
  com a voluta no pé, a de trás que vira o encosto inclinado, o trilho do
  assento com a barriguinha, o reforço em arco e o braço que enrola na
  ponta. Seis gomos de volta bastam a esta câmera.
- **Três cabeceiras**: as duas das pontas com braço e uma no meio, sem.
- **As medidas do banco antigo ficam** (`BANCO_DE_PRACA`): o assento em
  0,53 (o `w.banco` desconta a altura do quadril dali), 1,9 de comprido (os
  dois sentam a ±0,46) e tudo dentro do colisor de 0,95 × 0,35 — o
  `scripts/banco.mjs` continua valendo sem mudar uma linha.
- **A ripa do encosto senta no FERRO, não no ar**: a lista do encosto guarda
  o `z` do miolo do tubo em cada altura, e a ripa vai 4 cm à frente (raio do
  tubo + meia ripa − o encaixe). Na primeira versão elas boiavam 3 cm à
  frente do ferro.
- A ripa da frente do assento é a "cascata" (mais baixa e girada para a
  frente): é por ali que a perna de quem senta dobra e balança.
- O `w.banco` passa a peça pela `fundir()`: o ferro, a madeira e o latão
  viram três malhas por banco.
- **O peso mora nos gomos do ferro** (80% do banco): trecho quase reto leva
  poucos gomos, e as volutas, que são as curvas que se veem, ficam com os
  delas; a cabeça do parafuso (1 cm) é um octaedro achatado; o reforço da
  cabeceira do meio, escondido debaixo do assento, não existe. 4,4 mil →
  3,1 mil triângulos por banco, com a mesma foto de perto.

## As árvores (`world/arvores.ts`)

O `tree(tipo, escala, semente)` de sempre chama `arvore()`. As quatro
espécies (redonda, florida, pinheiro, palmeira) são **uma malha e um
material cada** — o `toon(0xffffff, { corPorVertice: true })`, com a cor
pintada nos vértices:

- **o detalhe é FOLHA, não bola**: a copa é de sete tufos amassados (ruído
  pela posição, normal da esfera de antes de amassar) cobertos de folhinhas
  — losangos dobrados na nervura, espalhados pela espiral de Fibonacci, com
  a ponta levantando. São elas que recortam a borda da copa e pegam a luz
  uma a uma. Uma primeira versão só com tufos e um mosaico de cor por face
  (mais leve) ficou com cara de cristal, e o Renan pediu mais detalhe;
- **a cor por vértice faz o resto**: o degradê da copa (escura embaixo,
  clara em cima), o tom de cada folha (sorteado pelo número da face: os
  três cantos iguais), a folha nova mais clara, os anéis da palmeira;
- **florida**: metade das folhinhas vira florzinha de cinco pétalas com o
  miolo amarelo, e caem pétalas em volta do pé;
- **raiz é curta, grossa e afunda na terra** — fina e comprida por cima do
  chão, liava como espinho;
- **pinheiro**: cinco saias de nove pontas, a borda em estrela caída e a
  barriga funda escura (faceta é o estilo);
- **palmeira**: tubo curvo em degraus (cada anel um tico mais gordo ou mais
  magro, reescalado em volta do centro da curva), dez folhas de FOLÍOLOS
  pendendo dos dois lados da nervura (o pente é que lê "palmeira"), duas
  folhas secas penduradas, cocos redondos — material dos dois lados;
- o tamanho por fora é o das antigas: o ponto cego da câmera, a clareira e o
  sol nascendo da barraca foram medidos com elas.

Peso (as 93 árvores do parque): 467 malhas → 93; 28,8 mil → 80,8 mil
triângulos (redonda ~1 mil, florida ~1,2 mil, pinheiro ~0,4 mil, palmeira
~1 mil).

## O poste e a lixeira (`world/mobiliarioDoParque.ts`)

A família do banco de praça (ferro verde-garrafa, madeira com veio, um fio
de dourado). `lamp()` e `bin()` do `props.ts` chamam `poste()` e
`lixeira()`, então toda cena que já tinha poste e lixeira trocou junto.

- **Coluna canelada sem textura**: cilindro de 16 gomos com um sim, um não
  recolhido, SEM índice — cada face com a sua normal, e o toon pinta cada
  canelura de um tom.
- **A lanterna sextavada** é o vidro aceso (`toon` com `glow`, malha com nome
  `vidro-aceso`), e as quinas dele casam com as da bandeja e do telhadinho
  porque o `LatheGeometry` e o `CylinderGeometry` começam o giro no mesmo
  ângulo (6 gomos nos três).
- **LUZ DE VERDADE, com conta**: `LuzesDosPostes` são QUATRO `PointLight`
  para a cena inteira, que vão para os postes mais perto da dupla (a cena
  chama `update(dt, g.playerPosition())`). Número fixo de luzes: o shader é
  compilado uma vez e o peso não cresce com os postes. A força cai com a
  distância (some a 16 m), e a luz só troca de poste quando já apagou (ela
  estava longe) — nada de estalo. `noite` (0 a 1) é da cena: a clareira sobe
  ao anoitecer. Os postes longe brilham só com o vidro, o halo e a poça
  pintada. De dia, com força 5, a luz sumia no sol: ficou 11.
- **A lixeira**: ripas em roda com dois aros abertos por fora, o saco escuro
  dobrado na borda, o chapéu de chuva fechado embaixo (o lixo entra pelo
  vão dos três pezinhos) e a plaquinha de reciclagem em canvas (o material
  é um só, guardado no módulo).
- Tamanho dos antigos (poste com 0,25 de raio de pé, lixeira 0,27): os
  colisores das cenas continuam valendo.

## A sorveteria do Mano e a mobília da praça de gelo (`world/sorveteriaDoMano.ts`)

O quiosque do Mano no Villa Lobos virou um CHALEZINHO DE GELATERIA (era o
`kiosk()` com cubas em cima; o `kiosk()` ficou só para o bar de sucos do
clube). O molde de quiosque "com tema":

- **O tema mora no telhado**: duas águas de ESCAMAS DE CHOCOLATE (canvas
  `escamas()`, a ponta da escama apontando água abaixo) com a NEVE escorrendo
  por cima feito cobertura — uma casca de geometria própria por água, beira
  ondulada e dedos largos que descem (fino, o dedo virava dente de serra). A
  grossura cai em raiz na beira e a casca termina 6 mm DENTRO da telha: a
  beira é o cruzamento das duas, não uma faixa rente. A água do `−X` é a do
  `+X` GIRADA meia volta em torno do meio do telhado (espelhar viraria do
  avesso, e a `fundir()` não junta espelhada).
- **Empena para a praça**: o lambrequim recortado (meia-lua e furinho; o lado
  de lá é a forma refeita com `x` negativo — o `ExtrudeGeometry` acerta a
  volta sozinho), o cordão de luzinhas pendurado nele, a placa em ARCO
  (`formaDeArco`, a pintura com UV no retângulo) e a casquinha gigante
  (`casquinhaGigante()`, bola com a saia ondulada da colher).
- **A conta da empena**: lambrequim e luzinhas descem ~14 cm abaixo do
  telhado, e a placa tem que caber DENTRO disso (meia largura 0,6, topo 2,43).
  Mais larga, o lambrequim passava na frente dos ombros do arco.
- **Balcão de gelateria**: frente CANELADA (planta com a borda em meias-luas
  extrudada para cima), tampo de madeira avançando 32 cm, e a VITRINE DE
  GELATO na borda da frente — oito cubas abertas (uma chapa de inox com oito
  FUROS; o montinho de cada sabor nasce dentro do furo, 1 cm abaixo da chapa),
  cada sabor com o seu enfeite (fruta, raspa, semente, rodela) e a paletinha.
  Os sabores e a faixa dos nomes saem de `SABORES_DO_MANO`, a mesma lista da
  lousa da lateral.
- **O que a janela deixa ver é o que está a meio metro dela**: a câmera de
  34° pela janela só alcança o tampo de dentro perto do vidro — a máquina de
  sorvete expresso e a chapa de casquinha moram ali, e não no fundo.
- **As medidas de antes ficam** (`SORVETERIA_DO_MANO`): o deque de 2,8 × 1,9
  é o colisor, o tampo avança até 1,32, e o Mano continua do lado de FORA do
  balcão, sem nada acima nem à frente dele.
- **A mesinha** (`mesaDeSorveteria`): tampo de mármore com aro rosa, coluna de
  balaústre torneada, pé de três patas de tubo com voluta, guarda-sol de gomos
  que cedem entre as varetas — a beira corre RETA de vareta a vareta (a corda),
  que é onde a saia em meia-lua pendura, e o alto da saia acompanha a barriga
  da lona —, a taça de sundae (vidro torneado, chantilly de anéis) e o
  porta-guardanapo. As medidas da cena ficam: cadeiras a ±0,78, tampo em
  0,755, borda da lona em 2,25.
- **A cadeirinha de coração** (`cadeirinhaDeSorveteria`): o encosto é a curva
  do coração (`16 sen³t`, `13 cos t − 5 cos 2t − …`) num tubo fechado, com um
  coração menor dentro; quatro pernas de arame, o aro do meio com as
  voltinhas e a almofada torneada com covinha e botão. Assento em 0,44.
  Dentro da mesa ela entra SEM etiqueta (a `fundir()` junta o ferro das duas
  com o da mesa) e com `userData.cadeirinha`, que é o que o `gelo.mjs` conta.
- **O peso**: arame de 1 cm com cinco lados de volta, furinho de lambrequim
  sextavado, enfeite miúdo em esfera 6×4. O quiosque tem ~16,7 mil
  triângulos e a mesinha ~7,6 mil; na vista da praça inteira, 644 → 472
  desenhos por quadro (as peças agora passam pela `fundir()`) e 81 mil →
  114 mil triângulos.

## Os enfeites da praça de gelo (`world/pracaDeGelo.ts`)

O tufo de cristal, o poste de gelo, o boneco de neve e a borda do rinque da
praça do Mano, na família da sorveteria. O que serve para qualquer peça de gelo ou neve:

- **Gelo é LAPIDADO, não translúcido liso**: o `cristalino()`
  (`core/shaders.ts`) é o toon com cor POR VÉRTICE (a peça pinta o degradê —
  `degrade(geo, y0, y1)`: fundo azul embaixo, quase branco na ponta), um tico
  translúcido e com a BORDA ACESA (fresnel: a faceta que vira de lado para a
  câmera clareia). Com as faces chatas (`lapidar()`: sem índice, normal de
  face), cada faceta acende de um jeito — é isso que lê cristal. A geometria
  precisa do atributo `color` (sem ele o three lê preto).
- **Lasca de cristal** (`lasca()`): prisma de seis faces afinando, com a ponta
  de pirâmide fora do eixo e o anel de cima ondulado. O tufo junta a lasca
  alta do meio, quatro a seis abrindo para fora (`inclinar(a, ângulo)`) e as
  lasquinhas caídas numa malha só (transparente não entra na `fundir()`), em
  cima de um `montinho()` de neve amassada, com um brilho frio pintado
  (`pocaDeLuz`) em volta.
- **Poste de gelo**: coluna de ESTRELA TORCIDA (12 pontos por anel, girando
  1,3 volta de baixo a cima, sem índice — as facetas viram faixas em espiral),
  bloco de gelo no pé, lanterna sextavada (bandeja e telhadinho torneados de
  seis gomos, seis varetas, o miolo aceso, os pingentes e a lasca na ponta),
  colarinhos de neve, halo e poça pintados. Continua baixo (2,4) e com o pé
  dentro do colisor de 0,3.
- **Neve amassada**: o ruído vai pela POSIÇÃO e a cor pelos vértices — o pé
  de cada bola do boneco azulado (`P.neveFunda`), na sombra dela mesma —, e
  as bolas, o montinho e as bolinhas de reserva são UMA malha
  (`toon(0xffffff, { corPorVertice: true })`, o material das árvores).
- **Rosto em cima da bola**: `naBola(i, dx, dy)` devolve o ponto da
  superfície e a normal; pedrinha de carvão achatada deitada na normal, o
  brilho do olho, a bochecha (disco 4 mm para fora) e a cenoura torneada com
  os aneizinhos, apontada pela normal.
- **Braço de galho é TUBO EM CURVA**, com os dedinhos. Um braço que acena tem
  que subir QUASE EM PÉ: aberto para o lado ele apontava para a câmera (que
  fica do lado `+x` do boneco virado), e a subida sumia no escorço — lia como
  braço caído. A outra mão segura uma casquinha (`geoBolaDeSorvete` e
  `waffle` vêm da sorveteria).
- **O cachecol de tricô** (`trico()`, canvas: listras e ponto em V): a volta
  é um toro, e as pontas são tiras dobradas sobre a barriga (cada vértice
  posto na superfície da bola do meio) com o UV correndo no comprimento, e a
  franjinha. Tira já dobrada na geometria vira `BufferGeometry` (caixa
  deformada, o `zfighting.mjs` mede as duas pontas como a mesma caixa).
- **Para onde ele olha**: a cena vira o boneco para a BISSETRIZ entre a
  entrada da praça e a câmera — de frente para a porta, a câmera de sempre
  via a nuca.
- **A borda do rinque é UM banco de neve** (`bordaDeGelo(meiaX, meiaZ,
  raio, meiaPorta)`), e não nove tubos brancos: uma varredura em fatias de
  16 cm pelo contorno de quina redonda (`naVolta(hx, hz, r, s)` devolve o
  ponto e a normal para fora a uma distância `s` da frente, dando a volta),
  cada fatia um perfil de corcova ASSIMÉTRICA — o pico puxado para o lado
  do gelo, a encosta de fora mais comprida — com ruído na largura, na
  altura e uns caroços, afundada 3 cm no chão, e a cor pelos vértices
  (`neveFunda` embaixo, `neveFofa` no alto). A entrada é um vão de 3 m na
  frente, e as duas pontas crescem num montinho de portal (0,44 de alto)
  com um tufo de lascas em cima. As pedras de gelo encostadas (pares de
  lascas ou um bloco lapidado, a cada 1,3–2,5 m) e os dois tufos são UMA
  malha de `cristalino()`. A orientação das faces se acerta sozinha
  (soma do `normal.y`): fatia montada à mão erra o sentido fácil. Sem
  colisor — o `noGelo` da cena continua decidindo quem patina.
- **O peso**: boneco ~5,8 mil triângulos (bolinha de 10 cm com 12 gomos,
  pedrinha 7×5), poste ~1,7 mil, tufo ~0,4 mil, borda ~5,9 mil (duas
  malhas, no lugar de nove); todos pela `fundir()` na cena. Na vista da
  praça inteira, 472 → 441 desenhos e 113,9 mil → 122,2 mil triângulos
  com os enfeites, e 441 → 403 e 122,2 mil → 127,3 mil com a borda.

## O balcão de tingimento (`world/balcaoDeTingimento.ts`)

O cantinho do mezanino da boutique (no lugar da namoradeira e da mesinha)
virou o ATELIÊ DE TINTA da Estella — é ele que abre o ateliê de tingimento
(ver a skill de roupa). O molde de BANCADA DE OFÍCIO, que diz o que se faz
ali só de olhar:

- **a estante de pigmentos na parede**: duas prateleiras de potes em
  arco-íris com as cores da CARTELA de verdade (`TODAS_AS_TINTAS`, um a cada
  três), em quatro lotes (a tinta com cor por cópia, o pescoço de vidro, a
  tampa de latão, a etiqueta); o fundo é um painel perfurado em canvas com o
  UV repetido a cada 25 cm; em cima, carretéis (lote) e rolos de tecido;
- **o tampo conta a história**: carvalho em tábuas com o veio e os
  respingos, pingos e marcas de fundo de pote nas cores da cartela, tudo
  num canvas na proporção do tampo (caixa com o UV de 0 a 1 em cima);
- **o que se mexe tem nome e fica fora da `fundir()`**: a tinta da tina de
  cobre (`tinta-da-tina`, um disco com o redemoinho em canvas, gira) e as
  BANDEIROLAS de tecido tingido num cordão em catenária (um lote de 11, com a
  matriz refeita no `update` — uma brisa que passa de ponta a ponta);
- a cartela EM LEQUE na bancada são sete tiras (uma por família, pintadas
  com as cores dela) em pivôs no mesmo rebite, cada uma 4,5 mm acima da
  outra; o caderno de receitas aberto, a caneca de pincéis, os potinhos de
  amostra, a pilha de tecidos dobrados e o balde de zinco com a tinta
  escorrida no chão completam;
- gavetas de pigmento na frente (almofada com friso de latão, puxador em
  concha e a etiqueta da cor, em lote). As TRAVESSAS de dentro entram no
  fundo e param em profundidades diferentes — com a mesma medida, as pontas
  caíam no plano do fundo (`zfighting.mjs`, 14 pares);
- luz pintada: o filete aceso embaixo da estante e duas poças na bancada.

As medidas que a cena usa ficam em `BALCAO_DE_TINGIMENTO` (o colisor e o
balde). A cena chama `update` só com o mezanino à vista.

**Muita madeira do mesmo veio em tons diferentes** (chalé, ponte, deque, a roda da sorte): `fundir(juntarCores(peca))`
(`world/fundir.ts`) junta por MAPA, com a cor de cada tábua nos vértices, dentro das mesmas fronteiras da `fundir()`. Nos chalés
tirou um quarto dos desenhos por quadro, com a foto igual pixel a pixel.

**O peso, e as duas juntas que o devolveram sem mudar a imagem:**

- a cartela em leque nasceu com uma textura por tira e um material por
  FACE (~40 desenhos por quadro só ela). Virou UMA textura com as sete
  colunas e o UV de cada tira apontando para a sua (`uvSoNaTampa`: a tampa
  mostra a coluna, as outras faces um pixel liso do papel) — um material,
  uma malha na `fundir()`. O caderno, igual;
- as dezenas de miudezas de cor lisa (tecidos, potinhos, pincéis, tina,
  balde, latão) eram um desenho por cor: `juntarPorCor` (hoje em `world/fundir.ts`, para qualquer peça) as junta numa malha
  de `toon(branco, corPorVertice)` (o material das árvores — o toon
  multiplica a cor do material pela do vértice). Fica de fora o que tem
  textura, brilho, transparência, dois lados, lote ou nome. `?semFundir`
  desliga as duas (é assim que o `zfighting.mjs` mede);
- medido no canto do mezanino, de perto: 235 → 238 desenhos por quadro e
  56,8 → 73,0 mil triângulos (sem as juntas, eram 316 desenhos); com o
  mezanino inteiro, 288 → 286. A foto antes e depois da `juntarPorCor`
  difere só no que se mexe sozinho (bandeirolas, tinta da tina, respiração).

## A roda gigante e a bilheteria (`world/ferrisWheel.ts`, `world/bilheteriaDaRoda.ts`)

A reforma de outubro da área da roda do Villa Lobos ("mais detalhado e mais
bonito"), na família de parque de diversão: branco de treliça, vermelho de
circo (`P.rodaVermelho`) e dourado. As gôndolas são BRANCAS: o Renan pediu,
porque no parque de verdade elas são — uma primeira versão em cinco tons de
algodão-doce saiu.

- **O aro é treliça fundida à mão** (`juntar()` no arquivo: extrusão sem
  índice e cilindro com índice numa malha só): dois anéis por lado com o
  zigue-zague entre eles, os raios CRUZADOS (cada um sai do miolo adiantado ou
  atrasado — o desenho de roda de bicicleta), a coroa vermelha no meio dos
  raios e a roseta de pétalas com a cúpula dourada. São três malhas e um lote
  de luzinhas (`lampadas()`), todos no grupo `aro` — o nome que o
  `scripts/ride.mjs` procura para conferir que a estrutura INTEIRA vira vidro
  no passeio.
- **A gôndola PENDE do eixo** (`CAIDA`, 1,35): a âncora de cada cabine
  (`cabins[i]`) continua sendo o ponto do aro, e o corpo mora abaixo dele; o
  cubo subiu 30 cm para a de baixo passar acima da laje. O interior desce
  junto (`PISO` = piso da casca − `CAIDA`; a cena lê `FerrisWheel.PISO`).
- **32 gôndolas em QUATRO lotes** (corpo, acabamento, vidro e forquilha),
  com a matriz refeita no `layout()`: o corpo é branco; o acabamento (aros da janela,
  caixilho, coração na barriga, bolinhas douradas) tem a cor nos vértices. A
  cabine com gente perde a forquilha e o caixilho (matriz de escala zero): de
  dentro eles tapavam a vista. `frustumCulled = false`, porque elas andam.
- **Os cavaletes**: pernas que afinam até o mancal dourado, travessas e X
  entre elas, sapata vermelha no pé — os pés são os de antes (blocos de
  fundação, colisor de 7,2).
- **A base**: a laje é lateral aberta + disco com o PISO DE MOSAICO em raios
  (`pisoDeMosaico()`, canvas mapeado no `CircleGeometry`: o UV dele é o
  quadrado inteiro, então o desenho redondo cabe certinho); a casa de
  máquinas ganhou duas águas vermelhas, oitão e escotilha; a fila virou
  pedestais de latão com corda de veludo (`corda()`, uma curva que cede); o
  pórtico ganhou o arco de luzinhas com o coração dourado; a cerca, corrente
  de verdade (tubo) e bolinha dourada nos postes.
- **A bilheteria é uma casinha de circo oval**: saia de listras (canvas no
  `u` do cilindro), parede creme com frisos dourados, telhado cônico de lona
  em gomos (o mesmo canvas, no cone), lambrequim de meias-luas com cor por
  vértice, luzinhas na beira, bandeirinha, e a placa "BILHETES" de marquise
  EM PÉ NA BEIRA do telhado (na parede, debaixo do beiral, a câmera não via).
  O guichê é janela SALTADA: a moldura funda cobre a curva da parede, e o
  interior é PINTADO (lampião, rolo de bilhetes, cartaz de coração) sob o
  vidro. O tamanho por fora é o da cabine antiga (colisor 1,53 × 1,08) e o
  beiral da frente avança só 24 cm.
- **O peso** (vista da praça inteira): 1653 → 1538 desenhos; os triângulos
  subiram de 315 mil para 396 mil (a treliça e as gôndolas). A bilheteria de
  perto: 530 → 311 desenhos (ela passa pela `fundir()`).

## O ônibus escolar dos Gatitos (`world/onibusEscolarDosGatitos.ts`)

O molde de VEÍCULO PARADO caprichado sem pesar (o ônibus da cidade é o de veículo que anda):

- **A chapa é textura com UV por triângulo** (`uvDaChapa`): pela normal de cada face, a lateral e o teto correm em
  `z` (as emendas a cada 0,75 m caem entre as janelas e atravessam o teto na mesma linha) e a frente e a traseira só
  levam o degradê. O canvas é quase branco (o material amarelo multiplica): emenda, rebite e poeira são preto fraco,
  e o amarelo escurece sem mudar de tom.
- **Tudo o que é impresso num ATLAS só** (`materialDoAtlas`, `noAtlas` leva o UV 0–1 para a região): letreiro, placas,
  PARE, listras, pata e os VIDROS pintados (o céu refletido em cima, o encosto do banco embaixo, o risco de brilho). O
  letreiro e os números têm o fundo VAZADO (`alphaTest`), para a letra ficar direto na chapa; o resto do canvas nasce
  opaco, senão o mipmap come a beira das regiões de longe.
- **O que se pendura na curva assenta por ela** (`naCapa`): as curvas da frente e da traseira são as mesmas que
  desenham o perfil, e o para-brisa e as caixas das luzes de alerta são quadros com o `+Z` na normal (`lookAt`).
- **Caixa de roda na linha do chão**: o arco começa onde o círculo cruza o chão da forma; começando na altura do
  eixo, sobrava um dente de lataria em cada ponta.
- Rodas e o braço de travessia pintados nos vértices, o resto de cor lisa pela `juntarPorCor`: vista do lote 280 →
  268 desenhos com o ônibus novo. As faces coplanares (o `zfighting.mjs` não mede `quina()`) foram caçadas com a
  caixa de cada malha alinhada no quadro da peça, com `?semFundir`: o fundo do capô no plano do da carroceria, as
  quinas do contorno da porta de trás, e decalque a 1 mm da face (vai a 3–4 mm).

## A lavagem do ônibus (`world/lavagemDoOnibus.ts`)

O kit de ÁGUA que se mexe sem shader novo:

- **O jato**: uma curva (`QuadraticBezierCurve3`) da ponta da pistola até onde bate, o fio translúcido refeito a cada
  quadro por um `TubeGeometry` (só enquanto aparece), as gotas correndo por ela num lote (mais soltas longe do bico) e
  o RESPINGO onde bate, num lote de gotas com gravidade que esticam na direção em que caem (pingo, e não bolinha). A
  pressão abre e fecha devagar: ligando, a água despenca perto do bico e vai alcançando o alvo.
- **O arco-íris**: uma fita em arco com as seis cores da paleta (os vértices duplicados na emenda de cada faixa, para
  a borda ser viva), translúcida e de dois lados; ela ENTRA DESENHANDO pelo `drawRange` (os índices em ordem de arco).
- **A mangueira solta**: um tubo pelos pontos (a saída do carrinho, deitado no chão, subindo até o engate da pistola),
  refeito a cada quadro.
- **De mão, em escala chibi** (a esponja e a pistola, 1,4×), com os pontos que a cena lê pelo NOME (`ponta`, `engate`).

## O ônibus da cidade (`world/onibusDaCidade.ts`)

O ônibus urbano detalhado (pedido do Renan: as mesmas cores do `bus()` de
antes, mais caprichado). Ele nasceu para a chegada da festa de Halloween e
virou o PADRÃO: é o ônibus do ponto do parque ("Clube") e do clube
("Parque"), e o `bus()` saiu do kit. Na noite da festa a camada só troca o
letreiro (`trocarDestino`). O molde de VEÍCULO:

- **A carroceria é o perfil de lado extrudado na largura, com bisel**: o
  teto com a quina redonda na frente e atrás, o para-brisa deitado e as
  CAIXAS DE RODA recortadas embaixo (`absarc` no contorno). A forma é
  desenhada recolhida do tamanho do bisel, e o bisel a engorda de volta —
  todas as quinas saem arredondadas com uma malha só. Por dentro de cada
  caixa, um meio cilindro escuro de dois lados (sem ele via-se a lataria
  azul por dentro da boca).
- **Faixa que dá a volta** (`faixaEmVolta`): a cintura branca, o friso e a
  saia são a planta do contorno (o retângulo de quina redonda do bisel)
  engrossada para fora e para dentro, em pé — elas contornam a frente e a
  traseira, e PARAM nas portas e nas caixas de roda (`pular(x, z)`).
- **Placa pregada no lado ou na frente** (`noLado`, `deFrente`): a forma de
  quina redonda extrudada, girada para a face; a borracha da janela é a
  mesma forma maior e mais funda. A frente de cima deita para trás num grupo
  girado, e o para-brisa, o letreiro e os limpadores moram nele.
- **Letreiro de LED**: o texto num canvas de rascunho, e cada "LED" do
  painel acende se o pixel dele tiver letra — os pontinhos âmbar em fundo
  escuro. Material chapado (`MeshBasicMaterial` com o mapa, guardado por
  texto, como a TV da casa): é luz própria.
- **As rodas são UM lote**: pneu torneado (banda arredondada), aro, calota,
  rasgos e porcas pintados nos vértices numa geometria só, oito cópias (a
  dupla de trás tem a de dentro). O lado da rua é a mesma roda girada meia
  volta; `rodar(distancia)` gira todas — é o rasgo e a porca que mostram o
  giro.
- **O que a cena mexe tem comando**: `porta(k)` (as folhas, grupos com
  nome, saem um dedo e correm para os lados; a luzinha de dentro acende),
  `acenderFarois` (o halo e a poça na rua), `piscaAlerta` (o `update`
  pisca) e `rodar`. O resto passa pela `juntarPorCor` e pela `fundir()`.
- **O contrato do `bus()` antigo** (9 × 2,55, nariz no `+X`, portas no `+Z`, a
  porta da frente em `x = 2,6`, o degrau em 0,56) — por isso a troca não
  mexe em colisor nem no ponto de "Pegar o ônibus". Os eixos mudaram: a
  roda da frente fica ATRÁS da porta da frente, como em ônibus urbano (no
  `bus()` a porta caía em cima da roda).
- **Coplanar em peça arredondada**: a caixa envolvente de cada malha no
  quadro da peça, com `?semFundir`, achou três (a saia no plano do fundo da
  lataria, o para-choque de trás no plano da saia, a borracha da folha no
  plano da beirada da moldura).
- **O peso**: no ponto, 711 → 689 desenhos por quadro com o novo no lugar do
  velho, e 469 mil → 502 mil triângulos (~34 mil o ônibus); as cenas do
  parque e do clube têm 33 malhas a menos (66 soltas do velho, 33 do novo).

## O ponto de ônibus (`world/pontoDeOnibus.ts`)

O abrigo dos cinco pontos (`docs/ONIBUS.md`), no lugar do `busStop()` do kit, que saiu. O molde de peça de rua COM LETRA:

- **Letra que se lê desta câmera mora na TESTEIRA** (a face da frente e a de trás), e não debaixo do telhado: a câmera de
  34° nunca vê o que está dentro de um abrigo. O destino vem escrito nela, com a bolinha da cor da linha.
- **Todo o impresso de um ponto num ATLAS só** (testeira, painel, pictograma): um material, um desenho. Sem `glow`: com
  ele o verde-garrafa do fundo virava cinza e o mapa desbotava.
- **O painel fica a 4,2 m do meio e encostado no fundo**: mais perto a testeira o tapa, e no meio da calçada ele fecha a
  passagem (na frente da casa não se chegava ao ponto). Calçada de 2,5 m: conte 0,42 de cada lado do corpo.
- **`userData.neveAcima`** diz a partir de que altura neva na peça no Natal (aqui 2,2: o telhado, e não o banco).
- A placa de seta (`setaDoOnibus`) tem um braço por destino, cada um na cor da linha, escrito dos dois lados.

## O Bebito Mobile (`world/bebitoMobile/`)

O carro do casal (`docs/BEBITO-MOBILE.md`). É o molde de **veículo OCO** (com
cabine de verdade, que se vê pelos vidros) e de **peça montada por FICHA DE
DADOS**. O ônibus da cidade é caixa extrudada com bisel; caixa não fica oca
nem redonda em planta, então a lataria do carro é uma superfície própria:

- **A pele de fatias** (`pele.ts`): a PLANTA é uma superelipse
  (`meiaLargura(z)`: a largura vai a zero nas pontas, e a frente e a traseira
  fecham sozinhas); o PERFIL de cima é o desenho de lado (`topoEm(z)`); e cada
  FATIA (`secao(z)`) é um arco de 25 pontos com NOME (o pé, a cintura, o pé e
  o alto do vidro, a quina, o teto). Onde tem roda, a soleira sobe pelo arco
  da caixa de roda: a boca é a própria borda da lataria.
- **A grade cai nas bordas** (`estacoesFixas`): janela, coluna, porta e
  para-brisa são linhas da grade, então lataria, capota e vidro são só uma
  escolha de quadradinho (`regiaoDaCelula`) com a borda reta. A borracha do
  vidro é um tubo pelo contorno do mesmo retângulo de índices; o friso de
  cromo, o corte da porta e o aro da caixa de roda, idem.
- **Estação "grudada" é perto em `z` E em largura.** Na ponta o carro fecha
  em milímetros de `z`; tirando por `z` só, a cara do carro ficava sem
  colunas (as estações da ponta são amostradas pela LARGURA).
- **A normal vem da vizinhança da grade** (alargando a janela onde os nós
  coincidem), e as três malhas a dividem: a luz não quebra na emenda entre a
  lataria, a capota e o vidro.
- **Pregar coisa na lataria**: `naPonta(x, y, frente)`, `noLado(z, y, lado)`
  e `porCima(x, z)` devolvem o ponto e a normal (já com a deitada da
  traseira, `deformar`), e `pregar()` assenta a peça com o `+Z` na normal.
  Farol, lanterna, placa, adesivo, maçaneta: tudo passa por aí. O `naPonta`
  vale só na parte EM PÉ da cara (abaixo da quina): acima, a lataria já
  curvou para dentro e a peça boia.
- **O teto sai** (`mostrarTeto(false)`): tudo da cintura para cima mora no
  grupo `teto`, e o corte cai na cintura, que já é uma emenda (o friso). O
  que dá grossura à porta com o teto fora é o FORRO (a mesma pele, 4,5 cm
  para dentro e do avesso) e a pestana entre os dois.
- **O carro cresce 10% no fim, e quem senta não.** Perto do corpo chibi (a
  cabeça tem 60 cm, 75 com os cachos) o carro do tamanho de verdade era de
  brinquedo, e os dois sentados encostavam a cabeça um no outro. A
  carroceria e o lote das rodas ganham a escala; as âncoras de sentar levam
  a escala inversa. `scripts/bebitoMobile.mjs` (`SO=lugares`) senta a dupla
  e mede a folga.
- **O vidro de trás não acompanha a queda do teto**: acompanhando, o alto
  dele ficava caído no meio, como uma rede. Na tampa ele é uma linha reta.
- **Banco e caixa de roda não ocupam o mesmo lugar**: o banco de trás da
  largura da cabine, em cima das caixas de roda, entrava nelas e aparecia
  pela boca do para-lama. O carro ganhou 40 cm no MEIO (as estações da pele
  são todas relativas às constantes: esticar foi mudar `A` e meia dúzia de
  números), e o banco inteiriço fica À FRENTE das caixas de trás.
- **A caixa de roda acompanha a planta**: um meio cano reto, da largura do
  carro no eixo, saía pela lataria nas pontas do arco (onde o carro já
  estreitou) e aparecia como uma aba escura embaixo do para-choque. A beira
  de fora dele segue `meiaLargura(z)`.
- **Linha em cima de superfície curva é FILETE, não tubo** (`friso()`): o
  `TubeGeometry` gira o próprio corte ao longo da curva (o quadro de Frenet)
  e, com poucos lados, o traço engrossa e afina; a curva que passa pelos
  pontos estufa nas quinas, cada uma de um jeito, e a amostragem por
  comprimento não cai nelas. O Renan viu: "as janelas parecem desalinhadas,
  o traço meio wobbly". O filete recebe o ponto E A NORMAL da lataria, monta
  o corte (meia-cana) no quadro tangente × normal, e arredonda as quinas
  ANDANDO pela linha, todas com o mesmo raio (medir pelo ponto vizinho dava
  um raio em cada quina, porque perto das caixas de roda os pontos são
  miúdos). Raio de quina ≤ 2,5 × a meia largura do filete: a ponta viva do
  vidro fica debaixo dele. E a janela acaba onde o vidro ainda tem um palmo
  de altura — terminando numa lasca, a borracha se embolava na ponta. Tubo
  continua valendo para o que está NO AR (para-choque, bagageiro, antena).
- **Encosto que deita**: a origem do grupo é o PÉ do encosto (a dobradiça,
  na beira de trás do assento, meia grossura abaixo do topo). Em pé ele sobe
  inclinado; deitado (`rotation.x = −π/2`) a face da frente vira colchão,
  rente ao assento — e o comprimento dele é o vão até o banco de trás. Com
  os dois bancos inteiriços, deitar os encostos da frente dá uma cama da
  largura da cabine (`deitarEncostos`), e a âncora de deitar (`carro.cama`)
  segue o padrão da cama do quarto: `−π/2` em X, os pés no `+Z`, a altura do
  colchão mais meio corpo.
- **A ficha** (`ficha.ts`, sem three: o save a importa): a pintura, a placa
  e as VAGAS — cada vaga com os seus lugares, cada lugar um encaixe com nome
  no modelo (`vaga:painel:0`). O catálogo dá o id, a vaga e a ORIGEM de cada
  detalhe; `normalizarFicha` conserta o que vem do save. Detalhe novo é uma
  entrada no catálogo e um modelo (`acessorios.ts`) ou um desenho
  (`impressos.ts`) — o teste cobra que todo id monte.
- **Os impressos são UM atlas** (`impressos.ts`): a placa, os adesivos, o
  rádio e os relógios pintados num canvas só, e cada um é uma plaquinha com
  o UV no pedaço dele. O adesivo entra como IRMÃO do encaixe (sem nome), e
  a `fundir()` junta todos numa malha; o encaixe continua lá, com nome.
- **O que balança diz que balança**: grupo com nome e
  `userData.balanca = { x: [amplitude, velocidade], z: […] }` (a cabeça de
  mola do Jean-Luc, o girassol, a estrela, o pompom, o chaveiro). O carro os
  acha sozinho e balança mais andando e no solavanco.
- **Miniatura de personagem copia as PEÇAS dele**: o primeiro Jean-Luc de
  painel (pato branco, camisa azul, chapéu azul) parecia outro pato famoso.
  O do jogo tem a boina larga tombada, a camisa creme de gola vermelha, a
  bandeirinha e a raquete — com elas, é ele.
- **A PORTA que gira** (`carro.abrirPorta(sim)`, `portaAberta`): a porta do
  motorista (a da frente, do lado `+X`) NÃO é uma peça colada: ela sai da PRÓPRIA
  pele. As células da grade (os nós 0 a 5 da soleira à testeira, entre as beiras da
  porta) viram um grupo à parte (`porta-do-motorista`) com o pivô na dobradiça da
  frente — a lataria, o forro, a maçaneta e o friso da cintura na `folha`, e a janela
  com a borracha e a testeira num subgrupo com nome (`porta-cima`) que some com o
  teto. Fechada é a MESMA pele (as normais vêm da mesma grade; o que se parte, como a
  moldura da janela da frente no quebra-vento, usa as mesmas linhas). Aberta, a borda
  do buraco é uma fita de borracha da lataria até 4,5 cm para dentro (a pele é uma
  superfície só), 4 mm DENTRO da pele — rente, a ponta brigava com a lataria e
  pontilhava a quina — e **da cintura para cima o batente é do `teto`**: sem teto,
  sobrava um poste no ar. Abre pelo `rotation.y` NEGATIVO (≈ −1,15 rad); o teste mede
  que a beira de trás vai para fora, e não a foto.
- **O peso**: a borracha dos vidros em tubo eram 5 mil triângulos; em
  filete, menos da metade, e mais bonita. O carro inteiro: 274 malhas → 43
  depois da `fundir()` e da `juntarPorCor`, ~35,5 mil triângulos.
- **Face coplanar em caixa de quina redonda**: o `SO=coplanar` do teste mede
  a caixa envolvente de cada `quina()` não girada, com `?semFundir` (achou a
  borda da mantinha no plano da dobra de cima).

## A frente da casa do Ari (`world/frenteDaCasa.ts`)

A casa por fora, o muro, os portões e a garagem — nasceram com o Bebito
Mobile e só aparecem com a chave dele (`eventos/BebitoMobile.ts`). A segunda
versão veio de um pedido do Renan depois da primeira foto: a casa mais funda
("parece minúscula"), muro com planta verde no lugar da cerquinha branca,
portão moderno na garagem.

- **`fachadaDaCasa(cores?)`** — a casa térrea de telhado de duas águas, com
  8,2 m de fundo. Cada parede é um QUADRO (a face de fora em `z = 0` dele): a
  da frente tem o RECORTE da porta (ela toca o chão) e os furos das janelas;
  as duas laterais são quadros girados com dois furos cada. A janela é uma
  função (`janelaEm`) que serve aos três: caixilho branco dentro do vão,
  cruz, vidro, cortina, peitoril, venezianas e, na frente, a floreira. A
  porta é a MESMA `portaDaRua` de dentro; telha em fiadas em canvas, testeira
  no beiral, oitões com o óculo redondo do sótão, chaminé. Medidas em
  `FACHADA`.
- **Casa funda pede telhado mais deitado**: com a inclinação da casa rasa, a
  cumeeira dobrava a altura da casa. E a lateral, que na casa funda é a
  maior parede à vista da câmera, lisa parecia um muro — por isso as janelas.
- **Caixilho: o montante é inteiro, mais alto e mais grosso; a travessa fica
  ENTRE os dois.** Com a mesma medida, as faces da frente e de cima
  coincidiam nas quatro quinas (o `zfighting.mjs` só viu quando a vizinha
  passou a usar caixa reta — a `quina()` ele não mede).
- **As cores são parâmetro** (`CoresDaFachada`), e `vizinha: true` dá a
  VERSÃO LEVE do mesmo molde para casa de fundo: porta lisa, sem lampião,
  caixilho e palheta em caixa reta, lateral sem veneziana — ~7 mil
  triângulos contra 25 mil.
- **`pergoladoDaGaragem()`** — garagem de câmera isométrica NÃO tem telhado
  fechado (esconderia o carro): duas vigas de aço grafite, três pilaretes e o
  ripado de madeira por cima, a cada 46 cm (a 36 ele já tapava o carro). O
  `alto` deixa passar o carro com o laço no teto.
- **`muroDoJardim(comprimento, alto)`** e **`pilarDoMuro(alto, luz)`** — o
  pano de reboco, a faixa de pedra no pé e o capeamento de grafite, cada um
  de uma largura (nenhuma face no plano da outra). A arandela do pilar é
  luz pintada: a face de baixo acesa e um leque fraco na parede (forte, o
  pilar virava um borrão branco).
- **`portaoSocial()`** — quadro de aço e ripado deitado (`ripado()`), a folha
  no grupo `folha-do-portao` com a dobradiça na ponta; a cena gira.
- **`portaoDeCorrer()`** e **`trilhoDoPortao()`** — o portão da garagem. A
  folha (`folha-do-portao-da-garagem`) é centrada e a cena anda o
  `position.x` dela; o trilho, o motor e o guia de cima são a peça parada.
  **Portão de correr não tem verga**: o Bebito Mobile é mais alto que o
  portão (o carro é grande perto do corpo chibi), e com basculante o laço
  batia. Ele corre por DENTRO do muro vizinho, então esse muro precisa ter o
  comprimento do portão, e nada pode morar na faixa do trilho.
- **`painelDoPortao()`** — o interfone e a boca de cartas, chumbados no pilar.

## As plantas do jardim (`world/plantasDeJardim.ts`)

(Desde 2026-11-12 elas não estão mais plantadas no jardim da casa — o chão
ficou limpo para o Ari decorar, `docs/QUINTAL.md`. O kit continua: é dele
que sai o catálogo de plantas do quintal. Para ver as peças, o histórico do
`scenes/frenteDaCasa.ts` no commit `149cecd` tem o jardim montado.)

O Renan achou os canteiros redondos de tijolo "sem graça" e pediu plantas
novas e bem feitas. Este é o molde de PLANTA DE JARDIM, e serve a qualquer
cenário:

- **Cada espécie é UM LOTE para o jardim inteiro.** A função recebe a lista
  dos pés (`{ x, z, escala, semente, cor }`, no mundo) e devolve um grupo com
  um a três `InstancedMesh`: `hortensias`, `lavandas`, `capins`, `agaves`,
  `margaridas`, `costelasDeAdao`, `heraNosMuros`. Seis hortênsias são três
  desenhos. O `buxinhoNoVaso()` é peça única (vai na `fundir`).
- **A folha é a `fita()`**: nasce em pé, de altura 1, arqueando para o `+Z`,
  DOBRADA EM V na nervura — dobrada ela pega luz de um lado e sombra do
  outro. A lâmina do capim, a agulha da lavanda, a haste da flor, a folha
  larga da hortênsia e o talo da costela-de-adão são a mesma função com
  outra largura e outro arco. Quem aponta cada cópia é `apontar(p, frente,
  cima, escala)` (o `+Z` da peça em `frente`, o `+Y` o mais perto de `cima`).
- **Duas matérias na mesma geometria, pela cor do vértice**: a haste verde e
  a espiga roxa da lavanda, o talo e a pluma do capim (`trianguloDoFuso`: uma
  fila de anéis ao longo do mesmo arco da haste), a borda clara e o espinho
  escuro do agave. A cor por cópia multiplica por cima.
- **Vento** (`core/shaders.ts`): o que é fino e alto balança — capim,
  lavanda, margarida. A geometria tem altura 1 e a cópia escala (o peso do
  vento é a altura LOCAL); a flor nasce já na ponta da haste e divide a
  matriz com ela (o truque da taboa). Planta de vento é `semSombra`.
- **Hortênsia**: um domo de folhas largas pela espiral de Fibonacci (cada
  uma apontando para fora, caindo mais quanto mais embaixo) e as bolas de
  flor: um miolo escuro coberto de florzinhas de quatro pétalas, cada bola
  puxando um tanto para o lilás.
- **Costela-de-adão**: a folha é um leque do talo até a borda amostrado nas
  alturas dos RASGOS (o começo, o meio e o fim de cada um) — é o rasgo que
  diz o nome da planta.
- **Hera no muro** (`heraNosMuros(muros)`): maciços por cima do capeamento,
  caindo pelos dois lados, mais fundo no meio de cada maciço, com fios que
  descem mais que o resto; as folhas da camada de baixo são mais escuras. O
  lado de FORA (o que ganha mais folha) é o da esquerda de quem vai de `a`
  para `b`.
- **O que a foto de perto corrigiu**: a pluma do capim gorda e em gomos
  fortes lia como CRISTAL (ficou fina, comprida, com a cintura ondulando de
  leve); a folhinha do buxinho em pé virava OURIÇO (topiaria é aparada: a
  folha deita na bola); a florzinha de ponta muito funda deixava a bola de
  hortênsia espinhuda.
- **Chão de canteiro** é conta de distância (`world/caminhos.ts`:
  `caixaRedonda`, `capsula`, `uniaoSuave`, `beiraTorta`, `mancha` com passo
  de 12 cm) pintada com `cascaDePinus()` ou `pedrisco()` — canteiro não tem
  beira de régua.

## A lambreta da Estella (`world/lambretaDaEstella.ts`)

O primeiro veículo de personagem do PARQUE (`docs/LAMBRETA-DA-ESTELLA.md`), e o
molde de veículo que CARREGA alguma coisa de cômico:

- **Quem pilota é o bicho, quem senta é o veículo**: a Estella ganhou a pose
  `pilotando` (o contrato da moto do Capy: corpo inclinado para trás, patas da
  frente nas manoplas, a cabeça descontando a inclinação) e `apoioDoCapacete`
  (a cabeça). O capacete e os óculos de aviador são do veículo, pendurados
  nela; os óculos de costura e o laço saem enquanto ela pilota.
- **Carga que balança é uma CADEIA de blocos** (cada um filho do de baixo,
  como os gomos de um rabo), cada bloco um lote com a cor por cópia: a torre
  ginga e o topo chega depois. A inércia é uma mola que o tranco da
  aceleração empurra (`update` calcula a velocidade pela distância).
- **Roupa dobrada não é caixa**: a primeira pilha, de lâminas retas e cores
  escuras, lia como estante de livros. O que leu como roupa foi a almofadinha
  (contorno de quina redonda extrudado com bisel GORDO), a base larga
  transbordando, pontas de pano caindo pelas beiradas (uma malha de cor por
  vértice por bloco) e as cores claras do catálogo.
- **O lado da carga decide a foto**: o sidecar vai do lado de FORA da pista.
  A câmera da conversa vem do lado do Bebito, e a dona fica na frente da
  pilha; do outro lado, a torre a tapava.
- **Atalho de teste** `?lambreta=x,z,giro` (como o `?carro=`): parada numa
  cena, para `scripts/lambreta.mjs` fotografar de perto. Na estrada, a câmera
  da conversa manda e a do teste é ignorada.

## A Kombi de sorvete do Mano (`world/kombiDoMano.ts`)

O segundo veículo do PARQUE (`docs/KOMBI-DO-MANO.md`), e o molde de veículo
de CAIXA com um personagem ao volante e uma janela que abre:

- **Kombi é um PERFIL extrudado com bisel**, não caixa: o de lado (com a
  frente redonda e o recorte da cabine) em duas cores, a saia de baixo e a
  parte de cima, e o V do nariz como uma geometria própria por cima. A saia
  é chocolate COM GRANULADO numa textura de canvas — é o granulado que diz
  "sorvete" de longe.
- **Faróis são olhos**: farol redondo, blush embaixo, emblema no meio. Num
  carro de bicho, a cara do carro lê antes do motorista.
- **O que se abre é um grupo com pivô na dobradiça** (o toldo, a franja e a
  bancada), e uma `abertura` de 0 a 1 que o `update` persegue — fechada na
  estrada, aberta na conversa. O que está em cima da bancada só aparece com
  ela quase aberta.
- **Neve que escorre é um lote**: a tampa fofa e as gotas como cápsulas de
  comprimento sorteado (com semente), curtas em cima da janela onde o toldo
  abre.
- **Motorista alto numa cabine baixa**: o chapéu de casquinha do Mano passava
  45 cm do teto. A saída não foi encolher o Mano até sumir: ele ganhou
  `mostrarChapeu(false)` e, ao volante, vai de quepe de papel de sorveteiro
  (baixinho) pendurado no `apoioDoChapeu`. Confira a cabeça NO MEIO do
  para-brisa, com foto de frente e de perto.
- **Efeito que vai de um veículo ao outro** (o ar gelado): a geada é filha do
  BEBITO (anda com ele) e os flocos são do MUNDO (saem da Kombi, que anda
  separada), com o ponto de saída passado como função (`pontoDoArGelado`),
  porque ele anda. A geada cobre o vidro de coluna a coluna: a largura por
  linha sai da própria pele (o arco do nó 12 ao 7), e não de uma constante —
  com uma meia largura fixa ela era um retângulo colado no meio do vidro.
- **Atalho de teste** `?kombi=x,z,giro` (e `&conversando`, a janela aberta).
- **Estacionada, o lado que importa vira para a câmera**: no estacionamento do
  Villa Lobos ela entra de RÉ (`KOMBI_NO_PARQUE`, giro `+π/2`), e não de nariz
  para a rua como os vizinhos — a câmera vem do `+X/+Z`, e é assim que se veem
  a cara e a janela de venda. Veículo parado é fundo: `KombiDoMano(true)`
  junta tudo e não monta o Mano.

## O carrinho do Cookie (`world/carrinhoDoCookie.ts`)

O terceiro veículo do PARQUE (`docs/CARRINHO-DO-COOKIE.md`), e o molde de
veículo MIÚDO de pele própria com um bicho GRANDE dentro:

- **A graça é a escala, então não se encolhe o bicho.** O Cookie vai do
  tamanho de sempre e o carro é medido EM VOLTA dele: a barriga no piso, as
  patas escondidas (`visible = false` na pose), o lombo e o quepe por cima. O
  carro é conversível justamente porque nada caberia embaixo de um teto.
- **A pose de veículo mora no `animar` do bicho**, num campo que nasce
  desligado (`noCarrinho: PoseNoCarrinho | null`): o `animar` reescreve a
  orelha e a tromba a cada quadro, e o que o veículo mexesse por fora seria
  desfeito. O veículo só preenche a pose (o vento, a tromba, o olhar).
- **Orelha para fora é conta**: o leque do Cookie alcança 0,78 do meio,
  aberto; o corpo dele tem 0,6 de meia largura. Para a orelha PASSAR da
  lataria ela estica no comprimento (1,7×) e a ponta cai por cima da porta
  (a rotação em ordem `'ZYX'`: primeiro abre, depois cai). O teste mede
  quanto ela passa da lataria.
- **A pele de fatias, em miniatura**: planta de superelipse (`meiaLargura`),
  perfil de lado (`altoDaTampa`), a fatia em três nós de baixo, cinco de
  ombro e três de tampa, até a beira do buraco da cabine (`meiaCabine`).
  Onde não tem buraco as duas beiras são o mesmo ponto: a normal delas é a
  média (sem isso o capô ganha uma costura no meio). A pele saiu DO AVESSO
  na primeira foto (via-se o forro creme no lugar do rosa): confira o
  sentido dos triângulos pela cor.
- **Caixa de roda acompanha a planta**: o meio cano reto, da largura do
  carro no eixo, saía pela lataria nas pontas do arco (duas barbatanas
  pretas). Ela é uma fita da boca do para-lama para dentro, ponto a ponto
  pela pele. E o forro da cabine recua onde tem roda.
- **Adesivo em lata curva é malha assentada** (`adesivoNaLateral`): um disco
  em anéis com cada vértice posto na pele, 8 mm para fora. Plano reto em
  cima de bolha fica com a beira boiando.
- **Furo num vidro não precisa ser furo**: o vidro é transparente, e o anel
  de borracha em volta de onde a tromba atravessa é o que diz "furo".
- **A mola conta a história**: com ele dentro a traseira afunda, as rodas
  abrem e o carro tomba para o lado de quem conversa; vazio, no
  estacionamento, o mesmo carro fica nivelado.
- **O que se entrega voa**: a tromba não alcança o Bebito (são 2,5 m). Ele
  estende a caixinha, e os docinhos voam num arco no referencial do carro
  (que está parado na conversa) até um alvo dado no mundo.
- **Atalho de teste** `?carrinho=x,z,giro` (`&conversando`, `&oferecendo`,
  `&andando=7`, `&vazio`).

## O 2CV do Jean-Luc (`world/doisCavalosDoJeanLuc.ts`)

O quarto veículo do PARQUE (`docs/DOIS-CAVALOS-DO-JEAN-LUC.md`), e o molde de
carro com ESTUFA (vidro de lado, colunas e calhas) em cima da pele de fatias:

- **A pele de baixo para na cintura** (o buraco da cabine é do tamanho dela,
  com um peitoril estreito), e a estufa são malhas à parte que acompanham a
  lata: cada vidro é um `PlaneGeometry` dobrado por uma função `(u, v)`
  (`noParaBrisa`, `noVidroDeLado`, `noVidroDeTras`), e as colunas e calhas são
  tubos pelas MESMAS funções nas beiras (`u = ±1`, `v = 1`) — o vidro e a
  moldura não se desencontram.
- **Nariz chato é o expoente da superelipse**: a planta usa 4,2 na frente e 2,7
  atrás; com o nariz redondo, a grade boiava na frente das quinas.
- **Para-lama solto é meio cano em arco** (`geoDoParalama`): a beira de dentro
  entra 3 cm na lata, a de fora passa da roda, as pontas afinam para o cano
  sumir na lata em vez de acabar em degrau; o de trás tem a SAIA (um nó a mais
  por estação, descendo em pé). A face se acerta sozinha (o alto do arco aponta
  para cima).
- **O que vai no teto tapa quem dirige**: a mesa de ping pong nasceu no teto,
  e de cima ela escondia o Jean-Luc e os óculos — foi para o bagageiro de trás.
- **Bicho pequeno ao volante vai EM PÉ e um tico maior** (1,35×), em cima de um
  caixote, com a cabeça passando da testeira do para-brisa: o que importa nele
  (os óculos escuros) fica no ar, e não atrás de vidro tingido. O teste mede a
  altura da cabeça contra a testeira.
- **Acessório no rosto de bicho mora na cabeça dele, e o vão é medido**: os
  óculos (`oculosEscuros()`) têm as lentes na frente das pupilas, acima do bico
  e abaixo da aba da boina — o `scripts/doisCavalos.mjs` mede as três.
- **A pose de veículo mora no `animar` do bicho**, como no Cookie e no Mano
  (`aoVolante`, nascendo `null`, e toda escrita dentro do `if`). O objeto que
  muda de mão (a raquete) é reapontado UMA vez (`raqueteNaJanela`), só no
  bicho do carro.
- **Bolinha que voa entre dois veículos** anda no referencial do carro (parado
  na conversa) até um alvo dado no mundo, e PARA NO AR enquanto a hora certa
  corre (câmera lenta), em vez de tentar casar o voo com o dedo de quem joga.
- **Atalho de teste** `?doisCavalos=x,z,giro` (`&conversando`, `&raquete`,
  `&andando=7`, `&vazio`).

## A guarita do clube (`world/guaritaDoClube.ts`)

A casa da Gina na portaria, refeita maior para a dupla trabalhar lá dentro
(`docs/PORTARIA-DO-CLUBE.md`). O molde de PRÉDIO PEQUENO DE BALCÃO que se
ENTRA:

- **Kit de prédio de rua em miniatura**: parede extrudada com furo (o guichê,
  as janelas) e a PORTA como recorte no contorno, o `contorno()` no plinto, no
  friso e na cornija, pilastras de `rebocoComFrisos` 4 cm para fora das duas
  faces (por dentro sobram no canto: as bancadas param antes delas).
- **Telhado de quatro águas sem conta de ângulo**: cada água é UMA função
  (`agua(L, r)`: a beira em `z = B`, a cumeeira em `z = 0`) girada e posta —
  a da frente e a de trás são trapézios, as dos lados triângulos (`r = 0`), e
  todas caem a mesma distância `B`. UV em metros na encosta (a telha em canvas
  corre na fiada). Espigões e cumeeira em tubo, testeira e lambrequim por cima
  das emendas.
- **O que é de dentro tem que poder ser visto**: tudo acima do topo da parede
  (telhado, forro, placa, catavento) mora no grupo `teto`, a folha da porta na
  `dobradica`, e as medidas que o teste lê ficam em `userData.medidas`. Tirar
  o teto NÃO basta para a isométrica: parede de 3,4 do lado da câmera esconde
  ~3 m de piso — a sala sem teto se vê por uma câmera de cena por cima.
- **A regra do balcão**: a beira do telhado sai 26 cm e o guichê vai até 3,0
  (a cabeça da Gina chega a 2,9 e 39 cm para fora); o meio do guichê e do
  balcão fica vazio, e as folhas de vidro correm para as quinas.
- **Antes da `fundir()`, a `juntarPorCor`**: as miudezas de cor lisa viram uma
  malha — 39 malhas e ~25 mil triângulos a guarita inteira.
- Coplanar em peça arredondada (a soleira no plano do piso, as réguas da porta
  no plano da de cima, o teclado atravessando o telefone) achado com a caixa
  envolvente de cada malha no quadro da peça, com `?semFundir`.

## A mesa da portaria e o elevador do balcão (`world/mesaDaPortaria.ts`, `world/visitantesDaPortaria.ts`)

As peças da cena do minigame da Portaria (`scenes/portaria.ts`), vistas de
PERTO, em primeira pessoa, por quem está sentado no meio da guarita:

- **Mesa que se lê de perto**: papel de verdade em cima da mesa é
  `pinturaAcesa` (sem luz) — o miolo da guarita fica na sombra do telhado, e
  papel de ler não pode escurecer. UM `PapelPintado` POR TIPO de papel, a cena
  inteira, redesenhado a cada visitante (`toon({mapa})` e `pinturaAcesa`
  cacheiam pela textura e nunca soltam: textura nova por visitante vazaria um
  material por vez).
- **Deitado e de frente para quem senta**: quem olha o guichê (`+Z`) tem a
  direita da tela no `−X`. O plano do papel deita com `rotation.set(−π/2, 0,
  π)`: o alto da folha para o guichê, a esquerda da folha na esquerda da tela.
- **O que mora embaixo do balcão de fora**: o tampo de madeira do balcão entra
  30 cm pela parede (z de 1,45 a 1,75, a 1,18–1,25 de altura) — peça alta da
  mesa (o carimbo, o calendário, a luminária) fica antes de `z = 1,4`.
- **O carimbo que bate de verdade**: as etapas são pontos (casa, almofada,
  papel, de volta) e a tinta entra no papel no quadro do contato
  (`redesenhar` com o carimbo).
- **Bancada 3D de tocar**: `eventos/portaria/alvosDaBancada.ts` registra documentos,
  campainha, carimbos, consultas e itens com áreas de toque invisíveis e realce.
  Só esses alvos usam `duranteTrava: true`; o jogador continua sentado. A cena
  desliga os alvos durante animações, falas ou leitura no painel. `mudarVista`
  recolhe a leitura sem chamar `fechar()` (que encerra balões e expediente).
- **Entrega pela mão/pata/asa**: `Bicho.membroDeEntrega` é opcional; a adaptação
  `VisitanteDeVerdade` guarda a pose natural, aplica o gesto e a restaura antes
  do próximo `update`. `pontoDaEntrega()` alimenta os trajetos de receber e
  devolver de `MesaDaPortaria`. Não anexar o papel por `add` trocando sua escala.
- **Sacola no balcão**: `world/sacolaDaPortaria.ts` apresenta somente os itens
  do visitante. A animação usa o relógio da cena; o proibido fica nos achados,
  o permitido volta à bolsa. Ler `docs/PORTARIA-BANCADA.md` para os testes.
- **O ELEVADOR DO BALCÃO**: a guarita é de girafa (balcão a 1,25, a altura da
  cabeça da dupla) e quase todo visitante é menor; o disco num pistão de três
  gomos sobe cada um até o alto da cabeça chegar a 1,95
  (`alturaDoElevador(modelo)` mede pela caixa das malhas). O `Bicho` não
  escreve o próprio `y`, então a cena só copia a altura do disco nele.
- **O elevador sobe pelo ROSTO, não pelo alto**: quem declara
  `alturaDoRosto` (os visitantes novos) põe o meio da cara a 1,74; os outros,
  o alto da caixa a 1,95 — com a caixa, o black power da Alpacina empurrava a
  cara para baixo do balcão.

## O carrinho de golfe da Gina (`world/carrinhoDeGolfeDaGina.ts`)

O primeiro veículo novo do CLUBE (`docs/CARRINHO-DE-GOLFE-DA-GINA.md`), e o
molde de veículo ABERTO dos lados com um bicho de PESCOÇO que não cabe em teto:

- **O que passa pelo teto precisa de saída para o lado**: o toldo nasceu com um
  furo oval no meio, e para o pescoço descer até a janela do Bebito ele teria
  de atravessar a lona. Virou um RECORTE em meia-elipse aberto na beira (a
  forma do toldo com o recorte no contorno, e não `hole`), com a gola de lona
  em tubo dando a volta nele, e o lambrequim em dois pedaços, um de cada lado.
- **Esticar até o vizinho é deitar o pescoço por baixo do teto**, e não por
  cima: por cima, o pescoço ficava deitado na lona e a cabeça parava na beira.
  O gomo de baixo deita, os outros descem de leve, e a cabeça sai pela lateral
  aberta na altura da janela. O veículo ENCOSTA no Bebito na parada (a
  conversa muda a faixa dele, devagar) e para um tico à frente: o alcance é
  conta, e o teste mede a distância do carimbo até o selo.
- **Cabeça em cadeia girada**: com o pescoço tombado 1,8 rad para o lado, girar
  a cabeça em `XYZ` misturava tudo. No carrinho ela usa a ordem `ZYX` (levanta
  o nariz, vira para a janela, desfaz o tombo), só dentro do `if` da pose.
- **Bicho grande deitado num banco dobra as pernas**, em vez de sumir com elas
  (o Renan perguntou: "e as perninhas dela?"): cada perna deita no comprimento,
  encurtada, com o joelho na frente e o casco atrás à vista. E a pose mexe em
  TODAS as malhas da perna (a perna, o joelho, o casco): a lista `patas` do
  bicho só tinha a perna.
- **Painel que conta o ofício**: rádio comunicador, garrafa térmica e a
  prancheta de sócios em canvas — é o que diz "portaria" de perto.
- **O presente que muda o Bebito**: a ficha ganhou uma vaga nova
  (`paraBrisa`) e o carro ganhou `colarAdesivo` (cola a plaquinha do atlas no
  encaixe na hora, sem remontar o carro). Ponto em vidro inclinado sai do
  `porCima` da pele, e não do `naPonta` (que acha a cara em pé e caía no capô).
- **Atalho de teste** `?golfe=x,z,giro` (`&conversando`, `&esticando`,
  `&andando=7`, `&vazio`).

## O conversível da Tia Liz e das irmãs (`world/conversivelDaTiaLiz.ts`)

O primeiro carro da turma da ESCOLA (`docs/CARROS-DA-ESCOLA.md` §2), e o molde
de carro ANTIGO com QUATRO bichos dentro:

- **Carrão de rabo de peixe na pele de fatias**: a planta comprida
  (superelipse 3,4 na frente, 3,0 atrás), o capô reto e longo, a cintura baixa
  e a cabine aberta; os rabos de peixe são um perfil extrudado com bisel por
  cima do para-lama, com a lanterna de foguete na ponta. Faixa pintada na
  lateral (a lança amarela, a faixa de pano) é uma FITA ASSENTADA na pele
  (`geoNaLateral`), e não plano reto.
- **Bandeira em peça, e não em adesivo**: o arco das oito estrelas é de
  estrelas extrudadas deitadas no capô, abrindo para o nariz (o arco certo é o
  que se lê DE FRENTE para o carro); o vermelho entra como filete, e o azul e o
  amarelo já são as cores do carro.
- **Quatro bichos, quatro poses**: cada um pela ferramenta que ele já tinha —
  a coelha sentada pelo `sentarEm` do `Bicho` (numa almofadinha, para enxergar
  por cima da porta), as de trás em pé com o `torcer` delas, e a Tia Liz com
  um campo novo que nasce desligado (`sentadaNoCarro`, as pernas para a frente)
  e as patas no volante pelo `maoPara` dela (o alvo no referencial dela).
- **Acessório na cabeça de outro bicho** (os óculos da Luna) vai pelo getter da
  cabeça (`cabecaDaCoelha`), sem mexer no `animar` dela.
- **O peso** é dos bichos (371 malhas com as quatro, 19 o carro vazio): os
  articulados não se juntam.

## A limusine conversível da Valentina (`world/limusineDaValentina.ts`)

O carro da flamingo do marketing (`docs/CARROS-DA-ESCOLA.md` §4), e o molde de carro COMPRIDO, sem teto, com um
motorista e uma passageira que não se olham:

- **A pele do conversível esticada**: as mesmas funções de fatia, com mais estações (110) e a cabine aberta de ponta a
  ponta (`se(t, 8)` na planta do buraco: quase retangular). Comprida de propósito (6,3 m): ela ocupa duas vagas.
- **Duas cores dos anos 50 é FITA na lateral**: a lança perolada (larga atrás, afinando para a frente, como uma pena)
  e o rosa mais fundo de baixo dela, as duas pela `geoNaLateral` com a altura em FUNÇÃO de `z`. Nas pontas
  extremas do carro a conta da normal da pele dá `NaN` (a lataria já fechou): a fita para antes. Uma caixa envolvente
  `null` no teste é vértice `NaN` — ache a malha procurando `!Number.isFinite` nas posições.
- **Rosa de bicho rosa**: o carro é um rosa mais FUNDO e mais frio que as penas dela, e o lugar dela é de couro
  branco-pérola; o blazer azul do look termina de separar. Pele parecida contra pele parecida some.
- **Flamingo sentado precisa de onde pôr as pernas**: a pose de sentar dela estica a coxa para a frente na altura
  do assento (a da carteira da Sala 1), e num sofá de carro os joelhos ficavam 30 cm no ar. Um PUFE capitonê na frente
  dela, na altura do assento, resolveu (foto de lado, ao longo do sofá, na altura do assento — de frente, a coxa
  em escorço parece perna pendurada).
- **Quem conversa vira para o Bebito**: a cabine é aberta, então a passageira vai no sofá do lado de LÁ, virada para
  o `−X` (`sentarEm(x, z, −π/2, assento)`) — de frente para a câmera do encontro, sem nada no meio.
- **Bicho que não cabe sentado**: o pavão vai num BANCO ALTO (pé de cromo e almofada, o volante alto junto) e a
  cauda, que atravessaria o encosto e a divisória, pende PELA PORTA do lado do Bebito, por cima dela. O teste amostra
  cada pena da cauda (lote: `getMatrixAt` e a ponta em `(0, 0, t)`) e mede a altura dela sobre a porta, quanto passa
  da lataria e que não encosta no chão.
- **Faces no mesmo plano em quina arredondada** (o `zfighting.mjs` não mede `quina()`): encosto com o mesmo
  comprimento ou largura do assento põe as pontas no mesmo plano; tapete de 1 mm sobre o piso; friso centrado na
  beira do tapete (e não com a face na beira). Diferença de 4 cm resolve.
- **Atalho de teste** `?limusine=x,z,giro` (`&conversando`, `&andando=7`, `&vazio`) e `?pavao=x,z,giro` (`&leque`,
  `&volante`).

## A estrada (`world/estrada.ts`)

As peças da viagem de carro do Bebito Mobile. A pista é CURVA, então a cena
entrega `naPista(s, l, y)` e as peças longas são costuradas por ela:

- **`trechoDeEstrada(naPista, s0, s1)`**: o asfalto de guia a guia, as duas
  calçadas um degrau acima (`ALTO_DA_CALCADA`), o espelho da guia e a pintura
  (as linhas de bordo e o tracejado, juntados numa malha de decalque) — três
  malhas por trecho, o UV em metros (`l`, `s`), então o asfalto e a pedrinha
  ficam do tamanho de sempre. O espelho da guia olha para a pista: da guia da
  direita para a esquerda e vice-versa (com a ordem dos triângulos trocada).
- **`faixaDePedestres(naPista, s)`**: as barras e a linha de retenção
  (`LINHA_DE_PARADA` antes do meio), uma malha de decalque.
- **`placaDeTransito(desenho)`**: o losango amarelo de advertência num poste,
  com o desenho em canvas (patos, tartaruga, lombada, obra, semáforo,
  buracos) — o quadrado é pendurado de ponta e o desenho é feito girado 45°
  no canvas para ficar em pé. **`placaDeDestino(texto, distância)`**: a verde.
- **`Cones`**: os cones de uma viagem inteira num lote, a cor nos vértices
  (laranja, a faixa branca, a base grafite). O que o carro derruba voa num
  arco, rodando, quica e fica deitado.
- **`cavaleteDeObra()`**: as tábuas listradas (canvas com o UV em metros) e a
  luz âmbar em DUAS malhas (`luz-acesa`, `luz-apagada`) que a cena alterna.
- **`lombada()`** (o perfil extrudado com as listras), **`buraco()`** e
  **`poca()`** (contornos tortos em decalque, a beira por baixo e o fundo por
  cima), **`Respingos`** (o lote de gotas da poça e da poeira do buraco).
- **`Semaforo`**: poste, braço e a caixa com três lentes, cada uma com a
  malha acesa e a apagada (`acender(cor)` troca qual aparece); a pala por
  cima de cada lente.
- **`Coracoes`**: o coração de pegar, gordinho (forma extrudada com bisel),
  num lote; giram e flutuam só os que estão perto do carro, e o pego cresce
  e some.
- **`rodaAoLonge()`**: a silhueta leve da roda gigante do Villa Lobos para o
  fim da estrada (o aro duplo, os raios, as gôndolas brancas, os cavaletes),
  com o `aro` girando — a de verdade tem centenas de milhares de triângulos.

## O estacionamento (`world/estacionamento.ts`)

O estacionamento do Villa Lobos, onde o Bebito Mobile para (montado pela
camada `eventos/bebitoMobile/noParque.ts`):

- **`carroEstacionado(cor)`**: o carro dos OUTROS — um hatch pequeno de quina
  macia (a caixa de baixo, o capô, a cabine de vidro com as colunas, o teto,
  rodas de calota, faróis redondos, lanternas e para-choques). É a "versão
  leve" de carro para FUNDO: o Bebito Mobile tem ~35 mil triângulos e uma
  cabine de verdade; este tem poucos pedaços e entra no `fundirComoFundo` do
  lote. Menor que o Bebito (que é uma vanzinha), em cores de carrinho de
  brinquedo (`P.carro*`) que não brigam com o azul-céu dele.
- **`Cancela`**: a caixa com a faixa amarela e o braço listrado (canvas com o
  UV em metros), no grupo `braco-da-cancela`, que sobe sozinho com
  `update(dt, perto)`.
- **`totemDePagamento()`**, **`placaDeEstacionamento()`** (o "P" azul) e
  **`plaquinhaDaVaga()`** (a rosa, "BEBITO MOBILE", com o coração), e o
  **`geoCoracaoNoChao()`** pintado na vaga.
- A pintura do lote (divisas, setas, zebra) é da camada: decalques com a
  geometria juntada (`mergeGeometries`) — retângulos deitados no quadro do
  `w.patch` (o `y` dele é o `−z` do mundo). Forma espelhada para virar uma
  seta precisa do índice refeito ao contrário, senão a face olha para baixo.

## O kit do Halloween (`world/halloween/`)

As peças do parque enfeitado (`docs/HALLOWEEN.md`, §4.1). Moram fora do
kit de sempre porque são de um evento, e o evento é uma camada; a vitrine
dos testes é `window.aristoryHalloween` (`world/halloween/kit.ts`).

- **A abóbora esculpida** (`abobora.ts`, `LoteDeAboboras`): a esfera levada
  à superfície dos gomos (o vinco é uma POTÊNCIA do cosseno: costela gorda,
  sulco estreito), a cova em volta do cabinho, o vinco escurecido nos
  vértices, e a cor por cópia. A volta da casca é sempre múltipla de 16 (o
  dobro dos gomos): cai vértice no fundo de cada vinco. **A cara é colada
  na casca FACETADA**, e não na curva de verdade: dentro do vinco o
  triângulo passa por FORA da curva (é côncavo), e o olho que caía num
  vinco sumia debaixo dele. O ponto vem da grade da `SphereGeometry` (os
  quatro cantos do quadradinho), por isso há uma cara por tamanho. A beira
  clara da polpa e o furo escuro são a mesma malha, com a cor nos vértices
  (é ela que acende de noite). **Acesa** é `montar({ acesas: true })`: a cara
  troca para a geometria com o furo da cor da chama e o material
  `acesoPorVertice()` (chapado, sem luz), e o lote ganha o halo
  (`brilhoEmLote`) e a poça no chão à frente de cada cara — três lotes, a
  chama tremendo pela cor de cada cópia em `tremer(tempo)`. A boutique de
  Halloween já usa; o parque da noite (etapa 4) é o mesmo chamado. As
  lanternas de papel acendem com `luzDasLanternas()` (um halo da cor do
  papel em cada uma).
- **As luzinhas da festa** (`EnfeitesDePendurar.luzinhas(a, b)`): o fio e
  uma lampadinha em gota a cada 38 cm, alternando laranja, roxo e creme —
  a lâmpada é chapada (`acesoPorVertice()`, branca nos vértices e a cor da
  cópia), em dois lotes (soquete e lâmpada), e o halo de cada uma vem de
  `luzDasLuzinhas()`. De noite elas vão POR CIMA dos varais de bandeirola,
  ao lado do caminho (nunca atravessadas por cima dele).
  As duas luzes (`luzDasLanternas(forca, chao)` e `luzDasLuzinhas`) devolvem
  um grupo com o lote de halos e, com `chao`, o lote de POÇAS no chão
  embaixo (cor por cópia). Poça embaixo de TODA lampadinha somava num
  lençol de luz: a das luzinhas é uma a cada três.
- **Os morcegos voando** (`morcegos.ts`, `BandoDeMorcegos`): corpinho com
  orelhas num lote e as asas noutro, DUAS cópias por morcego (a esquerda é
  a direita espelhada na matriz, com material de dois lados); cada um num
  anel em volta do eixo, subindo e descendo, a asa batendo na raiz. Menor
  que 2,6× não se vê voando em volta da roda.
- **O Nessie aceso** (`NessieNoLago.acender()`): o vinil com um brilho
  fraco (0,16 — mais que isso ele desbota e perde o verde) e a poça verde
  na água, filha dele, com `renderOrder` acima da água.
- **O que se pendura** (`pendurados.ts`, `EnfeitesDePendurar`): balança no
  `Vento` do `core/shaders.ts` com a ALTURA NEGATIVA (o peso cresce para
  baixo da raiz, e a ponta de baixo é que voa). O papel recortado é um
  quadradinho com o desenho em canvas e `alphaTest`
  (`vento.material(cor, { mapa, recorte })`): a beirinha do papel, os
  olhinhos e o sorriso saem no desenho. O fantasminha, a lanterna e a
  aranhinha juntam as partes numa malha com a cor nos vértices.
- **As peças únicas** (`pecas.ts`): o fardo (palha em canvas com o UV por
  triângulo, fiapos em lote), o espantalho (a cara no `u = 0,25` da
  `SphereGeometry`, que é a frente), o arco de balões (lote com cor por
  cópia e um lote de brilho), as lápides em lote (a frente com a frase é um
  plano cuja textura tem a COR DO ISOPOR de fundo: o branco do material
  multiplica e a frente some na pedra), o lençol que cobre o telhado cônico
  da bilheteria, a plaquinha de recado (o texto é redesenhado quando as
  letras de mão do Bebito book terminam de carregar) e o pano de "FECHADO".
- **O Nessie de plástico** (`nessie.ts`): boia inflável — tubo de raio
  constante com costura em anel, corcovas de meio toro, válvula amarela,
  reflexo do vinil — numa malha `vinil` (é ela que acende de noite).
  `NessieNoLago` anda num ARCO do lago pela `naBeira` da água (pula o lado
  do trapiche) e deixa o rastro dos patos numa vaga própria.
- **Os infláveis gigantes** (`inflaveis.ts`): o que lê "inflável" é o
  GORDO sem quina, o reflexo do vinil (manchas acesas), a costura em anel e
  o pé (a saia no chão, o ventilador atrás e as quatro cordas até as
  estacas). Cada um junta as partes numa malha de cor por vértice dentro do
  grupo `corpo`, que balança a partir do pé (`InflaveisNoVento`). Cara colada
  em corpo torneado vai na superfície DELE (o raio do lençol na altura), e
  não numa esfera: abaixo do meio da cabeça o lençol é mais largo, e a boca e
  a gravata do fantasma sumiam dentro dele.
  São cinco: fantasma, gato, abóbora, aranha (pernas de `salsicha` dobradas
  no joelho) e morcego (a asa é um `Shape` de morcego extrudado com bisel
  gordo; a asa espelhada precisa da ordem dos triângulos invertida, senão
  sai do avesso). Para pôr no mundo, ache um gramado livre de verdade: as
  árvores do parque são sorteadas e têm `userData.peca = 'arvore'`, e um
  inflável a menos de ~3 m de uma delas sai com o tronco atravessado.
- **Repintar um lugar pronto** (`repintar.ts`): troca, por cópias, o material
  (com o `onBeforeCompile` junto — o `clone` não leva), a textura de canvas
  (pixel a pixel, mantendo a claridade relativa: a trama da lona continua), a
  cor por vértice e a cor por cópia dos lotes. Duas receitas: `trocaDeCores`
  (cor da paleta por cor da paleta) e `giroDeMatiz` (o gelo azul vira lilás).
  O original não é tocado — o material do cache do `toon()` é de todo mundo.
- **Cuidado com o `Math.pow` de número negativo**: `y / ALTO` de um vértice
  em `y = 0` sai `-1e-17`, e `pow(-1e-17, 2.4)` é `NaN` — a copa do chapéu
  de bruxa nasceu com a caixa envolvente quebrada. Prenda com `clamp`.

- **A boutique do Halloween** (`boutique.ts`): o cacho de BEXIGAS DE
  CAVEIRA (a cara pintada em canvas no UV da esfera — a frente `+Z` é
  `u = 0,25` —, o grupo `bexigas` balança com `balancarBexigas`), o caldeirão
  de balas (as balas em lote, cor por cópia), a caixa de presente (a tampa
  num grupo `tampa`, a etiqueta com o nome em canvas), a cestinha de abóbora
  e o mapinha enrolado (os modelos de mão), a meia, o pote de biscoitos, a
  placa do provador e a mantinha. Alturas de móvel (o balcão, a mesa, o
  busto) a camada MEDE pela caixa da peça (`userData.peca`), em vez de
  cravar número.

- **O carrinho de poções do Noel** (`carrinhoDePocoes.ts`, a peça mais
  detalhada do kit — o Renan pediu, e ela é vista de perto na conversa com
  zoom): o molde de **carrinho de feira**. A caixa de tábua PINTADA traz a
  cor no canvas (as estrelinhas são mais claras que o roxo; textura
  multiplicada só escureceria), o painel da frente e a placa são canvas com
  a letra de mão redesenhada quando a fonte carrega (`canvasComLetra`). As
  RODAS ficam nas pontas (o eixo em `X`), e não na frente: assim o balcão e o
  painel ficam inteiros para a câmera. O toldo é um plano em ARCO (a altura
  sai de `alturaDoToldo(x)`) com o lambrequim de ondas seguindo o arco e um
  pompom no fundo de cada onda. **Quem trabalha nele fica DO LADO, fora do
  toldo** (`ladoDoNoel`): a regra do posto, "nada acima e à frente". A
  altura do toldo foi conferida contra a câmera de 34°: com a beira a 2,3 m,
  as garrafas do fundo aparecem por baixo do lambrequim.
- **Vidro em lote, à mão**: a `fundir()` não junta transparente (a ordem de
  pintura importa), então 30 garrafas seriam 30 desenhos. Dentro de um lote
  de vidros iguais a ordem não aparece: a classe `Juntar` junta o vidro de
  todas numa malha, e a bebida noutra — acesa por dentro com
  `acesoPorVertice()` e a cor por vértice (mais escura no fundo), cinco
  cores num desenho só. Cada feitio é um perfil torneado (`FEITIOS`); a
  bebida é o mesmo perfil um tico menor, cortado na altura de "cheio".
- **O que mexe é lote ou malha com nome**: as bolhas subindo no balão, o
  vapor (halos do `brilhoEmLote`, a força na cor por cópia — a soma é
  aditiva, então "apagar" é pintar de preto), a chama da lamparina
  (`chama-da-lamparina`, escala tremendo) e a gota que pinga da serpentina.
  `PocaoBorbulhando` é a mesma ideia para encher um caldeirão qualquer: o
  disco aceso (miolo claro, beira escura), as bolhas que estufam e estouram
  e a luz verde no chão.
- **A barraquinha de cachorro-quente do Walter** (`barracaDoWalter.ts`):
  o molde de **barraca com balcão onde alguém trabalha ATRÁS** (o carrinho
  do Noel é o de quem fica do lado). O toldo de duas águas é alto (beira
  em 2,35) e o beiral da frente é curto (15 cm além do tampo): a regra do
  posto pela conta da câmera. O que se lê de longe é o CACHORRO-QUENTE
  GIGANTE na cumeeira (pão, salsicha, molhos em zigue-zague como tubos em
  `CatmullRom`, carinha e faixa de múmia) e o painel pintado; o que se lê
  de perto é o balcão inteiro — e de cima ele tem que caber por baixo do
  toldo: chapa e cubas no fundo do tampo, bisnagas e prontos na beira. As
  salsichas da chapa são um lote que ROLA (um quarto de volta de cada vez,
  como alguém virando com a espátula); os grãos das cubas e a batata palha
  são lotes com cor por cópia; o vidro do pote fica numa malha com nome.
  `aberta = false` monta o balcão vazio (o convite), e a cena põe o pano de
  "FECHADO" (`panoDeFechado`) só na BEIRA do tampo — puxado para trás, ele
  atravessava a chapa. As tábuas pintadas trazem a cor no canvas
  (`tabuasVermelhas`), como as do carrinho do Noel. O halo da lâmpada
  embaixo do toldo fica pequeno (0,75): somado com as luzinhas da beira,
  o maior estourava o toldo em branco. As miudezas de cor lisa passam pela
  `juntarPorCor` (`world/fundir.ts`, a mesma do balcão de tingimento): 56 →
  25 malhas, a mesma imagem. Para o gigante do telhado entrar nela, ele NÃO
  tem nome (nome é fronteira): o teste o acha por `userData.gigante`. E o
  lugar dela na praça foi escolhido de cima (`setCameraOmbro` a 20–30 m,
  olhando para baixo): no meio do calçamento ela tapava a bilheteria do
  Cookie, e no primeiro canto o cordão de luzinhas entre dois postes
  passava por cima dela.
- **O canteiro de abóboras e a bacia de maçãs** (`pecasDaFesta.ts`): o
  canteiro diz ONDE as abóboras crescem (`aboboras`, no referencial dele) e
  a cena as põe no lote do parque — acesas e tremendo com as outras, sem
  desenho a mais. A folha de abóbora é uma forma de cinco lobos em concha; a
  rama é um tubo pelo caminho de uma abóbora a outra, com as folhas e as
  gavinhas (tubo em mola) ao longo dela. A tina tem as frestas das aduelas
  como fios que SEGUEM a barriga (uma caixa reta afundava no meio e boiava
  nas pontas); as maçãs boiam num lote (cor por cópia), com o caixote ao
  lado no mesmo lote e a marolinha em volta de cada uma.

## A Casinha da Abóbora (`world/halloween/casinhaDaAbobora.ts`)

O final do Halloween (`docs/HALLOWEEN.md` §7.1). As peças da clareira e do
portão, e o que serve para a próxima:

- **O portão laranja** (`PortaoLaranja`, classe com `update`): a folha é
  forma de alto em arco extrudada com as tábuas em canvas (o UV da tampa já
  vem em metros), e mora num grupo com nome (`folha-do-portao`) com a
  dobradiça no mourão — `abrir(sim)` anda no relógio do jogo, devagar no
  começo e no fim. A FECHADURA DE ABÓBORA são duas abóborinhas do lote
  (apagada e acesa) em grupos com nome, trocadas por `acender(sim)` (trocar
  material em malha juntada não pode). Os mourões de pedra (canvas de
  pedras arredondadas, `uvDeParede` na `quina`) levam uma abóbora acesa em
  cima, e o ARCO DE GALHO SECO nasce na face de DENTRO deles, abaixo das
  abóboras (nascendo no topo, atravessava as duas): três galhos torcidos
  (`galho()`, tubo que afina, exportado), gravetos com forquilha, as folhas
  de outono em lote (cor por cópia) e as luzinhas presas na curva
  (`acesoPorVertice` com branco nos vértices: a cor por cópia pinta;
  `toon` com `glow` saía tudo branco). `userData.portao` é o atalho do teste.
- **A cerquinha torta** (`cerquinhaTorta(comprimento)`): ripa de ponta
  extrudada, cada uma de uma altura e um tico inclinada, em dois roxos, as
  travessas atrás. A cena a põe de `a` até `b` com
  `giro = atan2(−(b.z − a.z), b.x − a.x)` (o `+X` da peça vai de `a` para `b`).
- **O mato** (`matoDenso(largura, fundo, semente, densidade, porte)`):
  `arbustoFlorido` com florzinhas de outono numa grade torta, o capim em
  lote (lâmina que enverga, verde e seco) e galhos secos espetados. `porte`
  é o tamanho: atrás de portão, ALTO (fecha a vista pelo arco); na beira do
  lado da câmera, BAIXO (não tapa a dupla). Arbusto grande perto demais do
  portão cresce POR CIMA da folha: o mato fica um metro atrás do plano dela.
- **A casinha torta** (`CasinhaTorta`, classe com `update`): empena para a
  frente, a porta em arco é RECORTE no contorno da parede (ela toca a borda
  de baixo), as janelas redondas são furo com vidro aceso por trás e a cruz
  do caixilho, a vela (com a chama tremendo) fica no vão entre o vidro e o
  caixilho (atrás do vidro aceso, sumia). O telhado são duas águas de escama
  em canvas (a meia-lua apontando água abaixo: o `v` cresce para a beira),
  cedendo no meio; a chaminé de pedra tomba para o outro lado e solta
  fumacinha em lote. O TORTO é um cisalhamento (`makeShear`) passado na
  geometria de cada malha (`entortar`) antes da `fundir()` — a porta, num
  grupo com nome, tomba junto; os lotes só andam com o ponto, e o que fica
  fora do corpo (halo, boca da chaminé) leva a conta à mão.
- **O caminho de pedrinhas** (`caminhoDePedrinhas(pontos)`): icosaedro
  amassado pela posição, em lote, de dois em dois ao longo da curva.
- **A névoa rente ao chão** (`NevoaBaixa`): discos deitados com o material
  `nevoa()` (`core/materials.ts`: o degradê da `luzNoChao`, mas MISTURADO —
  embaça sem acender), derivando devagar. Forte demais, a câmera de sempre
  (a 60 m) vê só lilás: 0,13 de força basta.

A abóbora gigante da casa é a do lote do parque (`LoteDeAboboras`, com
`raio: 4.2`): os gomos, a cara, o cabinho e a folha crescem juntos.

O peso da clareira na câmera de sempre: ~430–480 desenhos e ~355–380 mil
triângulos, quase tudo dos arbustos (cada `arbustoFlorido` é três lotes).

## A Casinha da Abóbora por dentro (`world/halloween/casinhaPorDentro.ts`)

O corredor e a cozinha da bruxa (a 6b do Halloween). O que serve para a
próxima sala de casa assombrada (ou qualquer sala com acabamento):

- **Parede com acabamento** (`parede(comprimento, alto, estilo)`): o corpo
  (papel listrado em canvas, ou a tábua roxa), o lambri um tico para fora
  da face, o friso, o rodapé e a cornija; a BAIXA (do lado da câmera) leva
  lambri e capeamento. A cena a põe entre dois pontos (`paredeEntre` em
  `eventos/halloween/dentroDaCasinha.ts`): a face de dentro na linha.
- **Quadro de olhos que seguem** (`QuadroComOlhos`): o branco do olho é
  PINTADO no canvas, e a pupila é uma malha (com o brilhinho) que anda dentro
  dele para o lado de quem passa — `olhar(ponto)`, a cada quadro, com o
  ponto levado para o referencial do quadro (`worldToLocal`). Barato e vivo.
- **Pêndulo amortecido em lote** (`MorceguinhosNoFio`): cada morceguinho tem
  ângulo e velocidade, e quem passa embaixo dá um empurrão (`passou(x, z)`);
  corpo, olhos e barbante são três lotes refeitos no `update`. O fio rente à
  cornija: mais baixo, eles ficavam na frente dos quadros.
- **Relógio de pêndulo** (`RelogioDePendulo`): o pêndulo e os ponteiros em
  grupos com nome; `bater()` treme a cabeça e pula os ponteiros.
- **Fogão a lenha** (`FogaoALenha`): tijolinho em canvas, a fornalha com as
  chamas (cones acesos que tremem) e a poça de luz, a coifa, e o caldeirão
  do kit com a `PocaoBorbulhando` dentro.
- **Vidro aceso em lote** (`prateleiraDePocoes`): o vidro torneado com o
  branco nos vértices (mais escuro no fundo) e o `acesoPorVertice()`: a cor
  por cópia pinta, e a poção brilha de dentro sem luz nova.
- **Brinquedo de mola** (`FantasminhaDeMola`): o chapéu de bruxa do kit
  treme, pula num arco e cai de lado; a mola é uma hélice de altura 1 (o
  `scale.y` estica) e o fantasminha sobe num oscilador amortecido de
  verdade (passa do ponto e volta). O pano leva um tico de `glow`: perto do
  caldeirão, o verde dele deixava o branco cinza.

O peso do corredor na câmera de sempre: ~370 desenhos e ~75 mil triângulos.

## O salão por dentro da abóbora (`world/halloween/salaoDaAbobora.ts`)

O salão da festa surpresa (a 6c do Halloween). O que serve para qualquer
sala redonda ou "de dentro de uma coisa" (uma concha, um ovo, uma tenda):

- **Sala de casca, de face única, virada para dentro** (`cascaDoSalao`): um
  elipsoide achatado com gomos, sem parede baixa. Toda face aponta para o
  meio, então a câmera vê só a metade de lá e a de cá some sozinha, de
  qualquer giro do Q/R — e nada da casca tapa o salão, porque a borda do que
  se vê é o plano diametral conjugado da direção da câmera (vale para
  elipsoide; com gomos de 5%, quase). De perto (câmera de cena dentro), a
  casca aparece inteira e o teto fecha. Peça solta perto do teto (o lustre,
  os raios de luzinha) fica pendurada do nada na isométrica, como os
  pendentes dos outros cômodos.
- **Furos de verdade numa superfície curva**: a casca é desenhada no PAPEL
  (ângulo × paralelo, em metros), em FAIXAS com as mesmas linhas de paralelo
  nas beiradas (nada racha entre vizinhas), com os furos (os olhos e a boca)
  como `holes` de um `Shape`, cortada fina pelo `TessellateModifier` e só
  então dobrada no elipsoide — o furo sai liso, sem degrau de grade. A porta
  sobe da beira de baixo (um entalhe no contorno, não um furo). A beira de
  polpa cortada de cada furo é uma fita entre a face e a grossura.
- **O que se vê por um furo** mora logo atrás dele: o céu da noite é um
  pedaço da mesma casca, um palmo para fora, com o `pinturaAcesa()` (sem
  luz: acende igual no escuro). O que se vê pela porta mora NA PORTA (atrás
  da folha): por fora da casca, perto da beira do que a câmera vê, ele
  aparecia do lado da porta.
- **Textura por gomo** (`polpaPorDentro`): o `u` vai de uma quina à outra e
  o `v` do chão ao cabinho, então a nervura cai sempre na quina e a polpa
  clara (os fiapos, as sementes) sempre embaixo.
- **Lustre de velas** (`LustreDeVelas`): o ferro fundido numa malha só, e as
  chamas e os halos em DOIS lotes (as chamas tremem pela matriz de cada
  cópia; o halo é o `brilhoEmLote`) — de 30 desenhos para 3. `acender(k)`.
- **Mesa de doces** (`mesaDeDoces`): a saia da toalha com o babado em
  `Shape` de ondas, a boleira com os cupcakes de monstrinho (a forminha
  pregueada puxando os vértices), o bolo de dois andares com a calda
  escorrendo, as maçãs do amor, o pote de pirulitos de espiral (canvas), e
  as balas embrulhadas em lote — no tampo, no morro do caldeirão e no chão.
- **Doce na mão** (`doceDaFesta`): 1,6× o tamanho da mesa, como todo
  comestível de mão (no tamanho de verdade some entre os dedos chibi).

O peso do salão na festa: ~950 desenhos, quase todos dos catorze bichos
fantasiados (são articulados: cada parte que se mexe é uma malha); as peças
do salão somam ~100.

Da 6d, no mesmo arquivo:

- **O palquinho** (`palquinho`, `PALQUINHO`): tablado redondo de tábua
  (canvas), a saia com as pregas feitas puxando os vértices do cilindro, o
  babado de meias-luas em lote, os degraus e a placa "Concurso de
  fantasias" (canvas de 512×242, com a letra de festa). Quem sobe nele é o
  `g.relevo` da cena (o tampo e a rampa dos degraus), não colisor.
- **A plaquinha de voto** (`plaquinhaDeVoto`): a abóborinha de papelão num
  palito, com a carinha e o coração. A cena a põe em cima da cabeça de quem
  vota (a altura do bicho medida pela caixa dele) e a faz subir e balançar.
- **O flash da foto** (`flashDaFoto()` em `core/materials.ts`): um quadrado
  branco colado na frente da câmera de cena, sem profundidade, que apaga em
  0,7 s; um material só no jogo, e a cena mexe na opacidade.

## A cozinha da Tia Liz (`world/cozinhaDaTiaLiz.ts`)

A cozinha atrás da janela da cantina é o molde de PEÇA QUE ALGUÉM USA com as
patas (a coreografia mora em `scenes/cozinhaDaLiz.ts`):

- **Utensílio nasce com a ORIGEM NA PEGA** (o cabo da faca, a alça da
  jarrinha, o meio do cabo da colher de pau) e DE PÉ, como fica na mão: a
  cena pendura na mão sem conta e só gira para deitar na casa. A ponta (a
  lâmina, a concha, o bico) é um deslocamento conhecido a partir da pega.
- **Panela com a origem no CABO** (`FRIGIDEIRA.centro`, `PANELINHA.centro`
  dizem onde fica o meio): segurar pelo cabo e sacudir é mexer a origem.
- **O que muda enquanto ela trabalha é classe ou grupo com nome**: a
  `TabuaDeCorte` (o legume encolhe da ponta e as rodelas aparecem num lote,
  `cortar`/`varrer`/`proximo`), o `RefratarioDaTresLeches` (o pedaço do
  canto é um grupo, os riscos aparecem, `repor`), as chamas `chama-0..3` do
  fogão (`chamaDoFogao`), o que frita na frigideira (`refogado`, `molho`
  com as almôndegas, `tajadas` com a face `crua` e a `dourada`) e as partes
  de cada prato (`caldo`, `macarrao`, `arroz`, `tajada-0`… — a comida
  aparece no prato parte por parte).
- **Líquido e farelo são lotes da cena**: `FioDeLiquido` (o caldo, o creme,
  os três leites caindo num fio esticado entre dois pontos) e `Farelos` (a
  canela, o queijo, o coentro, o óleo espirrando — um `InstancedMesh` com
  gravidade, uma cor por pedacinho).
- **O alcance desenha a peça**: tudo o que ela usa fica na faixa de trás
  (`LUGARES_DA_BANCADA`, `LUGARES_DO_BALCAO`); a faixa da janela é enfeite.
- **O fogão vai GIRADO** na fila (os botões para ela, as bocas para a
  janela), e o balcão térmico ganhou o PASSE (`balcaoDaCantina` tem 45 cm
  livres na ponta, com a pilha de pratos e os potinhos da pitada).
- A tábua e o refratário passam pela `fundir()` na cena (o legume, o pedaço
  e os riscos têm nome e ficam soltos): a vista da cantina caiu de 395 para
  333 desenhos por quadro, a mesma imagem.

## O quintal decorado (`world/quintal.ts`, `world/decoracoesDoQuintal.ts`)

A etapa 1 do `docs/QUINTAL.md`. Peças fixas da cena, no kit `world/quintal.ts`:

- `caixaDeEncomenda(tamanho)` — a caixa do Papita Delivery: papelão de
  quina macia, a junta das abas, a fita adesiva descendo pelas pontas e a
  ETIQUETA em canvas (a batatinha sorrindo e o nome), na frente e no lado
  `+X`. Mora AO LADO DO CAMINHO de lajes, a 2 m do muro: ao pé do pilar o
  muro a escondia (a régua da câmera: 1,35 m de muro escondem 40 cm de caixa
  até um metro e meio atrás dele).
- `painelDeFerramentas()` — a placa de furinhos (eucatex) em canvas com
  moldura de madeira com veio, a pá e a pazinha de lâmina extrudada, o
  ancinho de dentes inclinados, a tesoura de poda abertinha, os ganchos, e a
  prateleira de mão-francesa com o regador de lata torneado, os vasinhos de
  barro empilhados e o barbante. Costas em `z = 0`. (A mão-francesa já
  serrilhou: o braço é mais estreito que o montante, senão as duas faces de
  lado coincidem — o `zfighting.mjs` mede a peça.)

E os móveis do Papita (enfeites, pelo decorador — contrato da skill de
enfeite), em `world/decoracoesDoQuintal.ts`:

- `mesinhaBistro()` — o tampo e a coluna são TORNO (`LatheGeometry`: aba,
  bojo, lábio, os anéis da coluna), os três pés em S e o arco do encosto são
  TUBO por curva (`ferro()`), e o encosto tem duas volutas espirais; a
  almofadinha é uma esfera achatada de trama;
- `espreguicadeira()` — ripas de quina com veio (`uvEmMetrosPorTriangulo`),
  o encosto inclinado num grupo próprio, as rodinhas na cabeceira, e o
  colchonete com a listra (uma quina um fio maior por cima, sem face comum);
- `guardaSol()` — a lona é um torno de perfil curvo, em gomos de cor
  alternada POR VÉRTICE (`toNonIndexed` e a cor pelo ângulo do triângulo),
  numa malha só; o babado é uma meia-lua por gomo; as varetas são tubos.

### Os móveis de usar (etapa 4, `world/moveisDeUsar.ts`)

- **A piscininha** (`piscininhaDePlastico`): o anel inflável é um
  `TorusGeometry` deitado, `toNonIndexed` e pintado em gomos pela cor do
  vértice (o ângulo do centro de cada triângulo; 48 segmentos / 12 gomos casa
  com a emenda); dois anéis empilhados (o de cima desce `topo − tubo`, e os dois
  se cruzam: nenhuma face coplanar). A água é um disco translúcido (não entra na
  `fundir()`), com a textura em canvas correndo pelo `offset`. As marolinhas são
  um `InstancedMesh` de oito anéis (`RingGeometry` deitado) a 1,8 cm acima da
  água, escala zero até alguém chutar. Quem senta fica com o quadril 0,47
  abaixo do topo do tubo (`setSitting(true, 'beirada')`).
- **O fogo de chão** (`fogueiraDeChao`): pedras em dois andares num lote com cor
  por cópia; toras como cilindros apoiados (a ponta de cima no meio),
  orientados por `setFromUnitVectors`; o fogo é `flat(0xffffff)` com
  `instanceColor` (material sem luz multiplica a cor por cópia: um desenho para
  três cores — o `toon` com `glow` NÃO serve, o emissivo é uma cor só);
  faíscas num lote que nasce e some pelo tempo; halo e poça pintados (a poça
  laranja em cima do verde da grama sai LIMÃO: força baixa, 0,3).

- O que BALANÇA é um grupo com NOME dentro da peça (`balanco` no pivô da
  viga, `rede` na linha dos ganchos): a `fundir()` junta o que está dentro e
  o deixa existir, e o uso embala o grupo e leva a âncora dos dois junto.
- A lona da rede é um `PlaneGeometry` dobrado nos vértices: pende no meio
  (seno no comprimento), fecha nas bordas (a rede abraça), junta nos punhos,
  e as listras vão pela COR DO VÉRTICE.
- Deitados numa peça que não está alinhada com o mundo: uma âncora girada no
  `y` (a cabeça para onde a peça quer) e, dentro dela, a de deitar com
  `rotation.x = -PI/2` — a mesma conta da cama do quarto.
- A casinha do Pelusa: a parede da frente é uma `Shape` com a porta em arco
  como FURO (`holes`), extrudada.

### As peças do alto (etapa 3, `world/decoracoesDeParede.ts`)

- `samambaia(n, comprido, semente, pendente)`: o lote de folhas — uma fita de
  contorno em dentinhos, ARQUEADA nos vértices (sobe e cai), girada em roda;
  serve ao vaso de parede e ao macramê.
- `catenaria(a, b)`: os pontos entre duas pontas com a barriga proporcional
  ao vão; o varal, as bandeirinhas e o cordão de lanternas andam por ela
  (lâmpada e bandeirinha em lote, um halo a cada três lâmpadas).
- A treliça recorta cada ripa diagonal pelo quadro (a conta da reta contra o
  retângulo), e não por escala — a ripa escalada passava da moldura.
- Meio vaso de parede: `LatheGeometry` de meia volta (`phiLength = PI`) com as
  costas num plano.

### Os caminhos e os pisos do quintal (etapa 2)

- `caminhoDoQuintal(jeito, trechos)` (`world/caminhosDoQuintal.ts`): o
  caminho por TRECHOS retos em `x` ou em `z`, já no lugar; a cena junta como
  fundo e troca inteiro. As lajes reproduzem o caminho de nascença (82 cm de
  1,03 em 1,03); as pedras são `ExtrudeGeometry` de um círculo torto com
  bisel; o tijolinho e a pedra portuguesa são DECALQUE com a textura em
  canvas e a guia em pé (`uvDeParede`); os dormentes, quina com veio no
  pedrisco. `amostraDeCaminho(jeito)` é o retrato do cartão.
- **Tijolinho em canvas**: a primeira versão era espinha de peixe e de perto
  virou xadrez torto. O que lê é FIADA desencontrada com a junta marcada
  (`tijolosEmFiada`).
- Os pisos (`world/pisosDoQuintal.ts`): `decalque(pontos, mat)` faz o chão de
  qualquer contorno (UV em metros, `renderOrder` 4), `contornoTorto` a beira
  mole de canteiro, `retanguloRedondo` a de deck e tapete, e `borda` espalha
  seixo ou tijolo pelo contorno (a serrilha do canteiro de terra é o tijolo
  de quina deitado em 0,6 rad).

### As decorações dos presentinhos de Natal (`world/natal/decoracoesDeNatal.ts`)

As que saem das caixas do parque nevado (NATAL.md §5.9) e vão para o baú do
quintal: fichas do quintal com `naLoja: false` e `reais: 0`, todas
`fundirComAnima: true` (o que mexe é grupo com NOME ou lote). O que serviu:

- **Globo de neve**: a base é UM torno (`LatheGeometry` de perfil `[r, y]`)
  com o veio de mogno, e os anéis de latão são toros SOLTOS em cima das
  quinas do perfil (nada coplanar). O vidro é uma esfera transparente com
  `renderOrder` 2, e o REFLEXO é pintado: pedaços de esfera brancos e
  `flat` (meia-lua, pontinho, fio) um tiquinho por fora, `renderOrder` 3.
  A neve dentro é um lote de 120 flocos em espiral, presos ao raio do vidro
  na altura de cada um (`frustumCulled = false`). A plaquinha curva é um
  pedaço de cilindro com o texto em canvas ESTICADO na vertical
  (`ctx.scale`) para compensar o UV do arco. O interior é pequeno: aumente
  a cena dentro (×1,5 na casinha) até encher o vidro na foto.
- **Roda dentro do globo**: o mesmo truque da roda de verdade — o aro e os
  raios num grupo que gira, as cabines FORA dele e reposicionadas.
- **Quebra-nozes**: a casaca é UM torno com o perfil da cintura e do peito
  (`raioDaCasaca(y)` dá o raio para encostar botão e alamar), e o QUEIXO é
  um grupo com nome com a barba (lote) e os dentes de baixo, que a `anima`
  abre em pulsos. Os olhos nascem FORA da cabeça (raio + 7 mm): dentro, a
  foto mostrava a cara lisa.
- **Pirâmide**: colunas nas QUINAS do hexágono e velas no meio das faces;
  o carrossel é um grupo com nome que gira, as chamas um lote de 6. A poça
  de luz de vela no gramado: fraca (`pocaDeLuz(0.75, …, 0.1)`), senão a
  grama vira verde-limão.
- **Estrela de papel** (`encaixe: 'pendurado'`, a origem no gancho): as 25
  pontas são dois lotes (cone de base quadrada e triangular) com a pontinha
  vermelha um fio mais grossa e por fora (o mesmo eixo, sem z-fighting).
- **A caixa do parque** (`world/natal/presentinhoDoParque.ts`): o papel
  estampado é canvas (`novaTextura`, uma por estilo), as fitas 4 mm mais
  largas que a caixa, a TAMPA é um grupo com nome que voa (`abrir(u)`), e o
  brilho é um halo + um lote de 4 estrelinhas.

Fotos de perto com câmera de cena (`setCameraOmbro`, frente e costas) no
`scripts/natalPresentinhos.mjs` (`SO=quintal`): a isométrica do quintal
não chega perto o bastante para ver o queixo.

### O carrossel, o trenó e a caixa dourada (`world/natal/decoracoesRaras.ts`, `world/natal/presenteDourado.ts`)

As duas peças GRANDES dos presentes dourados (NATAL.md §5.10), pedidas "o
mais detalhado e bonito que possa fazer": as mais detalhadas do jogo, e o
molde para a próxima peça de vitrine. O que serviu:

- **Desenho é pintado num ATLAS por peça** (`regiao`/`noAtlas`, um canvas
  de 1024 com uma região por superfície: os medalhões e o espelho do
  carrossel, a lateral, o xadrez e a estopa do trenó) e lido pelo UV de
  cada geometria — um material só para tudo que é desenho, e nada colado
  por cima (sem face coplanar). Silhueta é geometria.
- **A lateral recortada é UM traçado** (`Trecho[]` + `tracar(pena, …)`):
  o mesmo serve ao `THREE.Shape` da extrusão E ao canvas que pinta a
  moldura e a filigrana dentro dela (o desenho cai certinho na peça).
  Extrusão com bisel: o grupo 0 são as tampas (o UV é o x,y da forma), o
  grupo 1 as paredes — alise só as paredes (`mergeVertices`).
- **Bicho de tubo**: o cavalinho é um tubo de seção ELÍPTICA que muda ao
  longo de uma curva (corpo, pescoço arqueado, cabeça, pernas dobradas);
  os seis são lotes, um por material, com a pelagem por cópia.
- **Capitonê de verdade** (`almofadaCapitone`): uma grade em losango de
  botões, cada um afundando o estofado num sino gaussiano, e o vinco ligando
  um botão ao outro — o toon desenha a covinha e o losango.
- **Pano largado por cima** (a manta xadrez): uma folha só de face, então
  ganha o AVESSO (a mesma folha invertida, 3 mm para dentro); sem ele, de
  um ângulo rasante a manta sumia.
- **Luz sem luz**: lâmpada é cor por cópia num lote `brilhoEmLote`
  (preto = apagada), lanterna é `haloDeLampada` + vidro com `glow`, e
  `pocaDeLuz` no chão.
- **A caixa dourada**: o UV do papel lido na POSIÇÃO (`uvDoPapel`) — de 0 a
  1 por face, a aba de 12 cm da tampa espremia três fileiras do damasco. O
  laço é de FITA, e não de argola: cada alça é uma gota fechada varrida por
  uma lâmina (`alcaDeFita`, material de dois lados), 21 em três andares. As
  quatro paredes são grupos com nome com a dobradiça embaixo (caem como
  pétalas com `quique`), e a cena diz onde a tampa pousa
  (`pousarATampaEm`): atrás da peça, para não tapar a vitrine.
- **Peça grande saindo da caixa**: a distância da câmera sai da MEDIDA da
  peça e das duas lentes (no celular em pé, a largura manda), e o teste
  confere que os oito cantos dela caem dentro do quadro.

## O provador de Natal (`world/natal/provadorDeNatal.ts`)

O chalezinho de trocar de fantasia na beira do portão do Villa-Lobos (NATAL.md §5.14). O molde de CASINHA DE
TÁBUA de duas águas com a cumeeira para a frente:

- **A fachada é UMA forma**: o pentágono da empena com o ARCO recortado até o chão (porta que toca a borda é
  recorte no contorno), extrudado na espessura da parede — o batente sai de graça; o fundo é o mesmo pentágono sem
  o arco. As paredes do lado são caixas com o `uvDeParede` (o `tabuado` em canvas: quase branco, o vermelho vem do
  material, a junta e o brilho da quina pintados). Por dentro, o forro creme 6 mm para dentro.
- **O telhado** é, por água, um grupo girado com a placa verde-escura (a espessura do beiral) e, 3 mm acima, um
  plano com as ESCAMAS em canvas (o `v` descendo a água, em metros); o manto de neve é a grade do telhado da cabana
  do curling (fofo no meio, a zero nas beiras, a beira de baixo ondulada), o rolo da cumeeira e os pingentes em lote.
- **O frontão**: o lambrequim é UMA forma recortada em meias-luas (`absellipse` ao contrário), pendurada na beira
  de cada água, 20 cm à frente da parede; a placa vai no triângulo do frontão (a 2,8 m ele ainda tem quase 1 m), e
  NÃO entre o arco e a cornija, onde não cabe.
- **O pisca**: as lâmpadas são um lote com cor por cópia (`glow`), o fio um tubo por trecho, e os halos um
  `brilhoEmLote` que pisca pela cor no `update` (no máximo 12 vezes por segundo).
- Na cena: `juntarPorCor` e `fundir` (o vermelho com textura, o forro, o veludo e o latão ficam cada um numa malha).
  As medidas que a cena usa (o colisor e o ponto do prompt) ficam em `PROVADOR_DE_NATAL`.

## A escola por fora (`world/escolaPorFora.ts`, `world/patioDaEscola.ts`)

O prédio de tijolinho da foto do Renan ("escola chique dos Estados Unidos,
de filme") e as peças do pátio (`docs/ESCOLA-PATIO.md`). O molde de PRÉDIO
GRANDE de vários corpos:

- **Rotunda octogonal**: oito quadros (o meio de cada face em `APOTEMA`,
  girado `k·π/4`), e as molduras com o `contornoPoligonal()`
  (`world/molduras.ts`, o `contorno()` para qualquer polígono, com a quina em
  meia-esquadria). A cúpula e a lanterninha são `LatheGeometry` de 8 gomos com
  `phiStart = π/8`, para a quina do torno cair na quina da rotunda, e sem
  índice, para sair facetada. As costuras do metal são um lote de caixas em
  pé na chapa (base destra: `x = dir × normal`, senão o quatérnio sai torto).
- **Ala que encosta na rotunda vai até o MEIO**: começando na face da
  rotunda, sobrava um buraco atrás dela, visto de cima.
- **A janela é uma função** que devolve o furo e põe no lote as barras do
  caixilho (1 cm dentro do tijolo), o peitoril (1 cm abaixo do chão do vão) e
  o lintel com a chave (1 cm acima do teto): rentes, eles brigam com o vão. O
  vidro de todas é uma malha opaca, com o reflexo pintado nos vértices.
- **Lote de caixa de 1 m sem índice**: com três lotes usando a mesma
  `BoxGeometry` na origem, o `zfighting.mjs` acusa 18 pares que não existem
  (ele mede a geometria, e não as cópias).
- **Colisor de octógono é uma caixa por face**: o círculo deixava as quinas
  do plinto de fora, e o `scripts/patio.mjs` mede vértice por vértice.
- **A placa por trás do emoldurado**: o letreiro do portal nasceu 5 mm
  dentro da pedra que o emoldura e sumiu. Plano de texto vai na frente da
  face da caixa dele.
- **A bandeira** (`MastroComBandeira`): um plano 16 × 8 refeito a cada quadro,
  com a onda crescendo do mastro para a ponta e a normal recalculada.
- **O banco do pátio** é o de praça com o ferro bordô: `w.banco(…, cor,
  'praca', corFerro)`.
- **A portaria** (`world/portariaDaEscola.ts`): portão de ferro batido (o
  arco em dois tubos, as volutas em espiral `voluta()`, a placa e o
  medalhão, as folhas com nome e a dobradiça no pilar, abertas por
  `rotation.y = −s · abertura`), a GRADE (mureta, pilares e as lanças em
  LOTE: centenas de barras em dois desenhos) e a guarita octogonal (o mesmo
  molde da rotunda em miniatura, com vidro transparente para se ver a mesa).
  A mureta afunda 2 cm e as travessas do caixilho são um tico mais rasas que
  os montantes: o `zfighting.mjs` pegou os dois.
- **O estacionamento** (`world/estacionamentoDaEscola.ts`): o poste alto com
  as bandeirolas (o pano já recortado em V por `ShapeGeometry`, com o UV
  refeito), a ilha elevada com guia, os batentes em lote, a seta pintada (a
  forma espelhada precisa do índice invertido) e o símbolo da vaga
  acessível. A pintura das vagas é UM decalque de riscos juntados.
- **A junção pedra-grama** é a conta do pavimento (`uniaoSuave` + `mancha`)
  pintada duas vezes — a guia 16 cm maior por baixo, o concreto por cima — e
  a `BeiraDoCaminho` na linha de fora da guia.

## O aeroporto por fora: a peça PREMIUM (`world/aeroporto/`)

A avenida, o terminal e o estacionamento do aeroporto (pedido do Renan: "algo chique com uma vibe premium"). O que faz ler chique, e serve
para o próximo lugar elegante:

- **Poucos materiais, repetidos**: aço branco, madeira ripada, granito e UM fio de luz quente em tudo o que tem função (a guia, a borda da
  cobertura, a cancela, o banco). Nada de dourado nem de cor nova por peça.
- **Vegetação na régua**: capim, lavanda e agapanto em FAIXAS de uma espécie só, sebe e bola aparadas (`jardimPremium.ts`). Canteiro
  misturado lê jardim de casa.
- **Vazio e repetição**: a mesma palmeira imperial a cada 11 m, o mesmo poste, a mesma cobertura. Uma peça única por vista (a escultura).
- **E a bobagem escondida**: em cada peça séria mora uma piada (o caixa que cobra um sorriso). É o que mantém a cara do jogo.
- **Fachada de vidro com o lado de dentro aceso** (`terminalPorFora.ts`): o salão é uma imagem pintada recuada, com o piso e o teto de
  verdade entre ela e o vidro; colada no vidro, lia como pôster.
- **Letra em caixa** (`letrasEmCaixa`): a letra do canvas empilhada em camadas, a última clara. Mais leve que extrudar fonte.
- **Coração de sol** (`coberturaDoCoracao`): um furo de verdade na cobertura e a sombra do motor desenha o coração no chão. Só funciona
  com o sol da cena fixo, e o furo sai do lugar da vaga na direção do sol (`alto / tan`).
- **Carro de fundo com três perfis** (`carrosElegantes.ts`: sedã, cupê, SUV) e a versão `longe`; menores que o Bebito Mobile, que é a
  estrela do lote.

## Depois de criar

Use a peça em pelo menos uma cena e rode o smoke test para ver como ela fica de
verdade (`.claude/skills/aristory-testar`). Peça que ninguém usa não entra no kit.

## Um mural de muitas figurinhas 3D (o dos chaveiros, `world/chales/muralDeChaveiros.ts`)

127 chaveiros de 6 a 24 mil triângulos num painel só pesariam meio milhão. O molde para "coleção exposta":

**A mesma máquina em outro lugar (as duas rodas da sorte)**: a peça mora num `palco` e TODAS as contas dela (os pontos por onde a bolota passa, as
tomadas) continuam no quadro do palco; quem muda de lugar é o palco. Só o que é do mundo (a câmera, os dois, a água) passa por uma conversão
(`no`/`noMundo` em `eventos/chales/girarARoda.ts`). O que diferencia uma da outra é uma tabela de cores (`TEMA`) e um método de enfeites.

- **o retrato do estúdio vira figurinha**: `retratoDe` fotografa cada peça uma vez (o mesmo do painel), e um canvas de 2048 ×
  1024 junta todas num ATLAS; cada uma é um quadradinho com o UV do pedaço dela. O que falta é a mesma foto tingida
  (`source-in`) com "???" por cima, e fotografada SEM halo nem faísca, que sujam o contorno;
- **duas malhas para tudo**: a dos pendurados (os quatro cantos de cada quadradinho são refeitos no `update`, girando em volta
  do pino: balançam e respondem ao cutucão) e a das sombras. Trocar uma de lado é encolher o quadrado a zero na outra;
- **revelar aos poucos**: um retrato a cada 45 ms e a textura subindo de oito em oito (cada subida refaz os mipmaps). A tela é uma
  para o jogo inteiro: na volta à cena está pronta;
- o alto de um painel com telhado mora na SOMBRA do beiral: beiral curto, madeira clara, e a placa com um tico de luz própria
  (`emissiveMap`);
- a tomada de perto vem de CIMA dos ombros (2,75 m de altura, a dupla a 2,35 do painel): as cabeças ficam na beira de baixo do
  quadro e não tapam nada; no celular em pé a câmera vai e volta de uma ponta à outra.

## Chalé premium, por fora e por dentro (`world/chales/chaleVip.ts`, `world/chales/chaleVipPorDentro.ts`)

- **"Premium" é vidro alto, aço escuro fino e LUZ EM FIO**: caixilho de aço preto, cedro claro, pedra, latão só no detalhe, e uma ripa
  fininha acesa (`toon` com `glow`) embaixo de viga, tampo, prateleira e tablado. Nenhuma lâmpada à vista.
- **Janelão com vista é um canvas próprio** (`paisagem`): o `ShapeGeometry` do vão com o UV refeito na caixa dele, e o material com um
  tico de luz própria (`emissiveMap`), senão a parede na sombra apaga a paisagem. Três janelas vizinhas são três pedaços da mesma tela.
- **Sofá em arco** são gomos iguais virados para o centro (`rotation.y = a + π`), do lado da parede: quem senta olha para a câmera.
- **Redoma de vidro some no claro**: opacidade 0,2 mais dois risquinhos brancos de reflexo (tubo fino) é o que diz que há vidro.
- **Tubo de chaminé suspensa** para no meio do alto (4,5 m): comprido até a cumeeira, ele riscava a cozinha na isométrica.
- **Tablado que se pisa** é `g.relevo` com a beira em rampa de 30 cm (`pisoDoSalao`).

## Janela com o cômodo DE VERDADE atrás (a casa grande dos chalés, `world/chales/salaoDaCasaGrande.ts`)

O Renan não gosta de janela pintada: atrás do vidro mora um cômodo modelado, raso.

- **A parede tem o furo** (`parede(…, furos)`; na pedra, os `vaos` do `blocoDePedra`), e a `janela` recebe `comodo`: uma caixa de 95 cm
  com as faces viradas para dentro, a cortina presa dos lados, a prateleira ou a cama no fundo e um abajur.
- **Vidraça grande vista de cima**: a câmera de 34° enxerga o chão, o fundo e a parede do `−X`; o fundo fica a 3,5 m, e o que importa
  (o aquário vivo) mora na parede do fundo, na altura da travessa do meio.
- **Tudo pintado com `claro(cor, k)`** (a luz de dentro) e juntado no fim por `juntarClaros`, UMA malha com a cor nos vértices; os
  vidros e os riscos de reflexo viram duas (`juntarVidros`). Solto, eram 240 desenhos a mais por quadro.
- Nada lá dentro faz sombra: a sombra do telhado já cai na fachada.

## O táxi e o terminal da cidadezinha (`world/aeroportinho/`)

- **Penduricalho de retrovisor fica curtinho**: com o cordão de 15 cm ele cai no olho de quem vai atrás, em toda câmera de frente.
- **Página que se escreve em jogo** (o livro de visitas): a textura de canvas é repintada (`assinarOLivro`, `needsUpdate`), e o que
  foi escrito volta do save ao montar.
- **Papel colado numa malha é FILHO dela, e tudo bem**: a junção passa os filhos para o dono (`salvarFilhos`, `world/fundir.ts`).
  Antes ela os perdia sem avisar.

## Peixe (`world/chales/peixesDoAquino.ts`)

- **O corpo é um tubo de lado achatado** (`corpoDePeixe(centro, perfil)`): a curva no plano `XY`, a boca no começo, e o perfil dá a largura e a
  altura em cada ponto. O `v` do UV vai da barriga ao lombo e os dois lados se espelham, então UMA pele em canvas (`peleDeCarpa`: escama, olho,
  guelra, barriga clara) veste os dois. A emenda da volta tem a normal costurada, senão sobra um risco de luz.
- **O mesmo tubo VIVO é a carpa de pano** (`Koinobori`): a curva é a onda do vento e a malha é refeita no quadro sem criar nada (três tubos de
  208 vértices numa malha só, cada um com a sua faixa da pele). Aberto na boca e de dois lados; o rabo chato em leque sai do próprio perfil.
- **Barbilhão separa carpa de tubarão**, e o peixe em pé se vira de PERFIL para a câmera de sempre.
- **O que voa junto é UMA malha**: aro e cordinha soltos eram um desenho cada (mais a sombra). Eles entram na malha das carpas, com o UV
  apontando para uma tirinha de latão e de creme no pé da mesma pele.

## Guarda-roupa com a roupa DE VERDADE da dupla (`world/chales/guardaRoupas.ts`)

- **Carcaça oca é UMA extrusão**: o contorno do móvel com os vãos como furos, extrudado na profundidade toda; o fundo é um papel de forro em
  canvas. As divisórias, as prateleiras e o canto inclinado saem de graça, sem emenda.
- **`RoupasNoArmario`** pendura e assenta o que a cena passa (`g.wardrobeItems(ARI.id)`, `RENAN.id`) com o `pendurar`/`sentar` da arara, num grupo em
  escala, e só refaz quando a lista muda. Guarda-roupa novo = um `VaoDeRoupa` (o varão e as prateleiras) e um ponto da cena.
- **Porta que abre embaixo de telhado inclinado**: confira a PONTA dela aberta contra a linha do telhado, e não só fechada.
- **Quem abre um móvel fica DE LADO na foto**: de frente para ele, os dois cabelos tapam tudo. No celular em pé, a câmera vem de cima.
