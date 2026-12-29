# AriStory

Jogo isométrico em TypeScript + Three.js + Vite. Um presente: o jogador anda por
cenários que existem de verdade na vida do casal e interage com as coisas.

**Idioma do projeto é português.** Diálogos, nomes de cena, commits, comentários
e documentação em pt-BR. Código (identificadores) em português também, sem
acento — é o padrão do repositório, siga o que já está lá.

## Antes de mexer, leia a skill certa

| tarefa | skill |
|---|---|
| criar/editar um cenário | `.claude/skills/aristory-cenario/SKILL.md` |
| aparência de um personagem | `.claude/skills/aristory-personagem/SKILL.md` |
| criar uma peça de cenário | `.claude/skills/aristory-prop/SKILL.md` |
| criar um bicho (gato, cachorro, passarinho) | `.claude/skills/aristory-bicho/SKILL.md` |
| criar/ajustar uma praga do minigame do jardim | `.claude/skills/aristory-praga/SKILL.md` |
| criar/ajustar uma carta (habilidade) do minigame do jardim | `.claude/skills/aristory-habilidade/SKILL.md` |
| pintar uma memória para o quadro (a partir de uma foto) | `.claude/skills/aristory-memoria/SKILL.md` |
| adicionar/ajustar roupa do guarda-roupa (e o ateliê de tingimento) | `.claude/skills/aristory-roupa/SKILL.md` |
| criar/ajustar um enfeite (decoração) da lojinha da estufa | `.claude/skills/aristory-enfeite/SKILL.md` |
| pôr um prato novo no cardápio do restaurante | `.claude/skills/aristory-prato/SKILL.md` |
| escrever/ajustar uma lição da apostila de português do Gatito | `.claude/skills/aristory-apostila/SKILL.md` |
| som, música ou efeito sonoro | `.claude/skills/aristory-som/SKILL.md` |
| rodar, ver e validar | `.claude/skills/aristory-testar/SKILL.md` |

Elas existem para você **não precisar varrer o código** a cada tarefa. Comece
por elas.

### REGRA DE TODA TAREFA: as duas camadas de skill

Pedido de cenário, personagem, modelo, peça, móvel, bicho, enfeite, roupa,
efeito, luz, interação — **qualquer coisa que se vê ou se toca no jogo** —
começa carregando (com a ferramenta `Skill`) as DUAS camadas, antes de
escrever código:

1. **a skill `aristory-*` da tarefa** (tabela acima): as regras e o kit do
   jogo — o que já existe, onde mora, o que já custou foto;
2. **as skills `threejs-*` que a tarefa pede** (tabela abaixo): a técnica para
   o modelo sair bonito e leve. Foram elas que fizeram a casa e o quarto do
   Ari: textura de canvas, quina arredondada, vaso torneado, folha
   instanciada, luz pintada, abajur de clicar.

Não é opcional e não é "se der tempo": peça nova feita só de caixa e cilindro
liso, sem passar pelas `threejs-*`, é o jeito antigo — o Renan pediu
explicitamente que as novas sejam usadas sempre. Quando uma delas discordar do
AriStory, valem as regras daqui (ver abaixo), mas a técnica entra.

| o pedido | `aristory-*` | `threejs-*` a carregar |
|---|---|---|
| cenário novo ou mexer num cenário | `cenario` (+ `prop` para as peças) | `geometry`, `textures`, `lighting`; `interaction` se tiver coisa de tocar |
| móvel, peça, objeto, modelo | `prop` | `geometry`, `textures`; `lighting` se acende |
| personagem ou NPC | `personagem` | `geometry`, `animation` |
| bicho | `bicho` | `geometry`, `animation` |
| roupa | `roupa` | `geometry` |
| enfeite da estufa | `enfeite` | `geometry`, `textures`, `lighting` |
| praga do jardim | `praga` | `geometry`, `animation` |
| prato do cardápio | `prato` | `geometry`, `textures` |
| efeito (vento, água, brilho, tela) | a do lugar onde ele entra | `shaders`; `postprocessing` medindo no celular |
| clique, toque, arrastar no mundo | a do lugar | `interaction` |
| cutscene, coreografia, movimento | a do lugar | `animation` |
| noite, abajur, poste, sombra | `cenario` | `lighting` |

E sempre, no fim: `aristory-testar` (foto olhada, testes, e o
`scripts/zfighting.mjs` com `SO=` nas peças novas).

### Qualidade é bonito E leve — e leveza nunca custa beleza

As `threejs-*` deixam as peças bonitas com muitos pedaços pequenos (livro,
ripa, puxador, almofada), e cada pedaço é um desenho a mais por quadro. Medido
em outubro: a sala do Ari sozinha desenhava 436 objetos por quadro e 62 mil
triângulos — perto do parque inteiro (547) e quase o dobro de triângulos dele.
Por isso toda peça nova passa também por esta regra. **Não há teto de
objetos nem de triângulos**: o que vale é o princípio abaixo.

**A regra de ouro: só entra mudança de desempenho que NÃO perde nada de
qualidade.** Nenhum detalhe some, nenhuma cor muda, nenhum segmento a menos
numa curva que aparece, nenhuma textura mais pobre, nenhuma sombra a menos. A
foto de antes e a de depois têm que ser a mesma imagem. Se a otimização muda
o que se vê, ela não entra.

O que pode (e deve) ser feito, porque não muda a imagem:

- **Juntar os pedaços de mesmo material numa malha só** — já existe a
  ferramenta: `fundir(peca)` (`world/fundir.ts`, por cima do `mergeGeometries`
  do three; ver `threejs-geometry`). Ela já respeita sozinha os cuidados
  abaixo. No quarto e na casa do Ari ela cortou os desenhos por quadro quase
  pela metade (308 → 158 e 279 → 143, na vista de entrada) com a MESMA imagem:
  comparadas pixel a pixel, as fotos de antes e depois só diferem em 1 a 6
  pixels de quina, por arredondamento. `?semFundir` na URL desliga, para
  comparar. Vale para o que está parado E para o que SE MEXE: o
  que se mexe junto vira uma malha só DENTRO do grupo que se mexe. A folha da
  porta, as almofadas dela, a maçaneta e o olho mágico são uma malha só dentro
  da `dobradica`, e a porta continua abrindo; o tambor da máquina e as roupas
  dentro dele são uma malha só dentro do `tambor`, e ele continua girando. O
  que se mexe SEPARADO continua em grupos separados — o pivô é o que decide.
- **Repetição vira `InstancedMesh`** (teclas, fios de franja, folhas, livros
  iguais): uma malha, centenas de cópias, cor por instância se precisar.
- **Material e textura compartilhados** — já é o padrão do `toon()` (cacheado)
  e das texturas de canvas (desenhadas uma vez). Nunca uma cópia por peça.
- **Luz pintada em vez de luz de verdade** (`pocaDeLuz`, `claridadeDaJanela`,
  `haloDeLampada`): o efeito na tela é o mesmo, e luz nova recompila o shader
  da cena inteira.

Cuidados ao juntar, para não quebrar nada:

- O que a cena ACHA PELO NOME (`tela`, `cupula`, `tambor`, `dobradica`,
  `floreira`, o `userData.livro` da estante que o `quarto.mjs` mede) continua
  existindo com o mesmo nome — junta-se em volta, não por cima.
- A peça que é `highlight` de uma interação ou alvo de `w.clicavel` continua
  sendo o mesmo grupo.
- Quem troca material em tempo de jogo (o abajur que apaga, a TV que liga)
  fica numa malha própria.
- Depois de juntar: foto de antes e depois lado a lado, os testes da peça, e
  o `scripts/zfighting.mjs` (malha juntada não pode criar face coplanar nova).

**O que é só FUNDO** (casas vizinhas, canteiros, sebes, moitas e flores que
ninguém procura pelo nome, ninguém mexe e ninguém toca) usa
`fundirComoFundo(grupo)`: ela apaga os nomes de dentro e junta o grupo
INTEIRO por material — dez canteiros de mesmas cores viram os desenhos de
um. A frente da casa do Ari caiu de 933 para 339 desenhos por quadro assim.
Agrupe por vizinhança (um grupo por pedaço do mapa), para o que está fora da
tela não ser desenhado.

**Efeitos pesados** (filtros de tela do `threejs-postprocessing`, shader
animado, sombra extra, luz de verdade): entram quando melhoram o que se vê, e
sempre medidos no celular — o laboratório, que usa todos ao mesmo tempo, é o
que mais trava. Se um efeito pesa, a saída é deixá-lo mais esperto (desenhar
em resolução menor só o que não se nota, ligar só quando está na tela), e
nunca trocar por uma versão mais feia.

Para medir, no console do jogo: `window.jogo.renderer.info.render` (`calls` é
quantos objetos foram desenhados no quadro, `triangles` os triângulos). Anote
o antes e o depois no commit.

### As skills genéricas de Three.js

Além das `aristory-*`, a conta tem dez skills genéricas de Three.js
(`threejs-*`). São manuais de técnica, não do jogo: ensinam o que o motor ainda
não usa, mas **não sabem das regras daqui**. Quando uma delas discordar das
`aristory-*` ou das invariantes abaixo, valem as do AriStory: a cor sai da
paleta, o material sai de `toon()`/`flat()` (e efeito novo de material entra
no kit, em `core/materials.ts`, nunca dentro de uma cena).

| skill | vale? | para quê, aqui |
|---|---|---|
| `threejs-shaders` | **sim** | `onBeforeCompile` em cima do `MeshToonMaterial` sem perder o degrau do toon: vento em árvore e grama, água ondulando, brilho pulsando. O kit já existe (`core/shaders.ts`, nascido no laboratório); o jogo de sempre ainda não usa |
| `threejs-postprocessing` | **sim, medindo no celular** | contorno de desenho, bloom suave nas luzes, tom de cor por cenário. Código do próprio Three (`three/addons`), sem asset — mas pesa no celular: só entra com foto e medição nos dois |
| `threejs-geometry` | **sim** | `mergeGeometries` e `InstancedMesh` para aliviar o celular, e `BufferGeometry` própria (folha, tecido, curva) |
| `threejs-lighting` | sim | cena de noite, abajur e poste, ajuste de sombra. **Ignore a parte de IBL/HDR**: pede arquivo externo |
| `threejs-interaction` | em parte | `Raycaster` para tocar no mundo (pôr enfeite, peça do xadrez, NPC no celular) — já está no motor (`w.clicavel`). **OrbitControls e afins, só no drone do laboratório**: no jogo a câmera é isométrica fixa (`core/IsoCamera.ts`) |
| `threejs-animation` | em parte | os padrões de animação procedural e easing, e trilhas de keyframe para cutscene (a travessia do computador já é assim). Ossos e morph **feitos em código** servem (a cobrinha e o coração do laboratório); **GLTF e modelo carregado, não**: o corpo é o `CharacterRig`, animado em código |
| `threejs-textures` | **sim, só canvas** | textura procedural em `<canvas>` (o veio, o tecido, o matelassê, o tapete e o assoalho da casa — `world/texturasDeCasa.ts`, `world/texturasDeChao.ts`) e render target (o espelho). Imagem que o Renan quiser pode entrar (ver Invariantes); cubemap e HDR não são a cara do jogo |
| `threejs-fundamentals` | pouco | consulta de transformação e de `dispose`; o motor já está montado |
| `threejs-materials` | pouco | quase tudo é PBR, que não é a cara do jogo. Serve a seção de toon e as propriedades comuns — e nunca para instanciar material numa cena |
| `threejs-loaders` | **não vale** | é toda sobre carregar `.glb`, imagem e HDR, o que a primeira invariante proíbe. Não use neste projeto |

**O quarto e a casa do Ari são o exemplo inteiro, no jogo de verdade**
(textures, geometry, lighting e interaction): o acabamento dos móveis
(`world/acabamento.ts`), o edredom dobrado e a franja instanciada, o armário
oco, a espada-de-são-jorge torneada, os móveis fofos da sala e da cozinha
(`world/moveisDaCasa.ts`), a porta da rua, a luz pintada do abajur e da
janela, e o abajur que apaga num clique — ver "Textura em móvel" e "Luz que
se vê" na skill de cenário, e as seções do quarto e da casa na skill de peça.
Antes de criar peça nova, olhe como essas foram feitas. Para PRÉDIO por fora,
o exemplo é a lojinha da Estella (`world/lojaDeRoupas.ts`): parede com furo
de verdade, moldura com perfil (`world/molduras.ts`), reboco, friso e
tijolinho em canvas (`world/texturasDeFachada.ts`) — ver "Prédio de rua" na
skill de peça. Para prédio de TELHADO, o Mania de Churrasco do clube
(`world/restauranteDoClube.ts`): telha colonial em geometria, toldo por
janela, chaminé com fumaça e eólico girando numa peça fundida, e a mesa com
toalha xadrez — ver "Prédio de telhado" na skill de peça. Para LOJA por
dentro, a boutique da Estella (`world/moveisDaBoutique.ts`): a arara que
pendura o catálogo de verdade em instância (`world/roupasNaArara.ts`), a
boiserie com perfil, o balcão canelado, o pufe capitonê e a escada rolante
que anda
(`world/escadaRolante.ts`) — ver "A boutique da Estella por dentro" na skill
de peça. Para COZINHA E SALÃO de restaurante, o Mania por dentro
(`world/moveisDoMania.ts`): a churrasqueira de tijolinho com os nichos de
lenha em arco e a brasa acesa em lote, o inox escovado em canvas, a pia de
duas cubas abertas com a ducha de mola, o balcão de moldura e almofada com
tampo de granito, a estante do bar de garrafas torneadas em lote, a mesa com
a toalha xadrez caindo nas pontas e o pendente de esmalte — ver "O Mania de
Churrasco por dentro" na skill de peça. Para QUIOSQUE com tema, a sorveteria
do Mano (`world/sorveteriaDoMano.ts`): telhado de escama de chocolate com a
neve escorrendo em casca própria, lambrequim recortado com luzinhas, vitrine
de gelato em cubas abertas e a cadeirinha de coração, e os enfeites da
praça (`world/pracaDeGelo.ts`: cristal lapidado com a borda acesa, poste de
estrela torcida, boneco de neve amassado, a borda como um banco de neve
só) — e o gelo do rinque é o
exemplo de CHÃO que parece matéria (`GeloDoRinque`: fundura por paralaxe,
cintilar e os riscos que os patins deixam) — ver as seções na skill de peça
e na de cenário. Para VEÍCULO, o ônibus da cidade (`world/onibusDaCidade.ts`):
a carroceria é o perfil de lado extrudado com bisel (as caixas de roda
recortadas), as faixas dão a volta e param nas portas, o letreiro de LED em
canvas, as rodas num lote que gira, e a porta, o farol e o pisca com comando
para a cena — ver "O ônibus da cidade" na skill de peça. Para BICHO QUE
NÃO É GENTE, a Valentina (`entities/bichos/Valentina.ts`): flamingo de
verdade, com o pescoço vivo (um tubo refeito a cada quadro) e a ROUPA POR
FICHA num kit à parte (`world/looksDaValentina.ts`) — look novo é uma
ficha nova; ver "Bicho com guarda-roupa" na skill de bicho. Para CARRO (veículo
OCO, com cabine de verdade e montado por FICHA DE DADOS), o Bebito Mobile
(`world/bebitoMobile/`): a lataria é uma pele de fatias (planta de
superelipse, perfil de lado, a grade alinhada às janelas), os vidros são
transparentes com a borracha em filete (`friso`, e não tubo), o teto sai, os
encostos da frente deitam e viram cama com o banco de trás, e a pintura, a
placa e o que vai em cada vaga
(painel, retrovisor, chave, teto, porta-malas, banco de trás, vidro,
para-choque, rodas) saem da ficha do save — ver "O Bebito Mobile" na skill
de peça. Para PLANTA DE JARDIM, o kit das plantas do quintal do Ari
(`world/plantasDeJardim.ts`; hoje é o Papita Delivery que as vende, uma a
uma, para o quintal decorado): cada espécie é um lote para o jardim inteiro
(hortênsia, lavanda, capim de pluma, agave, margarida, costela-de-adão, hera
no muro), a folha é uma fita dobrada na nervura, a haste e a flor dividem a
geometria pela cor do vértice, e o que é fino balança no `Vento` — ver "As
plantas do jardim" na skill de peça. Para CENA QUE SE DIRIGE, a estrada do Bebito Mobile
(`scenes/viagemDeCarro.ts`, peças em `world/estrada.ts`): o mundo posto por
uma conta (`naPista(s, l)`) numa pista curva sorteada por semente, a câmera
de perseguição, o freio que nunca deixa atropelar e o piloto automático do
teste — ver "Uma cena que se DIRIGE" na skill de cenário.

**O laboratório é a vitrine viva delas.** O computador do quarto do Ari abre
a pasta `AriStory_teste`, um mundo de teste (`scenes/laboratorio.ts`, peças em
`world/laboratorio/`) com uma estação por skill: o sistema solar em
hierarquia, o palco com luz de verdade e o ciclo do dia, a vitrine dos
materiais, o holograma/presente/lago/grama de vento, o telão/TV ao vivo/
quadros de pixel/bola espelhada, o coração extrudado/cidade fundida/tornado
instanciado, os cristais de clicar/bola de arrastar/drone, e o robô de
keyframes/cobrinha de ossos/coração de morph — mais a mesa dos dez filtros de
tela. Antes de trazer uma técnica para o jogo de verdade, veja como ela já
roda lá dentro. O motor ganhou para ele: `core/posProcessamento.ts`
(`g.telaComEfeitos`), `core/Apontador.ts` (`w.clicavel`), `core/shaders.ts`,
`g.luzDoCeu`, `g.cameraLivre` e o véu `'digital'` do `goTo`.

Três pontos em que as skills estão **desatualizadas** para o three 0.180 do
jogo (o laboratório já usa o certo): o fim da fila de pós-processamento é o
`OutputPass`, e não o `GammaCorrectionShader`; o `FilmPass` é
`new FilmPass(intensidade, cinza)`; e o `HalftonePass` recebe só os parâmetros
(`new HalftonePass({ shape, radius, … })`), sem largura e altura. E um
defeito do próprio three 0.180: o `GlitchPass` guarda o mapa em `_heightMap` e
lê `heightMap` — o `dispose()` estoura e travava a troca de cena; use o
`glitchConsertado()` de `core/posProcessamento.ts`.

Fora do código, tem mais três documentos em `docs/`: `PERSONAGENS.md` diz
como o Ari e o Renan são de verdade (cabelo, roupa de referência, os NPCs já
mencionados mas nunca modelados) — leia antes de perguntar ao Renan algo que
já está respondido ali. `ARQUITETURA.md` é o motor por dentro.
`CONTEXTO-INTEGRAL.md` e `ROADMAP.md` são um retrato do projeto e do que
falta — **úteis para se situar rápido, mas podem estar desatualizados**; o
`git log` é a fonte da verdade para o que mudou por último.
**O Halloween está FORA DO JOGO desde 2026-11-08 (o Renan mandou tirar),
guardado inteiro para usar outra vez.** A chave e o mapa do que fica guardado
(o parque enfeitado, a festa, a boutique, a casa, as fantasias) moram em
`src/eventos/Halloween.ts`: `HALLOWEEN_NO_JOGO = false` hoje; para religar é
`true` (e trocar `EDICAO_DO_HALLOWEEN` se for jogar a história de novo noutro
ano) — nada foi apagado. As fantasias e coroas já ganhas ficam no guarda-roupa
e as memórias no quadro. O plano e as falas estão em `docs/HALLOWEEN.md`. Os
testes: `?halloween` liga o evento num save à parte; `?semHalloween` mostra o
jogo sem ele. O `SO=aberto` do `scripts/halloween.mjs` pressupõe a chave
ligada (`true`); os demais usam `?halloween` e continuam valendo.
`BEBITO-MOBILE.md` é o plano do carro do casal e das viagens de carro (o
presente do Renan para o Ari, a ficha e as vagas do carro, e as etapas: o
modelo, a quest, a primeira viagem e as demais rotas), também aberto por um
"COMECE AQUI" e com as perguntas ao Renan da próxima etapa.
**O Bebito Mobile está NO JOGO desde 2026-11-12** (o Renan mandou ligar, para o
Ari já ver no link principal: "coloque o que já temos no jogo mesmo"):
`BEBITO_MOBILE_NO_JOGO = true` em `src/eventos/BebitoMobile.ts`. Antes ele
ficou escondido atrás dessa chave desde 2026-11-11, e as etapas novas continuam
entrando atrás dela, por `bebitoMobileNestaPagina()`. Toda etapa
nova do carro (cena, quest, viagem) fica atrás de `bebitoMobileNestaPagina()`;
`?bebito` usa um save à parte para os testes (e `?bebito&licoes=10` já com as
lições 1 a 10 concluídas, só nesse save), e `?semBebito` força o jogo de antes
do carro (é o que os testes do "escondido" usam). A frente da casa do Ari (`frente-da-casa`: o
jardim, a garagem e a rua de casinhas) e a quest do presente já existem,
no jogo desde 2026-11-12 (a frente da casa já está na segunda versão: casa funda, muro
com hera, portão de correr na garagem e plantas novas), e a VIAGEM DE CARRO
também (`viagem-de-carro`: a estrada até o Villa Lobos, dirigida por quem
joga, com bichos na faixa de pedestres, obra, semáforo, buracos, lombada,
poça, ônibus e corações), com o ESTACIONAMENTO do Villa Lobos do outro
lado da rua do ônibus, onde o carro para (a área de andar do parque só
passa da rua com a chave ligada).
**TUDO LIGADO NO JOGO em 2026-12-25** (o Renan: "Pode colocar tudo no jogo oficial, o mapa, as mudanças do onibus, aeroportos, o villa koi, as quests, e pode ligar o evento de natal"): as chaves `NATAL_NO_JOGO`, `VIAGEM_NO_JOGO` e `MAPA_NO_JOGO` estão em `true`. A ORDEM é a história: o Natal primeiro, save por save, e só depois de ele acabar (`FIM_DO_NATAL`) o Capy arruma a mala e o aeroporto se abre (`podeViajar`, em `eventos/aeroporto/feriasDoCapy/fase.ts`); o mini slot dos chaveiros só aparece depois da recepção dos chalés. O que cada endereço liga mora em `src/eventos/pagina.ts`: as PÁGINAS DE TESTE (`?natal`, `?halloween`, `?bebito`, `?portaria`, `?aeroporto`, `?contaFalsa`) mostram só o que testam, cada uma no save dela, e `?semNatal`, `?semViagem` e `?semMapa` mostram o jogo sem cada coisa. **Teste do jogo de sempre abre com `?semNatal`** (é o que os `scripts/` fazem), senão ele cai no meio do evento; o link como a dupla abre é o `scripts/tudoLigado.mjs`.
**O MAPA DE DESTINOS do carro (2026-12-25, pedido do Renan) está no jogo.** É o menu do carro como um mapa de estradas de papel que se desdobra (`src/ui/mapaDoBebito.ts`, `pintorDoMapa.ts`, as figurinhas em `world/bebitoMobile/miniaturasDoMapa.ts`), com o caminho pintado de marca-texto e quem dirige na mesma tela; o lugar que a dupla ainda não conhece é só o vulto dele com "???", e a figurinha é colada depois da primeira ida. Ver "O mapa de destinos" em `docs/BEBITO-MOBILE.md`.
**A VIAGEM RÁPIDA (2026-12-29, pedido do Ari com o jeito do Renan) está no jogo**: "uma cutscene super rápida, mostrando 1 segundo no táxi, 1 no avião e um no
Bebito Mobile", como OPÇÃO; o caminho normal continua. Abre depois que os dois são recebidos na Villa Koi (`RECEBIDOS`): no mapa do carro, uma segunda placa laranja
(o R) e a Villa Koi num cartão-postal; nos chalés, o Caramelo do táxi oferece e abre o mesmo mapa. As contas (por onde passa, onde o carro fica, onde a dupla desce) em
`src/eventos/viagemRapida.ts`, a cena em `scenes/viagemRapida.ts` (~5,5 s; os olhos piscam entre os cortes: o véu `'pisca'`). Ver "A viagem rápida" em `docs/VIAGEM-DOS-BEBITOS.md`.
`BEBITO-MOBILE-DENTRO.md` é o plano (e o mapa do que foi feito) da etapa D, parte 1:
o carro POR DENTRO — entrar na garagem pela porta que gira, descansar com os bancos
deitados e a visão do passageiro na viagem com o piloto automático. Está FEITO e NO JOGO
(chave PRÓPRIA `CARRO_POR_DENTRO_NO_JOGO = true`, ligada em 2026-11-12 a pedido do Renan):
`?semCarroPorDentro` desliga para comparar; `?carroPorDentro` liga na marra.
A atualização de câmeras e chegada foi implementada e validada em preview: carinho com os dois
vistos de frente, descanso visto de cima (sob o pergolado, com corte visual do teto)
e a entrada animada pela cancela até a vaga do coração. O documento do interior
abre com os resultados da validação. O site oficial e seu save são
`https://renanmv0.github.io/AriStory/`: testes e fotos só em preview de outra
origem, antes de publicar em `main`.
`CONTA.md` é a CONTA NA NUVEM (o save de cada um na conta Google, pelo Firebase grátis; decisão do Renan, 2026-11-30): o código mora em `src/core/nuvem/` e está LIGADO desde 2026-11-30 (o projeto `aristory-e877f`, em `CONFIG_DO_FIREBASE`; `null` desliga); o passo a passo do console do Firebase (que só o Renan faz) e as regras (`docs/firestore.rules`, com e-mails de exemplo — os de verdade só no console) estão lá.
**O NATAL (2026) está NO JOGO desde 2026-12-25** (até ali morou só no `?natal`, pedido do Renan, 2026-12-01, como o `?halloween`):
`https://renanmv0.github.io/AriStory/?natal` continua para testar. A chave é `NATAL_NO_JOGO = true` em `src/eventos/Natal.ts`; o
`?natal` (`TESTE_DE_NATAL`) abre o especial num save à parte que nasce do zero (`aristory.save.v1.natal-2026`), sem
a conta na nuvem, e sem ele o jogo é o de antes (conferido cena por cena: as mesmas malhas e interações). O especial
COMEÇA NO QUARTO DO ARI, pelo PEDIDO DO PAPITA (`eventos/natal/pedidoDeNatal.ts`, NATAL.md §1.0: o GATILHO é a notificação do
Papita piscando no monitor — a dupla interage com o computador ("🎄 Ver a notificação") e começa a cutscene dos dois
escolhendo os enfeites, a vitrine só no monitor — nenhuma janela abre —, e a campainha
do caixote; `?natal&ate=caixa` pula para a sala), e segue NA SALA, pela CAIXA DE ENFEITES ("Montar o Natal juntos", `eventos/natal/naSala.ts`): a montagem sem falas
dos dois enfeitando a casa (`eventos/natal/montagemDaCasa.ts`; a árvore detalhada com as pelúcias da turma em
`world/natal/arvoreDaSala.ts`, as outras peças em `world/natal/enfeitesDaSala.ts`; NATAL.md §1.1), e depois a luz
da árvore e a campainha do Papita na sala. Depois da montagem, a CASA INTEIRA fica enfeitada, sem animação de pôr
(pisca-piscas pelas paredes, pela fachada e pelas muretas, o festão da cozinha, as meias, os bicos-de-papagaio, a
casinha de biscoito, a luz um pouco mais baixa; `eventos/natal/casaEnfeitada.ts`, peças em `world/natal/casaDeNatal.ts`;
NATAL.md §1.2), e cada enfeite se vê DE PERTO: tocar nele (ou o E rente a ele) leva a câmera até lá
(`eventos/natal/olharDePerto.ts`; NATAL.md §1.3). Foi feito
quase todo pelo ChatGPT (as peças em `src/eventos/natal/`, a ceia em `scenes/ceiaDeNatal.ts`); os pratos da Tia
Liz na ceia (`eventos/natal/pratosDaTiaLiz.ts`) são daqui. Daqui também a NOITE DOS PRESENTES na ceia (o Noel de Papai Noel
saindo da árvore com o saco — e entalando nela: `eventos/natal/entradaDoNoel.ts`, NATAL.md §2.1 —, os presentes da turma da escola e o CADERNO DE FIGURINOS da Estella,
`eventos/natal/noiteDosPresentes.ts`) e o SISTEMA DE FIGURINOS da turma (`eventos/figurinos.ts`: escolher a roupa de
cada personagem, tecla C/📒; a cena entra com `figurinos: true`), em `docs/NATAL.md` §2 e §3; `?natal&ate=ceia` e
`?natal&ate=presentes` pulam a história até lá no save de teste. No caminho até a ceia, a virada da história é A NOSSA VEZ (`eventos/natal/naBilheteria.ts`, NATAL.md §1.8): na bilheteria do Cookie os dois percebem que só ganharam desde o começo do Natal e decidem dar um presente para cada um; a máquina imprime a LISTA DE PRESENTES (`eventos/natal/listaDePresentes.ts`, os nomes na letra dos dois), que vira o próximo passo do diário ("Lista de presentes: N de 10") até o Pelusa; e, riscado o Pelusa, os dois enchem na sala o SACO da turma da escola que o Noel leva para a ceia (`eventos/natal/sacoDaEscola.ts`). E, antes de tudo na ceia, a CHEGADA DO CAPY (`eventos/natal/chegadaDoCapy.ts`, §1.4): na primeira vez na ceia ele chega numa moto enfeitada (`world/natal/motoDeNatal.ts`), derrapa de lado e voa de cabeça num montinho de neve (`world/natal/montinhoDeNeve.ts`). E, na ceia, a MESA mais larga (7,6 m, um lugar a cada 1,08 m: `LUGAR_NA_MESA` e `PONTA_DA_MESA_ANDOU` em `eventos/natal/mesaDaCeia.ts`, que quem mora nas pontas lê) e a ÁRVORE DOS DESEJOS no lugar do pinheiro da direita (`world/natal/arvoreDosDesejos.ts`, ligada por `eventos/natal/desejosNaCeia.ts`, NATAL.md §1.9): 19 cartinhas da turma penduradas, de clicar (ou o E no pé dela), que abrem na tela cada uma na LETRA de quem escreveu (`eventos/natal/cartinhasDaArvore.ts`, as fontes de mão do Google Fonts no `index.html`, baixadas só quando abrem; os textos são provisórios). E a NOITE DE NATAL DOS DOIS (`eventos/natal/meiaNoite.ts`, §4): a sala de noite, a meia-noite
esperada no sofá, os fogos pela janela e a dança na frente da árvore (`?natal&ate=noite&cena=casa`). E o FIM DO NATAL (`eventos/natal/fimDoNatal.ts`, §5.7, pedido do Renan, 2026-12-09): feito o dia 25, a última noite em casa — os dois no sofá de roupa de Natal e manta, a FOTO DOS DOIS (a tela de verdade, `g.fotografarATela`) e o CARTÃO com a mensagem dele, literal —, e dormir no quarto acaba o Natal (`FIM_DO_NATAL`; tudo que pergunta pelo Natal passa por `natalAtivo(g)`): o parque, o clube, o quintal e a casa voltam ao normal, e os enfeites da casa vão para o baú da garagem, para pôr no quintal (`world/natal/enfeitesDeNatalNoQuintal.ts`); a foto dos dois fica PINTADA no quadro de memórias (`eventos/natal/nossaFotoDeNatal.ts`), do lado do cartão do Renan (`eventos/natal/cartaoDoRenan.ts`) (`?natal&ate=noite25`, `?natal&ate=fim`). E, antes dela, a FOTO DA TURMA na árvore grande (`eventos/natal/fotoNaArvore.ts`, §5.8, pedido do Renan): feitas as seis coisas do dia 25 o parque anoitece com os pisca-piscas acesos, o Pietro arma a câmera no tripé (`world/natal/cameraNoTripe.ts`, a lente alta: a foto um pouco de cima) na alameda, a turma inteira se arruma em três fileiras na frente da árvore com a dupla no meio, o timer, o "Xiiis!", a foto de verdade no cartão e a memória "A foto da turma" (`?natal&ate=foto`). E, desde a primeira neve, os PRESENTINHOS DO PARQUE (`eventos/natal/presentinhosDoParque.ts`, §5.9, pedido do Renan): seis caixas de papel estampado escondidas pelo Villa-Lobos (`world/natal/presentinhoDoParque.ts`); abrir uma solta uma decoração de Natal para o baú do quintal e dá R$ 30 — os dois globos de neve grandes, os dois quebra-nozes, a pirâmide de velas e a estrela de papel pendurada (`world/natal/decoracoesDeNatal.ts`, fora da loja do Papita); as que sobrarem fechadas vão para o baú no fim do Natal. E os dois PRESENTES DOURADOS (§5.10, pedido do Renan: "de uma raridade maior"): caixas roxas de damasco de ouro com a aura acesa (`world/natal/presenteDourado.ts`), que tremem, pulam e ESTOURAM (a tampa voa, as paredes caem como pétalas), e de dentro sobem, flutuando e girando, o CARROSSEL DE CAVALINHOS e o TRENÓ DO PAPAI NOEL (`world/natal/decoracoesRaras.ts`, as peças mais detalhadas do jogo), também para o baú do quintal e R$ 30 cada. E o DIA DE NATAL (§5): os dois acordam no sofá e o Villa-Lobos amanhece
enfeitado, com a árvore grande na praça do cruzamento (`world/natal/arvoreDoParque.ts`, sem tapar nada na câmera de
sempre) e a turma inteira brincando de gorro e cachecol (`eventos/natal/noParque.ts`; `?natal&ate=dia&cena=villa-lobos`), e o parque NEVADO (`eventos/natal/neveNoParque.ts`: o chão de neve fofa com os caminhos varridos, a neve em cima das coisas pela normal no shader, nevando, o céu de inverno por `g.ceuDaCena`, e os enfeites na beira dos caminhos, `world/natal/enfeitesDaBeira.ts`; NATAL.md §5.1 — a NEVE em si cai desde a PRIMEIRA NEVE do quintal, `jaNevou` em `eventos/Natal.ts`, e não só no dia 25; e desde ela também a árvore grande, os postes e os enfeites da beira do parque, e o CLUBE nevado e enfeitado, `eventos/natal/noClube.ts`, NATAL.md §1.7, com a piscina aquecida de vapor e o banho só dentro d'água), com a VIDA NA NEVE (`eventos/natal/vidaNaNeve.ts`, NATAL.md §5.6: as pegadas que somem devagar, o bafo no frio da dupla e da turma, e a neve que cai do galho, às vezes na cabeça, que se sacode — onde neva, no parque e no clube), com as BOLINHAS DE NEVE (`eventos/natal/bolinhasDeNeve.ts`: fazer em qualquer lugar de neve e jogar no par, que devolve, ou na turma; NATAL.md §5.2), e, no dia 25, o LAGO CONGELADO (`GeloDoLago` em `core/shaders.ts`, ligado em `scenes/villaLobos.ts` por `lagoCongelado(g)`; NATAL.md §5.11: anda-se e patina-se em cima, com os riscos dos patins; e o SHOW DO JEAN-LUC, `eventos/natal/showNoGelo.ts`, peças em `world/natal/palcoDoGelo.ts`: o camarote no trapiche, oito holofotes em volta do lago e ~79 s de show com os patos de corpo de baile, na listinha do dia como "A apresentação no lago"; os três kits do Jean-Luc vêm cada um de uma coisa diferente do dia 25 (pedido do Renan, 2026-12-18; `KIT_DO_SHOW`, `KIT_DA_DANCA`, `KIT_DO_CHOCOLATE` em `showNoGelo.ts`): o show dá o KIT QUEBRA-NOZES (vermelho e azul, `world/natal/roupasDeInverno.ts`), a dança dos dois no gelo dá o CISNE DE INVERNO (a Valentina entrega por ele) (o cisne branco e o negro: o capuz de bichinho com bico e a boa de plumas, as asinhas que batem, o tutu de penas e as botinhas de gala prateadas) e o CHOCOLATE QUENTE com ele no banco do ping pong, depois do show — ele descansando no banco, chamando a dupla, e o Walter trazendo as três canecas (`eventos/natal/chocolateComOJeanLuc.ts`, um Jean-Luc só na tela), dá o INVERNO EM PARIS (a boina com azevinho, o cachecol tricolor, o trench creme e as luvas sem dedos), os dois em `world/natal/roupasDoShow.ts`; e a dança a dois no gelo), e o CURLING na beira do rio congelado atrás da clareira (a pista no gramado, só no dia 25; `eventos/natal/curlingNoRio.ts` e `eventos/natal/jogoDeCurling.ts`, peças em `world/natal/pistaDeCurling.ts` e `world/natal/cabanaDoCurling.ts`, regras em `minigames/curling/`; NATAL.md §5.12: a cabana de troncos da Josefina, do Rocco e do Cookie com as plantinhas e a prateleira das pedras — que FICA depois do Natal, sem neve nem enfeite (`cabanaNoParque(g)` em `eventos/Natal.ts`) —, a cena da PEDRA VIVA — o Rocco lançando a Josefina no casco até o botão — e a partida de verdade contra a Cabana, com a TORCIDA atrás da casa — as irmãs de pompom e a faixa, o Gatito narrando e o Walter com o chocolate quente, `eventos/natal/torcidaNoCurling.ts` —, e na primeira vitória o UNIFORME DA CABANA para os dois, vermelho e verde, em `world/natal/roupasDeInverno.ts`; a cena da pedra viva está na listinha do dia como "Visite a cabana da Josefina", e a partida é extra; e a BEIRA DO RIO do Villa-Lobos remontada PARA SEMPRE, dentro e fora do Natal — a margem torta com a areia e a passarela de madeira com guarda-corpo de corda e lampiões no lugar da faixa de pedrinha, `world/beiraDoRio.ts`, pedido do Renan em 2026-12-16), e a GUERRA DE NEVE no campinho de frisbee (`eventos/natal/guerraDeNeve.ts`, regras em `minigames/guerraDeNeve/`: a Gina convida, time contra time, SORTEADOS a cada partida — a dupla sempre junta, com dois da turma, contra os outros quatro (`minigames/guerraDeNeve/sorteio.ts`, a mira acertada para todo sorteio ser justo) —, quem leva vai para a arquibancada do time e o último de pé ganha; na primeira vitória, o KIT DE BONECO DE NEVE para os dois, `world/natal/bonecoDeNeve.ts`; NATAL.md §5.3). E a COREOGRAFIA DE NATAL DAS COELHINHAS (§5.15, pedido do Renan): no dia 25 um tablado na praça da roda gigante (`world/natal/tabladoDasCoelhas.ts`), as três ensaiando nele o dia inteiro, e o "Ver a dança das irmãs" é o show (`eventos/natal/apresentacaoDasCoelhas.ts`, a coreografia é uma conta pura em `eventos/natal/coreografiaDasCoelhas.ts`): a dupla na primeira fila com o Gatito e o Noel, a câmera passeando, e no fim o número do Noel (o trenó, a árvore, a pirueta e o tombo); na primeira vez que a dupla assiste, as três dão o KIT ESTRELA DA PONTA (a escolha do Renan, 2026-12-18; `world/natal/estrelaDaPonta.ts`, `KIT_ESTRELA_DA_PONTA`: a estrela acesa numa molinha, a túnica de pinheiro com as bolinhas que balançam, as meias de bengala, os sapatinhos de presente e o festão com as luzinhas — em pinheiro verde e em pinheiro nevado). E o PROVADOR DE NATAL (§5.14, pedido do Renan): desde a primeira neve, um chalezinho vermelho de tábuas na beira do portão do Villa-Lobos (`world/natal/provadorDeNatal.ts`, montado por `eventos/natal/provadorNoParque.ts`), com o "🎭 Trocar de fantasia" que abre o guarda-roupa direto na aba 👗 CONJUNTOS (era a 🎃 Fantasias) — que veste o CONJUNTO INTEIRO num toque, fantasias, uniformes e kits (`CONJUNTOS` em `world/itens.ts`, `Game.vestirConjuntoInteiro`), ou peça por peça. E a BOUTIQUE NO NATAL (`eventos/natal/naBoutique.ts`, §5.13, pedido do Renan): a loja da Estella enfeitada por dentro e na fachada desde a primeira neve (`world/natal/boutiqueDeNatal.ts`), e, no dia 25, o "Feliz Natal, Estella!" na porta e a HISTÓRIA DO NOEL — um FLASHBACK na loja (o filtro `lembranca` do pós-processamento, que desbota sozinho), o Noel falando acelerado (`say(…, { rapido: true })`) e provando rena, elfo, presente e árvore (`world/natal/provaDoNoel.ts`) numa sessão de fotos NA FRENTE DO ESPELHO DO MEZANINO, com a direção de câmera engraçada (crash zoom, plano holandês, os planos de reação, a escada rolante) (`g.visorDeFoto`/`g.baterFoto`: o visor e a pilha de polaroides), a Valentina dirigindo as poses e a roupa de Papai Noel no fim; vista a história, as quatro roupas que ele provou viram opção dele no CADERNO DE FIGURINOS (`soDepois: HISTORIA_DO_NOEL` no `Look`, `eventos/figurinos.ts`). O look de Natal da turma ganhou um detalhe a mais (a capinha, o pisca-pisca e o guizo, em `world/natal/gorrosDaTurma.ts`; NATAL.md §3). Os testes dele são os `scripts/natal*.mjs` (os do ChatGPT
apontam para `/usr/bin/chromium` e a porta 4274: troque por `/opt/pw-browsers/chromium` e `SMOKE_URL`).
**A VIAGEM DOS BEBITOS (2026-12-22) está NO JOGO desde 2026-12-25** (até ali morou no `?aeroporto`, que continua para testar; chega-se
pela questzinha do Capy, depois do Natal): a ESTRADA até lá (`?aeroporto&estrada`), o ESTACIONAMENTO premium (`?aeroporto&estacionamento`) e o aeroporto em quatro cenas — o saguão, a sala de embarque com a vidraça para os
aviões, o corredor que acopla no avião, e o avião POR DENTRO, que decola e volta (`dentroDoAviao.ts`) —, com a turma trabalhando lá (o Tião, tatu cearense do despacho que vira
bolinha com elogio; a Dona Filó, vaca mineira do café; a Agatha, coruja detetive da segurança; o coala dos travesseiros, a Dona
Preguiça com o Tiquinho na vidraça e o Bento e o Beto de turistas; em `entities/bichos/aeroporto/` e `eventos/aeroporto/turma*.ts`)
e com o avião indo de verdade até o destino (o aeroportinho e os chalés do rio, abaixo). E quem leva os dois até o céu (`eventos/aeroporto/turmaDoVoo.ts`): o Ramón, papagaio mexicano que narra os voos como novela no alto-falante; a Amália, cegonha portuguesa comissária; e os pilotos, o Comandante Themba (avestruz) e a Clotilde (galinha, com lista para tudo). A companhia é a WMB AIRLINES ("Wash My Belly", nome do Renan, do meme do pibble) e o CEO é o PIBBLE, filhote que espera no chão, diz "Wash my belly" e se joga de cambalhota na banheira em cima da mesa de diretoria, no saguão — e a dupla lava a barriga dele (`eventos/aeroporto/ceo.ts`). A DECOLAGEM é uma cena inteira (`eventos/aeroporto/partidaDoVoo.ts`, pedido do Renan): os dois ligam o avião botão por botão, cada um do seu jeito — a Clotilde bica o console em fila, o Themba namora as chaves do alto com o bico e liga o limpador por engano —, e depois o corredor recua, as manetes juntos, o trem dobra e o avião fura a nuvem. No ar, pede-se aos pilotos para pousar: na ida é no aeroportinho, na volta é no aeroporto grande. O ORELHÃO do saguão liga de verdade (`eventos/aeroporto/orelhao.ts`, teclado em `ui/tecladoDoOrelhao.ts`): disca-se qualquer número, e alguns guardam segredos (1508, a data do namoro, leva à dança na frente do painel); a tela não entrega que há segredo; ele toca sozinho, com o Ramón testando o som de tudo; e o 0000 é a voz desconhecida, o gancho do vilão que o Renan quer para o futuro. O CARRINHO DE BAGAGEM se empurra de verdade com o outro sentado (`eventos/aeroporto/passeioDeCarrinho.ts`, por cima do `g.empurrarCarrinho`), e se devolve na fila. E nele se aposta CORRIDA contra o Bento e o Beto (2026-12-23, `eventos/aeroporto/corridaDeCarrinho.ts`, regras em `minigames/corridaDeCarrinho/`): três voltas no globo, o coala de juiz (dorme na contagem), o cafezinho que dá pressa, a espuma, o Tião rolando na pista e o Pibble deitado na última volta. A ESTRADA e o ESTACIONAMENTO (2026-12-23, pedido do Renan: "quando estivermos chegando perto poderemos ver avioes ou aterrisando ou decolando", "algo chique com uma vibe premium"): a rota `casa-aeroporto` do Bebito Mobile termina numa avenida de palmeiras imperiais e espelho d'água (`world/aeroporto/avenidaDoAeroporto.ts`, chamada pela viagem numa classe só, `eventos/aeroporto/naEstrada.ts`), a Dona Preguiça atravessa a faixa enquanto um avião pousa por cima do carro, e o outro decola na frente de quem chega (`avioesNaEstrada.ts`); e a chegada animada leva à vaga do coração do estacionamento (`scenes/estacionamentoDoAeroporto.ts`), com o coração de sol no chão, a água que reflete de verdade (`core/espelhoDagua.ts`), o caixa que cobra um sorriso, o manobrista que foi manobrar um avião, a banheira de rodas do CEO e o mirante dos aviões. Só casa ↔ aeroporto. A chave é
`VIAGEM_NO_JOGO = true` em `src/eventos/ViagemDosBebitos.ts`; o save do `?aeroporto` é à parte (`aristory.save.v1.aeroporto`). O mapa e o
que falta decidir estão em `docs/VIAGEM-DOS-BEBITOS.md` (abre com um "COMECE AQUI"); as falas e os adesivos são
provisórios.
**OS CHALÉS DO RIO, o destino da viagem (2026-12-24), no jogo junto com ela** (`?aeroporto&chales` abre direto lá, no save de teste; pedido do Renan: um
resort de chalés na floresta, "o rio em movimento muito bem detalhado", a casa principal "por cima do rio" e "castores
construindo barragem"): a cena `scenes/chales.ts`, as peças em `world/chales/` (o rio é UMA conta em `planta.ts`; a água em
`core/aguaDoRio.ts`), a família de castores (`entities/bichos/chales/Castor.ts`: Seu Toco, Dona Tora e Gravetinho, nomes
PROVISÓRIOS) e o que se faz lá (`eventos/chales/`: descer o rio de boia, a missão dos cinco gravetos, a foto no meio do rio, o
ofurô, a rede, a fogueira, a roda de cogumelos). E os CHAVEIROS da cintura (pedido do Renan, 2026-12-24, para o gacha que vem): 127 chaveiros de colecionar (a turma, o Cinnamoroll e as coisas do jogo na roda do vovô; o Noel, a Hello Kitty, a Rubina e o resto da turma na da vovó) em `world/chaveirosData.ts` e `world/chaveiros/`, o MURAL deles na chegada do condomínio (`world/chales/muralDeChaveiros.ts`: os que há pendurados, os que faltam em sombra com "???"), um MINI SLOT no alto da mochila que abre a coleção (`ui/painelDeChaveiros.ts`), pendurados num pêndulo que balança andando (`characters/ChaveiroNaCintura.ts`; e um GANCHO no pé do espelho de todo guarda-roupa abre a mesma coleção, pedido do Ari; o mini slot aparece depois da recepção dos chalés; `?aeroporto&chaveiros` dá um de cada para ver). Quem os dá é a RODA D'ÁGUA da casa grande (`eventos/chales/girarARoda.ts`, a máquina em `world/chales/rodaDaSorte.ts`, as contas em `minigames/rodaDagua/`): uma ficha para o castor de madeira, um puxão no rabo dele, e a roda pesca uma bolota que abre num chaveiro; o repetido vira MOEDINHA, que se junta para trocar por um que falta. São DUAS rodas (pedido do Ari, 2026-12-28): a do vovô, e a da VOVÓ depois da ponte, com a segunda coleção (`world/chaveiros/turma.ts`), as contas dela e as mesmas fichas; e o botão PULAR (ou o P) vai direto ao prêmio, nas duas. E as fichas vêm da PESCARIA SEM ANZOL (`eventos/chales/pescaria.ts`, regras em `minigames/pescaria/`): uma cestinha com pão na ponta da vara, e o peixe troca o que achou no fundo por uma migalha e vai embora pulando — nunca parecer que machuca os peixes (pedido dele). E da CACHOEIRA ACIMA (2026-12-25, o minigame que ele escolheu; `&cachoeira` abre direto nela): um toque, um pulo, cachoeira acima, com a espuma atrás, os bichos de carona, o outro vindo atrás como rede (e às vezes pendurado, para puxar), a carpa dourada que vira dragão no portão dos 50 m, os lugares mudando com a altura, a missão do dia e o recorde numa tabuinha (`eventos/chales/cachoeira/`, a cena `cachoeira-acima`, regras em `minigames/cachoeira/`). E o CHALÉ VIP (pedido do Renan, 2026-12-24), maior e mais premium, por fora (`world/chales/chaleVip.ts`) e por dentro (a cena `chale-vip`, `&vip` abre direto lá; `world/chales/chaleVipPorDentro.ts` e `eventos/chales/dentroDoVip.ts`): o gacha dá só chaveiros, e o prêmio secreto é um chaveiro que é uma chave de verdade; quem libera o acesso é o DONO DO CONDOMÍNIO, na CASA GRANDE (pedido do Renan, 2026-12-24; a cena `casa-grande`, `&casa`; `eventos/chales/dentroDaCasaGrande.ts` e `acesso.ts`): o SEU AQUINO, ursão de terno de 2,40 m louco por peixe (nunca comeu nenhum), com o NEMÉSIO, o peixe secretário que emenda uma curiosidade VERDADEIRA em tudo (nomes e falas PROVISÓRIOS), os aquários e os retratos de peixe; na primeira conversa ele dá a chave do CHALÉ DO CORAÇÃO, o dos dois (a cena `nosso-chale`, `&coracao`, menor que o VIP; `eventos/chales/dentroDoNossoChale.ts`), e com o chaveiro-chave na coleção ele dá os parabéns e abre o VIP; e, nos dois chalés em que se entra, um GUARDA-ROUPA (pedido do Renan, 2026-12-28; `world/chales/guardaRoupas.ts`, `eventos/chales/guardaRoupas.ts`), o mesmo de casa, com a roupa de verdade da dupla pendurada, e com o presente do Seu Aquino dentro: o CONJUNTO DE PEIXINHO (roupão, pantufas e toalha na cabeça, azul e vermelho: `world/roupaoDePeixinho.ts`, `eventos/chales/roupoes.ts`); e as janelas da casa grande por fora têm cômodos de verdade atrás do vidro (`world/chales/salaoDaCasaGrande.ts`). Outros minigames de ficha vêm depois, quando ele disser quais. E a CENA DE ABERTURA (pedido do Renan, 2026-12-24; `eventos/chales/chegada.ts`, `&chegada` toca de novo): na primeira vez pelo pórtico, o GRAVETINHO recebe os dois no balcão de graveto dele (`world/chales/recepcao.ts`, a placa "RESEPSÃO", o sininho que fica), de barquinho de papel na cabeça (dobrado do mapa, `world/chales/barquinho.ts`) e boinhas de braço, mostra o condomínio numa respirada só e manda falar com o Seu Aquino na casa grande. E o AEROPORTINHO da cidade de lá (pedido do Renan, 2026-12-24; `docs/AEROPORTINHO.md`, com um "COMECE AQUI"): o avião pousa numa pista de terra com três cabritas, e tudo é tocado pelo CARAMELO, um vira-lata que troca de chapéu e jura que é um primo (nome PROVISÓRIO); a ESTEIRA, burrinha, traz as malas; por dentro, uma salinha só (a alfândega, o café pago com prosa); depois a corrida de TÁXI pela estradinha até o ESTACIONAMENTO DE TERRA dos chalés, e a cena do Gravetinho começa quando os dois cruzam o pórtico (`&cidadezinha`, `&salinha`, `&taxi`). E a QUESTZINHA que leva ao aeroporto (pedido do Renan, 2026-12-25; `docs/VIAGEM-DOS-BEBITOS.md`, "As férias do Capy"; `?aeroporto&convite` começa por ela): o Capy tira férias, briga com a mala de laranjas, convida os dois e deixa um PATO DE BORRACHA na cadeira de salva-vidas; o convite abre o aeroporto no menu do carro, e ele vai junto — na fila vazia do check-in, no avião de boia de unicórnio rosa (escolha do Renan) e de molho numa tina ao lado do ofurô (`eventos/aeroporto/feriasDoCapy/`, `ondeEstaOCapy`). E a SALA DOS DESTINOS (pedido do Renan, 2026-12-25; `docs/VIAGEM-DOS-BEBITOS.md`, "A sala dos destinos e o nome do resort"; a cena `sala-dos-destinos`, `&destinos`, e `&destinos&visto`): uma salinha azul-noite por um portal de janela de avião ao lado do painel de partidas do saguão, com o resort inteiro em miniatura numa ilha flutuante coberta de nuvens que os DOIS assopram (`world/aeroporto/salaDosDestinos.ts`, `maqueteDoResort.ts`, `eventos/aeroporto/destinos.ts`). O NOME do resort mora num arquivo só (`world/chales/nome.ts`): **VILLA KOI**, com dois L, escolha do Renan (2026-12-25) — nunca escreva o nome à mão, use `NOME_DO_RESORT`. E os PEIXES DO SEU AQUINO pelo resort (`world/chales/peixesDoAquino.ts`, `eventos/chales/osPeixes.ts`): a prancha do pórtico, as carpas de pano no vento, a fonte da carpa que cospe, o cata-vento, a almofada e a torneira. Faltam: mais personagens e o mistério, na ordem que ele escolher. O plano está em `docs/CHALES.md` (abre com um "COMECE AQUI").
**O APP DOS CÓDIGOS (2026-12-28, pedido do Renan) está no jogo**: o `nao_abra.exe`, na área de trabalho do computador do quarto (`src/ui/appSecreto.ts` e
`.css`), "só para nós não termos que repetir coisas" — cada um joga na sua conta, e o código põe nela o que os dois já viveram na outra. Hoje são dois: o
Natal de 2026 (a história acabada, as roupas dos dois, as memórias, o baú, os reais e o caderno) e as fantasias do Halloween (sem religar o evento). Os
códigos moram em `src/eventos/codigos/`. **O REPOSITÓRIO É PÚBLICO: o código em si NUNCA é escrito nele** (nem em comentário, teste, documento ou commit), só o
embaralho; quem sabe os códigos é o Renan. Como criar um: `docs/CODIGOS.md`. **Evento novo que acaba ganha o seu código.**
**A REVISÃO DAS TELAS (2026-12-23)** está EM ANDAMENTO desde 2026-12-28 (o Renan mandou começar: "deixe-as muito bonitas e
detalhadas"): menus, armários, mochila, diário e o resto, em `docs/REVISAO-DAS-TELAS.md` (abre com um "COMECE AQUI", a lista por
ordem com caixinhas) e, com as fotos e os rascunhos, em `docs/revisao-das-telas/index.html`. Feitos: os consertos pequenos, o
GUARDA-ROUPA DE CASA (o móvel de madeira, com o retrato de cada roupa num manequim: `world/retratoDeRoupa.ts`), os vestiários, o
ateliê e as araras (cada um com a sua cara, `ui/moveis.ts`), o DIÁRIO em forma de álbum com a foto do próprio momento
(`ui/diario.ts`, `core/fotosDasMemorias.ts`), o quadro de memórias de cortiça e o MENU do letreiro (`ui/menu.css`, ícones em
`ui/icones.ts`). Também feitos: a mochila de
lona (`ui/mochila.css`), o acabamento comum (`ui/acabamento.css`: um jeito só de fechar, `fechar-x`; os botões do celular; a ajuda só na
primeira visita, `ajudaDaTela`), o rostinho de quem fala, o xadrez em mesa de madeira com peças em SVG, o computador com os dois no papel de
parede e o vulto das cartas da estufa. Só falta o calendário (item 8), que se planeja com o Renan. **As teclas** (2026-12-28, pedido dele): o Esc mora num lugar só, `Game.aoEsc` — tela nova que trava o jogo entra naquela lista; tela com teclado próprio (o mapa, o orelhão) trata o Esc nela —, e o Enter vale como o E (`core/Input.ts`). Pergunta nova com saída termina na opção de não fazer ("Agora não"): é ela que o Esc escolhe (`RECUSA`, em `ui/Ui.ts`). **CSS novo de tela começa sempre pela
classe da tela** (ou `:where(.tela)`): nome solto vaza para as outras.
Junto dela, também para DEPOIS do Natal e só no papel: o CALENDÁRIO DE PAREDE (os eventos, reviver os que já passaram e as
datas dos dois), em `docs/CALENDARIO-DE-EVENTOS.md`, com as perguntas ao Renan.
`ONIBUS.md` são os PONTOS DE ÔNIBUS e as linhas (pedido do Renan, 2026-12-25, no jogo oficial): cada ônibus anda UMA
parada (casa ↔ Villa Lobos ↔ clube ↔ escola), e quem vai direto a qualquer lugar é o Bebito Mobile. Os cinco pontos têm
o destino na testeira e o painel das linhas (`world/pontoDeOnibus.ts`, `world/linhasDeOnibus.ts`,
`eventos/pontosDeOnibus.ts`), e o Villa Lobos ganhou a rua do portão com a esquina e as placas de seta até o ponto do
clube (`world/ruaDoPortao.ts`).
`ESTACIONAMENTO.md` continua guardando o plano do futuro fiscal e das recompensas.
Só a chegada animada foi autorizada nesta etapa. O piloto automático também
conta para a nota e para os futuros desbloqueios por boa direção (decisão do Renan).
Depois da validação do interior, a prioridade é criar as rotas parque ↔ clube
e clube ↔ escola, antes do fiscal. Não implementar essas próximas etapas junto.
`ESCOLA-PATIO.md` é o plano do PÁTIO DA FRENTE da escola (o prédio de tijolinho por fora, da
foto do Renan, e o pátio), o primeiro passo da rota de carro até a escola: a etapa 1 (o pátio, a portaria e o
estacionamento) e a 2 (o ônibus para na rua da portaria, e a porta da rua do saguão sai no pátio)
estão no jogo desde 2026-11-14. `VIAGEM-ESCOLA.md` é a VIAGEM DE CARRO até a escola (de casa, do parque e do
clube, e de volta), NO JOGO desde 2026-11-14: a zona escolar, a turma da escola na
estrada (o radar, a torcida com o Gatito de guarda, o ensaio da Valentina e a bola do Flynn, peças em
`eventos/bebitoMobile/escolaNaEstrada.ts`) e a chegada animada até a vaga do coração do estacionamento
(`eventos/bebitoMobile/naEscola.ts`). O próximo passo, pedido pelo Renan, são os carros dos personagens
da escola (não fazer junto).
`LAMBRETA-DA-ESTELLA.md` é o primeiro veículo dos personagens do PARQUE: a Estella de lambreta, com o
sidecar levando uma pilha de roupas de quase 4 m, de capacete e óculos de aviador (`world/lambretaDaEstella.ts`),
no jogo desde 2026-11-15 — e, depois do primeiro encontro, ESTACIONADA no Villa Lobos ao lado da vaga do Bebito; e quando
ela arranca, o lenço da pilha voa e gruda no para-brisa do Bebito, escorrega pelo teto e vai embora
(`eventos/bebitoMobile/panoNoParaBrisa.ts`). `KOMBI-DO-MANO.md` é o segundo: o Mano de Kombi de
sorvete creme e chocolate com granulado, a casquinha de três bolas girando no teto e a neve escorrendo
(`world/kombiDoMano.ts`), no jogo desde 2026-11-15 — chega tocando a musiquinha de sorveteiro, o ar do
freezer EMBAÇA o para-brisa do Bebito uns segundos (`eventos/bebitoMobile/geadaNoParaBrisa.ts`), e
parados lado a lado ele passa uma casquinha para cada um pela janela de venda, direto para a mochila; e,
depois do primeiro encontro, ela fica ESTACIONADA no Villa Lobos, de ré na vaga depois da da lambreta.
`CARRINHO-DO-COOKIE.md` é o terceiro: o Cookie ESPREMIDO num microcarro de bolha rosa-bebê
(`world/carrinhoDoCookie.ts`), no jogo desde 2026-11-16 — as orelhas para fora por cima das portas, a
tromba saindo por um furo com borracha no para-brisa e apertando a corneta, a traseira rebaixada com o
peso dele; parado do lado, ele estende uma caixinha e joga um brigadeirinho para cada um (vão para a
mochila); e, depois do primeiro encontro, o carrinho fica ESTACIONADO (vazio e nivelado) do outro lado da
passagem de pedestres. Na viagem em que ele vem de carrinho, não tem Cookie soprando bolhas na calçada.
`DOIS-CAVALOS-DO-JEAN-LUC.md` é o quarto: o Jean-Luc num Citroën 2CV azul (`world/doisCavalosDoJeanLuc.ts`),
no jogo desde 2026-11-16 — os para-lamas soltos, os faróis de sapo, a faixa tricolor no capô, a capota de lona
enrolada e a mesa de ping pong dobrada no bagageiro; ele dirige EM PÉ NO CAIXOTE, com a cabeça por cima do
para-brisa, de boina e ÓCULOS ESCUROS (pedido do Renan); parado do lado, ele saca um ponto de ping pong pela
janela e quem joga rebate na hora certa; e, depois do primeiro encontro, o 2CV fica ESTACIONADO na vaga vizinha
à do carrinho do Cookie, com o caixote encostado na porta.
`CARRINHO-DE-GOLFE-DA-GINA.md` é o primeiro novo do CLUBE: a Gina, a girafa porteira, no carrinho de golfe do
clube (`world/carrinhoDeGolfeDaGina.ts`), no jogo desde 2026-11-17 — creme e verde da guarita, toldo listrado com
um RECORTE por onde o pescoço sai, giroflex, faróis de cílios, a prancheta de sócios e os cones; parada do lado,
ela pede a carteirinha, passa o pescoço por baixo do toldo até o para-brisa e CARIMBA: o selo "SÓCIO DO CLUBE"
fica colado de vez no Bebito (a vaga nova `paraBrisa` da ficha, gravada no save); e, depois do primeiro encontro,
o carrinho fica ESTACIONADO no lote do clube.
`CARROS-DA-ESCOLA.md` é o plano dos carros da turma da ESCOLA (o Gatito, o Flynn, a Valentina, e a Tia Liz
levando as três irmãs — ideia do Renan), com um "COMECE AQUI". O primeiro CARRO está feito: o conversível dos
anos 50 da Tia Liz e das irmãs (`world/conversivelDaTiaLiz.ts`), no azul e amarelo dos Gatitos com os detalhes
da Venezuela (o arco das oito estrelas, os filetes vermelhos, a bandeirinha, a mala de viagem, o cuatro), no jogo
desde 2026-11-17 — as quatro moram na ESCOLA (casa ↔ escola passou a ter encontro, só elas, depois de a Tia Liz
ser conhecida na cantina); na estrada a Tia Liz conta a história das quatro (só na primeira vez), as irmãs
puxam as palmas na hora certa com o confete, e ela passa uma arepita para cada um; na viagem em que elas vêm de
carro, a torcida não atravessa a faixa; e, depois do primeiro encontro, o conversível fica ESTACIONADO no lote
da escola.
E o FLYNN, sem carro (a escolha do Renan, 2026-11-18): ele vem A PÉ, na corrida matinal, pela calçada e mais rápido
que o Bebito (`eventos/bebitoMobile/corridaDoFlynn.ts`); para do lado trotando, diz que não pode ficar atrás dos
rivais (um lobo rival vem depois), e pede um TOCA AQUI: o vidro do passageiro desce, o braço de quem vai de carona
sai pela janela e a mão encontra a pata dele na hora certa; mora na escola, só depois de conhecido no refeitório,
e na viagem dele a bola não escapa na calçada.
E o RIVAL do Flynn, o ROCCO (decisões do Renan, 2026-11-19): um lobo inventado, capitão dos DOGÕES (a escola rival, de
cachorro, em vermelho e cinza), marrento mas gente boa. O Flynn virou uma FICHA DE ATLETA (`FichaDeAtleta`, em
`entities/bichos/Flynn.ts`) e o Rocco é outra ficha da mesma classe (`entities/bichos/Rocco.ts`, escudo em
`world/uniformeDosDogoes.ts`, atalho `?rocco=x,z,giro`). Na estrada da escola ele corre NO LUGAR do Flynn, sem entrar
no sorteio (`oRoccoCorreNoLugar`): depois de a dupla cruzar o Flynn, a primeira corrida é a dele — chega uivando, passa
o Bebito pela calçada, para e se apresenta (a dupla não sabe quem é), conta que treina para o jogo contra o rival e
solta as farpas. E depois disso ele aparece no GINÁSIO dos Gatitos jogando UM CONTRA UM com o Flynn
(`scenes/escolaUmContraUm.ts`, no lugar do treino solitário, só com o Flynn já no ginásio): uma bola, drible,
marcação, arremesso, rebote e a posse trocando, e a conversa com os dois. As ideias do que vem depois (o jogo de
verdade Gatitos × Dogões, jogar junto com eles, ajustar o Rocco) estão GUARDADAS em `docs/CARROS-DA-ESCOLA.md`, no fim
do §5 — o Renan pediu para voltar nelas mais tarde (nada feito).
E a LIMUSINE CONVERSÍVEL ROSA da Valentina (pedido do Renan, 2026-11-18), com um personagem novo ao volante: o
PIETRO, o pavão motorista (`entities/bichos/Pavao.ts`, nome provisório: quepe, gravata-borboleta, luvas brancas e a
cauda dobrada em serviço, que abre em leque) — o CARRO está feito (`world/limusineDaValentina.ts`, 6,3 m, a Valentina
no sofá capitonê virada para o Bebito, de óculos gatinho, `LOOK_DE_LIMUSINE`), testado pelo `scripts/limusine.mjs`
e pelo atalho `?limusine=x,z,giro`. Desde 2026-11-18 ela está NA ESTRADA (mora na escola, só depois de conhecida no
marketing): a SESSÃO DE FOTOS — o Pietro ergue a câmera antiga, quem joga escolhe a pose, o flash, e a POLAROID
pintada na pose fica de vez no PAINEL do Bebito (`colocarPeca`, gravada na ficha); na viagem dela, sem o ensaio na
calçada. E a primeira chegada de carro à escola depois da foto termina com o DESFILE DO TAPETE VERMELHO
(`eventos/bebitoMobile/desfileDaValentina.ts`: a limusine no portão, o Pietro desenrolando o tapete, o leque aberto,
ela descendo e desfilando); depois, a limusine mora estacionada de lado no lote da escola.
E o GATITO mora na escola (decisão do Renan, 2026-11-18): não sai na estrada; no lugar do carro, o ÔNIBUS ESCOLAR DOS
GATITOS (`world/onibusEscolarDosGatitos.ts`: amarelo americano de nariz comprido, os frisos pretos, "ESCOLA DO
GATITO", o braço de PARE, a linha 67 e as orelhinhas de gato no teto; na segunda versão, a chapa com rebites em
canvas, os vidros pintados com os bancos, faróis, espelhos, escotilhas e rodas detalhadas, tudo impresso num atlas só)
fica sempre estacionado de lado no lote da escola — e DE VEZ EM QUANDO o Gatito está do lado dele, em cima de dois
caixotes, dando banho no ônibus com a esponja (`eventos/gatitoLavaOOnibus.ts`, pedido do Renan); e dá para AJUDAR: o
MUTIRÃO (`eventos/mutiraoDaLavagem.ts`, peças em `world/lavagemDoOnibus.ts`), um na esponja e o outro na mangueira, a
pegadinha do jato no Gatito, a sacudida de gato molhado, o arco-íris no fim e a recompensa: R$ 200 na carteira, toda vez.
E a REGRA DE QUEM APARECE na estrada (`candidatosAoEncontro`, em `rota.ts`): cada
um só aparece nas rotas do lugar onde mora (o destino; se o destino não tem ninguém, a origem; nas duas
pontas com gente, todos); casa ↔ escola tem a Tia Liz e as irmãs, o Flynn ou a Valentina.
`QUINTAL.md` é o plano de DECORAR o quintal da casa do Ari — o decorador da
estufa ensinado a pôr enfeite no chão, no piso, na parede, em cima, pendurado
e de ponta a ponta —, aberto por um "COMECE AQUI" com as decisões do Renan.
A etapa 1 está no jogo, atrás da mesma chave do Bebito Mobile (ligada em
2026-11-12): com a chave, o computador do
quarto abre uma ÁREA DE TRABALHO (`ui/painelDoQuintal.ts`) com a pasta do
laboratório e o **Papita Delivery**, o app que vende as plantas e os móveis
do quintal em reais (`world/decoracoesDoQuintal.ts`); o pedido chega numa
caixa no portão, e se põe no chão pelas ferramentas da garagem
(`eventos/quintal.ts`, a cena `frente-da-casa`). Sem a chave, o computador é
o de sempre.
`PORTARIA-DO-CLUBE.md` é o plano do terceiro minigame grande (Papers, Please na versão fofa, na guarita da Gina),
aberto por um "COMECE AQUI": a guarita NOVA (`world/guaritaDoClube.ts`, maior, com o teto que sai e a porta) está no
jogo desde 2026-11-20, mas SÓ APARECE depois da última noite do Mania jogada (antes, a guarita de sempre; `?guaritaNova` mostra); o desbloqueio (a primeira conversa na guarita nova) está atrás da chave `PORTARIA_NO_JOGO`
(`eventos/portariaDoClube.ts`, `?portaria` para testar, num save à parte), as REGRAS do minigame (etapa 1, sem three) estão em `src/minigames/portaria/`, testadas pelo `scripts/portaria.mjs`; e a CENA, parte 1 (`scenes/portaria.ts`: a primeira pessoa na mesa do meio da guarita, `world/mesaDaPortaria.ts`; a mesa em tela, `ui/mesaDaPortaria.ts`; o pintor dos papéis e retratos, `world/papeisDaPortaria.ts`; os visitantes e o elevador do balcão, `world/visitantesDaPortaria.ts`), testada pelo `scripts/portariaCena.mjs`; e a parte 2a: os visitantes NOVOS de verdade (`entities/bichos/VisitanteDaPortaria.ts`, uma classe montada pela foto do dia, cada um com o seu traço e o seu tique; os Dogões pela `FICHA_DO_DOGAO`) e as carteirinhas refeitas a partir dos modelos (`world/retratosDaPortaria.ts`), testados pelo `scripts/visitantes.mjs`.
A bancada interativa da portaria está documentada em `docs/PORTARIA-BANCADA.md`: alvos 3D optativos durante a trava, três vistas, entrega pelo membro do visitante, sacola com itens físicos e apresentação de acompanhantes/disfarces. **Primeira versão no jogo desde 2026-11-21, a pedido do Renan**: `PORTARIA_NO_JOGO = true`, liberada na conversa com a Gina depois da última noite do Mania. `?portaria` continua usando save separado; não importar esse progresso para o save normal. O teste de cliques reais é `scripts/portariaBancada.mjs`; `scripts/portariaIntegracao.mjs` confere o acesso normal, saves, prêmios e confirmação ao abandonar.
`MINIGAME-RESTAURANTE.md` e `MINIGAME-JARDIM.md` são planos de minigame — o
turno do Mania de Churrasco e o roguelite da estufa da Josefina. **O do jardim
abre com um "COMECE AQUI" de uma página** (estado, mapa do código, números,
decisões do Renan, o que falta): para trabalhar no jardim, leia só ele e a
skill da tarefa; o resto do arquivo é detalhe por seção. `ESCOLA.md` é o
plano de um cenário inteiro — a escola de cursos com o Gatito, o gato de
pelúcia professor —, também aberto por um "COMECE AQUI", e com as perguntas
ao Renan que ainda estão em aberto. `HALLOWEEN.md` é o plano do especial de
Halloween no Villa Lobos (o presente da Estella, o parque enfeitado, os
convidados fantasiados, a caça de doces ou travessuras e o final), também
aberto por um "COMECE AQUI" e com as perguntas ao Renan. São projeto,
não código: nada deles está no jogo até o `git log` dizer que está, e cada um
marca no próprio texto o que já foi construído. Ajuste do minigame começa no
arquivo dele, não no código.

## Invariantes

- **Arquivo de imagem pode entrar (decisão do Renan, 2026-11-30).** A regra
  antiga de "nada de asset externo" foi descartada por ele, a partir da foto
  da turma no álbum da Gina (`eventos/natal/fotoDaTurma.webp`). O jeito da
  casa continua sendo geometria procedural, som sintetizado e textura de
  `<canvas>` — é o que dá a cara do jogo —, mas imagem que ele quiser no jogo
  entra. **Som gravado também, quando ele manda o arquivo** (2026-12-22, o "Wash my belly"
  do Pibble: `src/audio/gravados.ts`; ver a skill de som). **Biblioteca de LÓGICA também pode**: a `chess.js` das regras do
  xadrez da Estella (conhecida só por `entities/ChessEngine.ts`) e o Firebase
  da conta na nuvem (só por `core/nuvem/firebase.ts`).
- **Cor sai de `src/palette.ts`; material sai de `toon()`/`flat()`.** Nunca
  instancie material dentro de uma cena.
- **Cena não conhece o motor.** Ela só usa `WorldBuilder` e `GameAPI`.
- **Peça reutilizável vai para o kit** (`world/props.ts`, `world/furniture.ts`),
  não para dentro da cena.
- Parâmetro com cor da paleta precisa de anotação: `cor: number = P.wood`.
- **São sempre dois em cena.** Cutscene que carrega um tem que carregar o outro,
  e diálogo que cita nome usa `g.companionName()` — o jogador troca com `T`.
  **Exceção: as cenas e conversas do NATAL** (decisão do Renan, 2026-12-11: "durante as cenas e conversas, o
  principal é o Ari sempre"): o rótulo de quem fala é FIXO, `ARI.name` e `RENAN.name` (`characters/cast`), seja
  quem for que o jogador controla — só o rótulo; o corpo de cada um continua seguindo quem joga e quem acompanha.
  Não volte para `g.playerName()`/`g.companionName()` nas falas de `src/eventos/natal/` e da ceia. O que é
  JOGO (a bolinha e a guerra de neve: quem acerta, quem leva) continua por quem joga.
- **O Walter não fala: só late** (o Renan reforçou em 2026-12-15). As falas dele são só variações de "Au"
  ("Au!", "Au, au!", "Auuu…") e o que ele quer dizer é GESTO: `walter.gesto('latir', n, depois)` em
  `entities/bichos/Walter.ts` (`latir`, `reverencia` — a mesura de garçom —, `murchar`, `sacudir`), e quem está do
  lado traduz na fala seguinte. Vale para toda cena, toast e balão.
- **Nada de rato no jogo.** O Ari tem fobia de rato de verdade: nenhum
  rato, camundongo ou ratazana — nem bicho, nem praga, nem fantasia, nem
  enfeite, nem desenho. (Golfinho e barata também não entram, decisão do
  Renan; ver a skill de praga.)
- **Fala escrita pelo Renan vai literal.** Se ele deu o texto de uma interação,
  use exatamente aquele texto.
- **Perna e braço esquerdos nascem em `x` negativo**: `rotation.z` positivo
  neles empurra para DENTRO do corpo, não para fora. Já causou bug real
  quatro vezes (frisbee, sentado, patinação, manga de quimono) — ver a skill
  de roupa para o padrão certo.

## Validar

```bash
npm run typecheck
npm run build && npx vite preview --port 4173 &
node scripts/smoke.mjs   /tmp/aristory  # fotos das cenas + erros de console
node scripts/ride.mjs    /tmp/ride      # roda gigante: bilhete, primeira pessoa na cabine e olhar em volta
node scripts/retrato.mjs /tmp/ari       # camera colada no personagem
node scripts/mecanicas.mjs /tmp/mec     # escolha, cena do sofa e frisbee
node scripts/beijo.mjs   /tmp/beijo # o beijo da dupla e os coracoes
node scripts/quiosque.mjs /tmp/q    # de perto: sorveteria, bilheteria e bar
node scripts/frisbee.mjs /tmp/fr    # o passe de volta do parceiro, medido
node scripts/forca.mjs   /tmp/fo    # a barra de forca: mais tempo, mais longe
node scripts/menu.mjs    /tmp/menu  # o menu e o recomecar do zero
node scripts/teclas.mjs  /tmp/tc    # as teclas no computador: o Esc volta um passo por vez (a parte do menu, a tela aberta, a pergunta pelo "Agora não") e, sem nada aberto, pausa — o relógio e as esperas das cenas param —; as setas, o E e o Enter no menu; o Enter vale como o E; o J e o I não abrem por cima de uma fala; o computador volta do Papita para a área de trabalho; o enfeite na mão se cancela; e a mesa da portaria pergunta antes de sair. SO=pausa|fala|telas|enfeite|portaria
node scripts/volume.mjs /tmp/vo     # o volume no menu: de fábrica 70% (o som de sempre), arrastar com o mouse e com o dedo, o zero e o alto-falante são o mudo (e volta ao de antes), ← → e o E no teclado, guardado ao recarregar, o ganho de verdade, o máximo sem estourar, e as fotos no computador e em três telas de celular
node scripts/backup.mjs  /tmp/bk    # o backup do progresso no menu: copiar o código (igual ao save), o navegador apagando o save, restaurar com dois toques (o progresso volta e o de antes fica na cópia …antes), o código ruim recusado sem mexer no save, e o painel no celular
node scripts/conta.mjs   /tmp/ct    # a conta na nuvem (docs/CONTA.md) com o banco falso (?contaFalsa): escondida sem a configuração do Firebase e nas páginas de teste, entrar, guardar sozinho, outro aparelho recebendo sem pergunta, vai e volta, os dois mudaram (a pergunta com os dois lados, o perdedor no anterior), a aba velha que não grava por cima, o Recomeçar e o save estragado sem apagar a conta, o navegador que apagou, sair e outra conta, e o celular
node scripts/juntar.mjs            # juntar os progressos de dois aparelhos (`core/nuvem/juntar.ts`), sem navegador: as contas (fichas, dinheiro, recorde, memórias, roupas), e a conversa com uma conta que demora: o que se ganha enquanto ela responde não some, nada troca no meio de um minigame, e um envio sem resposta não conta duas vezes
node scripts/duasAbas.mjs           # duas abas do jogo no mesmo aparelho: a velha não grava por cima da nova, e recarrega com o progresso novo quando alguém volta a ela; uma aba sozinha nunca recarrega
CODIGO_NATAL="…" CODIGO_HALLOWEEN="…" node scripts/codigos.mjs /tmp/cod # o app dos códigos do computador do quarto (docs/CODIGOS.md): as REGRAS (as memórias do código iguais às das cenas; nenhum código escrito no repositório); o NATAL (o computador à mão com a notificação esperando, o errado que não muda nada, o certo contando o que falta, "Agora não", a entrega que grava antes da animação, o quarto refeito sem passo nem campainha, roupas, memórias, baú e reais, usar de novo, e DESFAZER voltando ao save de antes); e o HALLOWEEN (as roupas, sem religar o evento). SO=regras|natal|halloween; SEMENTE=save.json; CEL=1 em pé, CEL=deitado
node scripts/natalPedido.mjs /tmp/pd # a abertura do Natal (?natal, save do zero, NATAL.md §1.0): o jogo abre no quarto com o gatilho (nada começa sozinho: o aviso, a notificação piscando no monitor com foto de perto, o "🎄 Ver a notificação" no computador) e, com o E, a cena do pedido do Papita (o Ari sentado com as mãos no teclado, o Renan de pé do lado, nenhuma janela do computador aberta), fala por fala com o que a setinha marcou na vitrine do monitor e o "Pedido feito!", fotos das duas tomadas, a campainha, a flag e a memória, a sala com a caixa e o "Montar o Natal juntos", recarregar sem repetir, jogando com o Renan, e sem o ?natal o quarto de sempre. SO=cena|renan|fora; CEL=1 no celular em pé
node scripts/natalMontagem.mjs /tmp/nm # o gatilho do Natal (?natal&ate=caixa: o pedido do Papita já feito): o jogo abre na sala com a caixa de enfeites e a árvore só de galhos, o "Daqui a pouco" sem mudar nada, a montagem sem falas tomada por tomada (uma foto de cada: caixa, galhos, pisca, bolas, pelúcias, porta, mesa, janela, estrela e pronto, a árvore só ganhando peça), a flag e a memória "Enfeitando a casa", a luz da árvore, a campainha na sala e o Tatá, e recarregar com a casa montada. CEL=1 no celular em pé; VEZES=3 a pressa
node scripts/natalDePerto.mjs /tmp/dp # os enfeites de Natal de perto (?natal&ate=ceia&cena=casa): de pé em cada ponto de interação, quem tapa o close vai para um lugar livre fora do quadro, e ninguém da dupla no quadro de cada foto; de pé no ponto de cada móvel o prompt continua o dele, o E nas meias (a câmera de cena entra e sai, quem tapava vai pro lado), o clique de longe na casinha (a dica dela, a dupla sem pular), a ponta do festão, no celular o dedo na árvore ainda é manche e o toque na almofada abre o close, e as fotos de cada close. SO=prioridade|lugares|e|clique|dedo|fotos; IDS=meias,arvore; CEL=1
node scripts/natalCaminho.mjs /tmp/nc # o caminho do Natal até a ceia e ao dia 25 (?natal, NATAL.md §1.6): o lembrete "Natal: próximo passo" no topo do diário em cada ponto da fila, depois da ceia, e no dia 25 a LISTINHA "Dia de Natal: N de 6" com o ✓ (a árvore, as nove conversas da turma contadas, a bolinha no par, a guerra, e com os nomes do Renan "Visite a cabana da Josefina" — a pedra viva — e "A apresentação no lago" — o show) dando lugar, com as seis feitas, à última noite em casa (e nenhum sem o ?natal), o CARTÃOZINHO do próximo passo no canto da tela (o mesmo texto, escondido com o diário e numa fala, a pílula fechando e abrindo, longe dos botões), os avisos da sala (a árvore apagada; o Pelusa esperando o floco depois da Gina), os rótulos da porta da boutique e da guarita, e o save de verdade intacto. CEL=1 no celular em pé
node scripts/natalArvoreDosDesejos.mjs /tmp/ad # a árvore dos desejos da ceia (NATAL.md §1.9, ?natal&ate=presentes): no lugar do pinheiro da direita (o do Noel continua), as 19 cartinhas na copa, o colisor, o E no pé, a dupla fora do quadro do close, o peso e as fotos; LER (o E, a cartinha destacada, cada uma na tela com uma foto, o "A próxima" passando pelas 19, as flags, a memória e as 17 letras baixadas) e CLICAR (a dica e o clique abrindo aquela). SO=mundo|ler|clicar; CEL=1
node scripts/natalPratosDaLiz.mjs /tmp/liz # os pratos da Tia Liz na ceia de Natal (?natal, só na branch do Natal): o pan de jamón e a tres leches pousados no tampo da mesa da família dela, na frente dela, ela viva; fotos de perto; a conversa da tres leches (a espátula leva o primeiro pedaço ao pratinho, medido, a flag e a memória "Bolo que chora"), a do pan de jamón, e recarregar com o pedaço no pratinho. CEL=1 no celular em pé
node scripts/natalChegadaDoCapy.mjs /tmp/cc # a chegada do Capy de moto na ceia (?natal&ate=ceia, NATAL.md §1.4): toca sozinha na primeira vez (o Capy some da mesa, a dupla presa), plano por plano com o relógio da cena parado (o farol na alameda, de lado, a lanterna, a derrapagem deitada, o voo no alto, de cabeça no montinho furado, esperneando, saindo, a sacudida e o tudo bem de pé no chão), as falas na ordem (a Josefina, o Flynn, o Rocco, o Capy, quem joga), a flag, a memória, a turma toda na mesa enquanto a chegada toca (quem fica de pé na ceia viva volta ao posto no fim), a moto estacionada com o capacete no banco, o buraco e a marca no chão, o Capy de volta à mesa, recarregar sem repetir, o "Rever" e o save de verdade intacto. CEL=1 no celular em pé; SEM_FOTOS=1 só as contas
node scripts/natalCeiaViva.mjs /tmp/cv # a ceia de Natal de noite e viva (NATAL.md §1.5, ?natal&ate=presentes): a noite medida (o fundo e a névoa escuros, a luz da festa do lado da câmera, a MESA CLARA e a neve em volta escura medidas na foto, o escuro-da-noite, as poças de luz no chão, o céu de cúpula com a lua e as estrelas só nas câmeras de cena e escondido na isométrica), o peso, e as fotos da isométrica (de perto, de longe e girada) e das tomadas de cena (a turma, o céu por cima da roda, as lanternas, a mesa); e a CERCA (a cerca, o arco e os enfeites na neve pelo nome, nenhum mourão dentro de onde se anda, o vão do arco e o caminho da moto do Capy livres, o pisca piscando, e as fotos: a dupla debaixo do arco, o arco de fora e de dentro, o trenó, as bengalas, as renas, os bonecos e os lampiões); e a TURMA DE PÉ (o Cookie nos doces, o Tatá no chocolate, um Dogão na fogueira e a Gina no arco, as cadeiras deles vazias, e TODOS NA MESA na hora da foto — o brinde e cada fala da noite dos presentes — e de volta aos postos) e o que FAZER (o brigadeirinho na mochila, o chocolate quente, sentar perto do fogo, a foto no trenó com o flash, o boneco de neve passo a passo e ficando ao recarregar, as memórias e os dois fora dos colisores). SO=olhar|cerca|turma|fazer; CEL=1 no celular em pé
node scripts/natalPresentes.mjs /tmp/np # a noite dos presentes na ceia (?natal&ate=presentes): o "Chamar o Papai Noel", a cadeira vazia, a ENTRADA do Noel pela árvore (o relógio dela parado em cada momento, com foto: as luzes baixando e a estrela piscando, a espiada, entalado nos galhos, a árvore balançando, o voo, sentado tonto e o "Ho, ho, ho!" com o leque e o confete; e depois a luz, a árvore e a estrela de volta e as peças da cena fora; e a caminhada até o palco dando a volta na moto do Capy, com a câmera junto: cinco pontos com ele no meio da tela e nada na frente, e nenhum colisor atravessado), os quatro lotes de presentes da escola e o caderno da Estella (uma foto por fala), as flags e a memória, os presentes pousados no tampo, o Noel de volta à cadeira, recarregar; o CADERNO (a tecla C, "Aqui agora", vestir o Natal no Mano na hora, guardado, Escape, De sempre) e o 📒 no celular. SO=cena|caderno|celular; CEL=1 a cena no celular em pé
node scripts/natalMeiaNoite.mjs /tmp/mn # a noite de Natal dos dois (?natal&ate=presentes): o "Ir para casa esperar a meia-noite" na ceia só depois dos presentes, a sala de noite com o relógio em cima da TV, o sofá esperando, a cena (a conversa, o relógio até 23:59:50, os dez tiques até a meia-noite em ponto, os fogos medidos no ar, a dança na frente da árvore), a flag, a memória, o sofá de volta e a sala de sempre ao recarregar; a MÚSICA de cada lugar (a ceia, a canção de sininhos da sala de noite, a casa de sempre de manhã, o parque e o clube nevados com a de Natal, e o parque de sempre sem o ?natal); e RECARREGAR no meio (a meia-noite marcada sem o dia 25: ele chega sozinho, com o aviso). CEL=1 no celular em pé
node scripts/natalDia.mjs /tmp/nd   # o dia de Natal no Villa-Lobos (?natal&ate=dia): antes do dia 25 (desde a primeira neve do quintal; antes dela, nada) a neve, a árvore grande, as bengalas e os enfeites da beira, sem a turma nem o "Olhar a árvore", e no meio dos presentes a árvore sem tapar quem espera presente; a árvore grande no cruzamento (o colisor, as luzinhas piscando, e a SOMBRA dela medida: nenhum ponto de conversa nem personagem atrás dela na câmera de sempre), a turma toda no parque de gorro e cachecol (o Noel de Papai Noel), a corrida em volta da árvore, as conversas, a memória "Natal no Villa-Lobos", o clube e a escola vazios, fotos de longe e de perto e o peso. CEL=1 no celular em pé
node scripts/natalClube.mjs /tmp/ncl # o clube no Natal (NATAL.md §1.7): sem o ?natal e antes da primeira neve o clube de sempre (as mesmas malhas, de banho); com neve (?natal&ate=ceia&cena=clube) o chão e o deque trocados, a neve em cima, a piscina, as mesas e as espreguiçadeiras limpas, o céu de inverno, o vapor subindo, os guarda-sóis fechados, a árvore com colisor e a SOMBRA dela sem tapar ninguém, os piscas piscando, os enfeites longe das interações, os pontos dos presentes lá, a roupa por pessoa (quem entra na água vai de banho e volta ao sair), as fotos e o peso. CEL=1 no celular em pé
node scripts/natalFinal.mjs /tmp/nf # o FIM do Natal (NATAL.md §5.7): no dia 25 pela metade a casa de dia e o sofá de sempre; o PARQUE (com cinco de seis ninguém chama; com a sexta coisa da listinha feita, quem acompanha chama para casa, uma vez só); a ÚLTIMA NOITE (?natal&ate=noite25: o lembrete, a sala e o quarto de noite com a canção de sininhos, o "Daqui a pouco", a cena no sofá — de roupa de Natal sem as botinas, a manta no colo, a conversa, o "Xiiis!", a foto que é a tela de verdade, o flash, o CARTÃO com a mensagem do Renan na Kalam e a foto na polaroid —, a flag, o lembrete da cama e recarregar sem repetir); o FIM (a cama "Dormir: o fim do Natal", o "Ainda não", o boa noite, a flag do fim, a memória "Nosso primeiro Natal", a roupa de antes de volta, sem lembrete) e o DEPOIS (o parque, o clube e o quintal sem neve nem enfeite, a casa de volta ao normal sem nada de Natal, os 8 enfeites dela no baú do quintal, e o atalho ?natal&ate=fim igual). SO=antes|parque|cena|fim|depois; CEL=1 no celular em pé
node scripts/natalFoto.mjs /tmp/nfo # a FOTO DA TURMA na árvore grande (NATAL.md §5.8): a NOITE (no dia 25 pela metade é dia e sem tripé; feitas as seis coisas, quem acompanha comenta, o céu escurece medido, os postes acendem, o tripé aparece com a Valentina e o Pietro do lado, o prompt e o lembrete), a FOTO (?natal&ate=foto: já de noite, a turma e os moradores do parque nas três fileiras sem ninguém em cima de ninguém, as falas na ordem, o timer, o "Xiiis!" na tomada da lente, o cartão com a foto de verdade, a flag, a memória, o tripé guardado, o lembrete da última noite e a sala oferecendo o sofá) e o DEPOIS (ate=noite25 de noite sem tripé; a sala sem o sofá antes da foto). SO=noite|foto|depois; CEL=1 no celular em pé
node scripts/natalPresentinhos.mjs /tmp/npr # os presentinhos do parque (NATAL.md §5.9 e §5.10): sem o ?natal e antes da primeira neve nenhuma caixa; com neve (?natal&ate=ceia) as seis e os dois dourados no lugar (nada encostando, longe das conversas; o dourado com mais folga), os avisos uma vez só, fotos e o peso; os DOURADOS (a caixa tremendo, o pulo, o estouro, a peça subindo e flutuando INTEIRA na lente e girando, a tampa pousada atrás, R$ 30, o baú, a memória dos dois, recarregar); ABRIR (o prompt, a câmera de cena, a tampa voando, a decoração subindo, a fala, R$ 30, a decoração no baú, a caixa e o colisor sumindo, a dupla andando de novo, recarregar sem repetir, as seis e a memória); o FIM (as fechadas no baú sem os reais, uma vez só, os dourados também, e o save de antes deles); e o QUINTAL (as seis postas pelo decorador — a estrela pendurada —, e o carrossel e o trenó num quintal à parte, a pegada medida, o que mexe mexendo, fotos de frente e de costas, o peso). SO=sem|parque|dourado|abrir|fim|quintal; CEL=1 no celular em pé
node scripts/natalArvore.mjs /tmp/na # a árvore grande DE PERTO (?natal&ate=dia): o "Olhar a árvore de Natal" desliza da isométrica e dá a volta nela (a inteira por cima dos ombros da dupla, os presentes do pé, o meio, de baixo até a estrela, a inteira de novo), plano por plano com foto, ninguém da dupla nos planos de perto, ninguém correndo entre a câmera e a árvore, o show das luzinhas e o pisca de sempre de volta, as duas falas, a memória e a isométrica de volta. CEL=1 no celular em pé; VEZES=3 a pressa
node scripts/natalVidaNaNeve.mjs /tmp/vn # a vida na neve (?natal&ate=dia, NATAL.md §5.6): a neve de pisar perguntada por raio (gramado sim; caminho varrido, praça e lago não), as PEGADAS (os dois andando 6 m deixam a fila de botas, no caminho varrido não, e somem com o tempo), o BAFO (da dupla e da turma, com foto de perto do Ari e do Cookie), a NEVE DO GALHO (passar rente derruba, e na cabeça: cai, pousa no cocuruto, a sacudida e o par rindo, com foto de cada momento), o peso (+3 desenhos), o clube nevado com pegadas, e sem o ?natal nada disto. SO=chao|pegadas|bafo|galho|peso|clube|sem; CEL=1 no celular em pé
node scripts/natalLago.mjs /tmp/nl # o lago congelado do dia 25 (NATAL.md §5.11): sem o ?natal, antes do dia 25 e depois do Natal a água de sempre (o material, o anel da beira, as ninféias, as libélulas, os tigres-d'água, o mergulho dos patos e a ponta do trapiche); no dia 25 (?natal&ate=dia) o gelo, o lago andável varrido ponto a ponto (só o trapiche, o tronco e o taboal seguram), a cerca do trapiche fechada, o chão escorregando no lago e no rinque (e não na neve), os patins riscando o gelo do lago e não o do rinque, a primeira volta do rinque fora do lago, o peso e as fotos. SO=sem|gelo; CEL=1 no celular em pé
node scripts/natalShow.mjs /tmp/ns # o show do Jean-Luc no lago congelado (NATAL.md §5.11 parte 2): sem o ?natal e antes do dia 25 nada do show; no dia 25 (?natal&ate=dia) o camarote no trapiche, os oito holofotes fora do gelo, de colisor e de interação, o peso com e sem o palco; e o SHOW sentado no camarote (a plaquinha e a pergunta, o relógio parado em cada momento com foto: os holofotes varrendo, o toc-toc, o gelo estourando, o cisne, a pirueta de costas, o corpo de baile, o dominó de patos, o quádruplo em câmera lenta, o gorro no patinho, a barriga até o camarote, as cores do final e a plateia), as falas na ordem, a memória e tudo de volta (os holofotes apagados, o buraco fechado, a dupla de pé no trapiche) e o "de novo"; e os KITS (com o quebra-nozes já ganho o show não dá kit: o convite, o Jean-Luc descansando no banco do ping pong — um Jean-Luc só na tela, e o "Sentar no banco" de sempre dando lugar ao dele —, o chamado ao passar perto, o CHOCOLATE com as sete tomadas (o Walter servindo as três canecas, o bigode de chantilly) e as falas, o inverno em Paris, a memória e tudo de volta, e o show seguinte sem convite). SO=sem|palco|show|kits; MARCOS=C_RACHA,C_SALTO fotografa só esses; VEZES=4 acelera; CEL=1 no celular em pé
node scripts/dancaNoGelo.mjs         # a coreografia da valsa no gelo, sem navegador (eventos/natal/coreografiaNoGelo.ts): o relógio varrido de 5 em 5 ms sem salto (posição, giro e pose — o passo de um décimo anda um décimo), a velocidade de gente (com a câmera lenta), a âncora sem degrau, os dois nunca um dentro do outro, o salto de ~1,15 m, e os momentos (o pouso, sentado no gelo, o tchan, o avião, o mergulho)
node scripts/natalDanca.mjs /tmp/nd # a dança dos dois no gelo (NATAL.md §5.11 parte 3, ?natal&ate=dia): a TRAVA (sem a memória do show o "Dançar no gelo" desligado, com ela no meio do lago; sem o ?natal e antes do dia 25 nada), a VOLTA (inteira no gelo com folga e longe do camarote, e os dois corpos longe do tronco, da pedra e do taboal na dança inteira), e a DANÇA marco por marco com foto (a entrada, as remadas, a valsa, a espiral, a pirueta de cima, o salto em câmera lenta, o pião, o moinho e o tombo, a conversa por cima do ombro dela, o puxão, o tchan, o avião, a voltinha, o mergulho e a reverência), os pés no gelo, as mãos juntas medidas, os ROSTOS NA CÂMERA medidos (os dois no quadro, olhando para ela e sem um tapar o outro; ou o dele, ou o dela, nos planos de um só), os holofotes acesos, as falas na ordem, nenhuma barrinha de tempo certo (o brilho sozinho), os três jurados com as plaquinhas quase dez ("só não foi dez pelo tombo"), o KIT CISNE DE INVERNO entregue pela Valentina, a memória e tudo de volta (sem pose livre, sem patins, a turma e os patos de serviço e visíveis como antes, os holofotes apagados, o "de novo"); e jogando com o RENAN (os papéis pelo nome). SO=trava|volta|danca|renan; MARCOS=pirueta,tombo fotografa só esses; VEZES=3 acelera; CEL=1 no celular em pé
node scripts/natalCurling.mjs /tmp/cu # o curling na beira do rio congelado do dia 25 (NATAL.md §5.12): sem o ?natal e antes do dia 25 nada (nem pista, nem cabana, nem prompt); acabado o Natal (?natal&ate=fim) a cabana de cenário, sem enfeite, com as 8 pedras e sem pista nem prompt; no dia 25 (?natal&ate=dia) a pista, o banco de neve, a cabana e o placar, a Josefina na varanda, os dois prompts (o da largada só depois da cena), tudo alcançável andando e o peso; a CENA da pedra viva marco por marco com foto (a cabana por dentro, a largada, o casco, o Rocco agachado, o deslize, a curva, o botão, tonta com as estrelinhas, a conversa), as falas na ordem, a Josefina parando EXATAMENTE no botão, a memória e o "Agora não" devolvendo tudo; e uma PARTIDA inteira pelo E (efeito, mira, força na marquinha, varrer), a TORCIDA atrás da casa (as irmãs, o Gatito e o Walter: em todo lance, um comentário por pedra, os gritos em balão, o "VARRE!", a foto de cada um falando e de volta ao parque no fim), o placar batendo com os ends, as contas, a volta e o quadro mais longo da vez do Rocco. SO=sem|mundo|cena|partida; CEL=1 no celular em pé (o botão de ação); VEZES=3 acelera o que anda; PARAR=1 um end só e "Parar por aqui"
node scripts/natalBolinhas.mjs /tmp/nb # as bolinhas de neve do dia de Natal (?natal&ate=dia): o botão só na neve (no caminho varrido, na praça e no lago não), fazer (abaixa e levanta com a bolinha na mão), jogar no par (ele abaixa, faz a dele e devolve; a conta das trocas e a memória "Guerra de neve"), jogar na Tia Liz (ela pula e responde) e no vazio, com fotos de cada momento. CEL=1 no celular em pé
node scripts/guerraDeNeve.mjs        # a guerra de neve no campinho, as REGRAS (sem navegador, src/minigames/guerraDeNeve/, NATAL.md §5.3): a bolinha balística (acerta parado de perto e do outro lado do campo, igual a 20 e 60 quadros, passa reto em quem sai do lugar, antecipa quem corre), fazer/jogar, quem leva sai, as MURETAS de neve (abaixado atrás a bolinha bate nos blocos, de pé passa e acerta, a quarta desmancha, a do time passa por cima, empurrar e contornar), e o balanço do 4 contra 4 em centenas de partidas (quem presta atenção ganha bem mais da metade, quem não desvia bem menos, nenhuma rodada se arrasta — nem depois que a dupla sai —, a mira espalhada, ninguém sai da metade nem acerta o próprio time, e o 2 contra 2 ainda de pé; e os TIMES SORTEADOS: as quinze escalações com a mira do sorteio, todas justas, o acerto nivelando e o sorteio sem repetir a revanche)
node scripts/natalGuerra.mjs /tmp/ng # a guerra de neve NA TELA (?natal&ate=dia): o convite da Gina e o "Agora não", a arrumação (o SORTEIO dos times e cada um no time e na arquibancada do lado em que caiu, os oito nas metades, a turma sentada nas arquibancadas, a Gina na risca, o placar 4 × 4, as coelhinhas sem pompom), as MURETAS (as quatro de pé com colisor, a dupla parando nelas, a bolinha levando um bloco, a quarta desmanchando e o colisor saindo, de pé outra vez na revanche e recolhidas na volta), a partida jogada pelo E contra o jeito parado (abaixar, a bolinha na mão, no ar, quem leva indo para a arquibancada, o placar descendo, a vitória, a memória e o KIT DE BONECO DE NEVE no guarda-roupa dos dois), a revanche (sorteando outro time) com a dupla parada (o controle passando para o par, o T travado, os dois sentados na arquibancada e a guerra indo até o fim sem eles), o peso, e a volta (cada um onde estava, os pompons, a Tia Liz de pé, o frisbee). CEL=1 no celular em pé; VEZES=3 a pressa
node scripts/natalBoutique.mjs /tmp/nbq # a boutique no Natal e a história do Noel (NATAL.md §5.13): sem o ?natal e antes da primeira neve a loja e a fachada de sempre; com neve a loja enfeitada (a árvore no lugar da figueira, as duas figueiras escondidas, o mezanino), o peso e as fotos de perto, e a fachada; e no dia 25 (?natal&ate=dia) o "Feliz Natal, Estella!", o "Conta!", o FLASHBACK (o filtro forte no começo e desbotando, a dupla escondida, as fases todas — rena, elfo, Valentina, presente, árvore, a ideia, três dias depois, a sessão final —, os cliques do visor, toda foto no mezanino na frente do espelho, a direção de câmera com os gags e uma foto de cada plano, o Noel sempre acelerado), a volta à calçada com o visor fechado, a Estella fechando a história, a flag, recarregar sem repetir e o caderno de figurinos (as quatro provas do Noel só depois da história, e vestindo nele). SO=sem|loja|historia; CEL=1; VEZES=2
node scripts/tudoLigado.mjs /tmp/tl # o LINK DE SEMPRE com tudo ligado (o Natal, a viagem e o mapa; 2026-12-25): o que cada endereço liga e em que save, o save novo e o avançado abrindo no quarto com a notificação do Papita, o Capy no posto e o aeroporto só em "???" antes do Natal acabar, e depois a mala, o convite, o próximo passo, o mapa, a estrada até o estacionamento e o mini slot; e toda cena aberta sem erro. SO=enderecos|zero|antes|depois|cenas; SEMENTE=save.json; CEL=1
node scripts/viagemCompleta.mjs /tmp/vc # a viagem INTEIRA jogada por um robô (~6 min), no link de sempre e sem recarregar: o convite do Capy no clube, buscar o Bebito, o mapa, a estrada, o aeroporto, o voo, o aeroportinho, o táxi, a recepção do Villa Koi, o Seu Aquino, o Capy de molho, e a volta até ele na cadeira. SEMENTE=save.json (o que o natalCompleto deixou, com OFICIAL=1); DE=decolar continua do passo gravado; ATE=
node scripts/natalCompleto.mjs /tmp/ncp # o Natal INTEIRO jogado por um robô (~8 min; `OFICIAL=1` joga no link de sempre, no save do jogo), do pedido do Papita ao fim, sem recarregar entre um passo e outro: em cada um o prompt é o do Natal, a flag vem e a dupla fica solta (pega o que os testes por pedaço não veem: o ponto que só nasce no build da cena). SEMENTE=save.json em cima de um save avançado; DE=presente-walter continua do passo gravado; RECARREGAR=1
node scripts/natalNoiteLaFora.mjs /tmp/nlf # as noites de Natal do lado de fora (NATAL.md §5.16): na véspera e na última noite o jardim, o quarto, o parque e o clube de noite como a sala (o céu, as poças na neve, as janelas acesas, a música), e de dia antes da ceia e no dia 25 pela metade; e no dia 25 ninguém em dois lugares (o Gatito fora da escola mesmo com ?gatitoLavando, e o rever dos presentes do Noel, do Capy, do Walter e da Josefina calado). SO=noite|dia; CEL=1
node scripts/natalEstrada.mjs /tmp/es # a estrada do Bebito no Natal (NATAL.md §5.17): sem o Natal e acabado ele a de sempre; desde a primeira neve nevada (o chão, a pista polvilhada, os flocos fora do carro); na última noite de noite (o céu, as poças dos postes, o farol na pista); no dia 25 ninguém da turma na estrada; e o piloto de teste andando. SO=sem|dia|noite|dia25; CEL=1
node scripts/natalProvador.mjs /tmp/npv # o PROVADOR DE NATAL do Villa-Lobos (NATAL.md §5.14): sem o ?natal nenhum; desde a primeira neve no lugar (à esquerda do portão, de frente para o largo), dos pés à estrela, o colisor no tablado com a frente livre, nada do parque no ponto cego dele, o pisca piscando e o peso com e sem; o prompt "Trocar de fantasia" abrindo o guarda-roupa nos 👗 Conjuntos, no conjunto inteiro, e vestindo uma ali; e as fotos (a isométrica girando, e de perto: frente, três-quartos, lado, alto, dentro e o telhado). SO=sem|parque|prompt|fotos; CEL=1
node scripts/coreografiaDasCoelhas.mjs  # a coreografia de Natal das coelhinhas, sem navegador (eventos/natal/coreografiaDasCoelhas.ts): o relógio varrido de 5 em 5 ms sem salto, velocidade de gente, ninguém encostando em ninguém, todo mundo em cima do tablado, os momentos (o salto da Sol, a pirueta da Luna, a estrelinha, a estrela da ponta, o Noel girando e sentando) e o ensaio sem emenda
node scripts/natalCoelhas.mjs /tmp/co # a apresentação das coelhinhas no tablado da praça da roda (NATAL.md §5.15): sem o ?natal e antes do dia 25 nada; no dia 25 o tablado com colisor, as três ensaiando em cima, a plateia livre, o peso e as fotos; o SHOW (a conversa e a pergunta, o relógio parado em cada momento e no começo de cada parte, com foto e o plano de câmera, as três sempre em cima do tablado, as falas na ordem, a memória e tudo de volta, e o "de novo"). SO=sem|mundo|show; VEZES=3; FILME=1 de meio em meio segundo; CEL=1
node scripts/umPrompt.mjs /tmp/up       # UM PROMPT POR PERSONAGEM no Natal (`eventos/umPromptPorPersonagem.ts`): a dupla posta em centenas de pontos em volta do Mano, do Cookie, da Estella, do Noel, do Capy e da janela do Pelusa, em cada etapa — com o passo do Natal esperando só aparece o do Natal; feito, um prompt só, sempre o mesmo, e o E abre a escolha com o resto (o sorvete, o carinho e o rever da sobremesa); sem o ?natal e acabado o Natal, os de sempre cada um no seu lugar. SO=mano|cookie|estella|noel|capy|pelusa|sem|fim
node scripts/figurinos.mjs /tmp/fg  # os figurinos da turma pelo provador (?provador=x,z): cada look muda o bicho e "De sempre" deixa ele igualzinho (a impressão digital), sem o caderno nenhuma cena ganha objeto, e a galeria dos rostos em cada look. QUEM=noel LOOKS=natal LADOS=frente,corpo SO=volta|sem|galeria
node scripts/pausa.mjs   /tmp/pa    # o menu pausa de verdade: no meio da rodada do jardim, relogio, bichos e parceiro param, e voltam de onde pararam
node scripts/audio.mjs             # o som acorda e cada acao dispara o seu efeito
node scripts/musica.mjs  /tmp/som   # rende a musica e os efeitos em .wav para ouvir, e reprova o estalo de uma amostra no comeco de um efeito; SONS=moeda,ploft mede so esses, um a um (o pico e quanto dura), em segundos
node scripts/celular.mjs /tmp/cel   # tela de celular: nenhum botao pode tapar texto
node scripts/joystick.mjs          # o joystick do celular: parar com o dedo encostado e voltar a andar, ate com o Safari cancelando o toque
node scripts/diagonal.mjs          # a folga da diagonal no teclado: soltar as duas setas (ou WASD) com um tiquinho de intervalo para olhando na diagonal; soltar uma e segurar a outra segue reto; trocar de lado no mesmo eixo nao prende
node scripts/parque.mjs  /tmp/pq    # praca da roda, o canto do tapume e a margem do lago
node scripts/beiraDoRio.mjs /tmp/br # a beira do rio do Villa-Lobos (world/beiraDoRio.ts), varrendo o mapa por onde a dupla anda: com água (o jogo de sempre, o Natal antes do dia 25 e depois dele) nenhum ponto pisável no rio fora da passarela, a passarela de ponta a ponta e nada além do guarda-corpo; no dia 25 o gelo pelas duas escadas e nada além das cordas, e a bolinha de neve na areia e não na passarela, no gelo, na pista nem na cabana; e as fotos (girando com Q e R, e o canto da sebe). SO=agua|gelo|fotos; CEL=1 as fotos no celular em pé
node scripts/lago.mjs    /tmp/lg    # o lago de cara nova: a margem torta (o Jean-Luc dentro d'agua, trilha e arena fora da areia), a beira inteira sem ponto pisavel fora das tabuas, o relevo do trapiche, os patos nadando (patinhos atras da mae, o mergulho de cabeca, o rastro), a garca (o bote com o bico na agua, voa quando a dupla chega e pousa em outro ponto), os tigres-d'agua (pulam com a dupla perto e voltam ao tronco), quicar pedrinha (carga certa, tibum, segurar F, a vez do outro, o recorde), sentar na ponta com o pe na agua, a moedinha do desejo, o mouse na agua e a placa. SO=agua|beira|patos|garca|tigres|pedrinha|ponta|moeda|clique roda uma parte
node scripts/lojaDePatins.mjs /tmp/lp # a loja de patins nova: nada da loja na altura do corpo fora do colisor, o "Alugar patins" no balcão, as fotos de longe (girando), da fachada e do aluguel, e o peso da vista
node scripts/clareira.mjs /tmp/cl   # a clareira atras do lago: aberta sem mexer no sorteio, a janela da camera, a trilha andavel, a chegada com memoria, entrar na barraca (deitados, o teto sai, o "Agora é só a gente bebito", o beijinho virando de frente um pro outro com os olhos fechando e os coracoes na barraca, abracadinhos, sair), a canga e o fogareiro
node scripts/noite.mjs   /tmp/no    # a noite na clareira: passar a noite (o ceu escurecendo, o varal, a lanterna, os vaga-lumes, os grilos e a musica), sair da clareira volta o dia, e dormir (a barraca fechando com o ziper, a conchinha com o Renan atras, o boa noite, o sono, a aurora e o sol nascendo atras do lago, na tela e sem arvore na frente); CEL=1 roda no celular em pe
node scripts/bebitoBook.mjs /tmp/bb # o Bebito book na barraca: as regras de escrever na linha (sem navegador), os dois de frente, a capa fechada, abrir, folhear, escrever com a letra do Ari e a do Renan (Caveat e Kalam carregadas), a palavra descendo de linha, a data, as teclas do jogo quietas, a linha do outro so de leitura, fechar, a memoria, o save e reabrir na fitinha; CEL=1 no celular
node scripts/acampamento.mjs /tmp/ac # a etapa D na clareira: o fogareiro acendendo (manopla, faisca, chama abafando embaixo da panela, tremor), o cafe coado no coador de pano, as mini arepas virando no budare, o chocolate com marshmallow e o miojo, comidos na canga; o radinho (de dia sem prompt; de noite a antena, a agulha, as notinhas) e a danca lenta (cintura e ombros, o balanco junto, a voltinha); os vaga-lumes no pote (pegar tres, soltar onde quiser, o save, recarregar e eles la) e olhar as estrelas (o coracao no quadro, a estrela cadente, o beijo deitado). SO=cozinha|radinho|vagalumes|estrelas roda uma parte; PRATOS=cafe,miojo escolhe os pratos
node scripts/pingpong.mjs /tmp/pp   # a partida de ping pong ate o quinto ponto
node scripts/chapeu.mjs  /tmp/chp   # ganhar de gorro: o chapeu de campeao vai pro guarda-roupa, e volta sempre que descartado
node scripts/arena.mjs   /tmp/ar    # a arena do ping pong: tablado, clareira sem arvore e as pecas em volta
node scripts/jeanluc.mjs /tmp/jl    # o pato frances: submerso ate as 5 vitorias, emerge, atravessa e fica de vez
node scripts/duelo.mjs   /tmp/dl    # a partida contra o Jean-Luc: o caixote, a raquete dele, e o premio
node scripts/balanco.mjs           # simula partidas contra cada adversario e mede se a dificuldade esta justa
node scripts/quadro.mjs  /tmp/qi    # o quadro: vagas abertas, retratos pintados, o convidado vindo a mesa e o premio de cada um
node scripts/maos.mjs    /tmp/mao   # de maos dadas: emparelhados e o coracao
node scripts/suco.mjs    /tmp/su    # os sucos do clube: cada sabor com o seu dono
node scripts/mochila.mjs /tmp/mo    # as 10 vagas, o slot principal e o F5
node scripts/itens.mjs   /tmp/it    # posse por pessoa, auto-stash, arrastar e poses
node scripts/patins.mjs  /tmp/pat   # patins no corpo, 1,3x de velocidade e o parceiro
node scripts/patinsDeGelo.mjs /tmp/pg # os patins de GELO (world/patinsDeGelo.ts): no rinque os dois de bota de lâmina e nenhuma rodinha, a perna dentro da bota, a lâmina pisando no gelo, mais baixa e mais curta que a de rodinha, a pessoa subindo menos, no chão seco as rodinhas de volta, os do Mano com a casquinha, e as fotos de perto dos quatro lados. CEL=1 no celular em pé
node scripts/banco.mjs   /tmp/bn    # sentar nos bancos: de maos dadas e pernas balancando
node scripts/roupas.mjs  /tmp/rp    # guarda-roupa: as vagas sem mexer na animacao
node scripts/vagas.mjs   /tmp/vg    # as 6 vagas (maos e acessorio no pai certo), a bermuda vestida no parque, o banho no clube, a mochila e o armario com 6, e save antigo de 4 vagas
node scripts/vestimenta.mjs /tmp/vt # onde cada roupa pode morar, e o armario por parte
node scripts/diario.mjs /tmp/di # o diário em forma de álbum (`src/ui/diario.ts`): a folha de rosto, um capítulo por lugar, virar a folha (seta, tecla, divisória, arrastar), a foto de verdade do momento em que a memória nasce, a foto na mão e o Escape, o "nova!", o bilhete do próximo passo, o álbum vazio e as medidas em seis telas. SO=livro|medidas; SEM_FOTOS=1
node scripts/guardaRoupa.mjs /tmp/gr # o guarda-roupa de casa (o móvel de madeira) e os RETRATOS das roupas: as 269 peças saem na foto e a tingida ganha outra; a tela no computador, no celular em pé e deitado (só o que aparece é fotografado, letra de 13 px para cima, botão alto o bastante, nada fora da folha, vestir, tirar, o chapéu alto inteiro no espelho, os conjuntos no manequim). SO=fotos|tela
node scripts/rolagemDoArmario.mjs   # vestir, tirar e provar uma peca no meio da lista nao manda a lista pro topo (guarda-roupa, vestiario e arara da Estella, no celular)
node scripts/tinta.mjs   /tmp/ti    # o ateliê de tingimento: toda peça oferecida muda de cor (principal e detalhe; a que declara `tintaDoModelo`/`detalheDoModelo` mudando no MODELO), prêmio, uniforme e fantasia dentro (o Renan liberou em 2026-12-15) e só as quatro temáticas fora, os acessórios (pins, óculos, pulseiras, colar, tiara e as duas mochilas — a do Renan e a de casco —, que são acessórios, escondem o capuz e ficam por fora do moletom), o principal sem mexer no detalhe, por pessoa, os R$ 50 uma vez só, o menu (pintar, detalhes, cor original, vestir, sem pular a rolagem), o F5, o balcão no mezanino com a Estella, e o celular
node scripts/roupasDoJardim.mjs /tmp/rj # a segunda leva da lojinha da Josefina: luvas, pins, pulseiras, vestidos, camisetas e calças largas nos dois (de frente, costas, andando e sentados) e o chapeu joaninha no cabelo do Renan
node scripts/falas.mjs   /tmp/fl    # as falas de premio: cada dono reparando na roupa que ele deu
node scripts/campeao.mjs /tmp/cp    # o premio do campeao: a meta em duas etapas, a festa na mesa de piquenique, a vaquinha e a raquete dourada
node scripts/vestiario.mjs /tmp/vs  # o vestiario do clube: o guarda-roupa com as duas abas, a vitrine de piscina (provar, faltar dinheiro, desbloquear e vestir), o T, o save antigo e o celular
node scripts/modaPraia.mjs /tmp/mp  # as roupas de piscina nos dois: bermudas estampadas, oculos, chinelos, boia, colar, chapeu, touca, tiara e camisas, no clube e no parque
node scripts/quarto.mjs  /tmp/qt    # quarto do Ari: porta nos dois sentidos e o armario
node scripts/memorias.mjs /tmp/me   # o quadro de memorias: pintado, vivo e travando o jogo
node scripts/cardapio.mjs /tmp/cd   # a mesa do restaurante: sentar, pedir, o garcom entregar e comer
node scripts/cama.mjs    /tmp/cm    # deitar junto: lado a lado, e os bracos balancando
node scripts/pelusa.mjs  /tmp/pe    # o gato: passeia sem entrar em movel, mia e recebe carinho
node scripts/casaDoAri.mjs /tmp/ca # o acabamento da casa e do quarto: assoalho, veio nos moveis, sofa de tecido, granito, tapete com franja e capacho, a cama nova na altura antiga, a claridade da janela e os abajures apagando num clique
node scripts/deque.mjs   /tmp/dq    # o deque de descanso: deitar nas espreguicadeiras a beira da piscina
node scripts/muro.mjs    /tmp/mu    # o muro da rua do clube fecha, e o portao grande deixa passar
node scripts/guarita.mjs /tmp/gu    # a portaria: a guarita de antes até a última noite do Mania, e a nova depois; a Gina fica no posto da guarita nova (a cabeça fora do balcão, o teto e a porta com nome), apita e manda aproveitar o dia; e o desbloqueio da Portaria do Clube (sem a chave nada muda; com ?portaria a primeira conversa é a da reforma, com a flag e a memória) (reprova seis conferências desde 2026-11-21: ele ainda espera a portaria trancada pela chave, e ela está no jogo desde aquele dia)
node scripts/portariaCena.mjs /tmp/pc # a Portaria do Clube, a CENA (?portaria): escondida sem a chave; a tomada de abertura com os três na guarita; e um dia inteiro jogado PELA TELA por um robô guiado pela conferência (pergunta, aponta cada diferença clicando os alvos da folha — cada um o elemento de cima no próprio centro —, tira o proibido da sacola, recusa o agrado, carimba o certo), o envelope igual ao do Expediente sem cena, a carteira, o save e a volta ao clube. SO=escondida|dia, DIA=n, CEL=1
node scripts/visitantes.mjs /tmp/vi # os visitantes novos da Portaria (entities/bichos/VisitanteDaPortaria.ts): os pés no chão, a altura do rosto que o elevador usa, as peças com nome, e fotos de perto, de frente e de costas de cada um. QUEM=hipolito,bento escolhe
node scripts/portaria.mjs            # a Portaria do Clube, as REGRAS (sem navegador, docs/PORTARIA-DO-CLUBE.md): as fichas dos personagens (bordão, falas, jeito e as cinco animações), os seis dias em 150 sementes e nos três caminhos da semana (o roteiro bate com os papéis, todo errado é pegável), perguntar e apontar (o Hipólito, o capacete do Capy, o número do Beto, a Luna escondida, o bigode do Jean-Luc), o envelope, as estrelas e o Boletim, e a semana no save com as consequências e os chamados da fila
node scripts/salvavidas.mjs /tmp/sv # o Capy salva-vidas: fica na cadeira, varre a piscina e tira o oculos
node scripts/noel.mjs    /tmp/no    # o Noel do bar de sucos: passeia, abre o leque e nao rouba o prompt do balcao
node scripts/jardim.mjs  /tmp/ja    # o jardim organizado e a Josefina: canteiros alinhados, e ela nao pisa na horta
node scripts/mania.mjs   /tmp/mn    # a porta dos fundos e o Mania de Churrasco: cozinha e salao separados
node scripts/garcom.mjs  /tmp/gc    # o cao garcom passeando pelo salao, e a porta de servico sem movel na frente
node scripts/mesas.mjs   /tmp/ms    # sentar em qualquer mesa do Mania, pedir, e o Walter buscar na cozinha
node scripts/onibus.mjs  /tmp/ob    # o onibus e o ponto de perto, nas duas ruas (parque e clube)
node scripts/pontosDeOnibus.mjs /tmp/on # os cinco pontos de ônibus e as linhas (docs/ONIBUS.md): a conta das linhas (sem navegador), quem desce cai livre e chega andando ao ônibus e ao painel, do portão do parque ao ônibus do clube só pela calçada, o abrigo dentro dos colisores, a ida e a volta inteiras pela tela, a folha das linhas (a escola "???" antes da Luna) com a memória uma vez só, o lembrete com o carro no estacionamento, o ?semBebito e as fotos. SO=linhas|andar|viagem|painel|carro|fotos; CEL=1
node scripts/osso.mjs    /tmp/os    # o osso: cavar no jardim, dar ao Walter e ele convidar pro turno
node scripts/turno.mjs   /tmp/tn    # o turno do Mania: levar a mesa, anotar, servir, receber e a louca (TURNO=2 joga outro turno da escala)
node scripts/escala.mjs  /tmp/el    # a escala do Walter: o menu dos turnos, a trava das 3 estrelas, os petiscos, o premio de cada turno uma vez so, o save antigo e o celular
node scripts/sobremesa.mjs /tmp/sb  # o Mano no turno 2: come, pede a sobremesa na mesma mesa, danca e paga as duas
node scripts/melhorias.mjs /tmp/mh  # as melhorias do Mania: comprar com petiscos na escala, cada efeito medido sem e com (bandeja, tenis, bloquinho, chapa, fila, radio, carrinho), as pecas no salao e a bandeja carregada na mao
node scripts/avental.mjs /tmp/av   # o avental do Mania e acessorio: veste junto com o colete, a camisa e o vestido (abrindo por cima da saia rodada), e o save antigo com ele no tronco muda de vaga
node scripts/turnos34.mjs /tmp/t34 # os turnos 3 e 4 do Mania: o Cookie fechando a mesa do lado (o cartao de reservado) e tomando suco, o prato esfriando com o vapor, o Jean-Luc quente e frio, a Estella reparando no uniforme e o biscoitinho, e os premios (lapis, bloquinho e colete)
node scripts/turnos56.mjs /tmp/t56 # os turnos 5 e 6 do Mania: a mesa grande das tres coelhinhas (tres pedidos, o prato que chega antes esfria esperando as irmas, a conta dos tres), o Flynn torcendo, o Gatito comendo devagar e o six seven, o Pelusa (deita na mesa suja e a vizinha drena em dobro, o psiu, rouba o prato parado e o Walter refaz), a bandana, o dolma e o chapeu de cozinheiro nos dois, e a plaquinha de funcionarios do mes na parede
node scripts/premio.mjs  /tmp/pr    # a carteira do casal (uma so para os dois) e a gravatinha das 3 estrelas
node scripts/mano.mjs    /tmp/pg    # o Mano no quiosque: fica no posto, aparece inteiro, fala, danca e entrega
node scripts/cookie.mjs  /tmp/ck    # o Cookie: patrulha ao lado da cabine, vira nas pontas, e vende o bilhete
node scripts/lojinha.mjs /tmp/lj    # a boutique inteira: as pecas do salao (e as roupas do catalogo nas araras), a ronda da Estella, a escada rolante, o espelho refletindo, a arara vendendo (provar, faltar dinheiro, comprar e ir pro guarda-roupa), e a vitrine de joias e a mesa de chapeus do mezanino vendendo
node scripts/roupasDaBoutique.mjs /tmp/rb # a colecao nova da Estella: as 26 pecas a venda (uma fila cada, preco do andar), o pai certo, a pele da saia e do decote, a saia viva medida vertice a vertice (andando e sentada), e fotos nos dois e no painel
node scripts/xadrez.mjs  /tmp/xa    # o xadrez da Estella: 14 posicoes de regra, 300 partidas de fuzz e o tabuleiro na tela
node scripts/estella.mjs /tmp/es    # a Estella: fica no posto, aparece inteira fora do toldo, da o biscoitinho pros dois e tem o xadrez montado
node scripts/estufa.mjs  /tmp/ef    # a estufa da Josefina: a porta nos dois sentidos, o terreiro vazio e as quatro bocas livres
node scripts/adubo.mjs   /tmp/ad    # a quest que abre a estufa: sementes no banco, o Noel troca por adubo, a Josefina destranca
node scripts/regador.mjs /tmp/rg    # o regador: os 3 estagios, cada melhoria mudando a peca, e pegar-regar-a Josefina chegar
node scripts/pragas.mjs  /tmp/pg    # as treze pragas do jardim: retrato de cada uma, a silhueta dizendo o tier e a dupla do lado para o tamanho
node scripts/jeitos.mjs  /tmp/jt    # o jeito de cada praga na rodada: o pulo, o voo, o portão trocado, a bolinha, a fila, as gotas aspiradas, o tonel bebido, a concha, a esponja, o filhote e o camelo bravo
node scripts/gelo.mjs    /tmp/ge    # a praca de gelo: a arena (a sorveteria do Mano, as mesinhas e as cadeirinhas de coracao), a mesinha servida pelo Mano, o deslize, a patinacao e os riscos que os patins deixam no gelo (descalco nao risca)
node scripts/cartas.mjs            # as cartas do jardim: nenhuma repete em mil rodadas, a curva de nivel e as ondas (sem navegador)
node scripts/gotas.mjs   /tmp/gt    # as gotas no chao e a tela das tres cartas: pisar pega, sobe de nivel, escolhe em dois tempos, e uma mesa de cada raridade no computador e no celular
node scripts/premioDeNivel.mjs /tmp/pn # as telas de prêmio do nível 5 e do 10 com o dedo nervoso (dois "pegar" em cada tela): nenhuma some, e a rodada volta a andar
node scripts/postos.mjs  /tmp/pt    # a Josefina entra junto na estufa, passeia, pede confirmacao e leva o parceiro pro posto de tras
node scripts/chamados.mjs /tmp/ch   # as cartas de chamado: Capy, Gina, Walter e Noel entram pela porta da estufa, falam e ficam no posto
node scripts/rodada.mjs  /tmp/rd    # a rodada do jardim: a onda 1 inteira, o regador atirando sozinho, o tonel, as cartas congelando e o fim com a Josefina
node scripts/retomada.mjs /tmp/rt   # o ponto de retorno: a pagina recarrega no meio da rodada e a Josefina oferece continuar da onda certa, com a mesma ficha, as mesmas cartas no chao e a mesma conta; acabar ou comecar do zero apaga
node scripts/jato.mjs    /tmp/jt    # o jato de cada carta: a vitrine mede o efeito que a carta descreve (poça, gelo, arco, três fios…) e fotografa
node scripts/cartasNaRodada.mjs /tmp/cr # as outras 41 cartas agindo (cada uma numa estufa de laboratorio, efeito medido no mundo e foto), a ajuda do par e o bicho comendo visto pela quina
node scripts/livro.mjs   /tmp/lv    # o livro das cartas na bancada (vagas cinzas, cada carta no seu lugar, a lupa, o F5) e a tela do fim da rodada
node scripts/oclusao.mjs /tmp/oc    # na rodada, a parede que tapa gota ou bicho fica translucida e volta; e a fala esconde o botao da ajuda no celular
node scripts/decorar.mjs /tmp/dc    # a lojinha da Josefina: enfeite em girassol, a banca destrancando pelo recorde, as roupas separadas por parte do corpo, comprar roupa e enfeite, colocar o enfeite no chao (terreiro e patio de fora podem; vao do portao e canteiro nao), o modo de edicao pela lojinha (mexer, girar, guardar), sem colisor na rodada, a visita nova; todo enfeite com retrato, a rodinha girando e as luzinhas acesas
node scripts/enfeite.mjs /tmp/en [id] # um enfeite (ou todos) posto pelo modo de colocar: a pegada medida, o cartao, e fotos de perto dos dois lados
node scripts/marcos.mjs  /tmp/mc    # os premios da estufa: reais e girassois de toda rodada pelos bichos espantados, o premio unico de cada marco resgatado no livro, e a aba de pragas
node scripts/armas.mjs  /tmp/ar    # as ferramentas da estufa: a parede, o painel por ferramenta (meta e cartas de cada uma), destrancar com 15 ondas somadas, a rodada de mangueira (esguicho, mangueira no chao, agua infinita, presa na estufa e as cartas dela) e a de pistola (pistola na mao, tiro de bolinhas, coice, Rajada e Balao d'agua), cada uma com o seu som (jorro e piu), e as cartas so do regador agindo (a espuma na alca, as petalas do Crivo de flor, a Chuveirada, o Transbordou e o Regador gigante crescendo na mao)
node scripts/borrifador.mjs /tmp/bf # o borrifador: destranca pela pistola, o frasco pelo gargalo, o gatilho, o "psst", a nevoa molhando o bando inteiro, e as 14 cartas so dele agindo
node scripts/fantasias.mjs /tmp/fa  # as cinco fantasias da caça do Halloween (abóbora, pirata, gato preto, espantalho, bruxinho) nos dois: cada peça no pai certo, o pé sumindo no calçado, nada abaixo do chão, de frente, costas, lado, andando, sentados e de perto, o rabo, o papagaio e o corvinho mexendo, e o boneco e o filtro 👗 Conjuntos do guarda-roupa (o CONJUNTO INTEIRO: um cartão por conjunto completo — fantasias, uniformes e kits, uma peça por vaga —, um toque veste tudo e outro tira, nos dois, o peça por peça, e o provador abrindo direto nos Conjuntos); e os prêmios do Natal (FANTASIA=neve o boneco de neve, quebraNozes|quebraNozesAzul, cabana|cabanaVerde, cisne|cisneNegro, paris|parisMarinho). FANTASIA=pirata roda uma
node scripts/bebitoMobile.mjs /tmp/bm # o Bebito Mobile (docs/BEBITO-MOBILE.md), estacionado pelo atalho ?carro=x,z: o modelo medido (a base, o tamanho, as malhas e os triângulos), a ficha e as vagas (cada encaixe com nome, cada detalhe da ficha no carro, todo id do catálogo com modelo, outra ficha dando outro carro), o save (ficha torta consertada, save antigo com a de fábrica, gravar e recarregar), os comandos (rodas, volante, teto, faróis, freio, pisca, solavanco, penduricalhos), as faces coplanares das caixas de quina redonda, os lugares (a dupla sentada na frente — cabe sob o teto e entre as portas —, sentada no banco de trás, e deitada na cama com os encostos da frente deitados) e as fotos de todos os lados, das janelas de perto, por dentro e sem teto. SO=modelo|ficha|comandos|peso|fotos|coplanar|lugares roda uma parte; SEM_FUNDIR=1 mede antes da junção
node scripts/presente.mjs /tmp/pr  # a quest do presente do Bebito Mobile e a frente da casa do Ari (docs/BEBITO-MOBILE.md), com ?bebito (save de teste): ESCONDIDO (com ?semBebito a porta da casa sai no parque, a cama é a de sempre e o save não ganha flag), o JARDIM (a porta sai no jardim, a garagem vazia, da porta ao portão sem esbarrar, o parque voltando pela calçada, fotos) e a QUEST (dormir depois da lição 10, a pergunta da surpresa, o Renan saindo pela porta da sala, o Ari atrás, a buzina, o carro vindo pela rua com o Renan dirigindo e o laço no teto, a ré para dentro da garagem, a conversa, a memória, o save de verdade intacto, e depois o carro morando na garagem). SO=escondido|jardim|quest roda uma parte; CEL=1 roda no celular em pé
node scripts/viagem.mjs  /tmp/vg    # a viagem de carro do Bebito Mobile (docs/BEBITO-MOBILE.md §6), só com ?bebito: a ROTA (300 rotas sorteadas obedecem as regras: oito eventos, as duas travessias nunca seguidas, os vãos, os corações na faixa livre, a curva mansa, a semente), a PARTIDA (o "Sair de carro" na garagem, "Quem dirige dessa vez?" e quem foi escolhido ao volante nos dois casos), a viagem INTEIRA com o piloto de teste (parar para os bichos e no sinal, desviar da obra e dos buracos, a lombada devagar, ultrapassar o ônibus, três estrelas, a memória, e o carro estacionado na rua do ônibus do parque), o DISTRAÍDO (sem frear, o carro para sozinho antes da faixa e ninguém é atropelado), o MANCHE de verdade (virar, frear, acelerar, buzinar), a VOLTA (o portão vira lembrete, o carro leva para casa e volta à garagem), o ESTACIONAMENTO (escondido sem a chave; com ela o lote do outro lado da rua, o carro na vaga do coração, o caminho a pé da vaga ao portão do parque sem nada no meio, a cerca viva fechando o lote, a cancela subindo, fotos e o peso) e as fotos de PERTO dos bichos e das peças. SO=rota|partida|bom|distraido|manche|volta|estacionamento|perto roda uma parte; CEL=1 no celular em pé; SEMENTE=7 escolhe a rota
node scripts/quintal.mjs /tmp/qt    # o quintal decorado, etapa 1 (docs/QUINTAL.md), com ?bebito (save de teste): ESCONDIDO (com ?semBebito, o computador de sempre), o COMPUTADOR (a área de trabalho, o Papita Delivery com as duas prateleiras e o retrato de cada peça, pedir paga da carteira e vai para o correio, sem dinheiro não compra, a pasta do laboratório levando ao laboratório), a ENCOMENDA (a caixa no portão, abrir põe no baú), COLOCAR (as ferramentas da garagem, as regras do quintal, as 14 peças e o fundo da garagem, a pegada e a altura medidas, o peso, a mesma imagem com e sem ?semFundir), ARRUMAR (recarregar, o modo de edição, guardar, a estufa sem nada do quintal) e o CHÃO da etapa 2 (num save limpo: a prateleira Chão, o caminho que se pede uma vez, a árvore virando peça, os cinco caminhos com foto, tirar e pôr a hera, a árvore em outro canto, os pisos com a mesinha e a hortênsia em cima e o último por cima, recarregar) e o SAVE (sem cena é estufa, o a caminho sobrevive). SO=escondido|computador|encomenda|colocar|arrumar|chao|alto|moveis|brincar|natal|save roda uma parte (natal: acabado o Natal, os 8 enfeites da casa no baú uma vez só, cada um no quintal — a árvore e o bico-de-papagaio no chão, a meia e a guirlanda na parede, a casinha de biscoito e o centro de mesa em cima do muro, o pisca e o festão de ponta a ponta —, as luzes piscando, fotos, o peso e recarregar; brincar: a piscininha e o fogo de chão — postos, as duas peças fundidas mesmo mexendo, o fogo tremendo e o patinho passeando, apagar e acender o fogo, sentados em volta, o pé na água com as marolinhas, e levantar; moveis: a etapa 4 — o balanço, a rede, a mesinha, a espreguiçadeira e a casinha no quintal, sentar à mesinha e deitar na rede com a pergunta de ficar e o levantar, o balanço embalando, o Pelusa na casinha com o carinho, e o regador regando a hortênsia; alto: a etapa 3 — a prateleira No alto, a parede com a porta recusada e o ▲ subindo, a treliça alta demais para o muro, as 11 de parede, em cima e pendurado, as três de ponta a ponta com o X desfazendo a primeira ponta, fotos, o peso, recarregar, o sino balançando e o Mexer no chão) (computador→encomenda→colocar→arrumar em fila); CEL=1 no celular em pé
node scripts/carroPorDentro.mjs /tmp/cd # o carro por dentro (docs/BEBITO-MOBILE-DENTRO.md), com ?bebito&carroPorDentro: ESCONDIDO (sem a chave a porta da garagem e "Sair de carro"), ENTRAR (a porta gira, quem joga senta e a camera chega aos olhos dele, a cabeca some, o menu), DESCANSAR (os encostos deitam, os dois deitados olhando o teto fechado, a conversa, a memoria, o cochilo com ronco) e DESCER (tudo desfeito: pose, cabeca, porta, encostos, camera, fora dos colisores), PASSAGEIRO (o 👀, o piloto automatico, a troca de banco, o menu de cada um, encostar no ombro, o celular) e PILOTO (a viagem inteira sozinho, sem tropeco nem susto, e a chegada). SO=escondido|entrar|descansar|descer|passageiro|piloto roda uma parte; CEL=1 no celular em pe
node scripts/mapaDoBebito.mjs /tmp/mp # o mapa de destinos do Bebito Mobile (docs/BEBITO-MOBILE.md), nos saves de teste: com o `?semMapa` a lista de botões de antes; a primeira vez, cada tecla, o carrinho na estrada sem salto e a viagem certa com quem foi escolhido; de dentro do carro; de cada estacionamento; o lugar que não conhecem (o vulto, "???", nenhum nome entregue, e a figurinha colada depois da primeira ida); e as medidas em dez tamanhos de tela. SO=fora|mapa|dentro|onde|vulto|atalho|medidas; CEL=1
node scripts/viagemRapida.mjs /tmp/vr # a viagem rápida (?aeroporto&rapida): fechada antes da Villa Koi; o mapa com as duas placas e o postal; os três cortes nos dois sentidos, com foto; o Caramelo oferecendo a volta; uma foto a caminho de cada lugar; de cada lugar a cada lugar (o carro, a dupla solta, recarregar no meio); e dez tamanhos de tela. SO=fora|mapa|cortes|caramelo|lugares|chegadas|telas; SENTIDO=ida; CEL=1; TODAS=1 fotografa as telas
node scripts/nuvens.mjs /tmp/nv      # as nuvens da frente da casa do Ari nunca entram no quadro da isometrica (8 giros, zoom fechado e aberto, varios pontos do jardim e da rua) e as fotos dos 8 giros; CEL=1 no celular em pe
node scripts/patio.mjs  /tmp/pt      # o patio da frente da Escola do Gatito (docs/ESCOLA-PATIO.md, ?cena=escola-patio): o ponto do onibus e quem desce fora dos colisores, a porta da rua do saguao saindo no patio, o onibus do ponto indo ao clube, o caminho livre da rua ate a porta e do portao, pela faixa, ate o estacionamento, o predio, o portao, a grade e a guarita na altura do corpo dentro dos colisores, a cancela abrindo, a porta levando ao saguao, as tres bandeiras balancando, os 8 giros, o cartao-postal, o portal e o alto, e o peso; CEL=1 no celular em pe
node scripts/viagemEscola.mjs /tmp/ve # a viagem de carro ate a escola (docs/VIAGEM-ESCOLA.md), com ?bebito: as 1800 rotas da escola (sem navegador: a zona escolar, o encontro livre, nenhum coracao em cima de faixa de parar), a escola no menu do carro so depois de aberta, a IDA do parque com o piloto de teste (o radar, a torcida com o Gatito na faixa da direita, o ensaio da Valentina, a bola do Flynn, fotos de longe e de perto, sem tropeco nem susto, as memorias), a CHEGADA animada fase por fase ate a vaga do coracao, RECARREGAR sem repetir a chegada (e o carro em nenhum outro lugar) e a VOLTA para a garagem. SO=rotas|menu|ida|recarga|volta roda uma parte
node scripts/lambreta.mjs /tmp/lb  # a lambreta da Estella (docs/LAMBRETA-DA-ESTELLA.md): o MODELO parado no Villa Lobos pelo atalho ?lambreta=x,z,giro, com ela montada (nada abaixo do chao, a pilha de cinco blocos, a largura cabendo na faixa, fotos de perto de todos os lados, o rosto com o capacete e os oculos de aviador); ESTACIONADA no estacionamento do parque so depois da memoria do encontro, na vaga vizinha da do Bebito; e o PANO no para-brisa (voando, grudado, escorregando, saindo e foi, com foto de cada momento). SO=modelo|parque|pano roda uma parte
node scripts/kombi.mjs /tmp/km     # a Kombi de sorvete do Mano (docs/KOMBI-DO-MANO.md): o MODELO parado no Villa Lobos pelo atalho ?kombi=x,z,giro[&conversando] (nada abaixo do chao, a largura na faixa, fotos de todos os lados, o Mano ao volante de quepe, a janela de venda aberta com as duas casquinhas), ESTACIONADA no Villa Lobos so depois da memoria do encontro (a ultima vaga da fila A, de re, e a passagem de pedestres livre) e a ESTRADA (a rota com o Mano: a musiquinha na chegada e na saida, o sopro de flocos, a geada no para-brisa soprando, embacado, desembacando e foi, a conversa, as duas casquinhas na mochila, a dancinha, a memoria e o save de verdade intacto). SO=modelo|parque|estrada roda uma parte
node scripts/carrinho.mjs /tmp/cc  # o carrinho do Cookie (docs/CARRINHO-DO-COOKIE.md): o MODELO parado no Villa Lobos pelo atalho ?carrinho=x,z,giro[&conversando][&oferecendo][&andando=7][&vazio] (nada abaixo do chao, pequenininho, as orelhas para fora medidas, as patas escondidas, fotos de todos os lados, da camera do encontro, andando, oferecendo a caixinha e vazio), ESTACIONADO no Villa Lobos so depois da memoria do encontro (do outro lado da passagem, que continua livre) e a ESTRADA (uma rota com o Cookie: a corneta na chegada e na saida, a conversa, a caixinha estendida, os dois brigadeirinhos voando e indo para a mochila, a memoria, o save de verdade intacto, e nenhum Cookie soprando bolhas na mesma viagem — conferido em 2400 rotas, sem navegador). SO=modelo|parque|estrada roda uma parte
node scripts/doisCavalos.mjs /tmp/dc # o 2CV do Jean-Luc (docs/DOIS-CAVALOS-DO-JEAN-LUC.md): o MODELO parado no Villa Lobos pelo atalho ?doisCavalos=x,z,giro[&conversando][&raquete][&andando=7][&vazio] (nada abaixo do chao, menor que o Bebito, a cabeca dele por cima do para-brisa, os oculos escuros na frente das pupilas e entre o bico e a boina, a raquete guardada dirigindo e na janela no ponto, fotos de todos os lados, do rosto, dos oculos de perto, da camera do encontro e de perseguicao, e vazio com o caixote), ESTACIONADO no Villa Lobos so depois da memoria do encontro (na vaga vizinha a do carrinho do Cookie, a passagem livre) e a ESTRADA (uma rota com o Jean-Luc: o pin-pon na chegada e na saida, a conversa, a raquete na janela, a bolinha no ar, a hora certa de rebater, a memoria e o save de verdade intacto). SO=modelo|parque|estrada roda uma parte; CEL=1 a conversa no celular em pe
node scripts/carrinhoDeGolfe.mjs /tmp/gf # o carrinho de golfe da Gina (docs/CARRINHO-DE-GOLFE-DA-GINA.md): o MODELO pelo atalho ?golfe=x,z,giro[&conversando][&esticando][&andando=7][&vazio] (nada abaixo do chao, as pernas dobradas no banco, o pescoco saindo pelo toldo dirigindo, e esticada a cabeca por baixo do toldo e para fora da lateral, na altura de uma janela, com o carimbo; fotos de todos os lados, de cima, do rosto, do painel e vazio), ESTACIONADO no lote do clube so depois da memoria (a faixa de pedestres do lote livre) e a ESTRADA (uma rota do clube com a Gina: o apito, a conversa, o carrinho encostando, o carimbo perto do selo, o selo colado no para-brisa do Bebito da cena e gravado na ficha, a memoria, o save de verdade intacto; e uma segunda viagem ja socios, sem carimbo novo). SO=modelo|parque|estrada roda uma parte; CEL=1 a estrada no celular em pe
node scripts/conversivel.mjs /tmp/cv # o conversivel da Tia Liz e das irmas (docs/CARROS-DA-ESCOLA.md §2), pelo atalho ?conversivel=x,z,giro[&conversando][&andando=7][&vazio]: nada abaixo do chao, a largura na faixa, as quatro dentro da cabine (a Tia Liz ao volante do lado do Bebito, a Luna de oculos do outro, a Sol e a Estrella em pe atras) sem nada atravessando o assoalho, a bandeirinha, fotos de todos os lados e de cada uma, andando e vazio; a ESTRADA (casa → escola: antes de conhecer a Tia Liz nada de conversivel e a torcida atravessa; depois, a buzina, a historia so na primeira vez, as palmas na hora certa e o confete, as duas arepitas na mochila, a memoria, nenhuma torcida na mesma viagem, o save de verdade intacto; e a segunda viagem com o oi), a ESCOLA (estacionado no lote so depois da memoria) e a AREPITA (na mao e comida). SO=modelo|estrada|escola|arepita roda uma parte; CEL=1 a estrada no celular em pe
node scripts/corridaDoFlynn.mjs /tmp/fy # a corrida matinal do Flynn (docs/CARROS-DA-ESCOLA.md §3), a pé: as ROTAS (sem navegador: ele mora na escola) e a ESTRADA (casa → escola: sem conhecer o Flynn nada de corrida; conhecido, o apito, ele passando o Bebito pela calçada mais rápido que o carro, sem a bola na mesma viagem, a conversa trotando no lugar, o vidro da carona descendo e o braço pela janela, o toca aqui na hora certa com as duas mãos se encontrando, medido, o som, a memória e o save de verdade intacto; e uma viagem errando, com a mão passando no vento). SO=rotas|estrada roda uma parte; CEL=1 no celular em pé
node scripts/rocco.mjs /tmp/rc       # o Rocco, o lobo capitão dos Dogões e rival do Flynn (docs/CARROS-DA-ESCOLA.md §5): o MODELO pelo atalho ?rocco=x,z,giro&comFlynn (os pés no chão, mais alto que o Flynn, as peças pelo nome, fotos de perto e lado a lado com o Flynn), as ROTAS (sem navegador: fora do sorteio, corre no lugar do Flynn — nunca antes de cruzar o Flynn na estrada, sempre na primeira depois, meio a meio dali em diante) e a ESTRADA (casa → escola: sem a memória do Flynn vem o Flynn; com ela o Rocco — o uivo, passando o Bebito pela calçada, a conversa trotando com a câmera de frente, a apresentação com os Dogões e o rival, sem toca aqui, a memória "O rival", o save de verdade intacto — e a segunda vez com a fala curta) e o GINASIO (o um contra um: sem a memória, o treino do Flynn de sempre; antes do Módulo 2, ninguém; com os dois, a posse trocando, cesta dos dois, o rebote, a bola quicando no drible, nunca um em cima do outro, fotos de cada momento, a conversa com o jogo parado, a memória "Um contra um" e o jogo voltando). SO=modelo|rotas|estrada|ginasio roda uma parte; CEL=1 a estrada no celular em pé
node scripts/limusine.mjs /tmp/lm  # a limusine conversível da Valentina e o Pietro, o pavão motorista (docs/CARROS-DA-ESCOLA.md §4), pelo atalho ?limusine=x,z,giro[&conversando][&andando=7][&vazio]: nada abaixo do chão, a largura na faixa e o comprimento, o Pietro ao volante do lado do Bebito (a cabeça por cima do para-brisa, as luvas no aro, a cauda pendurada por cima da porta), a Valentina no sofá virada para o Bebito, dentro da cabine, de óculos gatinho na frente dos olhos, o peso, fotos de todos os lados, de perto, da câmera do encontro (deitada e no celular), andando e vazia; e o PIETRO sozinho (?pavao=x,z,giro[&leque][&volante]: os pés no chão, o quepe e o leque abrindo). e a ESTRADA (casa → escola: a sessão de fotos com a pose, o flash, a polaroid voando até o painel do Bebito e gravada na ficha, a memória, sem ensaio na calçada; a viagem seguindo até a escola e o DESFILE fase por fase — a limusine no portão, o Pietro com o rolo, o tapete desenrolando, o leque, ela descendo e desfilando, o tapete enrolado de volta —, a flag e a memória; o pátio recarregado com a limusine estacionada de lado no lote; e a segunda viagem, já com a polaroid, sem foto nova). SO=modelo|pietro|estrada roda uma parte; CEL=1 a estrada no celular em pé
node scripts/gatitoLavando.mjs /tmp/gl # o Gatito lavando o ônibus no pátio da escola: só depois de conhecido (e ?semGatitoLavando tira), em pé nos dois caixotes, a esponja encostada na lataria na altura da espuma e andando em roda, o "fsh-fsh", a conversa (larga a esponja e vira para a dupla, a memória "O ônibus brilhando", o convite recusado, volta a esfregar) e o MUTIRÃO (o Renan na mangueira e o Ari na esponja: as fases na ordem, a esponja encostada na lataria, a espuma crescendo e o jato enxaguando, o jato pegando o Gatito, a sacudida, o arco-íris inteiro, a memória "Banho de mangueira", os R$ 200 da recompensa na carteira, as mãos vazias no fim e o Gatito de volta), com foto de cada fase
node scripts/corridaDeCarrinho.mjs     # a corrida de carrinho do aeroporto, as REGRAS (sem navegador): a pista fechada em volta do globo, cortar caminho não conta, o carrinho dos porquinhos nunca atravessa quem joga nem anda de estalo, e o balanço em centenas de corridas
node scripts/viagemAeroporto.mjs /tmp/va # a viagem de carro até o aeroporto (?aeroporto, docs/VIAGEM-DOS-BEBITOS.md): as ROTAS (sem navegador: a avenida reta, a Dona Preguiça só na ida, a faixa sem coração), FORA (sem o ?aeroporto ele não entra no menu do carro), a IDA pelo menu da garagem com o piloto de teste (cada avião medido na tela — quantos segundos aparece e de que tamanho — e fotografado em sequência, pousando e decolando, sem tropeço nem susto) e a CHEGADA animada fase por fase até a vaga do coração, com o coração de sol, as malas e as memórias; as PORTAS (estacionamento ↔ saguão, recarregar sem repetir a chegada, o carro em nenhum outro lugar) e a VOLTA (o avião de frente, o carro na garagem). SO=rotas|fora|ida|portas|volta; QUEM=ari|renan dirige; CEL=1 no celular em pé
node scripts/aeroporto.mjs /tmp/ae  # o aeroporto da viagem dos bebitos (?aeroporto, docs/VIAGEM-DOS-BEBITOS.md): fora do ?aeroporto nada dele (e o save de verdade intacto), todo prompt alcançável andando nas cinco cenas, cada interação feita pela tela (as falas, as escolhas, a dupla solta e fora dos colisores no fim), o caminho inteiro (check-in, despacho, segurança, portão, corredor, a porta do avião), o elenco (cada bicho montado sozinho, medido e fotografado, e no posto dele), a esteira que anda para cada lado, as faces coplanares das caixas de quina redonda e o peso. a PARTIDA (sem conhecer os pilotos não decola; a decolagem inteira gravada: a ponta do bico no botão, as telas, os motores, o flape, o trem, a lista riscada; VEZ=primeira|outra) e o VOO (as interações no ar, o ovo e a volta). a CORRIDA (PARTE=ganhar|perder|desistir; mede se alguma pose muda num quadro só; FILME=troca,embalo,barriga e LADO filmam o gesto quadro a quadro). SO=fora|chegar|fazer|orelhao|carrinho|corrida|partida|voo|elenco|pibble|esteira|coplanar|peso; CENA=sala-de-embarque; IDS=piano,globo; CEL=1
node scripts/destinos.mjs /tmp/de    # a sala dos destinos do aeroporto grande (?aeroporto, docs/VIAGEM-DOS-BEBITOS.md), com o relógio na mão do teste: fora do ?aeroporto nada dela; o portal no saguão, a varredura de onde se anda e todo prompt alcançável, o nome do resort no painel, no check-in e no portão só depois de visto; a primeira vez momento por momento (assoprar, o voo, a noite na maquete, o nome); as outras vezes, com a luz de volta; cada coisa da sala duas vezes; o peso e as faces coplanares. SO=fora|saguao|primeira|outras|coisas|peso|coplanar; QUEM=renan; CEL=1; SEM_FOTOS=1
node scripts/ferias.mjs /tmp/fe     # as férias do Capy, a questzinha que leva ao aeroporto (?aeroporto&convite), com o relógio na mão do teste: fora do ?aeroporto o Capy de sempre (as mesmas malhas); a teima com a mala, a cena do convite fala por fala, o aeroporto fechado antes e aberto depois no menu do carro, o próximo passo, recarregar; a fila vazia andada inteira sem atravessar fita; o avião no chão e no ar; de molho nos chalés (as fichas, a memória, o recado no ofurô); a volta à cadeira; e as faces coplanares. SO=fora|convite|fila|aviao|chales|volta|coplanar; QUEM=renan; CEL=1; SEM_FOTOS=1
node scripts/aeroportinho.mjs /tmp/ap # o aeroportinho da cidade de lá, o táxi e a chegada nos chalés (?aeroporto, docs/AEROPORTINHO.md), com o relógio na mão do teste: fora do ?aeroporto nada dele; o pouso fala por fala (o avião quicando sem salto, recarregar sem repetir, a segunda vez curta); onde se anda e todo prompt alcançável no campo, na rua e na salinha (do campo para a cidade só por dentro, e só com o carimbo); cada interação duas vezes; a corrida, o estacionamento fechado, a abertura começando ao cruzar o pórtico; a volta de táxi e de avião; e o peso. SO=fora|pouso|campo|salinha|taxi|volta; IDS=esteira; QUEM=renan; CEL=1; SEM_FOTOS=1
node scripts/chales.mjs /tmp/ch      # os chalés do rio, o destino da viagem (?aeroporto&chales, docs/CHALES.md), com o relógio na mão do teste (só a foto desenha): fora do ?aeroporto nada dele, a varredura de onde se anda (ninguém na água fora da ponte, das pedras e do cais; todo prompt alcançável), a descida de boia tomada por tomada (os momentos na ordem, o pulo medido), cada interação com foto de cada fala e tudo devolvido, a missão dos cinco gravetos recarregando no meio, e o peso. SO=fora|chegada|visita|andar|boia|fazer|obra|vip|casa|casa2|coracao|peso (visita: só a visita-relâmpago do Gravetinho, pelo sininho; vip: a porta do Chalé VIP sem e com o acesso, a primeira vez, cada canto do salão, a saída; casa: a primeira visita ao Seu Aquino, fala por fala; casa2: cada canto da casa grande e os parabéns do prêmio secreto; coracao: o chalé dos dois, só com a chave dele); IDS=ofuro,foto (guarda-roupa, com SO=coracao|vip: o armário de cada chalé, vestir, o Esc e o varão se refazendo); QUEM=renan; CEL=1; SEM_FOTOS=1
node scripts/chaveiros.mjs /tmp/chv  # os chaveiros da cintura (?aeroporto, docs/CHALES.md): fora do ?aeroporto nenhum mini slot nem chaveiro no corpo e o save de verdade no formato de antes, o save (repetidos, cada um o seu, recarregar, save torto consertado), o painel da coleção (as sombras, pendurar e tirar num toque, o T, o Escape, nada passando da folha), o corpo (os 127 montados, quanto a figura entra na perna andando e sentado, sossegar parado, nenhum estalo, o banho) e as fotos de perto, e o mural da chegada (os pinos, as sombras, o nome no mouse, a tomada de perto, escolher um dali). SO=fora|save|painel|corpo|fotos|mural; CEL=1
node scripts/roda.mjs /tmp/ro        # a roda da sorte dos chalés (?aeroporto&chales): as REGRAS sem navegador (as chances, as garantias, a chave entre o 25º e o 50º giro, as moedinhas, os preços), o GIRO tomada por tomada em cada raridade (a ficha gasta e o chaveiro no save antes de girar, a bolota sem salto, a pressa, tudo devolvido), a roda da VOVÓ (só a coleção dela, as contas dela no save, a festa do Noel, da Rubina e da Hello Kitty), o botão PULAR em cada momento das duas rodas, a TROCA de moedinhas no painel e no mural, e o peso. SO=regras|giro|vovo|pular|troca|peso; SORTE=dourada; CEL=1; SEM_FOTOS=1
node scripts/pescaria.mjs           # a pescaria sem anzol, as REGRAS (sem navegador): cinco jeitos de jogar em 300 rodadas cada (a calma rende mais que a pressa, ninguém volta de mão vazia, toda rodada acaba, nenhum peixe dentro do outro nem da cestinha)
node scripts/pescariaCena.mjs /tmp/pc # a pescaria NA TELA (?aeroporto&chales), com o relógio na mão do teste: a primeira vez com a Dona Tora e uma rodada inteira medida a cada quadro (peixe só sai da água no pulo, o nariz na cestinha na troca, nenhum tranco, a perna por cima da borda do tablado), o Gravetinho levando a tralha, tudo devolvido; e o MANCHE (as setas para o lado que a tela mostra, o E guardando a vara, recarregar sem perder ficha, jogando com o Renan). SO=primeira|manche; CEL=1; SEMENTE=5; SEM_FOTOS=1
node scripts/cachoeira.mjs          # a Cachoeira Acima, as REGRAS (sem navegador): milhares de subidas de seis robôs (nunca há beco, quem presta atenção sobe mais, quanto dura, quantas fichas, quanto a rede e o puxão aparecem)
node scripts/cachoeiraCena.mjs /tmp/cc # a Cachoeira Acima NA TELA (?aeroporto&chales e &cachoeira), com o relógio na mão do teste: fora do ?aeroporto nada dela; o pé no resort (a pedra, a primeira conversa); jogar (pular, ir de lado, a espuma, a queda, as fichas, "De novo!", a volta, o recorde na tabuinha, recarregar); subir com o robô medindo o estalo do corpo e da câmera; e os lugares com foto e peso. SO=fora|pe|jogar|subir|lugares; CEL=1 com toque de verdade; SEMENTE=5; QUEM=renan; SEM_FOTOS=1
node scripts/zfighting.mjs         # caca faces coplanares nas pecas do kit (o que serrilha); SO=armario,estante roda so essas (peca de evento, como o carrinho-de-pocoes, abre a cena na fase dela); SEM_FUNDIR=1 mede antes da juncao (depois dela nao sobra caixa para medir)
node scripts/matriz.mjs  /tmp/mt    # a matriz so e refeita quando mexe: compara com o calculo do zero, andando
node scripts/escola.mjs  /tmp/es    # a Escola do Gatito: as seis cenas, as portas nos dois sentidos, a cara do Gatito medida, o six seven e o arremesso
node scripts/lanche.mjs  /tmp/la    # a maquina de lanches da escola: pagar, o lanche cair na gaveta, pegar pra mochila e comer; e sentar a mesa do refeitorio de frente um pro outro
node scripts/luna.mjs    /tmp/lu    # a Luna e a porta da escola: some antes do quadro encher, aparece no piquenique, torce e fica timida, o onibus passa a ir pra escola, o tour da chegada e o treino no ginasio
node scripts/apostila.mjs          # as licoes da apostila do Gatito e as regras (nota, trava, digitado, livro), sem navegador
node scripts/modulo3.mjs /tmp/m3    # o Modulo 3 da apostila (licoes 13 a 18): a aula da 13, as seis licoes folheadas no computador e no celular, o sumario com os outros dois modulos e o fim do livro. SO=aula|livro|fim|celular roda uma parte
node scripts/modulo2.mjs /tmp/m2    # o Modulo 2 da apostila: o ginasio chama a licao 7 depois do Modulo 1, o Gatito abre o livro do 2, as seis licoes folheadas (sem vazar, no computador e no celular), trocar de apostila pelo sumario e o fim de cada livro
node scripts/paginas.mjs /tmp/pag   # o livro flexivel: licao com quantas paginas de explicacao e de exercicio o tema pedir, e a pagina de anotacoes quando da impar
node scripts/anotacoes.mjs /tmp/an  # a pagina de anotacoes da licao 15: escrever (as teclas do jogo quietas), o texto ficar ao virar, fechar, reabrir e recarregar, o limite de tamanho, o save antigo e o celular
node scripts/irmas.mjs   /tmp/ir    # a Luna, a Sol e a Estrella: as três no piquenique, quem treina no ginasio antes de cada aula, o salto da Sol, a estrelinha da Estrella e as tres sentadas na Sala 1
node scripts/uniforme.mjs /tmp/un   # o uniforme dos Gatitos: as sete pecas nos dois (frente, costas, andando, sentados e de perto), o tenis no lugar do pe, o boneco do painel, o Gatito entregando no fim da licao 3, o save antigo, e o vestiario do ginasio (a aba dos uniformes: trancada, vestir e tirar num clique, no computador e no celular)
node scripts/aula.mjs    /tmp/au    # a aula inteira: a Luna chama no ginasio, o Gatito na mesa da Sala 1, a apostila respondida pela tela (com erro de proposito), o fim da aula, e o livro no celular
node scripts/flynn.mjs   /tmp/fl    # o Flynn no refeitorio: o passeio entre as mesas (o ponto de conversa e o colisor junto), os pes no chao, a altura, os acessorios, o aceno e a comemoracao medidos, a apresentacao com o apito e a memoria, e fotos de perto de todos os lados
node scripts/valentina.mjs /tmp/va  # a Valentina, flamingo do marketing: o modelo (pés no chão, cada peça do look no pai certo, num pé só, posar, examinar, encantar, fotos de perto), trocar de look, o desfile no canto do saguão, a conversa com o juízo da roupa de verdade (nada, Gatitos, peça pelo nome) e a trava do Módulo 3 com ela sentada na Sala 1. SO=modelo|look|passeio|conversa|aula|rosto roda uma parte
node scripts/tiaLiz.mjs /tmp/tl    # a Tia Liz, a ursa venezuelana da cantina da escola: o modelo (pés no chão, a concha, a trança e as molinhas, os gestos de mexer, servir, mãos na cintura e acenar, fotos de perto), o posto na cozinha da Lanchonete dos Gatitos, atrás da janela de servir (a concha dentro do caldeirão, ninguém entra na cozinha), os cinco pratos (sopita, pasta, pabellón, fororo, tres leches), a conversa (ela larga o que fazia e ACENA, apresentação, cardápio, ela preparando, as duas bandejas com o prato montado, sentar e comer, os cinco provados e o "Agora não"), a COZINHA VIVA (a rotina alternando fogão com o fogo aceso e a frigideira sacudida, tábua picando rodela por rodela, caldeirão e passeio) e os PREPAROS (a coreografia de cada prato, uma foto por passo, os dois pratos montados na bandeja e a cozinha de volta ao lugar). SO=modelo|posto|pratos|conversa|cozinha|preparos roda uma parte; PRATOS=sopita,pasta escolhe os preparos
node scripts/treino.mjs  /tmp/tr    # o Flynn no ginasio do Modulo 2 em diante: sai do refeitorio, corre de ponta a ponta mais rapido que a dupla, pega a bola, arremessa e ela volta pro lugar, espera a dupla sair da raia, conversa e volta a treinar; as coelhinhas na lateral
node scripts/laboratorio.mjs /tmp/lab # o mundo dentro do computador do Ari: entrar pela tela do quarto (sugados), a chegada no pouso, os dez filtros de tela (passes conferidos), o mouse no cristal (dica e som), arrastar a bola, clicar na agua, o presente, o arame, o holofote, o dia passando, o drone e sair pelo portal de volta pra frente da escrivaninha
node scripts/festa.mjs   /tmp/fe    # a festa da torcida no fim do modulo: o convite na licao 6, a danca medida (o salto da Sol, as duas estrelinhas da Estrella, o giro da Luna, o confete), as tres cabendo no celular, a roupa de cheerleader nos dois (frente, costas, andando, sentados e de perto) e no vestiario  (SO=danca, SO=roupa… roda uma parte)
node scripts/halloween.mjs /tmp/hw   # o especial de Halloween (docs/HALLOWEEN.md), só com ?halloween: o filme de terror no sofá, a carta da Estella deslizando por baixo da porta, pegar e ler, a fase do evento; o parque no pôr do sol enfeitado e vazio (abóboras, varais, fantasminhas, lápides, o Nessie passeando, quem foi se arrumar e as plaquinhas de recado, os comentários da dupla uma vez só, e o clube, o Mania, a estufa, a escola e o quarto sem ninguém); a boutique (os dois andares enfeitados, as bexigas de caveira, a Estella de aranha, o Pelusa morceguinho dormindo no pufe, a cena do presente — as caixas, o provador, os dois saindo de vampiro e de morceguinho, a cestinha e o mapinha, a loja quieta até o fim e a Estella voltando para a ronda — e o mapinha lido pela mão); e a VOLTA (com ?semHalloween, a casa, o parque, o clube, a escola, a estufa, o Mania, o quarto e a boutique com as mesmas malhas de antes do evento); e a NOITE da festa (o céu, as abóboras, lanternas e luzinhas acesas, a chama tremendo, os morcegos voando na roda, o Nessie e os postes, e as fantasias do parque: o Mano de vampiro e a fala dele, o Cookie de lençol, o Jean-Luc da ópera e os patos de diabinho); e as FANTASIAS de quem veio do clube e da escola, no parque (a Gina noiva, o Capy tubarão, o Noel cientista, a Josefina dragãozinho, o Gatito de Walter, o Flynn lobisomem, a Luna coruja, a Sol catrina e a Estrella fadinha); e os POSTOS da festa (a Gina no ponto, o Capy e a bacia de maçãs, o Noel e o carrinho de poções, a Josefina e o canteiro de abóboras, o Gatito no piquenique, o Flynn no campinho, a Estella na boutique e os desafios suspensos; a barraquinha de cachorro-quente do Walter aberta, com as salsichas rolando e o recado dele, e fechada no convite; as bolhas, o vapor, a gota e as maçãs mexendo; e a CONVERSA COM ZOOM de cada um: a câmera de perto, ele no meio do quadro virado para ela, a dupla de lado, a fala da fantasia e a isométrica de volta), e o clube, o Mania, a estufa e a escola vazios na festa; o WALTER na barraquinha (no caixote, o "volto já" quando ele sai para trás da roda, e a conversa dele); e a CHEGADA DO ÔNIBUS (o ônibus detalhado no lugar do de sempre, a dupla na boutique, a buzina, o voo da câmera por cima do parque, o ônibus freando com as rodas girando, a porta e o pisca, cada um descendo e falando no jeito da fantasia, todos nos postos no fim, a memória, e não repete).; e a CAÇA de doces ou travessuras (as dez paradas com o doce e a travessura — a agulha da hora certa e a pergunta —, as balas na cesta do canto, a pista indo para o mapinha, quem chega cedo, a abóbora acesa em cima da próxima parada, a pista do final com a conta da porta, e as abóboras escondidas que somem de vez). ; e a CASINHA DA ABÓBORA (a 6a: o portão laranja na ponta do tapume — trancado, a conta da porta, a fechadura acendendo e o Walter sumindo por ele —, a clareira com a abóbora gigante e a casinha torta, o comentário e voltar pro parque; e a 6b por dentro: a porta abrindo sozinha, os olhos dos quadros seguindo, o BONG do relógio, os morceguinhos balançando, a porta que range, o susto do fantasminha de mola, sair e entrar de novo; e a 6c, o SALÃO por dentro da abóbora: a porta grande abrindo, o salão escuro com os catorze lá dentro e fantasiados, a surpresa — "Tem alguém aí?", a porta fechando, as luzes acendendo, o "SURPRESA!" com o confete e a Estella explicando —, a memória, a festa com cada um dançando a sua (medida), a conversa de festa com zoom, o Walter vindo servir o doce e os dois comendo ali, voltar pra cozinha e entrar de novo sem a surpresa; e a 6d: o palquinho, a Estella perguntando a hora do concurso ("Daqui a pouco" não começa), as treze plaquinhas de voto, a coroação no palco com a fala reparando na fantasia, a coroa de rainha no Ari e a de rei no Renan e as duas no guarda-roupa, a foto de todos com o "Xiiis!" e o flash, a memória, a fase depois, e o parque depois: de noite, enfeitado e vazio, a barraquinha fechada e o portão aberto). ; e a NOITE DE SONO, a etapa 7 (a casa e o quarto de madrugada, o "Dormir depois da festa" na cama, deitados fantasiados e coroados, o abajur apagando, o sono, a fase fim, a manhã com a roupa de antes e as fantasias e as coroas no guarda-roupa, o Pelusa de volta, a memória "O dia seguinte", e no fim cada cena com as mesmas malhas de antes do evento). ; e o evento ABERTO no link de sempre (o aviso do sofá uma vez, o filme no sofá e o save de verdade com a marca da edição); e a VOLTA medida com ?semHalloween. SO=aberto|filme|parque|boutique|noite|fantasias|festa|onibus|caca|casinha|dormir|volta roda uma parte
```

Mudança visual **precisa** de foto olhada antes de ser dada como pronta, e
mudança de som precisa do `.wav` ouvido. O Chromium já está instalado; não rode
`playwright install`.

## Git e publicação

`main` publica sozinho no GitHub Pages a cada push
(`.github/workflows/deploy.yml`). Termine o pedaço na branch de
desenvolvimento da tarefa, valide, e **funda para `main`** — sem isso a
mudança nunca aparece pro Renan, mesmo commitada. `ci.yml` roda
typecheck+build em toda branch; o deploy real só dispara em `main`.

## Trabalhando junto

Este jogo está sendo construído aos poucos, de propósito. Ao terminar um pedaço,
diga o que dá para fazer em seguida e deixe a escolha com o Renan — não emende
três cenários de uma vez. Quando faltar informação sobre uma pessoa ou um lugar
real (como alguém é, como é a casa), **pergunte** em vez de inventar: o valor
deste projeto está em ser parecido com a vida real deles.
