import type { ResultadoDoBebitoBook } from '../ui/bebitoBook';
import type * as THREE from 'three';
import type { PoseLivre } from '../characters/poseLivre';
import type { WorldBuilder } from '../world/WorldBuilder';
import type { SomNome } from '../audio/efeitos';
import type { ChessEngine, Cor } from '../entities/ChessEngine';
import type { ConviteDeXadrez, FimDeXadrez } from '../ui/mesaDeXadrez';
import type { PainelDaPortaria } from '../ui/mesaDaPortaria';
import type { VigiaDaOclusao } from './Oclusao';
import type { EfeitosDeTela } from './posProcessamento';
import type {
  AcaoNaLoja, BotaoDoPosicionador, CartaNaTela, ConteudoDaLoja, ConteudoDoArsenal, ConteudoDoLivro, ContextoDaEscolha,
  EstadoDoPosicionador, FimDoJardim, PainelDoJardim, SaidaDaLoja,
} from '../minigames/jardim/tela';
import type { OQueSaiu } from '../minigames/rodaDagua';
import type { OQueEspirrou } from '../minigames/cogumelao';
import type { RodaDagua } from '../world/chaveirosData';
import type { ConteudoDoBau, ConteudoDoComputador, SaidaDoBau, SaidaDoComputador } from '../ui/painelDoQuintal';
import type { CofreDeCodigos } from '../ui/appSecreto';
import type { PontoDeVolta } from './SaveState';
import type { EstiloDeRegador } from '../world/regador';
import type { MemoriaPintada } from '../world/memoriasData';
import type { FichaDoBebitoMobile } from '../world/bebitoMobile/ficha';
import type { ProgressoDaApostila, ResultadoDaApostila } from '../minigames/aula/tipos';

export interface CircleCollider {
  kind: 'circle';
  x: number;
  z: number;
  r: number;
}

export interface BoxCollider {
  kind: 'box';
  x: number;
  z: number;
  /** meia largura em X (antes da rotacao) */
  hw: number;
  /** meia profundidade em Z (antes da rotacao) */
  hd: number;
  /** rotacao em torno de Y, radianos */
  rot: number;
}

export type Collider = CircleCollider | BoxCollider;

/** o que o painel da viagem de carro mostra (`GameAPI.painelDaViagem`) */
export interface DadosDaViagem {
  coracoes: number;
  /** de 0 (a partida) a 1 (a chegada) */
  progresso: number;
  /** o emoji do destino, na ponta do trilho */
  destino: string;
  /** o aviso do meio da tela (vazio esconde), o emoji dele e o tom */
  aviso?: string;
  icone?: string;
  tom?: 'atencao' | 'pare' | 'bom';
}

/** o painel da CORRIDA DE CARRINHO do aeroporto (`GameAPI.painelDaCorrida`): a volta, quem está na frente e os dois no trilho */
export interface DadosDaCorrida {
  volta: number;
  voltas: number;
  naFrente: boolean;
  /** quanto da corrida inteira cada um já fez, de 0 a 1 */
  eu: number;
  eles: number;
  /** a narração e os gritos: uma linha só, que troca (e não empilha como o `toast`) */
  fala?: string;
  quemFala?: string;
  aviso?: string;
  icone?: string;
  tom?: 'atencao' | 'pare' | 'bom';
}

/**
 * UM ENFEITE DA ESTUFA NO SAVE (a lojinha da Josefina vende, a dupla põe onde
 * quiser). Cada compra é uma UNIDADE com número próprio: dois anões são dois
 * enfeites, cada um no seu lugar. `posta` é onde ele está no chão da estufa;
 * `null` quer dizer guardado, esperando lugar.
 */
export interface DecoracaoNoSave {
  readonly uid: number;
  /** o id da ficha em `world/decoracoes.ts` */
  readonly id: string;
  readonly posta: PostaNoSave | null;
  /**
   * COMPRADO E AINDA NO CORREIO (o Papita Delivery, `docs/QUINTAL.md`): não
   * está no baú nem no chão até a dupla abrir a encomenda no portão.
   */
  readonly aCaminho?: boolean;
}

/** os lugares que se decoram: a estufa da Josefina e o quintal da casa do Ari */
export type CenaDeDecorar = 'estufa' | 'quintal';

export interface PostaNoSave {
  readonly x: number;
  readonly z: number;
  readonly giro: number;
  /** em que lugar o enfeite está; save antigo não tem, e é a estufa */
  readonly cena?: CenaDeDecorar;
  /** como ele está preso (`docs/QUINTAL.md` §3): sem o campo, no chão */
  readonly encaixe?: 'parede' | 'emCima' | 'pendurado' | 'pontaAPonta';
  /** a altura: na parede, o meio da peça; em cima, o tampo; pendurado, a viga */
  readonly y?: number;
  /** a superfície da cena onde ele está (o id da parede, do muro, da viga) */
  readonly sup?: string;
  /** de ponta a ponta: a segunda ponta (a primeira é `x`, `y`, `z`) */
  readonly ate?: { readonly x: number; readonly y: number; readonly z: number };
}

export interface Bounds {
  minX: number;
  minZ: number;
  maxX: number;
  maxZ: number;
}

export interface SceneAmbient {
  /** cor do ceu / fundo */
  sky: number;
  fog?: number;
  fogNear?: number;
  fogFar?: number;
  sunColor?: number;
  sunIntensity?: number;
  /** direcao da luz principal (de onde ela vem) */
  sunDir?: [number, number, number];
  ambientColor?: number;
  ambientIntensity?: number;
  /** cena interna: sombra mais curta, sem ceu gigante */
  indoor?: boolean;
}

export interface SpawnPoint {
  x: number;
  z: number;
  /** angulo em radianos que o personagem olha ao nascer */
  facing?: number;
}

export interface Sosia { readonly grupo: THREE.Group; pose(p: PoseLivre | null): void; update(dt: number): void; /** tira do mundo e desmonta */ dispose(): void }

export interface SceneDef {
  id: string;
  /** nome mostrado no cartao de entrada da cena */
  name: string;
  subtitle?: string;
  /** a cena mostra o cartão quando quiser, por `g.cartaoDaCena` (a chegada na Villa Koisa) */
  semCartao?: boolean;
  ambient: SceneAmbient;
  /**
   * roupa dos dois nesta cena; 'banho' e sem camisa e de calcao (padrao 'normal').
   * Pode ser uma conta: o clube nevado do Natal veste a roupa de sempre.
   */
  outfit?: 'normal' | 'banho' | ((g: GameAPI) => 'normal' | 'banho');
  /**
   * o clima da música (`CLIMAS` em `audio/musica.ts`) quando ele não é o do id da cena: uma conta lida ao entrar e
   * a cada `g.trocarMusica(null)` (o parque nevado do Natal toca a música de Natal). `undefined` é o clima do id.
   */
  musica?: (g: GameAPI) => string | undefined;
  spawn: SpawnPoint;
  /** entradas nomeadas, usadas quando se chega por uma porta especifica */
  entries?: Record<string, SpawnPoint>;
  build(w: WorldBuilder): void;
  /**
   * a cena é um lugar de todo dia, onde a turma usa a roupa escolhida no
   * caderno de figurinos (`eventos/figurinos.ts`): o jogo veste quem está aqui
   * logo depois do `build`. Nunca em veículo, na Portaria, no turno do Mania
   * nem na rodada do jardim.
   */
  figurinos?: boolean;
}

export interface InteractableDef {
  id?: string;
  x: number;
  z: number;
  /** distancia em que o prompt aparece (padrao 2.0) */
  radius?: number;
  /** texto do prompt, ex: "Andar na roda gigante" */
  label: string;
  /** emoji do prompt */
  icon?: string;
  /** a que objeto a interacao se refere; hoje nao anima nada, ver Interactable */
  highlight?: THREE.Object3D;
  /** so pode ser usado uma vez por visita */
  once?: boolean;
  /** desempate quando dois prompts se sobrepoem: maior ganha (padrao 0) */
  priority?: number;
  onInteract(g: GameAPI): void | Promise<void>;
}

/**
 * UMA PEÇA QUE O MOUSE (OU O DEDO) ALCANÇA — o `Raycaster` do motor, em
 * `core/Apontador.ts`. É o outro jeito de mexer no mundo, ao lado do
 * `InteractableDef`: o interativo é "chegar perto e apertar E"; o clicável é
 * "apontar e clicar", de longe. Registrado pela cena com `w.clicavel()`.
 */
export interface ClicavelDef {
  /** a dica que aparece em cima da peça quando o mouse passa (e enquanto arrasta) */
  dica?: string;
  /** a que altura acima da origem da peça a dica fica (padrão 1,1) */
  alturaDaDica?: number;
  /**
   * A DICA PELO PONTO, para um lote juntado (`fundirComoFundo`) com várias peças dentro: o motor passa onde o raio
   * acertou e a cena devolve o texto e o lugar da dica (o da peça mais perto), ou `null` para nenhuma. Vale no lugar
   * de `dica`/`alturaDaDica`.
   */
  dicaNoPonto?(ponto: THREE.Vector3): { texto: string; onde: THREE.Vector3 } | null;
  /**
   * SÓ O MOUSE clica nela, o dedo não. É para peça GRANDE no chão (a água do
   * lago): no celular o dedo que encosta num clicável não vira joystick, e um
   * lago inteiro clicável roubaria o manche de quem só queria andar na beira.
   */
  soMouse?: boolean;
  /** Alvo autorizado pela cena enquanto o jogador está sentado/travado. Painéis e falas continuam bloqueando. */
  duranteTrava?: boolean;
  /** clicou (ou tocou) e soltou em cima; `ponto` é onde o raio acertou, no mundo */
  aoClicar?(g: GameAPI, ponto: THREE.Vector3): void;
  /** o mouse entrou (`true`) ou saiu (`false`) de cima da peça */
  aoPassar?(dentro: boolean): void;
  /**
   * ARRASTAR: a peça segue o ponteiro num plano horizontal na `altura` dada
   * (padrão 0, o chão). O motor só entrega o ponto; quem decide até onde a
   * peça pode ir é a cena.
   */
  arrastar?: {
    altura?: number;
    aoPegar?(): void;
    aoArrastar(ponto: THREE.Vector3): void;
    aoSoltar?(): void;
  };
}

/** Um clicável registrado. `ligado = false` tira do alcance do raio sem desregistrar. */
export interface Clicavel {
  readonly obj: THREE.Object3D;
  readonly def: ClicavelDef;
  ligado: boolean;
}

/**
 * Uma coisa que da para carregar ou vestir.
 *
 * O `icone` e um EMOJI, nao um arquivo — a regra de zero asset externo vale
 * aqui igual: nada de .png de item. Quando um item ganhar corpo no mundo, o
 * modelo vem de `world/props.ts` como qualquer outra peca, e o emoji continua
 * sendo o rosto dele no painel.
 */
export interface ItemDef {
  id: string;
  nome: string;
  /** emoji, sempre — ver o comentario acima */
  icone: string;
  /**
   * A CATEGORIA do item, e a trava do inventario.
   *
   * `mao` ocupa uma das 10 vagas da mochila, `vestivel` uma das 4 de acessorio.
   * E o proprio item que diz — obrigatorio, sem padrao — e nenhum caminho de
   * escrita converte um no outro: `SaveState.mover()` e `vestir()` RECUSAM o
   * que nao couber, em vez de carimbar um tipo novo para caber.
   */
  tipo: 'mao' | 'vestivel';
  /**
   * Vestimenta FUNCIONAL: a que muda o JOGO, nao so a aparencia.
   *
   * E a excecao da regra "roupa nao entra na mochila de mao". Os patins dao
   * 1,3x de velocidade — sao equipamento, e equipamento se carrega e se calca
   * onde a pessoa estiver, sem voltar em casa. Ja um vestido nao faz nada
   * alem de ser bonito, entao ele vive no guarda-roupa e so se troca la.
   *
   * Sem esta separacao as duas coisas brigam: ou a roupa polui as 10 vagas da
   * mochila, ou os patins viram um item que so da para calcar no quarto do
   * Ari — e o parque, que e onde se anda de patins, fica do outro lado do
   * mapa.
   *
   * So faz sentido em `tipo: 'vestivel'`; num item de mao e ignorado.
   */
  funcional?: boolean;
  /** linha curta que o painel mostra ao passar o olho */
  nota?: string;
  /**
   * QUANTO CUSTA, em reais, na arara da Estella.
   *
   * So a loja le isto. Peca sem preco nao esta a venda — e o caso de tudo o
   * que ja estava no armario do Ari e do premio do Walter: eles nao aparecem
   * em vitrine nenhuma, e nao ha "preco 0" para significar isso (zero e um
   * preco, e um preco de graca). As pecas do vestiario do clube tem preco
   * (ate R$ 20, pedido do Renan): la, "desbloquear" e comprar.
   *
   * O numero e inteiro e em reais cheios, na mesma escala do resto do jogo: o
   * bilhete da roda gigante custa 24, um prato do Mania sai por 12 a 34, e um
   * turno inteiro de garcom paga uns 200. Uma peca de terreo (35 a 110) e
   * uma tarde de trabalho; uma premium do mezanino (150 a 220) e um turno bom.
   */
  preco?: number;

  // --- guarda-roupa: so para `tipo: 'vestivel'`
  /**
   * Que parte do corpo este vestivel ocupa.
   *
   * As 6 vagas de vestimenta SAO as 6 partes, na ordem de `SLOTS_ROUPA`: a
   * vaga 0 e a cabeca, a 1 o tronco, e assim por diante. E por isso que o
   * chapeu de campeao e os patins convivem — cabeca e pe sao vagas
   * diferentes — e por isso que dois chapeus nao convivem.
   */
  slot?: SlotRoupa;
  /**
   * So `acessorio`: ONDE a peca se prende. O acessorio e a vaga das coisas
   * pequenas que vao em qualquer parte do corpo (presilha no cabelo, adesivo
   * na camiseta), entao e a peca que diz em que pai ela pendura:
   * - `cabeca`: na cabeca, y = 0 no centro do cranio (como o `cabeca`);
   * - `corpo` (o padrao): no corpo, y = 0 no CHAO (como o `tronco`).
   */
  presoEm?: 'cabeca' | 'corpo';
  /**
   * A peça é uma MOCHILA nas costas (a de casco da Josefina): enquanto ela
   * estiver vestida, o que a ficha do personagem pendura nas costas (a
   * mochila preta e o capuz do Renan) some — não cabem nas mesmas costas.
   */
  nasCostas?: boolean;
  /** cor da parte principal (torso, perna, pe, calota do gorro) */
  cor?: number;
  /** cor da parte secundaria (manga, barra, cano); sem isto usa `cor` */
  corDetalhe?: number;
  /**
   * A COR DO MODELO, quando ela não é a que pinta o corpo: o colete de garçom
   * pinta a camisa de branco (`cor`) e o colete é vinho — o vinho mora aqui.
   * O ateliê de tinta pinta ESTA quando ela existe (e não a camisa), e o
   * modelo a lê (`peca.tintaDoModelo ?? P.vinho`). Nunca pinta o corpo, então
   * serve também a peça de tronco que vai por cima (o avental da Josefina) e a
   * de cabeça, mão e acessório que não tinham `cor`.
   */
  tintaDoModelo?: number;
  /** o mesmo para o DETALHE do modelo (o dourado da jaqueta, a pedra da coroa), quando não é o `corDetalhe` */
  detalheDoModelo?: number;
  /**
   * So `pernas`: a cor do CALCAO, no traje de banho.
   *
   * Existe porque no `banho` o corpo inteiro vira pele e a unica peca que
   * sobra e o calcao, que ate agora tinha a cor fixa da ficha da pessoa
   * (`spec.swim`). E a peca das pernas que manda nele, que e o mesmo lugar de
   * onde sai a calca — so que num traje diferente.
   *
   * Uma bermuda de praia declara SO isto e nao declara `cor`: sem `cor`, a
   * perna continua com a calca da ficha fora d'agua (o resolvedor ja trata
   * `cor === undefined` como "esta peca nao pinta o corpo"), entao a peca
   * simplesmente nao aparece vestida na rua. Nada de estado novo para isso.
   */
  corBanho?: number;
  /** Idem: as duas faixas da bermuda estampada. Sem isto, o calcao e liso. */
  estampaBanho?: number;
  /**
   * A cor da AMOSTRA nos painéis de loja, quando a peça não pinta nada no
   * corpo (a mochila casco da Josefina: sem `cor`, a camiseta continua a da
   * pessoa, e a amostra sairia cinza).
   */
  amostra?: number;
  /**
   * So `cabeca`: esconde o cabelo enquanto a peca estiver vestida.
   *
   * Existe porque cabelo aqui tem VOLUME de verdade — a juba do Ari chega a
   * ~1,6 x headR — e um gorro que a envolvesse por fora viraria um capacete.
   * Gorro de verdade achata o cabelo, e esconder e o mesmo caminho que o
   * patins ja usa para o pe que ele substitui. Um bone de aba, que so pousa
   * em cima, deixa isto desligado.
   */
  cobreCabelo?: boolean;
  /**
   * Geometria adicional no corpo.
   *
   * A peca entra como IRMA das pecas que ja existem, nunca recriando membro:
   * a caminhada e a natacao dependem dos pivos montados no construtor do rig,
   * e mexer neles e a unica coisa de fato proibida aqui.
   *
   * O REFERENCIAL muda por slot, e e o que a fabrica precisa saber:
   * - `cabeca` nasce dentro da cabeca, com y = 0 no centro do cranio;
   * - `pernas` e `pes` nascem no pivo da perna, com y = 0 no quadril;
   * - `tronco` nasce no corpo, com y = 0 no CHAO — e onde a jaqueta e o
   *   calcao de banho ja moram.
   *
   * Devolve uma malha NOVA a cada chamada — o mesmo `Object3D` nao pode ter
   * dois pais, e o slot `pes` pendura uma copia em cada perna.
   *
   * `lado` e -1 no membro de -X e 1 no de +X. Peca simetrica ignora; peca que
   * se desloca para FORA do corpo precisa multiplicar por ele, senao a copia
   * da esquerda vai para dentro. Vale 1 para cabeca e tronco, que tem copia
   * unica.
   *
   * `peca` E A PROPRIA FICHA, e serve para UMA coisa: a geometria ler a COR
   * dali em vez de cravar a da paleta. Sem isso, a cor do `ItemDef` so pintava
   * a malha que ja existe no corpo (torso, perna, pe) e a geometria extra
   * saia sempre na cor de quem foi desenhado primeiro — quatro vestidos de
   * cores diferentes na arara da Estella apareciam os quatro rosa.
   *
   * Fabrica que so tem uma cor possivel pode ignorar o parametro, como faz a
   * gargantilha. Fabrica que e VESTIDA EM VARIAS CORES le `peca.cor` e
   * `peca.corDetalhe`, usando a cor antiga como padrao.
   */
  extra?(m: MedidasCorpo, lado: -1 | 1, peca: ItemDef): THREE.Object3D;
  /**
   * Geometria pendurada em CADA BRACO, uma copia por lado.
   *
   * Existe porque manga grande nao pode morar no corpo: uma manga de quimono
   * cai bem abaixo da mao, e parada enquanto o braco balanca ela denuncia na
   * primeira passada. Pendurada no pivo do braco ela acompanha o movimento.
   *
   * E seguro pelo mesmo motivo que o patins e: ele ja e filho do pivo da
   * PERNA. Virar filho de um pivo nao o recria nem o move — recriar membro
   * continua sendo a unica coisa proibida.
   *
   * REFERENCIAL: o pivo do braco, y = 0 no ombro, com o braco pendendo em -Y.
   * `lado` e -1 no braco de -X e 1 no de +X — ver a nota em `extra`, que vale
   * tambem para o `peca`.
   */
  extraBraco?(m: MedidasCorpo, lado: -1 | 1, peca: ItemDef): THREE.Object3D;
  /**
   * Deixa o braco nu: a manga vira pele em vez da cor da peca.
   *
   * Para top sem manga e vestido de alca. Nao da para a ficha dizer "cor de
   * pele" — a pele e de cada personagem (`spec.skin`), nao da peca —, entao
   * quem resolve e o rig, reaproveitando o material que o traje de banho ja usa.
   */
  bracosNus?: boolean;
  /** Idem para a perna: vestido, saia e short. */
  pernasNuas?: boolean;
  /**
   * Idem para o PEITO: o tronco do rig vira pele. Para a camiseta SOLTA, que é
   * um casco por fora do corpo com o decote aberto — pelo decote tem que
   * aparecer pele, e não o tronco pintado da cor da camiseta.
   */
  peitoNu?: boolean;
  /**
   * Idem para o PÉ: chinelo. O pé do rig (a caixa do tênis) vira pele, e a
   * peça é só a sola e a tira por cima dele — pé descalço no chinelo.
   */
  pesNus?: boolean;
  /**
   * Só `pes`: a peça SUBSTITUI o pé do rig, como o patins. O pé é uma caixa, e
   * um tênis de bico redondo e cano acolchoado não cabe em volta de uma caixa
   * sem que as quinas furem — então, com a peça vestida, a caixa some e o
   * `extra` é o sapato inteiro. No traje de banho (onde o `extra` não aparece)
   * o pé de pele volta.
   */
  substituiPe?: boolean;
  /**
   * PEÇA DE PISCINA: aparece também no traje de banho (o clube).
   *
   * No banho o corpo inteiro vira pele e, de roupa, só ficam a cabeça e o
   * acessório — bota, luva e camiseta são de rua. O vestiário do clube vende
   * o que é feito para a beira da piscina (chinelo, boia de braço, colar de
   * flor, bermuda estampada), e é esta marca que deixa a peça continuar no
   * corpo dentro do clube. Camiseta NUNCA leva a marca: no clube é sem
   * camiseta e de shorts (pedido do Renan).
   */
  praia?: boolean;
  /**
   * Só `pernas`: a geometria que a peça tem no QUADRIL.
   *
   * O `extra` de pernas pendura no pivô de CADA perna, e não alcança o quadril
   * — e é no quadril que mora o calção da bermuda. Uma bermuda estampada põe
   * as listras, as bolinhas ou as flores do calção aqui, e as da perna do
   * shorts no `extra`.
   *
   * REFERENCIAL: o corpo, y = 0 no CHÃO — o mesmo do `tronco`. O calção do rig
   * é um cilindro de raio `0,118·h·w` (embaixo `0,112`), `0,105·h` de altura,
   * centrado em `legH + 0,012·h` e achatado em 0,85 no z.
   */
  extraQuadril?(m: MedidasCorpo, lado: -1 | 1, peca: ItemDef): THREE.Object3D;
  /**
   * Um enfeite a mais na peca, quando ela tem um modelo PROPRIO do rig.
   *
   * Hoje so o patins tem: ele nao e um `extra` de roupa, ele nasce no
   * construtor do rig e SUBSTITUI o pe (a bota engole o tornozelo, entao o
   * tenis por dentro apareceria pela costura). Enquanto existia um par so, a
   * cor dele vinha da ficha do personagem; com o premio do Mano passaram a
   * existir dois, e a ficha da peca ganhou voz: `cor` pinta a bota, `corDetalhe`
   * as rodas e o cadarco, e isto acrescenta a casquinha de sorvete na lateral.
   * No gelo o rig troca o par pela bota de lamina (`world/patinsDeGelo.ts`), que le
   * a mesma ficha: `cor` a bota, `corDetalhe` o cadarco e a gola, e a mesma casquinha.
   */
  enfeite?: 'sorvete';
  /**
   * Como o personagem segura isto na mao.
   *
   * - `upright`: braco esticado para a frente e o objeto em pe — sorvete, suco;
   * - `relaxed`: braco so descolado do tronco, objeto pendurado na mao — frisbee;
   * - `regando`: braco LEVANTADO e o objeto inclinado para a frente — regador;
   * - `none`: nao muda a pose (padrao para o que nem aparece na mao).
   */
  holdPose?: HoldPose;
  /**
   * DÁ PARA COMER (ou beber). Segurando na mão, o E de contexto vira "Comer o
   * …": o braço leva à boca, e o item some da mochila. O verbo é o que aparece
   * no prompt e no aviso. Hoje só os lanches da máquina da escola.
   */
  comivel?: 'comer' | 'beber';
  /** o artigo no "Comer o …"/"Ler o …" e no aviso (padrão "o"; a arepita da Tia Liz é "a") */
  artigo?: 'o' | 'a';
  /**
   * DÁ PARA LER: segurando na mão (e sem nada do cenário por perto), o E vira
   * "Ler o …" e abre a página no painel do quadro de memórias. É uma função
   * porque o papel pode mudar com o jogo (o mapinha da Estella ganha pista a
   * cada parada da caça de Halloween).
   */
  leitura?(g: GameAPI): PaginaParaLer;
}

/**
 * Uma PÁGINA que o painel do quadro de memórias sabe mostrar (a carta, o
 * mapinha): o desenho é pintado ao vivo num canvas, como uma memória.
 */
export interface PaginaParaLer {
  readonly id: string;
  readonly titulo: string;
  readonly lugar: string;
  readonly legenda: string;
  readonly proporcao: number;
  pintar(ctx: CanvasRenderingContext2D, w: number, h: number, t: number): void;
}

export type HoldPose = 'upright' | 'relaxed' | 'regando' | 'borrifando' | 'none';

// --- guarda-roupa -----------------------------------------------------------
//
// Roupa NAO tem armazenamento proprio: peca de roupa e um `ItemDef` como
// qualquer outro e mora numa das 6 vagas de vestimenta do inventario. E por
// isso que se troca de roupa em qualquer lugar, e nao so na frente do armario.
//
// As 6 vagas SAO estas 6 partes, nesta ordem. A vaga e o loadout. As duas
// ultimas vieram depois (pedido do Renan): `maos` e a das luvas e pulseiras, e
// `acessorio` e a das coisas pequenas que vao em qualquer parte do corpo —
// presilha, adesivo, broche. A ordem so CRESCE no fim: a vaga 0 continua sendo
// a cabeca, entao save antigo de 4 vagas le certo.

/**
 * A VOZ de um personagem na caixa de fala: o nome que aparece na etiqueta e a
 * cor dela (e do pontilhado em volta do texto). Cada personagem declara a sua
 * no próprio código — o Ari e o Renan na ficha (`cast.ts`), os bichos na
 * classe (`static readonly voz`) — e `characters/vozes.ts` junta todas.
 */
export interface VozDaFala {
  nome: string;
  /** cor da paleta (`P.fala…`) */
  cor: number;
}

export type SlotRoupa = 'cabeca' | 'tronco' | 'pernas' | 'pes' | 'maos' | 'acessorio';

/** ordem canonica dos slots; usada no diff por slot e, depois, na tela */
export const SLOTS_ROUPA: readonly SlotRoupa[] = ['cabeca', 'tronco', 'pernas', 'pes', 'maos', 'acessorio'];

/**
 * As medidas do corpo de que a fabrica de geometria precisa.
 *
 * A peca NAO conhece o rig: ela recebe numeros e devolve um `Object3D`, como
 * qualquer peca de `props.ts`. E o que impede uma roupa de sair mexendo em
 * pivo de animacao.
 */
export interface MedidasCorpo {
  /** altura total da pessoa */
  h: number;
  /** multiplicador de largura do build (BUILD_WIDTH) */
  w: number;
  headR: number;
  legH: number;
  torsoH: number;
  /**
   * o comprimento do braco, do ombro a ponta da mao: e dele que a luva e a
   * pulseira (`maos`) tiram o pulso (~0,8·armLen) e a mao (~0,92·armLen)
   */
  armLen: number;
  /**
   * Até onde o CABELO vai, a partir do centro do crânio, na direção que faz
   * `angulo` (radianos) com o alto da cabeça, no plano de orelha a orelha
   * (positivo para `+X`). É o chão de peça que pousa POR CIMA do cabelo sem
   * cobri-lo (tiara, orelhinha). Medido do cabelo montado, não chutado: o
   * cacheado do Ari passa de 1,5·headR e os cachos curtos do Renan ficam em
   * ~1,3 — um número só servia para um dos dois, e a orelhinha sumia no outro.
   */
  cabelo(angulo: number): number;
  /**
   * Os dois PIVÔS DAS PERNAS (esquerda, direita), irmãos de qualquer peça
   * pendurada no corpo. Só para LER a pose: a saia comprida
   * (`world/roupasDaBoutique.ts`, `saiaViva`) olha onde cada perna está a cada
   * quadro e abre o pano por cima dela — a passada levanta a barra e, sentado,
   * o pano cai do colo. Peça nenhuma mexe neles; mexer é recriar membro.
   */
  pernas?: readonly [THREE.Object3D, THREE.Object3D];
  /**
   * Os dois PIVÔS DOS BRAÇOS (esquerdo, direito), pelo mesmo motivo e com a
   * mesma regra das `pernas`: só para LER a pose. A capa do vampiro
   * (`world/fantasias.ts`) cai por cima dos ombros e o braço que balança para
   * trás empurra o pano em vez de atravessar ele.
   */
  bracos?: readonly [THREE.Object3D, THREE.Object3D];
  /**
   * A COR DA PELE de quem veste. A peça não inventa pele (a pele é do
   * personagem), mas a que tem uma abertura por onde a pele aparece e que
   * substitui o pé do rig — a sapatilha, com o peito do pé à mostra — precisa
   * desenhar esse pedaço na cor certa.
   */
  pele?: number;
  /** a cor do cabelo de quem veste, para a mecha que escapa de uma peça que cobre o cabelo (a toalha na cabeça) */
  corDoCabelo?: number;
  /**
   * O QUE ESTÁ POR BAIXO, para a peça que vai POR CIMA da roupa (o avental do
   * Mania, que é acessório preso no corpo e veste com qualquer coisa). A
   * distância horizontal do eixo do corpo até a roupa de tronco que a pessoa
   * está usando, na direção `angulo` (0 = frente, positivo para `+X`) e na
   * altura `y` (no chão); 0 onde não há pano. Medido da geometria montada:
   * é ele que faz o avental abrir por cima do vestido rodado em vez de
   * sumir dentro da saia. Só o rig preenche, e só para o acessório do corpo.
   */
  porBaixo?: (angulo: number, y: number) => number;
}

/** O que uma pessoa esta vestindo: slot -> id da peca. Sai das vagas. */
export type Loadout = Partial<Record<SlotRoupa, string>>;
// --- fim guarda-roupa -------------------------------------------------------

/** Endereco de uma vaga do inventario. E o que o arrastar move de um lado para outro. */
export interface Vaga {
  lista: 'mao' | 'vestivel';
  indice: number;
}

/**
 * O que aconteceu ao tentar pegar um item.
 *
 * E um enum e nao um boolean porque quem chama precisa saber POR QUE falhou
 * para dizer a coisa certa na tela.
 */
export type Coleta = 'mao' | 'guardado' | 'repetido' | 'cheio';

export interface Memory {
  id: string;
  title: string;
  place: string;
  note: string;
  icon: string;
}

/** o corpo do que se empurra (ver `GameAPI.empurrarCarrinho`) */
export interface CarrinhoNaMao {
  /** a que distância de quem empurra ficam os círculos do corpo dele, em metros */
  frente: readonly number[];
  raio: number;
  /** multiplica a velocidade de andar */
  passo: number;
  /** os ids das interações que valem empurrando */
  valem: readonly string[];
  /** a cada passo, já no lugar: a velocidade (negativa de ré) */
  aoAndar?: (v: number, dt: number) => void;
  /** bateu em alguma coisa com vontade */
  aoBater?: () => void;
  /** a PIRUETA (escorregou na espuma): o conjunto roda no lugar `voltas` inteiras em `dura` segundos, sem obedecer; o motor apaga no fim */
  pirueta?: { dura: number; voltas: number; t?: number; de?: { x: number; z: number; giro: number } };
}

/** Superficie que as cenas e os interativos usam para falar com o jogo. */
export interface GameAPI {
  /** mostra uma ou varias falas e resolve quando o jogador fecha a ultima */
  say(lines: string | string[], speaker?: string, opcoes?: { rapido?: boolean }): Promise<void>;
  /**
   * O VISOR DA SESSÃO DE FOTOS por cima da tela (as cantoneiras, o REC, o
   * foco). Desligar leva a pilha de fotos junto; a troca de cena desliga.
   */
  visorDeFoto(ligado: boolean): void;
  /** o clique da sessão de fotos: o obturador, o clarão e a tela de agora indo para a pilha do canto */
  baterFoto(): Promise<void>;
  /** tem balão aberto agora (uma fala ou uma pergunta)? — quem fala sozinho espera ele fechar */
  emDialogo(): boolean;
  /** pergunta com botoes; resolve com o indice escolhido */
  ask(pergunta: string, opcoes: string[], speaker?: string): Promise<number>;
  /** aviso curto no canto da tela */
  toast(text: string, icon?: string): void;
  /** toca um efeito sonoro; a lista está em audio/efeitos.ts */
  som(nome: SomNome, qual?: number): void;
  /**
   * Troca de cena; `entry` é o nome de uma entrada da cena destino. `veu` muda
   * a cortina da troca: `'digital'` é o clarão de tela de computador, o de
   * entrar e sair do laboratório.
   */
  goTo(sceneId: string, entry?: string, veu?: 'digital' | 'pisca'): void;
  /** fecha a fala aberta (quem pulou a cena não quer ler até o fim) */
  fecharFala(): void;
  /** o cartão de entrada da cena, na hora que ela pedir */
  cartaoDaCena(nome: string, subtitulo?: string): void;
  /** o chaveiro que está na cintura de cada um, ou `null` */
  chaveiroDe(quem: 'jogador' | 'parceiro'): string | null;
  /** o chaveiro da cintura sobe na corrente e aponta para CIMA (0 pendurado, 1 flutuando); morre com a troca de cena */
  chaveiroFlutua(quem: 'jogador' | 'parceiro', k: number): void;
  /** o chaveiro da cintura respira luz (0 nada, 1 a toda) */
  chaveiroAcende(quem: 'jogador' | 'parceiro', k: number): void;
  /** um SÓSIA de um dos dois, com a roupa e o chaveiro de agora (o reflexo na água que não obedece); quem pede põe no mundo e devolve */
  sosiaNaCena(quem: 'jogador' | 'parceiro'): Sosia;
  /** camera passa a seguir outro objeto; null volta pro jogador */
  focusCamera(target: THREE.Object3D | null): void;
  /**
   * Camera "por cima do ombro": perspectiva colocada em `de` olhando para
   * `para`. Passar `null` devolve a isometrica de sempre. E o que o ping pong
   * usa para virar uma falsa primeira pessoa. O campo de visão é vertical, em
   * graus (58 por padrão); tomadas de cima podem abrir a lente no celular.
   */
  /** `rolar` (radianos) inclina a câmera em volta do eixo de visão: o plano holandês */
  setCameraOmbro(de: THREE.Vector3 | null, para?: THREE.Vector3, campoDeVisao?: number, rolar?: number): void;
  /** posicao do ponteiro (mouse ou dedo) em -1..1, y para cima */
  pointer(): { x: number; y: number };
  /** placar do minigame; null esconde */
  showPlacar(dados: { eu: string; ele: string; meus: number; dele: number } | null): void;
  /** a cesta de balas da caça de Halloween (🎃 🍬 7/25, no alto); null esconde */
  mostrarCesta(dados: { balas: number; meta: number } | null): void;
  /**
   * O PAINEL DA VIAGEM DE CARRO (o Bebito Mobile): os corações pegos, o
   * carrinho andando no trilho da casa ao destino, e — no meio da tela — o
   * AVISO do que a pista pede agora ("Pare na faixa!", "Freie: lombada").
   * `null` esconde tudo.
   */
  painelDaViagem(dados: DadosDaViagem | null): void;
  /** o painel da corrida de carrinho do aeroporto; `null` esconde. O aviso usa o mesmo lugar do da viagem. */
  painelDaCorrida(dados: DadosDaCorrida | null): void;
  /** o botão da viagem, sempre na tela (o 👀 da visão do passageiro); `null` esconde, `ativo` o deixa marcado */
  botaoDaViagem(dados: { icone: string; rotulo: string; ativo: boolean } | null, aoTocar?: () => void): void;
  /**
   * A hora certa (as travessuras do Halloween): a fala e uma barra com a
   * agulha indo e voltando; quem joga aperta E (ou toca) para parar.
   * Resolve com o acerto, de 1 (no meio da faixa) a 0.
   */
  horaCerta(texto: string, speaker?: string, opts?: { periodo?: number; zona?: number }): Promise<number>;
  /**
   * Painel do turno do Mania de Churrasco: relogio, dinheiro, coracoes e a
   * bandeja de quem esta sendo controlado. `null` esconde.
   */
  showTurno(dados: {
    tempo: number;
    dinheiro: number;
    coracoes: number;
    bandeja: readonly { icone: string; titulo: string }[];
  } | null): void;
  /** muda o enquadramento: valores maiores afastam a camera */
  setZoom(viewSize: number): void;
  /**
   * Enquadra um retangulo do MUNDO, em vez de fixar so a altura.
   *
   * `setZoom` diz a ALTURA do enquadramento, e a largura sai do formato da
   * tela (`w = h * aspecto`). Num monitor deitado sobra largura; num celular
   * em pe, o mesmo numero da menos de um terco dela, e quem estiver nas
   * pontas da cena some do quadro.
   *
   * Use isto em cutscene com gente espalhada: a cena diz o que precisa CABER,
   * em unidades de mundo, e a camera escolhe o zoom que serve para as duas
   * telas. Em tela larga o resultado e identico ao `setZoom(altura)`.
   *
   * `rente: true` quando o retangulo e CHAO em volta do foco (um campo, uma
   * quadra): a mira nao sobe com o zoom aberto (a subida existe para caber a
   * roda gigante e os predios), e o foco fica no meio da tela tambem no
   * celular em pe. Vale ate o proximo `setZoom`/`enquadrar`.
   */
  enquadrar(largura: number, altura: number, opcoes?: { rente?: boolean }): void;
  /** trava/destrava o controle do jogador (usado em cutscenes) */
  lockPlayer(locked: boolean): void;
  setPlayerVisible(visible: boolean): void;
  /**
   * A CARTEIRA do casal, em reais. UMA SÓ para os dois — a mochila do Ari e a
   * do Renan mostram sempre o mesmo número.
   *
   * `ganhar` devolve o saldo novo. `gastar` devolve `false` e NÃO tira nada
   * quando falta dinheiro, para uma loja poder perguntar e pagar na mesma
   * chamada em vez de ler o saldo e debitar em dois passos que podem discordar.
   */
  carteira(): number;
  ganhar(quanto: number): number;
  gastar(quanto: number): boolean;
  /** flags persistentes, ex: ja regou a planta */
  flag(key: string): boolean;
  setFlag(key: string, value?: boolean): void;
  /** contadores persistentes, ex: quantos frisbees pegou */
  bump(key: string, by?: number): number;
  stat(key: string): number;
  /** desbloqueia uma memoria no diario */
  unlock(memory: Memory): void;
  /** Consulta uma lembrança já guardada no diário. */
  temMemoria(id: string): boolean;

  // --------------------------------------------------------- mochila
  // Cada personagem tem a SUA mochila. `quem` e o id da ficha ('ari',
  // 'renan'); omitido, vale quem esta sendo controlado agora.
  /**
   * Coleta com auto-stash: tenta a vaga principal, depois as outras quatro.
   * Nada e sobrescrito nunca — mochila cheia devolve 'cheio' e o item fica onde
   * estava.
   */
  addItem(item: ItemDef, quem?: string): Coleta;
  /**
   * Guarda SEM vestir. E o que o armario usa para entregar as pecas:
   * `addItem` vestiria na hora e nao sobraria nada para escolher no painel.
   *
   * ONDE guarda depende da categoria, e nao de quem chama: roupa cosmetica vai
   * para o guarda-roupa (`wardrobeItems`), item de mao e vestimenta funcional
   * vao para as vagas da mochila.
   */
  storeItem(item: ItemDef, quem?: string): Coleta;
  /**
   * Uma peça GANHA jogando (os marcos da estufa, e o que vier): vai para o
   * guarda-roupa DOS DOIS e fica anotada em `save.premios`, então volta a cada
   * abertura do armário e do espelho da boutique — descartar tira do corpo,
   * nunca da vida. Devolve `false` se ela já era de vocês.
   */
  ganharPeca(peca: ItemDef): boolean;
  /**
   * UM CHAVEIRO para a coleção do casal (`world/chaveirosData.ts`). Devolve quantos deste vocês têm agora: 1 é novo,
   * mais que isso é repetido.
   */
  ganharChaveiro(id: string): number;
  /** quantos deste chaveiro vocês têm */
  quantosChaveiros(id: string): number;
  /** abre a coleção de chaveiros (a do mini slot da mochila) e resolve quando ela fecha; `trocando` é a troca de moedinhas */
  /** `esquisitos`: já na aba dos de lá (`docs/O-AVESSO.md`) */
  abrirColecaoDeChaveiros(trocando?: boolean, esquisitos?: boolean): Promise<void>;
  /** pendura (ou tira, com `null`) um chaveiro da coleção na cintura de quem joga */
  pendurarNaCintura(id: string | null): void;
  /** A RODA D'ÁGUA dos chalés (`minigames/rodaDagua`): as fichas que a giram, as moedinhas dos repetidos e quantos giros já foram */
  roda(): { fichas: number; moedinhas: number; giros: number; girosDaVovo: number; doDia: boolean };
  /** mais fichas para a roda (o prêmio dos minigames dos chalés); devolve quantas há agora */
  ganharFichas(n: number): number;
  /** moedinhas achadas (a pescaria): valem na troca, como as dos repetidos */
  ganharMoedinhas(n: number): number;
  /** a ficha da casa, uma por dia: `true` se a de hoje ainda não tinha sido pega */
  pegarFichaDoDia(): boolean;
  /** gasta uma ficha e já guarda o que saiu; `null` sem ficha. A animação é da cena, depois */
  girarARoda(qual?: RodaDagua): OQueSaiu | null;
  /** AS KOISINHAS, a ficha do lado de lá (`minigames/cogumelao`): quantas há, quantas cócegas já foram, os repetidos guardados e se a da casa espera */
  avesso(): { koisinhas: number; cocegas: number; repetidos: number; doDia: boolean };
  ganharKoisinhas(n: number): number;
  pegarKoisinhaDoDia(): boolean;
  /** o cabelo em pé, para trás (0 o de sempre, 1 todo arrepiado) */
  arrepiarCabelo(quem: 'jogador' | 'parceiro', k: number): void;
  /** gasta uma koisinha na cócega e já guarda o chaveiro que voou; `null` sem koisinha */
  fazerCocega(): OQueEspirrou | null;
  /** já pagaram por esta peça (ou ela já está com quem joga)? */
  jaTemPeca(id: string): boolean;
  /**
   * COMPRA UMA ROUPA com preço: debita da carteira do casal e guarda no
   * guarda-roupa dos dois, com o aviso na tela. O mesmo caminho da arara da
   * boutique — a lojinha da Josefina usa este.
   */
  comprarPeca(peca: ItemDef): 'comprou' | 'ja-tem' | 'sem-dinheiro' | 'sem-espaco' | 'sem-preco';
  /** os enfeites da estufa no save (ver `DecoracaoNoSave`) */
  decoracoes(): readonly DecoracaoNoSave[];
  /** troca a lista de enfeites inteira no save */
  salvarDecoracoes(lista: readonly DecoracaoNoSave[]): void;
  /**
   * Abre a banca da Josefina (abas de roupas e de decorações). `agir` faz as
   * compras sem fechar o painel e devolve o conteúdo novo; o painel resolve
   * quando fecha, dizendo se a dupla foi provar roupa ou colocar um enfeite.
   */
  abrirLojaDaJosefina(conteudo: ConteudoDaLoja, agir: (a: AcaoNaLoja) => ConteudoDaLoja): Promise<SaidaDaLoja>;
  /**
   * A TELA DO COMPUTADOR DO QUARTO (`docs/QUINTAL.md`): a área de trabalho com
   * a pasta do laboratório e o Papita Delivery. `pedir` compra uma unidade e
   * devolve o conteúdo novo; resolve quando ela fecha (ou abre o laboratório).
   */
  abrirComputador(conteudo: ConteudoDoComputador, pedir: (id: string) => ConteudoDoComputador, codigos: CofreDeCodigos): Promise<SaidaDoComputador>;
  /** Põe memórias no diário sem o aviso de cada uma; devolve quantas eram novas (`eventos/codigos/`). */
  guardarMemorias(lista: readonly Memory[]): number;
  /** esta peça já foi ganha como prêmio? */
  jaGanhou(id: string): boolean;
  /** Guarda o progresso de agora, para o código do computador poder ser desfeito. */
  guardarPonto(nome: string): boolean;
  pontoDeVolta(flag: (nome: string) => string): PontoDeVolta | null;
  /** Volta ao progresso guardado e recarrega o jogo; `false` se não deu. */
  voltarAoPonto(): boolean;
  /** O baú das ferramentas da garagem: colocar um enfeite guardado ou arrumar o quintal. */
  abrirBauDoQuintal(conteudo: ConteudoDoBau): Promise<SaidaDoBau>;
  /**
   * A barra do modo de decorar (o enfeite na mão, se cabe, e os botões de
   * girar, colocar e cancelar). `null` esconde. A cena chama todo quadro.
   */
  posicionador(estado: EstadoDoPosicionador | null, aoBotao?: (b: BotaoDoPosicionador) => void): void;
  /** Tira um item da mochila ou dos acessorios, onde quer que ele esteja. */
  removeItem(id: string, quem?: string): boolean;
  hasItem(id: string, quem?: string): boolean;
  /** O que esta DE FATO na mao: o item do slot principal, ou null. */
  getActiveHandItem(quem?: string): ItemDef | null;
  /** Escolhe qual das 5 vagas e a principal. */
  setActiveHandSlot(indice: number, quem?: string): void;
  activeHandSlot(quem?: string): number;
  /**
   * Veste um acessorio. A vaga NAO e escolhida: ela vem do `slot` da ficha,
   * porque as 4 vagas de vestimenta sao as 4 partes do corpo.
   */
  equipWearable(item: ItemDef, quem?: string): boolean;
  /**
   * VESTE UM CONJUNTO INTEIRO (a fantasia que a Estella dá): tira tudo o que
   * está no corpo — para o guarda-roupa, nada se perde — e veste as peças,
   * cada uma na vaga dela. O `equipWearable` sozinho recusa vaga ocupada, e
   * por isso só entrava o que caía em vaga vazia.
   */
  vestirConjunto(pecas: readonly ItemDef[], quem?: string): void;
  unequipWearable(slot: number, quem?: string): void;
  /** Move (ou troca) um item entre duas vagas. E o que o arrastar usa. */
  moveItem(de: Vaga, para: Vaga, quem?: string): boolean;
  /** As 5 vagas da mochila, na ordem da tela; null e vaga vazia. */
  handItems(quem?: string): ReadonlyArray<ItemDef | null>;
  /** As 6 vagas de vestimenta, na ordem da tela (= a ordem de `SLOTS_ROUPA`). */
  wearables(quem?: string): ReadonlyArray<ItemDef | null>;
  /**
   * O guarda-roupa: as pecas cosmeticas que a pessoa tem e NAO esta vestindo.
   *
   * E uma lista propria, fora das 10 vagas da mochila, porque roupa cosmetica
   * nao ocupa vaga de mao — era o que enchia o inventario de vestido e fazia a
   * mesma peca aparecer em dois lugares.
   */
  wardrobeItems(quem?: string): ReadonlyArray<ItemDef>;
  /**
   * Abre o painel do guarda-roupa, com o boneco 3D de quem esta sendo
   * controlado. O movimento fica travado enquanto ele estiver aberto.
   */
  /**
   * Abre o guarda-roupa. `{ conjuntos: true }` abre direto no filtro 👗
   * Conjuntos, no conjunto inteiro (o provador de Natal do parque: lá se vai
   * para trocar de fantasia).
   */
  abrirGuardaRoupa(opts?: { conjuntos?: boolean }): void;
  /**
   * Abre o VESTIARIO do clube: o painel do guarda-roupa com o nome
   * "Vestiario" e duas abas — o guarda-roupa de sempre e as ROUPAS DE PISCINA
   * (`MODA_PRAIA`), que se provam no boneco (de traje de banho) e se
   * desbloqueiam pagando, a ate R$ 20. Desbloqueada, a peca vira roupa de todo
   * guarda-roupa dos dois. Trava o movimento igual ao armario.
   *
   * Nao e um segundo sistema de roupa: ele mexe nas mesmas vagas do corpo, com
   * os mesmos itens, no mesmo save. Cada pessoa tem o seu.
   */
  abrirVestiario(): void;
  /**
   * O VESTIÁRIO DA ESCOLA (a porta do fundo do ginásio): o mesmo painel, com
   * a aba do guarda-roupa de sempre e a dos UNIFORMES — as peças que as lições
   * dão, para vestir e tirar com um clique.
   */
  abrirVestiarioDaEscola(): void;
  /**
   * O ATELIÊ DE TINGIMENTO (o balcão de tinta do mezanino da boutique): o
   * mesmo painel do guarda-roupa, com as roupas que se pintam e a cartela.
   */
  abrirAtelie(): void;
  /**
   * Abre uma ARARA da boutique da Estella: a vitrine daquela fila, com o
   * boneco de prova ao lado. Trava o movimento igual ao armario.
   *
   * PROVAR NAO MEXE NO SAVE — a peca provada so veste o boneco do painel.
   * Quem escreve e o botao de comprar, e ele debita da carteira do casal e
   * guarda a peca no guarda-roupa de quem esta sendo controlado (roupa
   * cosmetica nao ocupa vaga de mao). Peca sem `preco` na ficha e ignorada.
   */
  abrirLoja(titulo: string, pecas: readonly ItemDef[]): void;
  /**
   * Abre o quadro de memorias e pinta a memoria de `id` (as do catalogo em
   * `world/memoriasData.ts`). O movimento fica travado enquanto ele estiver
   * aberto. Nao faz nada se o id nao existir.
   */
  abrirMemoria(id: string): void;
  /**
   * Abre UMA pintura no painel do quadro de memórias — uma carta, um
   * bilhete — e resolve quando ele FECHA. Ela não entra no quadro do quarto:
   * é só para ler. A carta da Estella do Halloween é a primeira.
   */
  lerCarta(carta: MemoriaPintada): Promise<void>;
  /**
   * A FOTO DA TELA: o próximo quadro desenhado, como imagem (data URL JPEG), sem o HUD (que é HTML por cima).
   * Lido logo depois do desenho, no mesmo quadro — o buffer do WebGL ainda está lá. Não grave no save: é grande.
   * A foto da dupla no fim do Natal é a primeira (`eventos/natal/fimDoNatal.ts`).
   */
  fotografarATela(): Promise<string>;
  /**
   * Abre o cardapio do restaurante em primeira pessoa (o acervo mora em
   * `world/cardapioData.ts`). Trava o movimento enquanto estiver aberto, e a
   * promessa so resolve quando ele FECHA — e o que deixa a cutscene da mesa
   * escrever "senta, conversa, le o cardapio, pede, levanta" em linha reta.
   *
   * Resolve com o ID do prato escolhido, ou `null` se a pessoa saiu sem pedir.
   * O id serve para duas coisas: o nome que sai na fala (`pratoPorId`) e a peca
   * 3D que o garcom entrega (`pratoServido`).
   *
   * `casa` e o nome que sai no alto da folha. E a MESMA cozinha nos dois lados
   * da parede — o cardapio nao muda —, mas quem senta na area externa esta no
   * "Restaurante do Clube" e quem senta la dentro esta no "Mania de Churrasco".
   */
  abrirCardapio(casa?: string): Promise<string | null>;
  /**
   * Abre o quadro de inscricoes da arena de ping pong e resolve com o `id` do
   * desafiante escolhido (ou `null`, que e sair sem desafiar ninguem).
   *
   * Quem esta no quadro sai das FLAGS, e nao de uma lista que a cena passa: a
   * inscricao de cada um e um `inscreveSe` na ficha dele
   * (`world/adversariosData.ts`), e o motor le o save. Assim a cena so precisa
   * dizer "abre" — e o quadro se monta sozinho conforme o jogo anda.
   */
  abrirQuadroDeInscricoes(): Promise<string | null>;
  /**
   * A ESCALA DO WALTER, no Mania: o menu dos turnos (e a aba das melhorias).
   * Resolve com o NÚMERO do turno que a dupla mandou começar, ou `null` quando
   * só fechou. Ela se monta do save e de `minigames/turnosDoMania.ts`; a cena
   * só abre. Trava o movimento enquanto aberta.
   */
  abrirEscalaDoWalter(): Promise<number | null>;
  /**
   * A TELA DAS TRÊS CARTAS da rodada do jardim: resolve com o `id` da carta
   * pega. Nunca com `null` — ela não fecha sem escolha, porque subir de nível
   * sem pegar carta seria perder a melhoria. Trava o movimento enquanto aberta.
   *
   * Quem monta as cartas é o minigame (`minigames/jardim/tela.ts`); a tela só
   * desenha e devolve.
   */
  escolherCartaDoJardim(cartas: readonly CartaNaTela[], contexto: ContextoDaEscolha): Promise<string>;
  /**
   * O LIVRO DAS CARTAS: põe uma carta na coleção (fica no save, entre
   * rodadas). Devolve se ela era nova.
   */
  desbloquearCartaDoJardim(id: string): boolean;
  /** as ids das cartas já descobertas, na ordem em que apareceram */
  cartasDoLivro(): readonly string[];
  /**
   * O PONTO DE RETORNO de um minigame (a rodada do jardim): o que ele gravou
   * no começo da onda, para continuar depois de a página recarregar. Vem como
   * o minigame deixou, sem conferência — quem lê é que confere.
   */
  retomada(chave: string): unknown;
  /** grava o ponto de retorno (ou apaga, com `null`) */
  guardarRetomada(chave: string, dados: unknown): void;
  /**
   * Abre o LIVRO DA ESTUFA com o baralho inteiro (as descobertas aparecem, as
   * outras são vaga cinza) e, com `conteudo`, as abas de pragas e de
   * recompensas. Resolve com a ONDA do marco que a dupla mandou resgatar, ou
   * `null` quando só fechou.
   */
  abrirLivroDeCartas(cartas: readonly CartaNaTela[], conteudo?: ConteudoDoLivro | null): Promise<string | null>;
  /**
   * Abre o PAINEL DAS ARMAS da estufa (a bancada ao lado da parede das armas):
   * uma aba por arma, com a meta e as cartas dela. Resolve com o id da arma que
   * a dupla mandou usar, ou `null` quando só fechou.
   */
  abrirArsenal(conteudo: ConteudoDoArsenal): Promise<string | null>;
  /** A tela do fim da rodada do jardim: os números e as cartas da mão. */
  mostrarFimDoJardim(fim: FimDoJardim): Promise<void>;
  /**
   * A APOSTILA DO GATITO (`ui/apostila.ts`): o livro da aula de português.
   *
   * Com `licao`, é a AULA: a lição passa a estar dada (o livro deixa ler) e o
   * livro abre direto nela. Sem, é o ESTUDO: abre onde parou, e só deixa ler
   * as lições já dadas. Resolve quando o livro fecha, com as lições
   * concluídas nesta abertura — que já estão salvas, lição por lição, no
   * instante em que o último exercício é respondido.
   */
  abrirApostila(o?: { licao?: string }): Promise<ResultadoDaApostila>;
  /** o que o save sabe da apostila: as estrelas por lição e as lições já dadas */
  progressoDaApostila(): ProgressoDaApostila;
  /**
   * O BEBITO BOOK (`ui/bebitoBook.ts`): o caderninho dos planos pro futuro,
   * aberto na barraca. Mostra o caderno fechado; os dois abrem a capa,
   * escrevem cada um com a sua letra e fecham. Resolve ao fechar, dizendo se
   * abriram, se escreveram e quantas perguntas têm resposta (antes e agora).
   */
  abrirBebitoBook(): Promise<ResultadoDoBebitoBook>;
  /**
   * A FICHA DO BEBITO MOBILE (do save): a pintura, a placa e o que vai em
   * cada vaga do carro. A cena monta o carro com ela
   * (`new BebitoMobile(g.fichaDoBebitoMobile())`). Devolve uma cópia.
   */
  fichaDoBebitoMobile(): FichaDoBebitoMobile;
  /** guarda a ficha do carro (a edição futura): o save confere tudo ao gravar */
  salvarFichaDoBebitoMobile(ficha: FichaDoBebitoMobile): void;
  /** os vaga-lumes já soltos pela dupla NESTA cena (do save): onde e quantos */
  vagaLumesSoltos(): ReadonlyArray<{ x: number; z: number; n: number }>;
  /** guarda no save mais um ponto de vaga-lumes soltos, nesta cena */
  soltarVagaLumes(x: number, z: number, n: number): void;
  /** A barra de experiência da rodada do jardim, no alto; `null` esconde. */
  showExperiencia(dados: { nivel: number; noNivel: number; custo: number } | null): void;
  /**
   * TROCA O DESENHO DO REGADOR QUE ESTÁ NA MÃO dos dois.
   *
   * É a regra do §6 do plano: carta que mexe no regador mexe na peça da mão. A
   * mão de cartas calcula o estilo (`MaoDeCartas.estiloDoRegador()`) e a cena
   * entrega aqui; `null` volta para o regador de fábrica.
   */
  vestirRegador(estilo: Partial<EstiloDeRegador> | null): void;
  /**
   * O PAINEL DA RODADA DO JARDIM: a onda, a água no tanque e quantos canteiros
   * ainda estão de pé. `null` esconde. A barra de experiência é outra
   * (`showExperiencia`), porque ela também aparece no treino.
   */
  showJardim(dados: PainelDoJardim | null): void;
  /**
   * O BOTÃO DA AJUDA DO PAR foi apertado (o botão do painel ou a tecla F)?
   * Devolve uma vez e esquece: quem pergunta é a rodada, a cada quadro.
   */
  pedidoDeAjudaDoPar(): boolean;
  /**
   * TROCA A MÚSICA por um clima de `CLIMAS` que não é de cena (a defesa da
   * estufa). `null` volta para o clima da cena atual (a conta `SceneDef.musica`, relida). A troca espera o
   * compasso fechar, como toda virada de clima.
   */
  trocarMusica(clima: string | null): void;
  /**
   * A OCLUSÃO (`core/Oclusao.ts`): o que fica entre a câmera e estes pontos
   * (e a dupla, sempre) fica translúcido. `ignorar` são os objetos dos próprios
   * pontos, que nunca esmaecem. `null` desliga e devolve tudo como estava.
   */
  vigiarOclusao(vigia: VigiaDaOclusao | null): void;
  /**
   * VIRA O JOGADOR PARA UM PONTO enquanto ele está PARADO — é o regador da
   * rodada apontando para o bicho que ele rega. Andando, quem manda no giro
   * continua sendo a direção da tecla. `null` solta.
   */
  mirarJogador(alvo: { x: number; z: number } | null): void;
  /** Multiplica a velocidade de andar de quem é controlado (as cartas de passo). 1 = normal. */
  setVelocidadeDoJogador(multiplicador: number): void;
  /**
   * PÕE UM OBJETO DA CENA NA MÃO de `quem` (o id da pessoa), por cima do item
   * da mochila e sem mexer no save — a bandeja do turno do Mania. `null`
   * devolve a mão ao que a mochila manda. Morre na troca de cena.
   */
  segurarNaCena(quem: string, obj: THREE.Object3D | null, pose?: HoldPose): void;
  /**
   * VESTE UMA PEÇA SÓ ENQUANTO A CENA QUER, por cima da roupa do save e sem
   * gravar nada — o tênis de garçom do turno. `null` tira. Morre na troca de cena.
   */
  vestirNaCena(quem: string, slot: SlotRoupa, peca: ItemDef | null): void;
  /**
   * A PEÇA QUE ESTÁ NA MÃO de quem é controlado (ou de `quem`), ou `null`.
   *
   * É o objeto pendurado na mão: a rodada do jardim gira, sacode e vira ele
   * de ponta-cabeça nas animações de ataque, e acha a ponta do bico por ele.
   * O objeto é refeito quando o item muda — pegue de novo a cada quadro.
   */
  objetoNaMao(quem?: string): THREE.Object3D | null;
  /** o giro atual da câmera, em radianos (ela gira de 45 em 45 graus) */
  anguloDaCamera(): number;
  /**
   * se quem desenha agora é uma câmera de cena (`setCameraOmbro`, o drone), e não a isométrica — o céu de
   * cúpula da ceia de Natal só aparece nelas (na isométrica a lua e as estrelas cairiam no chão).
   */
  emCameraDeCena(): boolean;
  /**
   * UM PULINHO de quem é controlado: o corpo sobe e desce num arco curto,
   * sem sair do lugar no chão. É a carta Pulinho, do jardim, passando por cima
   * de um bicho pequeno.
   */
  pularJogador(altura?: number, duracao?: number): void;
  /**
   * TRAVA O T (a troca de personagem). A rodada do jardim trava: quem está
   * atrás fica atrás, e só a carta Troca de turno destrava.
   */
  bloquearTroca(bloqueado: boolean): void;
  /**
   * EMPURRAR UM CARRINHO: quem joga anda com um corpo comprido na frente, que vira em arco, bate no que é sólido em vez de
   * atravessar e dá ré sozinho quando não cabe a volta. Só as interações de `valem` respondem enquanto isso. O carrinho que se
   * vê é da cena (`aoAndar`). `null` larga. O aeroporto usa (`eventos/aeroporto/passeioDeCarrinho.ts`).
   */
  empurrarCarrinho(carrinho: CarrinhoNaMao | null): void;
  /**
   * PRENDE SÓ QUEM É CONTROLADO num retângulo, por cima dos limites da cena — a
   * metade do campinho na guerra de neve do Natal, enquanto quem saiu (o par)
   * anda para trás da linha de fundo. `null` solta. Morre na troca de cena.
   */
  limitarJogador(limites: Bounds | null): void;
  /** Solta corações da cabeça indicada; sem `quem`, usa o jogador como antes. */
  soltarCoracoes(quantos?: number, quem?: 'jogador' | 'parceiro'): void;
  /**
   * Abre a mesa de xadrez em DOM e resolve quando a PARTIDA acaba (por mate,
   * empate ou desistencia). Trava o movimento enquanto estiver aberta.
   *
   * A cena entrega o motor pronto — e ela quem escolhe a cor da dupla e a
   * semente do sorteio da adversaria — e as falas de quem convidou. O motor de
   * xadrez em si mora em `entities/ChessEngine.ts`, e nem a cena nem a tela
   * conhecem uma regra sequer: as duas so perguntam a ele.
   */
  /**
   * A MESA DA PORTARIA DO CLUBE (`ui/mesaDaPortaria.ts`): o HUD do dia de
   * trabalho na guarita da Gina, em primeira pessoa. A cena abre com as
   * ações, redesenha o estado inteiro a cada mudança e fecha no fim do dia.
   */
  mesaDaPortaria(): PainelDaPortaria;
  abrirXadrez(motor: ChessEngine, convite: ConviteDeXadrez): Promise<FimDeXadrez>;
  /**
   * Um motor de xadrez novo para uma partida.
   *
   * A CENA e quem cria, e nao a tela, porque e ela que decide de que cor a
   * dupla joga e com que semente a adversaria sorteia — dois numeros que sao
   * daquela partida daquele personagem, e nao da interface.
   */
  motorDeXadrez(minhaCor?: Cor, semente?: number): ChessEngine;
  /**
   * Poe a dupla num PISO de outra altura — o mezanino da boutique e o unico
   * lugar do jogo em que o chao nao esta em `y = 0`.
   *
   * Nada no motor precisou virar "sistema de andares" para isso: a fisica de
   * caminhada escreve so `x` e `z`, e a colisao e 2D. Quem decide o que existe
   * em cada andar e a CENA — ela troca os colisores, os limites, o que esta
   * visivel e quais interacoes ligam. Isto aqui e so a altura do piso.
   */
  elevarDupla(altura: number): void;
  /**
   * O RELEVO: a altura do piso em cada ponto, onde a cena tem um chão que não
   * está no zero e se ANDA nele — o trapiche do lago, com a rampinha da areia
   * até as tábuas. Diferente do \`elevarDupla\`, vale para CADA UM no lugar em
   * que está: um pode estar na tábua e o outro na areia. \`null\` devolve os dois
   * ao chão. Morre com a troca de cena.
   */
  relevo(fn: ((x: number, z: number) => number) | null): void;
  /**
   * A CORRENTEZA: a velocidade (m/s) que o chão empresta a quem está em cima dele — a esteira de
   * andar do aeroporto. Vale para CADA UM no lugar em que está, andando ou parado; as paredes
   * continuam segurando. `null` desliga. Morre com a troca de cena.
   */
  correnteza(fn: ((x: number, z: number) => { x: number; z: number } | null) | null): void;

  /**
   * EFEITOS DE TELA (pós-processamento, `core/posProcessamento.ts`): brilho
   * neon, pixel art, contorno, filme antigo, glitch, rastro, quadrinho,
   * monitor de tubo e lente. `null` desliga e o jogo volta a desenhar direto no
   * canvas. Morre com a troca de cena. Hoje só o laboratório usa.
   */
  telaComEfeitos(efeitos: EfeitosDeTela | null): void;
  /** o que está na tela agora: os efeitos pedidos e os passes montados */
  efeitosDeTela(): { efeitos: EfeitosDeTela | null; passes: readonly string[]; lembranca: number | null };
  /**
   * MEXE NA LUZ DO CÉU em tempo real, por cima da que a cena declarou no
   * `ambient`: céu, cor e força do sol e da luz ambiente, e a DIREÇÃO do sol
   * (que move as sombras). Pode ser chamado todo quadro — é o ciclo do dia do
   * laboratório. `null` volta para a luz da cena; trocar de cena também volta.
   */
  luzDoCeu(ajuste: Partial<SceneAmbient> | null): void;
  /**
   * AFASTA OU APROXIMA A NÉVOA (onde ela começa e onde fecha, em metros), sem mexer na
   * cor: a avenida do aeroporto abre a vista até o terminal. O `luzDoCeu` só troca a cor.
   * Pode ser chamado todo quadro; trocar de cena volta à da cena.
   */
  nevoaAte(perto: number, longe: number): void;
  /**
   * TROCA O CÉU DE BASE DA CENA (um evento que muda o tempo do lugar inteiro: o
   * inverno nevando do dia de Natal no Villa-Lobos). É o céu para onde o
   * `luzDoCeu(null)` volta — a noite da clareira passa e o dia que volta é este.
   * Pode ser chamado no `build`; trocar de cena desfaz. `null` volta ao `ambient`.
   */
  ceuDaCena(ajuste: Partial<SceneAmbient> | null): void;
  /**
   * A CÂMERA LIVRE (o drone do laboratório): uma perspectiva que gira em volta
   * de `alvo` arrastando o mouse ou o dedo, e aproxima na rodinha ou na
   * pinça — o `OrbitControls` da skill de interação. Enquanto ela está no ar,
   * clicar no mundo não vale. `null` devolve a isométrica.
   */
  cameraLivre(alvo: THREE.Vector3 | null): void;

  wait(seconds: number): Promise<void>;
  /** Só no frame em que a tecla desceu; diálogo/diário bloqueiam. Cutscene pode permitir durante a trava. */
  keyPressed(code: string, mesmoTravado?: boolean): boolean;
  /** true enquanto a tecla estiver segurada; ignorada durante dialogo/diario */
  keyDown(code: string): boolean;
  /**
   * O manche CRU (setas, WASD ou o joystick do celular), que chega mesmo com o
   * jogador travado e com uma fala na tela. E o olhar em volta da cabine da
   * roda gigante: la a cutscene tira o andar e devolve o olhar.
   */
  olharLivre(): { x: number; y: number };
  /**
   * OS GESTOS (a Cachoeira Acima): ligados, um toque na tela é `'cima'`, arrastar é a direção, e as setas e o WASD dizem
   * a mesma coisa; o dedo deixa de ser joystick. Chegam com o jogador travado. A troca de cena desliga. `toque` diz o que o
   * toque curto (e o espaço) quer dizer ali: na Cachoeira no Escuro ele é `'baixo'`.
   */
  gestosNaCena(ligar: boolean, toque?: 'cima' | 'baixo'): void;
  /** o próximo gesto (cada um sai uma vez; tecla segurada repete), ou `null` */
  gesto(): 'cima' | 'baixo' | 'esquerda' | 'direita' | null;
  /**
   * A tecla de AÇÃO crua (E, espaço ou o botão do celular), que chega mesmo
   * com o jogador travado: é a BUZINA do carro, na viagem. Cala com uma fala
   * na tela (ali o E avança a fala).
   */
  acaoCrua(): boolean;
  /**
   * Barra de forca no HUD; 0..1, ou null para esconder. `alvo` marca um ponto
   * da barra (a forca que acerta o parceiro) e `zona` e a largura da faixa de
   * acerto em volta dele.
   */
  showCharge(valor: number | null, alvo?: number | null, zona?: number): void;
  /** posicao atual do jogador */
  playerPosition(): THREE.Vector3;
  /** angulo para onde o jogador esta olhando, em radianos */
  playerFacing(): number;
  /** prende o jogador dentro de outro objeto (cabine, carro, sofa) */
  ridePlayer(host: THREE.Object3D, local: THREE.Vector3, scale?: number, facing?: number): void;
  /** devolve o jogador para o chao da cena */
  releasePlayer(x: number, z: number, facing?: number): void;

  // ------------------------------------------------------------- a dupla
  /** nome de quem esta sendo controlado agora */
  playerName(): string;
  /** id da ficha de quem esta sendo controlado ('ari', 'renan') */
  playerId(): string;
  /** nome de quem esta acompanhando */
  companionName(): string;
  /** id da ficha de quem esta acompanhando */
  companionId(): string;
  companionPosition(): THREE.Vector3;
  /** angulo para onde o parceiro esta olhando AGORA (o giro e suave) */
  companionFacing(): number;
  rideCompanion(host: THREE.Object3D, local: THREE.Vector3, scale?: number, facing?: number): void;
  /** manda o parceiro ate um ponto em vez de seguir voce */
  commandCompanion(x: number, z: number): void;
  /** devolve o parceiro ao comportamento de seguir */
  freeCompanion(): void;
  /** para o parceiro onde ele esta e vira ele para encarar um ponto */
  holdCompanion(olharX: number, olharZ: number): void;
  /** os dois sentam (ou levantam) */
  /**
   * Os dois sentam (ou levantam). `jeito` muda as pernas: `'banco'` (o de
   * sempre, as pernas para a frente) ou `'beirada'` — a ponta do trapiche do
   * lago, com as pernas penduradas e o pé na água.
   */
  setSitting(sentados: boolean, jeito?: 'banco' | 'beirada'): void;
  /** sentados lado a lado, o Ari encosta a cabeça no ombro do Renan (e ele pende um tico para o Ari); entra e sai devagar */
  aconchegar(sim: boolean): void;
  /**
   * O ARREMESSO DE LADO de quem é controlado ou do parceiro: o braço direito
   * vai para trás e varre baixo para a frente. É o gesto de quicar pedrinha e
   * de jogar a moedinha no lago; quem solta a coisa na hora certa é a cena.
   */
  arremessar(quem: 'jogador' | 'parceiro'): void;
  /** abaixa para pegar neve do chão (as bolinhas de neve do Natal): as mãos no chão em `MAOS_NO_CHAO` de `ABAIXAR` */
  abaixarParaPegar(quem: 'jogador' | 'parceiro'): void;
  /**
   * Os dois deitam (ou levantam). Quem VIRA o corpo e a ancora da cena — um
   * `Object3D` com `rotation.x = -PI/2` passado ao `ridePlayer`/`rideCompanion`;
   * isto so troca a animacao para a pose de descanso, com o balanco dos bracos.
   */
  setLying(deitados: boolean): void;
  /**
   * Deitados lado a lado na mesma âncora (`setLying`), os dois VIRAM DE LADO,
   * um de frente para o outro (`true`), ou voltam de barriga para cima
   * (`false`, para o lugar de antes). Resolve quando a virada acaba.
   */
  virarDeitados(deFrente: boolean): Promise<void>;
  /**
   * O BEIJO DEITADO: viram de frente (se ainda não viraram), chegam perto,
   * fecham os olhos e se beijam, com o estalinho e um coração de cada um.
   * Resolve no fim do beijo com os dois AINDA de frente — a cena fala o que
   * quiser e depois chama `virarDeitados(false)`. Ver `entities/BeijoDeitado.ts`.
   */
  beijarDeitados(): Promise<void>;
  /**
   * DE CONCHINHA: deitados na mesma âncora, os dois viram de lado para o
   * MESMO lado, com `quemAbraca` (o nome da ficha: `RENAN.name`) atrás,
   * encostado nas costas do outro e com o braço por cima. Resolve quando a
   * virada acaba; `virarDeitados(false)` desfaz.
   */
  deitarDeConchinha(quemAbraca: string): Promise<void>;
  /**
   * A DANÇA LENTA: montados na MESMA âncora, os dois ficam de frente um para
   * o outro (no X dela, à distância das cabeças) e dançam agarradinhos —
   * `naCintura` (o nome da ficha: `RENAN.name`) leva as mãos na cintura do
   * outro, que abraça pelos ombros —, balançando juntos de olhos fechados.
   * `null` para (os braços voltam devagar). Girar a âncora é da cena. Ver
   * `entities/DancaLenta.ts`.
   */
  dancaLenta(naCintura: string | null): void;
  /** a voltinha: quem está pelos ombros gira por baixo do braço do outro; resolve no fim */
  voltinhaNaDanca(): Promise<void>;
  /**
   * A cortina da tela, sem trocar de cena: escurece (`true`) ou clareia. O
   * estilo `'sono'` é o de dormir — devagar, com a luazinha e o "zzz" — e é
   * por baixo dele que a cena faz a noite passar.
   */
  escurecerTela(escuro: boolean, estilo?: 'sono' | 'pisca'): Promise<void>;
  releaseCompanion(x: number, z: number, facing?: number): void;
  /** troca quem o jogador controla */
  swapCharacters(): void;
  /**
   * Esconde (ou mostra) o PARCEIRO. É para a cutscene em que um dos dois sai
   * de cena por um instante (o Renan vai buscar o Bebito Mobile); a regra de
   * sempre continua — são dois em cena —, e quem escondeu devolve.
   */
  setCompanionVisible(visible: boolean): void;
  /**
   * A POSE DE CARRO de um dos dois (`null` desfaz): quem dirige leva as mãos
   * ao volante, o passageiro descansa as mãos no colo. É por pessoa, ao
   * contrário do `setSitting`: um dirige enquanto o outro espera de pé.
   * `volante` é o giro do volante agora, para as mãos acompanharem.
   */
  poseNoCarro(quem: 'jogador' | 'parceiro', pose: 'dirigindo' | 'passageiro' | 'carrinho' | null, volante?: number): void;
  /** inclina o passageiro para o ombro do motorista; zero devolve a pose normal */
  encostarNoCarro(quem: 'jogador' | 'parceiro', quanto: number): void;
  /** o braço de quem vai de carona pela janela (0 no colo, 1 para fora) e o tapa (0 a 1): o toca aqui do Flynn */
  bracoPelaJanela(quem: 'jogador' | 'parceiro', quanto: number, tapa?: number): void;
  /**
   * LAVANDO O ÔNIBUS (o mutirão do Gatito): `'esponja'` esfrega em roda, `'mangueira'` segura a pistola com as duas
   * mãos; `alto` (0 a 1) ergue a mira da mangueira. O que vai na mão é da cena (`segurarNaCena`, pose `'none'`); `null`
   * devolve os braços.
   */
  lavarNaCena(quem: 'jogador' | 'parceiro', pose: 'esponja' | 'mangueira' | 'empurrar' | null, alto?: number): void;
  /**
   * O CURLING (o rio congelado do Natal): `'lancar'` é o deslize baixo da largada, a mão direita na pedra; `'varrer'`
   * é a varrida, as duas mãos no cabo (a vassoura é da cena: `maosDe`). `forca` (0 a 1) é a pressa da varrida.
   * `null` devolve a pose de sempre, devagar. Só de pé (montado numa âncora vale).
   */
  curlingNaCena(quem: 'jogador' | 'parceiro', pose: 'varrer' | 'lancar' | null, forca?: number): void;
  /** o meio das duas mãos de quem, no mundo (ou só a ponta da direita) */
  maosDe(quem: 'jogador' | 'parceiro', soADireita?: boolean): THREE.Vector3;
  /** o pulinho de comemoração de um dos dois (o mesmo de quando ganha memória) */
  comemorar(quem: 'jogador' | 'parceiro'): void;
  /**
   * A POSE LIVRE (a dança no gelo, `characters/poseLivre.ts`): a cena escreve o corpo inteiro de um dos dois a cada
   * quadro, e o rig só obedece. `null` devolve a pose de sempre.
   */
  poseLivreNaCena(quem: 'jogador' | 'parceiro', p: PoseLivre | null): void;
  /**
   * Mãos dadas entre os dois, AGORA (chame depois de pôr a pose do quadro): cada par leva o braço `ladoA` de `a` e o
   * `ladoB` de `b` a um ponto que os dois alcançam; `peso` mistura com a pose (a dança no gelo).
   */
  maosDadasNaCena(pares: ReadonlyArray<{ a: 'jogador' | 'parceiro'; ladoA: 'E' | 'D'; b: 'jogador' | 'parceiro'; ladoB: 'E' | 'D'; peso: number }>): void;
  /**
   * Põe um dos dois, MONTADO numa âncora (`ridePlayer`/`rideCompanion`), em `(x, y, z)` dela, virado para `giro` —
   * sem o giro suave do rig (a pirueta gira de verdade). Com `y` acima de zero a sombra fica no chão.
   */
  moverNaCena(quem: 'jogador' | 'parceiro', x: number, y: number, z: number, giro: number): void;
  /** os dois de patins na marra (com ou sem par no pé); `false` devolve os patins do inventário */
  patinsNaCena(sim: boolean): void;
  /** a altura do quadril de um dos dois acima do pé (para pôr o corpo no ar) */
  alturaDoQuadrilDe(quem: 'jogador' | 'parceiro'): number;
  /** o ponto mais alto da cabeça de um dos dois (com o cabelo e o chapéu), no mundo: onde pousa a neve do galho */
  cocurutoDe(quem: 'jogador' | 'parceiro'): THREE.Vector3;
  /**
   * Um dos dois está ANDANDO SOLTO: quem joga não está travado por uma cena, e esta pessoa não está montada (banco,
   * cabine, carro) nem com a cabeça escondida (a primeira pessoa). É quando a neve do galho pode cair nela.
   */
  andandoLivre(quem: 'jogador' | 'parceiro'): boolean;
  /** esta pessoa está de pé no mundo, fora de montaria e com a cabeça à vista (pode estar numa cena travada): o bafo */
  emCena(quem: 'jogador' | 'parceiro'): boolean;
  /** a sacudida de cabeça de quem levou neve do galho (o Natal, `eventos/natal/vidaNaNeve.ts`) */
  sacudirNeve(quem: 'jogador' | 'parceiro'): void;
  /** a ponta da mão do lado da porta do passageiro, no mundo (o teste do toca aqui) */
  maoDaJanela(quem: 'jogador' | 'parceiro'): THREE.Vector3;
  /** o centro da cabeça de um dos dois, no mundo (o olho da câmera de dentro do carro) */
  cabecaDe(quem: 'jogador' | 'parceiro'): THREE.Vector3;
  /** esconde (ou mostra) a cabeça de um dos dois: na primeira pessoa a câmera nasce dentro dela */
  mostrarCabeca(quem: 'jogador' | 'parceiro', sim: boolean): void;

  /**
   * Os dois levam a boca, de vez em quando, o que estiverem segurando.
   *
   * E o "alguns segundos tomando sorvete" da mesinha da praca de gelo: quem
   * nao esta com nada na mao continua parado normal. A cena liga, espera, e
   * desliga — como o `setSitting`.
   */
  setSaboreando(ativo: boolean): void;

  // --------------------------------------------------- piso escorregadio
  /**
   * O quanto o chao debaixo da dupla escorrega: 0 = seco, 1 = gelo.
   *
   * Vale para os DOIS, e e a cena que decide — quadro a quadro, comparando a
   * posicao com o piso, e interpolando na borda (do mesmo jeito que a agua faz
   * com a submersao). Sem interpolar, entrar no rinque vira um tranco.
   */
  setEscorregadio(valor: number): void;

  // -------------------------------------------------------------- agua
  /** 0 = seco, 1 = submerso ate o pescoco */
  submergePlayer(valor: number): void;
  submergeCompanion(valor: number): void;
  /** troca a roupa dos dois: 'banho' e sem camisa e de calcao */
  setOutfit(traje: 'normal' | 'banho'): void;
  /** troca a roupa de um só (quem joga ou quem acompanha), sem mexer na do outro */
  vestirTraje(quem: 'jogador' | 'parceiro', traje: 'normal' | 'banho'): void;
}
