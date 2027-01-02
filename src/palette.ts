/**
 * Paleta central do AriStory.
 * Regra de estilo: cores saturadas mas suaves, sombra toon em 4 degraus.
 * Sempre pegue cores daqui em vez de escrever hex solto nas cenas.
 */
export const PALETTE = {
  // ceu e ambiente
  skyDay: 0x8ed6ff,
  skyDusk: 0xf7b58a,
  skyNight: 0x2b3a67,
  sunWarm: 0xfff2d0,
  bounce: 0x9ec8ff,

  // terreno
  grass: 0x7ec850,
  grassDark: 0x63ad3e,
  grassDry: 0xa8c25a,
  dirt: 0xb98a54,
  sand: 0xe6d3a3,
  asphalt: 0x6b6f76,
  concrete: 0xc9c8c2,
  water: 0x4fb6d8,

  // natureza
  trunk: 0x8b5a2b,
  leafLight: 0x67c05a,
  leafMid: 0x4ea648,
  leafDark: 0x3a8138,
  bush: 0x5cb04f,
  flowerPink: 0xff8fb1,
  flowerYellow: 0xffd85e,

  // construcao
  wood: 0xb5793a,
  woodDark: 0x8a5a2a,
  metalWhite: 0xf2f5f7,
  metalGrey: 0xa9b2ba,
  metalRed: 0xd9603f,
  glass: 0xb9e6f5,
  brick: 0xc76a52,
  wallCream: 0xf3e7d3,
  wallMint: 0xd6ece0,
  wallAzul: 0xcfe4f5,
  roofTile: 0xc4573f,
  fabricRed: 0xe0524a,
  fabricBlue: 0x4a7fe0,
  mesaVerde: 0x2f6f57,

  // Prêmios da Gina: sarja verde, creme, latão e um carinho rosa nos detalhes.
  portariaVerde: 0x386e59,
  portariaVerdeEscuro: 0x294d40,
  portariaMenta: 0xa3c8ac,
  portariaCreme: 0xfff0d3,
  portariaOuro: 0xe8bd62,
  portariaOuroSombra: 0xa87538,
  portariaRosa: 0xeea9b5,
  portariaRefletivo: 0xe7efc8,

  // interiores
  cortica: 0xd7a76a,
  corticaEscura: 0xb9884f,
  // o fundo da estante, um degrau abaixo da madeira dela: e o que da a sombra
  // do vao e faz os livros parecerem DENTRO da peca
  estanteFundo: 0x6b4520,

  // o Pelusa, da foto: branco creme no peito e nas patas, e o cinza-taupe da
  // mascara, do dorso e da cauda listrada
  pelusaBranco: 0xf6f2ea,
  pelusaCinza: 0xa89e91,
  pelusaCinzaEscuro: 0x8a8074,
  pelusaFocinho: 0xe8a7ad,
  pelusaOrelha: 0xdba9a8,
  floorWood: 0xc9975c,
  rug: 0xd98fa6,
  // a roupa de cama do quarto do Ari: o lencol cru que dobra por cima do
  // edredom, a fronha e a franja de algodao do tapete
  lencol: 0xf6f2e8,
  fronha: 0xfbf8f2,
  franjaDeTapete: 0xf3e6d6,
  // o capacho de fibra da porta da rua
  capacho: 0xc0a882,
  // a luz morna do abajur e a claridade que entra pela janela (so luz somada,
  // nunca superficie: ver `luzNoChao` e `claridade` em core/materials.ts)
  luzDeAbajur: 0xffc98a,
  // a sombra de contato embaixo dos móveis (multiplicada no chão: um marrom quente, e não cinza, para o assoalho claro não ficar sujo)
  sombraDeContato: 0x8a7466,
  cupula: 0xfff0cc,
  cupulaApagada: 0xe6ded0,
  // o computador do Ari: monitor e gabinete grafite, teclado branquinho de
  // teclas lilás, o mousepad e o post-it amarelo colado na borda da tela
  pcCorpo: 0x2b2f38,
  pcTeclado: 0xf3f1f7,
  pcTecla: 0xd9d2ec,
  pcTeclaForte: 0xb7a9de,
  pcMousepad: 0x7d6bb0,
  pcLed: 0x7fe3ff,
  pcGrelha: 0x3b4150,
  // o armário do Ari por dentro: o fundo escuro, o cabideiro e a caixa
  // organizadora em cima dele
  armarioFundo: 0x3a2b1f,
  armarioCaixa: 0xe9d8c4,
  // a espada-de-são-jorge do quarto: verde-escuro com a beirada amarelada,
  // e a terra do vaso
  folhaEspada: 0x3f7f46,
  folhaEspadaClara: 0x6aa35a,
  folhaEspadaBorda: 0xc9cf6a,
  terraDeVaso: 0x5a4030,
  // a sala e a cozinha do Ari: a TV grafite, a cuba e a torneira de inox, o
  // vidro do fogão, os ímãs da geladeira, o creme do vaso grande e a roupa
  // rodando na máquina
  tvCorpo: 0x23262d,
  tvTelaApagada: 0x2a2f3a,
  inox: 0xd5dbe0,
  inoxEscuro: 0x9aa4ad,
  fogaoVidro: 0x2b2d33,
  fogaoBoca: 0x55585f,
  imaRosa: 0xff9fbf,
  imaAzul: 0x8fc9ff,
  imaAmarelo: 0xffe07a,
  vasoCreme: 0xf1e6d6,
  detergente: 0x9be0a8,
  pcPostit: 0xffe27a,
  luzDeJanela: 0xfff1d6,
  sofa: 0x6d8fd6,
  screen: 0x2a2f3a,
  plantPot: 0xd08a5f,

  // roupas do guarda-roupa (peca de acervo e item de mundo, entao a cor sai
  // daqui; as cores das fichas em cast.ts sao hex solto por serem identidade
  // de pessoa, nao peca trocavel)
  roupaLa: 0xd96b7a,
  roupaLaBarra: 0xf6e3c8,
  roupaListra: 0x4a7fe0,
  roupaListraManga: 0xf3f1ec,
  roupaJeans: 0x3f5a86,
  roupaBota: 0xffc94d,
  roupaBotaCano: 0x8a5a2a,
  // o vestido da vitrine: rosa bem lavado, renda quase branca e a fita um tom
  // acima, que e o que separa o laco do resto na foto
  vestidoRosa: 0xf6d3d8,
  vestidoRenda: 0xfdf7f0,
  vestidoFita: 0xf0aebd,
  /*
   * A COLECAO DA ESTELLA — o que esta a venda nas araras da boutique.
   *
   * Sao quatro familias, uma por arara do terreo, e cada familia e um degrade
   * curto em volta de UM tom. Isso nao e enfeite: a arara do mundo ja nasce
   * pintada por `colecao` (world/furniture.ts), e o que o painel vende tem que
   * combinar com o que esta pendurado ali — senao o jogador clica numa arara de
   * pano azul e o painel oferece terracota.
   *
   * As de manga/barra sao sempre um degrau do MESMO tom, e nao uma cor nova:
   * contraste demais numa peca vista a tres metros vira sujeira na tela (a
   * mesma razao do `escuro` das roupas penduradas).
   */
  // arara 1 — camisaria clara
  lojaLinho: 0xf4efe4,
  lojaLinhoManga: 0xdfd4c0,
  lojaMenta: 0x9fd3bd,
  lojaMentaManga: 0x7ab8a1,
  lojaTerracota: 0xc9714f,
  lojaTerracotaManga: 0xa85a3e,
  lojaRegata: 0x63b7d4,
  // arara 2 — vestidos (a mesma geometria do vestido rosa, outras cores)
  lojaVestidoNoite: 0x39456e,
  lojaVestidoNoiteRenda: 0xb9c2e0,
  lojaVestidoJade: 0x2f8a72,
  lojaVestidoJadeRenda: 0xd6efe5,
  lojaVestidoLilas: 0xb99ad4,
  lojaVestidoLilasRenda: 0xf2e9fa,
  lojaVestidoManteiga: 0xf2dd9a,
  lojaVestidoManteigaRenda: 0xfff7df,
  // arara 3 — calcaria
  lojaAlfaiataria: 0x3c3b46,
  lojaCalcaBege: 0xd7c2a0,
  lojaCalcaVinho: 0x7b2f40,
  lojaCalcaOliva: 0x6a7148,
  // arara 4 — frio e pe
  lojaGorroAzul: 0x4f79bd,
  lojaGorroAzulBarra: 0xcfe0f5,
  lojaGorroMusgo: 0x5f7a52,
  lojaGorroMusgoBarra: 0xe4e9d6,
  lojaBotaVermelha: 0xb5372f,
  lojaBotaVermelhaCano: 0x6d2019,
  lojaBotaCreme: 0xf0e6d2,
  lojaBotaCremeCano: 0xbda882,
  /*
   * E A LINHA PREMIUM DO MEZANINO: ouro e prata de verdade (`glow` nao entra
   * em roupa — o brilho aqui e a COR clara com a barra escura, que e o que da
   * o metal num material toon), mais o veludo que acompanha os dois.
   */
  lojaGala: 0xd9b25f,
  lojaGalaRenda: 0xf6e7bf,
  lojaGalaPrata: 0xbcc3cc,
  lojaGalaPrataRenda: 0xeef1f5,
  lojaVeludo: 0x5c2a4d,
  lojaVeludoBarra: 0x8d4b78,
  /*
   * A COLEÇÃO NOVA DA ESTELLA (`world/roupasDaBoutique.ts`): peças com
   * geometria própria — o pano estampado é desenhado em canvas com ESTAS cores
   * (o material fica branco e a textura manda), e o liso usa a cor direto.
   */
  // camisas e casacos
  ciganinha: 0xfbf7f0,
  ciganinhaBordado: 0xd9637a,
  ciganinhaBordadoAzul: 0x5d7fc4,
  sedaChampanhe: 0xf0e0c6,
  sedaChampanheLaco: 0xd9c19c,
  sueterAveia: 0xe8dcc4,
  sueterAveiaRibana: 0xd6c6a8,
  trenchCaqui: 0xc9a571,
  trenchCaquiEscuro: 0xa58349,
  trenchBotao: 0x4a3524,
  // vestidos do térreo
  envelopeFundo: 0x2f3f6e,
  envelopeFlor: 0xf2a3b5,
  envelopeFlorClara: 0xfdf3e7,
  envelopeFolha: 0x7fae8a,
  chemiseFundo: 0xfbfaf6,
  chemiseListra: 0x5683c2,
  chemiseCinto: 0x2c3a63,
  poaVermelho: 0xc63d4b,
  poaBolinha: 0xfdf6ee,
  linhoSalvia: 0xaec3a2,
  linhoSalviaPesponto: 0xe9efe2,
  botaoDeCoco: 0x8a6748,
  // a linha de gala do mezanino
  baileRose: 0xf1c3cb,
  baileChampanhe: 0xf4e2c2,
  baileTule: 0xf9dde2,
  cetimEsmeralda: 0x1f7f60,
  cetimEsmeraldaFundo: 0x135a43,
  veludoNoite: 0x2b3a6e,
  rendaMarfim: 0xfbf6ec,
  // calças e saias
  plissadaRosa: 0xd897a3,
  plissadaRosaCos: 0xb7707e,
  tuleRosaBale: 0xf6c8d1,
  tuleRosaBaleCetim: 0xe79bb0,
  jardineiraJeans: 0x4e6ea3,
  jardineiraPesponto: 0xe7b24c,
  // pés
  sapatilhaRosa: 0xf2c3c9,
  sapatilhaRosaLaco: 0xe08f9e,
  sapatilhaPreta: 0x2a2830,
  sapatilhaPretaLaco: 0x5a5562,
  montariaCouro: 0x5b3523,
  montariaSola: 0x2a1a11,
  // cabeça
  palhaDeChapeu: 0xe6c98b,
  palhaDeChapeuFita: 0x2f3f6e,
  fedoraFeltro: 0x8a7158,
  fedoraFita: 0x2b241f,
  // joias e miudezas
  perolaDeColar: 0xf8f1e5,
  ouroDeJoia: 0xddb662,
  tiaraVeludo: 0x2f3f6e,
  relogioMostrador: 0xfbf6ea,
  relogioPonteiro: 0x2b2a33,
  luvaMarfim: 0xf4ece0,
  bolsaVinho: 0x8b2e45,
  bolsaCaramelo: 0xb8743f,
  lencoAmarelo: 0xf1c35e,
  lencoEstampa: 0x2f3f6e,
  // os dois maid da mesma loja: preto lavado (preto puro come o degrade do toon
  // e vira silhueta chapada), creme do avental e a fita preta do debrum
  maidPreto: 0x2b2a33,
  maidCreme: 0xfaf6ee,
  maidFita: 0x17161c,
  maidLacoVermelho: 0xc23444,
  // o moletom preto da foto do provador: preto lavado puxando para o cinza (o
  // mesmo motivo do maid — preto puro come o degrade do toon), a costura um
  // degrau abaixo dele, o ziper um degrau acima para virar uma linha visivel no
  // meio do peito, o forro do capuz mais claro e as ponteiras do cordao da barra
  // quase brancas, como aparecem na foto
  moletomPreto: 0x26262c,
  moletomCostura: 0x141418,
  moletomZiper: 0x45464f,
  moletomForro: 0x53545e,
  moletomPonteira: 0xd9d6cd,
  // o wa-maid da ilustracao: o preto dele puxa para o roxo, e sao dois rosas —
  // o claro do quimono e o forte da fita e das fivelas
  waRosa: 0xf0b6c8,
  waRosaForte: 0xd9738f,
  waEscuro: 0x3b3547,
  waBranco: 0xfdfaf5,
  waFivela: 0xb9b6c0,
  // moda praia do vestiário do clube. O calção é a única peça que aparece no
  // traje de banho, então as cores precisam se separar de longe na beira da
  // piscina — daí três tons cheios em vez de três lavados.
  bermudaAzul: 0x2f7fd0,
  bermudaVermelha: 0xd8453f,
  bermudaAmarela: 0xf2b829,
  // a estampada: fundo turquesa com duas faixas cor de areia
  bermudaEstampa: 0x2fb5a8,
  bermudaEstampaFaixa: 0xfdf0d5,
  // óculos de sol: lente quase preta (preto puro come o degradê do toon) e a
  // armação um degrau acima, para a lente não virar uma mancha só
  oculosLente: 0x23212b,
  oculosArmacao: 0x3d3b48,

  /*
   * O VESTIÁRIO DO CLUBE — a moda praia inteira (pedido do Renan: mais
   * bermudas, mais óculos, chinelo e roupa com cara de piscina, tudo a até
   * R$ 20). As cores são as de beira de piscina: fundo cheio (a bermuda tem
   * que ser achada de longe na água) e estampa clara por cima.
   */
  // bermuda listrada, de marinheiro: marinho com listras creme e a âncora
  bermudaMarinho: 0x2b4c7e,
  bermudaListraCreme: 0xfbf4e4,
  ancoraVermelha: 0xd8453f,
  // bermuda de bolinhas: verde-água com bolinha branca
  bermudaVerdeAgua: 0x53c4b0,
  bermudaBolinha: 0xfffaf0,
  // bermuda havaiana: turquesa fundo, hibisco vermelho e rosa, folha escura
  bermudaHavaiana: 0x1e8fb4,
  hibiscoVermelho: 0xe8505b,
  hibiscoRosa: 0xf590b6,
  hibiscoMiolo: 0xfbd34d,
  folhaHavaiana: 0x2a9a67,
  // bermuda de abacaxi: rosa com abacaxi amarelo de coroa verde
  bermudaRosaAbacaxi: 0xf6a7b9,
  abacaxiAmarelo: 0xf7c843,
  abacaxiQuadrado: 0xc98a2b,
  abacaxiCoroa: 0x4aa84e,
  // bermuda de melancia: a polpa, a semente, e a casca na barra
  bermudaMelancia: 0xee5a66,
  melanciaSemente: 0x2d2a2f,
  melanciaBranco: 0xf3f7e6,
  melanciaCasca: 0x3f9a4a,
  // bermuda de ondinhas: azul-mar com as cristas brancas
  bermudaAzulMar: 0x2d6cb4,
  ondaEspuma: 0xeaf6ff,
  // o cordão do cós das bermudas novas
  bermudaCordao: 0xfdfaf2,

  // os óculos: armação e lente de cada um
  oculosDourado: 0xc9a043,
  oculosAmbar: 0xa8632a,
  oculosGatinhoRosa: 0xf07fa8,
  oculosGatinhoLente: 0x3a2b3b,
  oculosStrass: 0xfff4f8,
  oculosCoracaoAro: 0xe0344e,
  oculosCoracaoLente: 0x8c1d38,
  oculosEspelhadoAro: 0xf1f3f6,
  oculosEspelhado: 0x3fa4f0,
  oculosEspelhadoReflexo: 0xc4ecff,
  oculosNatacaoLente: 0x5fcfe4,
  oculosNatacaoAro: 0x2b78d0,

  // os chinelos: a tira, a sola de cima e a sola de baixo
  chineloAzul: 0x2f7fd0,
  chineloSolaBranca: 0xf4f1ea,
  chineloSolaCinza: 0xc9c5bc,
  chineloRosa: 0xf48fb1,
  chineloSolaRosa: 0xfde0ea,
  chineloAmarelo: 0xf5d33f,
  chineloVerdeLimao: 0xa5d64a,
  chineloSlide: 0x2fb2d8,

  // chapéu de praia listrado: palha-creme com a faixa azul
  chapeuPraia: 0xf6e6c2,
  chapeuPraiaListra: 0x3b7fc4,
  chapeuPraiaPesponto: 0xd8c49b,
  // touca de natação: borracha clara e as flores de borracha
  toucaNatacao: 0xbfe9ef,
  toucaFlorRosa: 0xf7a1c0,
  toucaFlorAmarela: 0xfbd96b,
  toucaFlorLilas: 0xc5a3e8,
  // tiara de conchinhas: a faixa de areia, a estrela, as conchas e a pérola
  tiaraAreia: 0xe9d3a6,
  estrelaDoMar: 0xf4a261,
  estrelaDoMarPonto: 0xfbd6a8,
  conchaRosa: 0xf7c3bc,
  conchaCreme: 0xfdf1e2,
  perola: 0xfbfaf6,

  // boia de braço de patinho
  boiaLaranja: 0xff8a3d,
  boiaCostura: 0xfff2d6,
  patinhoAmarelo: 0xffd84a,
  patinhoBico: 0xf28c28,
  boiaValvula: 0xf7f7f7,

  // colar havaiano: as flores e a folhinha entre elas
  colarRosa: 0xf06292,
  colarAmarelo: 0xffd54f,
  colarBranco: 0xfdfdfb,
  colarLaranja: 0xffa24c,
  colarLilas: 0xba68c8,
  colarFolha: 0x3fa35b,

  // camisa havaiana: azul-fundo com hibisco branco e amarelo
  camisaHavaiana: 0x1f6fa3,
  camisaHavaianaFlor: 0xfdfaf2,
  camisaHavaianaFlor2: 0xfbd34d,
  camisaHavaianaBotao: 0xf8f4ea,

  // regata listrada de marinheiro
  regataCreme: 0xfbf7ee,
  regataListra: 0x2d4f86,

  // a comida servida na mesa do restaurante. São as MESMAS cores da miniatura
  // 2D do cardápio (`world/cardapioData.ts`), agora em hex de material: o prato
  // que o cachorro traz tem que ser reconhecível como o que foi escolhido no
  // papel, e cor diferente quebraria justamente isso.
  arepaMilho: 0xe9c179,
  arepaTostada: 0xcf9a48,
  arepaQueijo: 0xfbe6a6,
  hamburguerPao: 0xe2a961,
  hamburguerGergelim: 0xf8ebcf,
  hamburguerCarne: 0x7c4423,
  hamburguerCarneEscura: 0x5e3018,
  hamburguerAlface: 0x77c05a,
  hamburguerBatata: 0xf2c14e,
  perroSalsicha: 0xd5654b,
  perroKetchup: 0xd63b34,
  perroMostarda: 0xf0b429,

  // o garçom canino: pelo caramelo, peito e patas cor de creme, e a gravata
  // borboleta vinho que é o que o transforma de cachorro em garçom
  cachorroPelo: 0xc98b52,
  cachorroPeito: 0xf3e0c4,
  cachorroOrelha: 0xa96f3c,
  cachorroFocinho: 0x4a3a33,
  gravataBorboleta: 0xa8324a,
  gravataNo: 0x86243a,

  // o vestiário do clube: a faixa de azulejo que todo vestiário de piscina tem
  // na meia parede, o rejunte um degrau abaixo dela, a porta de veneziana e a
  // caixa d'água azul do telhado
  vestiarioAzulejo: 0x8ec3dd,
  vestiarioRejunte: 0x6ba8cc,
  vestiarioPorta: 0x2f6f8f,
  vestiarioCaixa: 0x3f6fb0,

  // o restaurante do clube: parede de massa clara puxando para o pêssego, o
  // verde do toldo listrado (irmão do teal do bar de sucos, para o clube ter
  // uma cor só), a madeira dos caixilhos e o piso do deque da área externa
  restauranteParede: 0xf3e3cf,
  restauranteFaixa: 0xe2c9ab,
  restauranteToldo: 0x2f9e79,
  restauranteEsquadria: 0x6b4a2c,
  restauranteDeck: 0xc08a52,
  restauranteDeckRipa: 0xb07c46,
  // a reforma do prédio (o Mania de Churrasco por fora): a pedra clara do
  // embasamento, dos cunhais e do peitoril; a tábua escura do letreiro; o
  // vidro das janelas, a listra creme do toldo, o miolo escuro de dentro, a
  // fumaça da churrasqueira e o botijão de gás do abrigo dos fundos
  restaurantePedra: 0xdccbab,
  restauranteLetreiro: 0x4a3020,
  restauranteVidro: 0xcfe8ec,
  restauranteLona: 0xf6eedc,
  restauranteMiolo: 0x5e4330,
  restauranteFumaca: 0xd9d5cf,
  restauranteBotijao: 0x5f7f99,

  // o muro e o portão da entrada do clube. O corpo é a mesma massa clara do
  // restaurante, meio tom acima; a base e o chapim são o reboco mais queimado
  // que toda mureta de rua tem. O portão é o teal do clube (irmão do toldo do
  // restaurante e do bar de sucos) com as pontas de lança douradas.
  muroCorpo: 0xf0e4d0,
  muroPainel: 0xf7eee0,
  muroBase: 0xd6c3a4,
  muroChapim: 0xcbb493,
  portaoMetal: 0x2f7d6b,
  portaoFerro: 0x24564c,
  luzDoPortao: 0xfff3c8,

  // a guarita da entrada e a girafa que toma conta dela. O pelo é o amarelo
  // queimado de girafa de verdade, e a mancha um tom de canela bem mais escuro
  // — sem essa distância as manchas somem no toon shading. O quepe é o mesmo
  // teal do portão, para o porteiro pertencer ao clube.
  girafaPelo: 0xf0c46a,
  girafaMancha: 0xa9702c,
  girafaClaro: 0xfae7bd,
  girafaCasco: 0x5b432c,
  girafaCrina: 0x8a5a2a,
  // a salva-vidas da piscina: capivara. O pelo e o castanho-avermelhado dela de
  // verdade, e o focinho um tom mais escuro — capivara nao tem mancha, entao o
  // que separa cabeca de corpo aqui e so o focinho e a orelhinha.
  capivaraPelo: 0x9c6a44,
  capivaraEscuro: 0x74492c,
  capivaraClaro: 0xc39468,
  capivaraFocinho: 0x4a3128,
  // o vermelho de salva-vidas: uniforme, boia e a faixa da cadeira. E o mesmo
  // tom em tudo de propósito — e ele que diz "esta e a pessoa do resgate".
  salvaVidasVermelho: 0xd8382f,
  salvaVidasBranco: 0xf7f2e8,
  cadeiraDeGuarda: 0xe8d9b8,
  // o oculos esportivo do Capy: a lente fume que da a volta na cara e o reflexo
  // espelhado azulado por cima dela (preto puro some no toon)
  oculosEsportivoLente: 0x262a35,
  oculosEsportivoReflexo: 0x6f9cc4,

  // o Noel, o peru do bar de sucos. A pena e marrom-escuro com brilho de
  // bronze; o leque da cauda alterna essa base com a barra clara da ponta, que
  // e o que faz o leque LER como leque em vez de mancha. A cabeca e pescoco sao
  // pelados: azul-acinzentado com a carúncula e o barbelo vermelhos.
  peruPena: 0x6b4a34,
  peruPenaClara: 0xb98d5e,
  peruBarra: 0xf0dcb4,
  peruCabeca: 0x8ba3b8,
  peruCarunculo: 0xd44a3f,
  peruBico: 0xe8c073,
  peruPata: 0xe09a3c,
  // a roupinha de vendedor: o avental no mesmo teal do quiosque de suco, para
  // ele pertencer ao bar, e a viseira clara
  aventalDoNoel: 0x4ec1a8,
  aventalFaixa: 0xf7f2e8,

  // O MANO, o pinguim sorveteiro do quiosque do Villa Lobos. O casaco NAO e
  // preto: preto chapado some na sombra do toon e o bicho vira um buraco. E um
  // azul-ardosia bem escuro, que ainda mostra volume.
  pinguimCasaco: 0x39415a,
  pinguimCasacoLuz: 0x4c5573,
  pinguimBarriga: 0xfbf4e8,
  pinguimBico: 0xf0a340,
  pinguimBicoEscuro: 0xd07f22,
  pinguimBochecha: 0xf2a0a8,
  // o chapeuzinho de casquinha: o mesmo bege de waffle do sorvete do jogo, com
  // o quadriculado num tom so um degrau mais escuro — mais que isso vira grade
  casquinhaWaffle: 0xe3ab63,
  casquinhaGrelha: 0xc08640,
  cerejaDoMano: 0xcf3a4e,
  // a roupinha de sorveteiro: o MESMO rosa do quiosque de sorvete (0xf6a6c0),
  // para ele pertencer ao lugar — a mesma regra do avental teal do Noel
  aventalDoMano: 0xf6a6c0,
  aventalDoManoFaixa: 0xfbf4e8,

  // o jardim da Josefina, no gramado do fundo. A terra e escura e umida (ela
  // rega); o barro dos vasos e o mesmo terracota das jardineiras do resto do
  // jogo, para o jardim pertencer ao clube.
  terraDeCanteiro: 0x6b4a33,
  terraUmida: 0x54382a,
  barroDoVaso: 0xc2703f,
  barroDaBorda: 0xa85b32,
  cercaDeJardim: 0xd9c08a,
  // o montinho de terra remexida entre dois canteiros, e o buraco que sobra
  // depois de cavar. O buraco e QUASE preto de proposito: e a unica coisa do
  // jardim que precisa ler como "vazio" numa camera que achata tudo.
  terraSolta: 0x7a5539,
  buracoDeTerra: 0x2b1c14,
  // o osso enterrado. Osso velho nao e branco: e creme, e amarela nas pontas.
  osso: 0xf0e4c8,
  ossoPonta: 0xd8c39a,
  // as plantas, por tipo. Elas precisam ser DIFERENTES entre si em cor E em
  // forma: um jardim inteiro no mesmo verde vira um tapete so.
  folhaAlface: 0x8fc45a,
  folhaSuculenta: 0x6fae86,
  folhaSamambaia: 0x3f7a45,
  florLavanda: 0x9d7ede,
  florGirassol: 0xf2c14b,
  florCamelia: 0xf2909f,
  tomateMaduro: 0xd8402f,

  // A ESTUFA DA JOSEFINA, o jardim grande no fundo do jardim do clube.
  // A estrutura e branca com um fio de verde: estufa de verdade e aluminio
  // pintado, e branco puro aqui brigaria com o metal da piscina. O vidro e
  // esverdeado porque ele esta sempre com planta do outro lado.
  estufaEstrutura: 0xeaf1e6,
  estufaVidro: 0xd2ece0,
  estufaBase: 0xbdaa92,
  // por dentro: terra batida no geral, saibro no terreiro do meio. Sao duas
  // cores proximas de proposito — o terreiro precisa LER como area limpa sem
  // virar uma mancha clara no meio da estufa.
  estufaChao: 0xa8906f,
  estufaSaibro: 0xc5ac87,
  // o tonel de agua do canto: chapa galvanizada, e a agua parada dentro
  tonelChapa: 0x8b9aa2,
  tonelAro: 0x6d7c85,
  tonelAgua: 0x4f9fbd,

  // OS TRES PORTOES DE JARDIM no fundo da estufa — por onde os bichos vao
  // entrar. A pedra e mais fria e mais clara que a alvenaria da soleira, para
  // o portao nao parecer um pedaco da estufa: ele e mais VELHO que ela, como
  // muro de chacara que ja estava ali quando o vidro subiu.
  pedraDoPortao: 0xc4bcae,
  pedraDoPortaoCapa: 0xa79b8a,
  // o ferro do portao: verde escuro de jardim, e nao preto — preto puro come o
  // degrade do toon e vira silhueta chapada
  ferroDoPortao: 0x46594b,

  /*
   * AS PRAGAS DO JARDIM — os bichos do minigame da estufa.
   *
   * ELES SAO UMA FAMILIA DE COR, e isso e requisito de jogo e nao estilo: numa
   * estufa de verde e terracota, com cinco bichos correndo ao mesmo tempo, o
   * jogador precisa separar PRAGA de PLANTA num relance. Entao nenhuma cor
   * daqui existe no jardim — o roxo e acinzentado (a lavanda do canteiro e
   * clara e saturada), o verde e sujo (a folha e limpa) e o laranja de aviso
   * das pincas e garras nao aparece em nada que se planta.
   *
   * E eles nao usam NENHUMA cor de bicho com nome. O Capy, a Josefina, o Noel
   * e os outros sao gente; praga e praga.
   */
  /**
   * O QUE TODAS DIVIDEM: so o olho, a barriga clara e o laranja de aviso. O
   * CORPO de cada uma e cor propria (logo abaixo), porque o jogador precisa
   * dizer QUAL praga e, e nao so que aquilo e uma praga. Uma familia unica de
   * roxo fazia as seis virarem a mesma mancha escura com cinco na tela.
   */
  pragaBarriga: 0xd6c69a,
  /** pinca, unha e dente: o laranja que diz "isto machuca a planta" */
  pragaGarra: 0xe28a3a,
  pragaGarraEscura: 0xb8641f,
  pragaOlho: 0xfaf4e6,
  pragaPupila: 0x211c28,

  /** LAGARTEJO — o roxo acinzentado, que e o mais longe de folha que existe */
  pragaLagartejo: 0x7b5f97,
  pragaLagartejoEscuro: 0x5a4271,
  /** GAFANHOPO — turquesa de sapo. Verde, mas AZULADO: folha nenhuma e assim */
  pragaGafanhopo: 0x3fa08f,
  pragaGafanhopoEscuro: 0x2a7468,
  /**
   * COELHATU — ferrugem de tatu, com as placas num creme bem mais claro.
   *
   * O primeiro terracota (0xb5774c) era quase o chao do terreiro: na foto o
   * bicho sumia no piso. A regra aqui nao e so "cor propria", e tambem
   * "contraste com o chao": o corpo desceu para um ferrugem escuro e as placas
   * subiram para um creme mais claro que o piso, e ele voltou a ter silhueta.
   */
  pragaCoelhatu: 0x9c4626,
  pragaCoelhatuEscuro: 0x74301a,
  pragaCoelhatuCasco: 0xf0dcbb,
  pragaCoelhatuCascoEscuro: 0xd3bc94,
  /** TUCANGURU — azul de tucano, e o bico no amarelo que so ele tem */
  pragaTucanguru: 0x3f5ea8,
  pragaTucanguruEscuro: 0x2a3f78,
  pragaTucanguruBico: 0xf2c247,
  pragaTucanguruBicoEscuro: 0xd18a25,
  /** PREGUIPOLVO — o verde sujo de limo nas costas, o unico esverdeado escuro */
  pragaMusgo: 0x62744a,
  pragaMusgoEscuro: 0x475436,
  /** MAE-LAGARTEJO — o roxo do filho puxado para o vinho: mesma familia, outro bicho */
  pragaMae: 0x93355f,
  pragaMaeEscura: 0x6b2143,
  // a crosta do dorso dela: rosa QUEIMADO, e nao rosa claro. Clara demais, a
  // calota achatada lia como uma tampa de outro material pousada nas costas
  pragaMaeCrosta: 0xae5c80,

  /*
   * A SEGUNDA LEVA (as que estreiam da 15ª onda em diante). A mesma regra da
   * primeira: cada uma com a SUA cor, nenhuma que exista num canteiro, e todas
   * brigando com o saibro bege do terreiro.
   */
  /** a asa de quem voa (libélula, abelha, mosquito): quase branca, um tico azulada */
  pragaAsa: 0xe4f1f5,
  pragaAsaNervura: 0xa9c4cf,
  /** LIBELAGARTO — rosa-chiclete de lagartixa: nem tomate, nem lavanda */
  pragaLibelagarto: 0xee8fb1,
  pragaLibelagartoEscuro: 0xc9648c,
  /**
   * FORMIGURIÇO — ameixa escura de formiga, e os espinhos num caramelo claro.
   * É o menor da estufa: escuro no saibro claro é o que faz ele não sumir.
   */
  pragaFormigurico: 0x4d3a55,
  pragaFormiguricoEscuro: 0x35283c,
  pragaFormiguricoEspinho: 0xe6c49a,
  /** TAMANDUBELHA — mel de abelha com as listras quase pretas */
  pragaTamandubelha: 0xdca535,
  pragaTamandubelhaListra: 0x3a2f2e,
  /** a língua comprida dele (e de quem mais tiver língua): rosa */
  pragaLingua: 0xe98aa0,
  /** MOSQUIPÓTAMO — hipopótamo lilás-azulado, com o focinho rosado */
  pragaMosquipotamo: 0x9194c6,
  pragaMosquipotamoEscuro: 0x676a9e,
  pragaMosquipotamoFocinho: 0xe2b4c6,
  /** RINOCARACOL — cinza de rinoceronte, e a concha de caracol em caramelo */
  pragaRinocaracol: 0x7c8694,
  pragaRinocaracolEscuro: 0x5b6472,
  pragaConcha: 0xe3ac6b,
  pragaConchaEscura: 0xb27a3f,
  /**
   * JAVAPONJA — amarelo de esponja, e os furinhos num marrom de miolo. O
   * primeiro amarelo era frio (0xe8d565) e na sombra do toon puxava para
   * oliva, que é quase folha: esquentou para gema.
   */
  pragaJavaponja: 0xf3cf55,
  pragaJavaponjaEscuro: 0xd0a33a,
  pragaJavaponjaFuro: 0x8f6c2c,
  /**
   * ESCORPICAMELO — o chefe novo. Caramelo de camelo, mais ESCURO que o saibro
   * (areia no saibro sumia), e a cauda de escorpião num marrom mais fundo.
   */
  pragaCamelo: 0xb9854f,
  pragaCameloEscuro: 0x8d6035,
  pragaCameloClaro: 0xe7c89a,
  pragaEscorpiao: 0x76492c,
  pragaEscorpiaoClaro: 0x9a6538,

  /**
   * O REGADOR — a arma do minigame do jardim, e a unica peca do jogo que MUDA
   * DE CARA enquanto se joga (`docs/MINIGAME-JARDIM.md` §6).
   *
   * Sao tres estagios, e a cor e o que os separa de longe: a lata galvanizada
   * que a Josefina empresta, o mesmo corpo com ferragem de LATAO quando o
   * jogador ja pegou tres cartas de regador, e o esmalte verde de competicao
   * do fim de uma rodada boa. O latao aparece nos dois ultimos: ele e o fio
   * que liga os estagios, senao a peca do meio parece de outra familia.
   */
  regadorLata: 0x9aa4aa,
  regadorLataEscura: 0x6c767c,
  regadorLatao: 0xc89a4c,
  regadorLataoEscuro: 0x926d2c,
  regadorEsmalte: 0x2f6b4f,
  regadorEsmalteEscuro: 0x1f4a37,
  /** o cabo lixado do "Braco solto", e o cobre do respiro do "Orvalho" */
  regadorMadeira: 0xa97a4e,
  regadorCobre: 0xb5613a,
  /** a agua que se ve por cima, pela boca aberta, e os furos do crivo */
  regadorAgua: 0x8fd0e8,
  regadorFuro: 0x394045,
  /**
   * as cartas SO DO REGADOR que mudam a peca: as petalas do "Crivo de flor"
   * (o mesmo rosa das petalas que voam no jato) e a espuma coral da "Alca
   * acolchoada" — cores quentes para lerem contra o cinza e o verde da lata
   */
  regadorPetala: 0xff9ec7,
  regadorEspuma: 0xff8c7a,
  /**
   * AS ARMAS DA ESTUFA, em cores de brinquedo de quintal (pedido do Renan:
   * "mais fofos… falta cor"). Cada arma tem a SUA cor-assinatura, que é o que
   * separa as quatro de longe na parede:
   *
   * - a MANGUEIRA: borracha verde-folha com a listra amarela de toda mangueira
   *   de quintal, e o esguicho turquesa com gatilho amarelo e o anel coral do
   *   bocal (o que gira para escolher o jato);
   * - a PISTOLA D'ÁGUA: lilás com o tanque laranja e o gatilho rosa;
   * - o BORRIFADOR: frasco branco-leitoso com a cabeça menta e o rótulo rosa.
   */
  mangueiraBorracha: 0x5bbf6a,
  mangueiraBorrachaEscura: 0x3f9a50,
  mangueiraListra: 0xffd166,
  mangueiraGatilho: 0xffd166,
  esguichoCorpo: 0x45c4c9,
  esguichoCorpoEscuro: 0x2f9ea5,
  esguichoAnel: 0xff7f6b,
  pistolaDagua: 0xb38cf0,
  pistolaDaguaEscura: 0x8f69d6,
  pistolaDaguaTanque: 0xffa94d,
  pistolaGatilho: 0xff8fb1,
  borrifadorFrasco: 0xf3f6f7,
  borrifadorGatilho: 0x8fdcb4,
  borrifadorGatilhoEscuro: 0x5fbf8f,
  borrifadorRotulo: 0xf6a5c0,
  /** a água do frasco com a carta Concentrado: um azul mais fundo, puxando o lilás */
  borrifadorConcentrado: 0x5a7ee8,
  /**
   * A PAREDE DAS ARMAS: o painel furado pintado de menta (e não o eucatex cru
   * de oficina: é a estufa da Josefina), a moldura de madeira, a plaquinha
   * creme do título, as bandeirinhas e o "carimbo" pastel atrás de cada arma
   * — o desenho da ferramenta pintado na parede, como em toda oficina
   * arrumada, só que em bolinha colorida. A arma trancada fica DESBOTADA
   * (`desbotar`) com um cadeadinho dourado pendurado.
   */
  painelMenta: 0xbfe6cc,
  painelMentaFuro: 0x86b896,
  painelPlaca: 0xfff1cf,
  painelTexto: 0x7a5230,
  bandeirinhaRosa: 0xf7a1c0,
  bandeirinhaAmarela: 0xffd97a,
  bandeirinhaAzul: 0x9fd3f5,
  bandeirinhaLilas: 0xcdb2f0,
  bandeirinhaVerde: 0xa8e29a,
  cadeadoOuro: 0xf2c14e,
  cadeadoArco: 0xc9ced3,
  /** o desbotado de uma arma trancada puxa para este creme */
  armaDesbotada: 0xf4efe6,
  /**
   * A BANCADA DO ARSENAL: corpo pintado de amarelo-manteiga, puxadores rosa,
   * tampo de madeira, e a toalhinha xadrez é a do piquenique (`toalhaXadrez`).
   */
  bancadaPintura: 0xfbe3a0,
  bancadaPinturaEscura: 0xe8c77a,
  bancadaPuxador: 0xf28fae,
  luvaDeJardim: 0xff9f7a,

  /**
   * A GOTA DE EXPERIÊNCIA — o que o bicho espantado deixa no chão.
   *
   * Ela é um AZUL-PISCINA saturado, e não o azul claro da água do regador: tem
   * que saltar do saibro bege do terreiro e do verde dos canteiros de longe,
   * com cinco bichos na tela. Nenhuma praga e nenhuma planta usa esse tom.
   */
  gotaAgua: 0x3cc4ee,
  gotaAguaFunda: 0x1f8fc4,
  gotaBrilho: 0xf4fdff,
  /** a sombra dela no chão, translúcida: azul-escuro, para puxar o tom da gota */
  gotaSombra: 0x10324a,

  /**
   * O JATO DO REGADOR — a animação de ataque da rodada do jardim.
   *
   * A água do jato é CLARA (o azul da rega), e não o azul-piscina da gota de
   * experiência: no meio da rodada as duas estão na tela ao mesmo tempo, e a
   * gota no chão é a que precisa chamar o olho. O miolo do jato é quase branco
   * — é o brilho que faz água parecer água num desenho chapado.
   */
  jatoAgua: 0x9fdcf2,
  jatoMiolo: 0xeefaff,
  jatoFundo: 0x5fb6de,
  /** o respingo no bicho e o anel que abre no chão */
  jatoRespingo: 0xd8f3ff,
  /** a Poça e o rastro da Garoa: água parada, um azul mais fundo e brilhante */
  jatoPoca: 0x6fc3e6,
  /** o Orvalho e a Água morna: vapor branco, translúcido */
  jatoVapor: 0xf6fbff,
  /** a Gota gelada: água azul-gelo e os cristais no bicho */
  jatoGelo: 0xc8f0ff,
  jatoCristal: 0xffffff,
  /** a Água com sabão: bolha lilás-perolada, que é o furta-cor possível em toon */
  jatoSabao: 0xf0dcff,
  jatoSabaoBorda: 0xbfe8ff,
  /** o Jato carregado juntando força na ponta do bico */
  jatoCarga: 0xfff3b0,
  /**
   * A NÉVOA do borrifador: a nuvem é quase branca (é névoa, não jato) com um
   * fundo azul-lavanda que o Concentrado puxa; o anel no chão marca a área
   */
  jatoNevoa: 0xeaf6ff,
  jatoNevoaFunda: 0x9fb8ff,
  jatoNevoaAnel: 0xcfeaff,
  /** o alvinho das miras, em cima do bicho escolhido */
  jatoMira: 0xff9a3c,
  /** o chão rachando antes do Gêiser */
  jatoRachadura: 0x3a2618,
  /** o arco-íris, na ordem de sempre */
  arcoIris1: 0xff5e5e,
  arcoIris2: 0xffa24a,
  arcoIris3: 0xffe25a,
  arcoIris4: 0x6fdc72,
  arcoIris5: 0x5ab4ff,
  arcoIris6: 0xa77cff,
  /** a nuvem da Chuva e da Dança da chuva */
  jatoNuvem: 0xdde6ee,
  jatoNuvemFundo: 0xb4c2cf,

  /**
   * A BARRA DE VIDA DAS PRAGAS: quanta água ainda falta para espantar. O fundo
   * é escuro para a barra ler em cima do saibro claro, e o que enche é o
   * mesmo azul do jato — a barra é "o quanto de água cabe nele ainda".
   */
  barraFundo: 0x2b2f3a,
  barraAgua: 0x6fd0f0,
  barraMolhada: 0xffffff,
  /** canteiro comido até o fim: a terra seca e as mudas que sobraram */
  terraComida: 0x7a5a3e,

  /*
   * AS PEÇAS QUE AS CARTAS DO JARDIM PÕEM NA ESTUFA. Cada uma precisa ser lida
   * de longe no meio da rodada, então as cores são mais vivas que as do
   * cenário em volta — e nenhuma é o roxo, turquesa, ferrugem, azul, musgo ou
   * vinho das pragas.
   */
  /** o Espantalho: palha, camisa xadrez desbotada e o chapéu */
  palha: 0xe8c66a,
  palhaEscura: 0xc59a3d,
  espantalhoCamisa: 0xd9674a,
  espantalhoCamisaXadrez: 0xf2d7a0,
  espantalhoChapeu: 0x8a5a33,
  /** o Toldo de um canteiro: lona listrada, verde e creme */
  toldoLona: 0x5fae6e,
  toldoLonaClara: 0xf4ecd2,
  /** o Canteiro de pimenta */
  pimentaVermelha: 0xe0392b,
  pimentaFolha: 0x3f8a3a,
  /** o Aspersor: metal e o bico azul */
  aspersorMetal: 0xb8c3c9,
  aspersorBico: 0x2f86c4,
  /** a Planta carnívora: verde de dioneia, boca vermelha e dentinhos */
  dioneia: 0x74b94a,
  dioneiaBoca: 0xd64a4a,
  dioneiaDente: 0xfbf6e6,
  /** a Cerquinha do terreiro: madeira clara pintada */
  cerquinha: 0xf1e3c4,
  cerquinhaSombra: 0xcdb892,
  /** o cadeado da Estufa trancada, e a corrente */
  cadeado: 0xe0b43c,
  corrente: 0x8f98a0,
  /** o Picolé do Mano: sorvete de morango e o palito */
  picoleMorango: 0xf28aa8,
  picoleCobertura: 0x7a4a2e,
  picolePalito: 0xe9d3a4,
  /*
   * OS EFEITOS DAS CARTAS QUE NÃO SÃO ÁGUA: cada um com uma cor que não se
   * confunde com o jato (azul) nem com a gota de experiência.
   */
  /** as notinhas do Assobio */
  efeitoNota: 0xffd84a,
  /** a onda do Grito, do apito da Gina e do latido do Walter */
  efeitoGrito: 0xffb347,
  /** o que brota: Dedo verde, Sementeira, a rega da Josefina */
  efeitoBroto: 0x8fe36b,
  /** o ardido da pimenta */
  efeitoArdido: 0xff5a36,
  /** a poeira do Pique */
  efeitoPoeira: 0xcdb48a,
  /** o pontilhado do Olho de jardineira */
  efeitoTrilha: 0xfff3c4,
  /** o adubo do Noel caindo no canteiro */
  efeitoAdubo: 0x9a6b3c,
  /** a cerca viva: o verde da moita que abraça o canteiro */
  cercaViva: 0x3f8f4a,
  /*
   * O LIVRO DAS CARTAS, na bancada da estufa: capa de couro verde-musgo (a cor
   * da família Jardim), cantoneiras douradas e as páginas creme, com uma fita
   * vermelha de marcador — lê como "álbum de colecionar" de longe.
   */
  livroCapa: 0x3f6f4a,
  livroCapaEscura: 0x2c4f35,
  livroPagina: 0xf6ecd4,
  livroOuro: 0xe2b64a,
  livroFita: 0xc8433b,

  /*
   * OS PRÊMIOS DOS MARCOS DA ESTUFA (`minigames/jardim/premios.ts`): a
   * plaquinha de madeira da onda 5, o regador de ouro da 30, e as duas roupas
   * de jardineira (10 e 20). O verde das fitas é o da família Jardim, o mesmo
   * da capa do livro — os prêmios da estufa se reconhecem entre si.
   */
  plaquinhaMadeira: 0xb98a55,
  plaquinhaMoldura: 0x7d5733,
  plaquinhaTexto: 0x3b2712,
  trofeuOuro: 0xe9b93c,
  trofeuOuroEscuro: 0xb4861f,
  trofeuPedestal: 0x5e3f24,
  chapeuPalha: 0xe2c27a,
  chapeuPalhaTrama: 0xc9a258,
  chapeuPalhaFita: 0x4f8a4e,
  aventalVerde: 0x6e9e5b,
  aventalBolso: 0x557f45,
  aventalAlca: 0xe9dcc0,
  /*
   * O AVENTAL DE GARÇOM DO MANIA (prêmio do turno 2): preto de sarja — um
   * grafite, e não o preto puro, que no toon vira um buraco sem dobra — com o
   * "Mania" bordado no dourado do letreiro do restaurante.
   */
  // o creme da aba e da estrela do chapéu de campeão do ping pong (era cravado no rig)
  chapeuCampeaoCreme: 0xfff3d0,
  aventalGarcom: 0x2b2826,
  aventalGarcomCostura: 0x4d4844,
  aventalGarcomBordado: 0xe9bf5c,
  aventalGarcomBordadoEscuro: 0xa8822c,
  aventalGarcomFita: 0x1f1d1c,
  // o TÊNIS DE GARÇOM (a melhoria "Tênis de garçom" do turno): o preto do
  // avental, a sola creme e o cadarço branco, com as listras no dourado do bordado
  tenisGarcomSola: 0xece4d2,
  tenisGarcomCadarco: 0xf4f1ea,
  // o COLETE DE GARÇOM (prêmio do turno 4): grafite com um fio de vinho, a
  // camisa branca por baixo, os botões no dourado do bordado do avental
  coleteGarcom: 0x2e2a31,
  coleteGarcomForro: 0x5a2230,
  camisaDeGarcom: 0xf6f3ec,
  /** a bandana de churrasqueiro (prêmio do turno 5): o vinho do Mania com o miolo dourado */
  bandanaChurrasco: 0x8a2230,
  bandanaChurrascoEstampa: 0xe9c46e,
  bandanaChurrascoBainha: 0x5e1520,
  /** o dólmã e o chapéu de cozinheiro (prêmio do turno 6): o branco de chef, um tom mais frio que a camisa */
  dolmaBranco: 0xf7f6f1,
  dolmaVivo: 0x241f22,
  // as roupas que a lojinha da Josefina vende (`ROUPAS_DA_JOSEFINA`)
  galochaVerde: 0x4f9a4e,
  galochaVerdeCano: 0x3c7a3c,
  camisetaGirassol: 0xf6e3a1,
  camisetaGirassolManga: 0xf0d27c,
  camisetaFolha: 0x7fb069,
  camisetaFolhaManga: 0x6a9a57,
  girassolPetala: 0xf2c14b,
  girassolMiolo: 0x6b4526,
  // o chapéu joaninha (pedido do Renan: vermelho com bolinhas BRANCAS em cima)
  joaninhaVermelho: 0xd9373a,
  joaninhaPreto: 0x2a2626,
  joaninhaBolinha: 0xfaf6ee,
  /*
   * A SEGUNDA LEVA DA LOJINHA DA JOSEFINA (pedido do Renan: luvas estampadas
   * com coisas do jogo, pins de flor e de bichinho, pulseiras, vestidos
   * floridos, camisetas de natureza, camisetas largas e calças largas de
   * jardinagem). Tudo em tom de jardim: nada de preto, pouco cinza.
   */
  // as luvas: cada uma com a cor da coisa do jogo que ela estampa
  luvaGirassol: 0xf6c945,
  luvaGirassolPunho: 0x8a5a2e,
  luvaJoaninha: 0xe0423f,
  luvaFolha: 0x5caa4f,
  luvaFolhaPunho: 0xb9e39a,
  luvaFolhaNervura: 0xe9f7d6,
  luvaGota: 0xa9dcf5,
  luvaGotaPunho: 0xfdfcf6,
  // as flores e os bichinhos que se repetem nos pins, nas estampas e nos vestidos
  florBranca: 0xfdfbf4,
  florRosa: 0xf4a3c0,
  florRosaFunda: 0xe0708f,
  florLilas: 0xc9a6ef,
  florAzul: 0x8cc6f0,
  abelhaAmarela: 0xf7c93e,
  abelhaListra: 0x3b2d25,
  asaTransparente: 0xeaf6ff,
  borboletaAsa: 0xc7a0f2,
  borboletaAsaBaixa: 0xf6a9cf,
  borboletaCorpo: 0x4a3a5c,
  // as pulseiras
  cordaDeFlor: 0x74b35f,
  pedraQuartzo: 0xf7b7cf,
  pedraAmetista: 0xa77be0,
  pedraAguaMarinha: 0x86dcd7,
  pedraCitrino: 0xf6cf5b,
  pedraJade: 0x6cc28a,
  fechoDourado: 0xe7b94c,
  // os vestidos floridos
  vestidoMargarida: 0xa9dcc2,
  vestidoMargaridaBarra: 0xf3fbf4,
  vestidoRosinha: 0xf8c9d6,
  vestidoRosinhaBarra: 0xfff1f4,
  vestidoCampo: 0x9ccbee,
  vestidoCampoBarra: 0xfdf8e8,
  // as camisetas de natureza
  camisetaJoaninha: 0xfbf3df,
  camisetaJoaninhaManga: 0xe0423f,
  camisetaBorboleta: 0xe4d4f7,
  camisetaBorboletaManga: 0xd2bdf0,
  camisetaFlorzinha: 0xbfe6cf,
  camisetaFlorzinhaManga: 0xa9dabd,
  camisetaAbelha: 0xfbe39a,
  camisetaAbelhaManga: 0x3b2d25,
  // as camisetas largas (soltas do corpo, como o moletom)
  largaCogumelo: 0xf5eee0,
  largaCogumeloBarra: 0xd8cbb2,
  cogumeloChapeu: 0xde4b44,
  cogumeloPe: 0xf7ecd8,
  largaSapo: 0xb6cf9c,
  largaSapoBarra: 0x93b37a,
  sapoVerde: 0x6fbf5a,
  sapoBochecha: 0xf59eb0,
  largaLavanda: 0xd8c8ee,
  largaLavandaBarra: 0xbca8e0,
  lavandaFlor: 0x8f6fd1,
  // as calças largas de jardinagem
  calcaCargo: 0xc8b48a,
  calcaCargoBolso: 0xb09c72,
  calcaCargoJoelho: 0x7fa36a,
  calcaPantalona: 0x6f8f5a,
  calcaPantalonaBarra: 0x5b7849,
  calcaJardineiro: 0x6c8fc4,
  calcaJardineiroCostura: 0xf2c14b,
  pazinhaCabo: 0xb07c4a,
  pazinhaLamina: 0xc9ced3,
  // as camisetas de personagem da lojinha da Josefina
  camisetaSalvaVidas: 0xd9483b,
  camisetaSalvaVidasManga: 0xc23a2f,
  camisetaRoda: 0x8fc4e8,
  camisetaRodaManga: 0x76b0d8,
  camisetaSucos: 0x4ec1a8,
  camisetaSucosManga: 0x3fa891,
  laranjaCasca: 0xf29b38,
  laranjaPolpa: 0xf8c86a,
  estampaBranca: 0xfbf7ee,

  /*
   * A LOJINHA DA JOSEFINA (`lojinhaDaJosefina`, na parede direita da estufa):
   * banca de feira de madeira clara com toldo listrado verde e creme — o
   * verde da família Jardim de novo, para a loja ler como parte da estufa e
   * não como quiosque do clube que caiu ali dentro.
   */
  lojaMadeira: 0xd2a36b,
  lojaMadeiraEscura: 0x9a6b3c,
  lojaToldoVerde: 0x5f9e57,
  lojaToldoCreme: 0xf3e6c4,
  lojaPlacaTexto: 0x3b2712,
  lojaPacoteA: 0xe06c5a,
  lojaPacoteB: 0x6fa8dc,
  lojaPacoteC: 0xf0c44c,
  lojaCaixinha: 0x7d5733,
  lojaLousa: 0x2f4a3a,
  lojaGiz: 0xf4f1e6,
  lojaTomate: 0xd94f3d,
  lojaAlface: 0x8cc466,
  lojaCenoura: 0xe98a3a,
  lojaSino: 0xe2b64a,
  lojaCesta: 0xc9a26b,
  lojaSaco: 0xd9c49a,

  /*
   * OS ENFEITES DA ESTUFA (`world/decoracoes.ts`), vendidos na lojinha da
   * Josefina. Cor viva de enfeite de jardim de verdade: gesso pintado,
   * plástico rosa, barro — contra o marrom e o verde da estufa, eles têm que
   * ler como "coisa que alguém pôs ali".
   */
  enfeiteGnomoGorro: 0xd9483b,
  enfeiteGnomoRoupa: 0x3f76b8,
  enfeiteGnomoBarba: 0xf5f1e8,
  enfeiteGnomoPele: 0xf1c7a3,
  enfeiteGnomoBota: 0x6b4526,
  enfeiteGnomoCinto: 0x2d2a26,
  enfeiteFlamingo: 0xf28cb0,
  enfeiteFlamingoEscuro: 0xd9648f,
  enfeiteFlamingoBico: 0x2d2a26,
  enfeiteFlamingoPerna: 0x8a8f96,
  enfeiteFlorRosa: 0xf06f9a,
  enfeiteFlorBranca: 0xfaf3e6,
  enfeiteFlorLilas: 0xa889e0,
  enfeiteFlorMiolo: 0xf2c14b,
  enfeiteLanterna: 0x3d4a3f,
  enfeiteLanternaLuz: 0xffe39a,
  enfeitePedra: 0xc9c2b4,
  enfeitePedraEscura: 0xa39b8b,
  enfeiteAguaRasa: 0x8fd0e8,
  enfeitePassarinho: 0x5b8fd6,
  enfeitePassarinhoPeito: 0xf2d27a,
  /** o anel do chão no modo de decorar: verde onde dá, vermelho onde não dá */
  decorarPode: 0x5fcf6a,
  decorarNaoPode: 0xe0564b,

  // A QUEST DO ADUBO: o saco de sementes esquecido no banco do parque, e o
  // saco de adubo que o Noel da de presente. Sao a MESMA peca em duas cores,
  // e a diferenca de tom e o que separa "comida de bicho" de "comida de
  // planta" num relance — clara e dourada contra escura e terrosa.
  estopa: 0xc9a86a,
  estopaBarra: 0xa8854a,
  graoDeSemente: 0xe6c86e,
  estopaDeAdubo: 0x8d7d61,
  estopaDeAduboBarra: 0x6e6049,

  // a Josefina, a tartaruga jardineira. O casco e verde-oliva com as placas
  // (escudos) mais escuras; a pele e um verde mais claro e amarelado.
  tartarugaCasco: 0x6d8a3f,
  tartarugaEscudo: 0x53692f,
  tartarugaBarriga: 0xc9b878,
  tartarugaPele: 0x92ab5c,
  lacoDaJosefina: 0xf58bb0,

  // a mochila do Renan, a preta de sempre (era o `accessoryColor` da ficha
  // dele): o pano um tico acima do preto, para o estofado ler no toon, o vivo
  // cinza dos zíperes e das fitas, e o metal dos puxadores e das fivelas
  mochilaDoRenan: 0x202128,
  mochilaDoRenanVivo: 0x4c4f5a,
  mochilaDoRenanMetal: 0xb9bec7,

  guaritaParede: 0xf5ead6,
  guaritaFaixa: 0x2f7d6b,
  guaritaBalcao: 0xb07c46,
  guaritaTelhado: 0xc4553f,
  // a guarita nova (`world/guaritaDoClube.ts`): a cumeeira e os espigões um
  // tom abaixo da telha (é a sombra deles que desenha as quatro águas), o
  // pilar de reboco da cor do portão, o ladrilho hidráulico de dentro, a
  // caixa do monitor de câmeras e o arquivo de aço
  guaritaCumeeira: 0xa4412f,
  guaritaLadrilho: 0x8fc4ad,
  guaritaMonitor: 0x5b646d,
  guaritaArquivo: 0x9db0ab,
  // A PORTARIA (o minigame, `world/papeisDaPortaria.ts`): as pelagens dos
  // retratos das carteirinhas, por nome (o `Retrato.cor` das fichas), e o
  // papel, a tinta e os carimbos da mesa
  peloLilas: 0xb7a3c9,
  peloCreme: 0xf3e6c8,
  peloRosa: 0xf2b3bf,
  peloCaramelo: 0xcf9a5e,
  peloBege: 0xd8c2a0,
  peloMarrom: 0x8a5f3f,
  peloChocolate: 0x5e4030,
  peloMel: 0xd9a65a,
  peloCinza: 0x9ea3a8,
  peloCinzaClaro: 0xc7ccd1,
  peloCinzaAzulado: 0x9fb0c2,
  peloCinzaEscuro: 0x5f6469,
  peloCinzaRosado: 0xb3a5b0,
  peloGrafite: 0x4f5459,
  peloBranco: 0xf7f4ee,
  peloMalhado: 0xe6ddd0,
  peloFerrugem: 0xc0582f,
  peloLaranja: 0xe58a3a,
  peloVermelhoEscuro: 0x9b3b2c,
  peloPretoEBranco: 0x3c3d42,
  peloVerde: 0x7aa86a,
  peloAzulMarinho: 0x39415a,
  peloAzulPelucia: 0x7d9fd6,
  peloAzulPavao: 0x2f78a8,
  peloVariado: 0xb98a5a,
  papelDaPortaria: 0xfbf7ec,
  tintaDaPortaria: 0x2e3440,
  carimboEntra: 0x2e9a5b,
  carimboHojeNao: 0xd8423a,
  carimboSoClube: 0xe0a21e,
  // os VISITANTES NOVOS da portaria (`entities/bichos/VisitanteDaPortaria.ts`): o que cada um tem de só seu
  portariaToalha: 0xf7f4ee, // a toalha do Seu Hipólito, no ombro
  portariaToalhaListra: 0x5aa0d6,
  portariaBoiaPato: 0xf6c93a, // a boia de patinho na cintura dele
  portariaBoiaBico: 0xf08a2a,
  portariaChinelo: 0x3f86c6,
  portariaPerola: 0xf7f0e2, // o colar de pérolas da Dona Alpacina (e da prima)
  portariaColete: 0x4f8a5a, // o colete do Bento
  portariaCamisa: 0xf7f5ef,
  portariaGravata: 0xc23b48,
  portariaRelogio: 0xd9b45e,
  portariaBoneBeto: 0xd8453a, // o boné virado do Beto
  portariaCamisetaBeto: 0xf09a3e,
  portariaChiclete: 0xf7a6c4,
  portariaPapita: 0xf2b53a, // o amarelo do Papita Delivery (o boné e a mochila térmica do Tatá)
  portariaPapitaEscuro: 0xc98a22,
  portariaCelular: 0x2b2f3a,
  portariaXale: 0xb7a3d9, // o xale de crochê da Dona Preguiça
  portariaXaleFlor: 0xf6c3d2,
  portariaBengala: 0x8a5a2a,
  portariaOculosNatacao: 0x3aa6d8, // os óculos de natação da lontra
  portariaSino: 0xe0b84a, // o sininho do bode
  portariaColeira: 0xc94040,
  portariaGorro: 0x7fa8e0, // o gorro de dormir do coala
  portariaGorroListra: 0xf7f4ee,
  portariaLeque: 0xf2d27a, // o leque de papel do texugo (reclama do calor)
  dogaoPelo: 0xc08a5a, // os Dogões, o time do Rocco
  dogaoPeloClaro: 0xf3e6d2,
  dogaoPeloEscuro: 0x6b4630,
  dogaoOrelhaDentro: 0xe9c3b0,
  dogaoBochecha: 0xeaa58f,

  // o deque de descanso da beira da piscina. A madeira é mais clara e mais
  // acinzentada que a do deque do restaurante de propósito: aqui é tábua que
  // vive molhada e pega sol o dia inteiro, e a diferença de tom é o que separa
  // "área de comer" de "área de secar ao sol" sem precisar de placa.
  dequeTabua: 0xd8ac7a,
  dequeRipa: 0xc79a68,
  dequeViga: 0xa9763f,
  dequeTrepadeira: 0x4f9b46,

  // o ônibus que liga o parque ao clube. O azul é o do transporte urbano de
  // São Paulo; o chassi é escuro para a carroceria "flutuar" sobre a sombra da
  // saia, e o cinza do pneu é lavado porque preto puro come o degradê do toon.
  onibusAzul: 0x3f7fd6,
  onibusFaixa: 0xf2f5f7,
  onibusFriso: 0x2a5aa0,
  onibusChassi: 0x33383f,
  onibusPneu: 0x2b2d33,
  onibusCalota: 0xb6bec6,
  onibusPorta: 0x2b3440,
  onibusPainel: 0x1f2229,
  onibusFarol: 0xfff3cc,
  onibusPisca: 0xf2a63b,
  onibusLanterna: 0xd63b34,
  // o ônibus detalhado (`world/onibusDaCidade.ts`): o amarelo do corrimão e
  // do degrau (o de todo ônibus urbano), a borracha das janelas, o cromo dos
  // faróis e do emblema, a lanterna de ré, o vidro fumê do para-brisa e o
  // âmbar do letreiro de LED
  onibusCorrimao: 0xf2c230,
  onibusBorracha: 0x24272d,
  onibusCromo: 0xd3dae0,
  onibusRe: 0xf4f1e6,
  onibusParaBrisa: 0x8fc4dc,
  onibusLed: 0xffb43a,
  onibusInterior: 0x3a4250,

  // o abrigo do ponto: estrutura de tubo pintado, teto de telha metálica,
  // vidro fumê nas laterais e o banco de ripa que todo ponto tem
  abrigoEstrutura: 0x5c6874,
  abrigoTeto: 0x2f9e79,
  abrigoVidro: 0xcfe6ef,
  abrigoBanco: 0xb5793a,
  abrigoCartaz: 0xf6d3d8,
  // os PONTOS DE ÔNIBUS (`world/pontoDeOnibus.ts`): a cor de cada linha (casa ↔ Villa Lobos, Villa Lobos ↔ clube,
  // clube ↔ escola), o vinco do telhado, o piso tátil da beira da calçada e o papel do painel das linhas
  linhaVerde: 0x35a86f,
  linhaAzul: 0x3f7fd6,
  linhaAmarela: 0xf0ae2e,
  linhaApagada: 0xc3c6c4,
  abrigoVinco: 0x24805f,
  pisoTatil: 0xe8bf3a,
  papelDasLinhas: 0xfbf6e9,
  tintaDasLinhas: 0x2c3a40,
  alfineteDasLinhas: 0xe2574c,

  // o Mania de Churrasco, o restaurante por dentro. Churrascaria de verdade é
  // tijolo, inox e madeira escura: o tijolo atrás da grelha, o inox das
  // bancadas de trabalho, a madeira quente do salão. O laranja da brasa é a
  // única cor saturada da cena, e é de propósito — é para onde o olho vai.
  churrascoTijolo: 0xb5573f,
  churrascoRejunte: 0xe0cdb6,
  churrascoParede: 0xf3e2c8,
  churrascoFaixa: 0x8a5a2a,
  churrascoPiso: 0xb07c46,
  churrascoLadrilho: 0xdfe4e2,
  churrascoInox: 0xc3ccd2,
  churrascoInoxEscuro: 0x9aa5ad,
  churrascoBrasa: 0xff6a2b,
  churrascoBrasaViva: 0xffb347,
  churrascoCarvao: 0x33302e,
  churrascoGrelha: 0x5b5f63,
  churrascoToalha: 0xd94f43,
  churrascoQuadroNegro: 0x2f3b33,
  // a reforma do salão por dentro (as peças de `world/moveisDoMania.ts`): o
  // granito escuro dos balcões — o "café imperial" de toda churrascaria —, o
  // latão do bar e da registradora, a carne no espeto (a picanha, a capa de
  // gordura, a linguiça), a lenha (a casca e o corte), o azulejo de metrô da
  // parede da pia, o espelho do bar, a chama azul do fogão, o vidro do forno
  // aceso, o couro da banqueta, a farofa na frigideira e o que mora na
  // cozinha (tomate, cebola, os potes) e no bar (as garrafas e o rótulo)
  churrascoGranito: 0x5e5049,
  churrascoLatao: 0xc9984f,
  churrascoLataoEscuro: 0x9c7536,
  churrascoCarne: 0xa04a2c,
  churrascoGordura: 0xf2dcb0,
  churrascoLinguica: 0x9c3f2a,
  churrascoLenha: 0x6b4529,
  churrascoLenhaCorte: 0xdcb07a,
  churrascoAzulejo: 0xf7f5ef,
  churrascoRejunteAzulejo: 0xc4c8c3,
  churrascoEspelho: 0xc6d4d6,
  churrascoChamaDeGas: 0x8cc4ff,
  churrascoForno: 0x7a4026,
  churrascoCouro: 0x7a3326,
  churrascoFarofa: 0xe2b766,
  churrascoTomate: 0xd9452f,
  churrascoCebola: 0xd8a35a,
  churrascoFeijao: 0x5a2f22,
  churrascoArroz: 0xf4f0e4,
  churrascoGarrafaVerde: 0x3f7d4a,
  churrascoGarrafaAmbar: 0x9a5a22,
  churrascoGarrafaVinho: 0x6e1f2b,
  churrascoGarrafaClara: 0xd5e4df,
  churrascoGarrafaAzul: 0x4f7fa8,
  churrascoGarrafaOuro: 0xe0b050,
  churrascoRotulo: 0xf3ead6,
  churrascoChopp: 0xe9a73a,
  /*
   * AS MELHORIAS DO TURNO (`world/moveisDoMania.ts`): a cortiça da bandeja,
   * o bloquinho de comandas com o lápis, o rádio de madeira com o tecido do
   * alto-falante e o mostrador aceso, e a bacia de plástico do carrinho.
   */
  churrascoCortica: 0x9c6b45,
  churrascoComanda: 0xfbf6e8,
  churrascoComandaLinha: 0x9fb6cf,
  churrascoLapis: 0xf2c14e,
  churrascoLapisMadeira: 0xe8c39a,
  churrascoBorracha: 0xef8f9a,
  churrascoRadioTecido: 0xd8c7a0,
  churrascoMostrador: 0xffd27a,
  churrascoBacia: 0x7f8b93,
  churrascoNota: 0xe9bf5c,
  // o vapor do prato quente (do turno 4 em diante o prato esfria) e o
  // cartãozinho de "Reservado" que o Cookie deixa na mesa do lado
  churrascoVapor: 0xfffaf0,
  churrascoReservado: 0xfbf3df,

  // A LOJINHA DE ROUPAS do Villa Lobos — o "mini shopping". As cores sao dela,
  // e nao as do vestido do guarda-roupa, porque ela e um PREDIO: um rosa
  // saturado que fica fofo num laco de fita cansa a vista em sete metros de
  // parede. Daqui sai uma massa rosada quase creme, com a esquadria branca, o
  // toldo listrado num rosa cheio (a unica cor forte, e e a que puxa o olho de
  // longe) e tijolinho no rodape, que e o que impede o predio de flutuar.
  lojaParede: 0xf3dfe0,
  lojaParedeAlta: 0xfaeef0,
  lojaFaixa: 0xdcb9c0,
  lojaEsquadria: 0xfdfaf6,
  lojaToldo: 0xd4788c,
  lojaTijolo: 0xb9736c,
  lojaLetreiro: 0x5c3a44,
  lojaVitrine: 0xd6ebf2,
  lojaDentro: 0xd9c7c4,
  lojaManequim: 0xdcc3a4,

  // A ESTELLA, a ovelha costureira da lojinha de roupas. A la e CREME, e nao branca: branco puro
  // estoura o degrade do toon e a bolota de la vira uma mancha chapada — e la
  // e feita de bolota, entao ela precisa do degrade para existir. A cara e as
  // pernas sao MARROM ESCURO, e sao elas que desenham a ovelha: sem o
  // contraste, um monte de bolotas creme nao le como bicho nenhum.
  ovelhaLa: 0xf6efe2,
  ovelhaLaSombra: 0xe2d7c4,
  ovelhaCara: 0x5b4a46,
  ovelhaCaraClara: 0x76625c,
  ovelhaCasco: 0x3d3330,
  ovelhaFocinho: 0xc78e93,
  // as ferramentas de alfaiate dela: a fita metrica amarelada com os tracinhos
  // escuros, a almofada de alfinete e a armacao dourada do oculos
  ovelhaFita: 0xf0d79a,
  ovelhaAlfineteira: 0xc4565a,
  ovelhaOculos: 0xd8b45e,

  // O BISCOITINHO DA ESTELLA — o brinde que ela da junto com a roupa, e o que
  // ela deu pro Cookie no dia do uniforme. Massa amanteigada com as gotas de
  // chocolate escuras e um pingo do rosa da loja no meio, que e a assinatura
  // dela: doce que sai daquela porta vem com aquele rosa.
  // o xadrez da Estella: o creme e o castanho de um tabuleiro de madeira de
  // verdade. Preto puro e branco puro comem o degrade do toon e o tabuleiro
  // vira um adesivo chapado em cima da mesa
  xadrezClaro: 0xf0e2c6,
  xadrezEscuro: 0x6b4a38,

  // a palha da cestinha em que os biscoitos moram, na porta da loja
  cestaPalha: 0xd9b781,
  biscoitoMassa: 0xdfab68,
  biscoitoBorda: 0xc68f4f,
  biscoitoGota: 0x5b3a2a,

  // A LOJINHA POR DENTRO. O predio ja tem a cara dele por fora (rosa quase
  // creme, esquadria branca, toldo forte); aqui dentro a regra muda: parede
  // CLARA e quente, para as roupas serem a unica coisa colorida da sala. Loja
  // de roupa de verdade e um fundo neutro com arara colorida — inverter isso
  // faz o cenario brigar com a mercadoria.
  lojaChaoTabua: 0xdcbd97,
  lojaChaoTapete: 0xe6d2d6,
  lojaParedeDentro: 0xfbf3ec,
  lojaFriso: 0xf0e2d8,
  lojaRodape: 0xe0cec2,
  lojaMetal: 0xc9ccd2,
  lojaMetalEscuro: 0x9aa0a8,
  lojaCortinaProvador: 0xd07f92,
  lojaEspelhoVidro: 0xdcecf2,
  lojaBalcao: 0xb0836a,

  // OS TECIDOS DAS ROUPAS penduradas. Seis pasteis e seis vivas, e as araras
  // sao montadas por COLECAO (tres ou quatro tons que conversam) em vez de
  // sortear cor a cor: arara com doze cores diferentes le como caixa de lapis,
  // nao como roupa a venda.
  tecidoRosa: 0xf7a8c0,
  tecidoLilas: 0xc4a7e7,
  tecidoMenta: 0x9fd8c0,
  tecidoCeu: 0xa8c8f0,
  tecidoManteiga: 0xf6dfa0,
  tecidoPessego: 0xf7bfa0,
  tecidoVinho: 0x9c3b52,
  tecidoPetroleo: 0x2e6f8e,
  tecidoMostarda: 0xdda12b,
  tecidoOliva: 0x6f8b4a,
  tecidoCoral: 0xef6b5a,
  tecidoIndigo: 0x4a5a9c,

  // A REFORMA CHIC da boutique. O terreo trocou a tabua quente por PORCELANATO
  // POLIDO bege-osso, e a regra da sala mudou junto: fundo quase sem cor, para
  // a arara ser a unica coisa colorida. O ouro entra so em fio (perfil da
  // arara premium, aro do espelho, corrimao) — ouro em area grande vira
  // dourado de bijuteria, e ai a loja fica brega em vez de chique.
  boutiquePiso: 0xf2ebe0,
  boutiqueTapete: 0xd9c3c6,
  boutiqueTapeteBorda: 0xc2a7ac,
  boutiqueParede: 0xf7f1ea,
  boutiqueBoiserie: 0xece1d4,
  boutiqueOuro: 0xd6ad63,
  boutiqueOuroEscuro: 0xa8813f,
  boutiquePrata: 0xd3d7dc,
  boutiqueVinho: 0x7d3a4c,
  boutiqueLuz: 0xfff0d2,
  // o vidro da escada rolante e o degrau de aco
  escadaVidro: 0xbfe0ea,
  escadaDegrau: 0xb7bcc4,
  escadaDegrauEscuro: 0x8d939c,
  escadaCorrimao: 0x3a3a42,
  // o andar de cima: mesma familia, um degrau mais quente, porque la em cima a
  // luz que entra e a do lanternim e nao a da vitrine
  mezaninoPiso: 0xeee5d6,
  mezaninoGuarda: 0xf7f1ea,
  // A SEGUNDA REFORMA: chique E confortavel. O piso virou parquet em chevron de
  // carvalho claro (madeira esquenta a sala), os tampos e as bases sao de
  // marmore branco, e entra o ROSA ANTIGO — o rosa da fachada, apagado — no
  // veludo do sofa, das cortinas e do fundo dos nichos. O vinho fica para o
  // que pede peso (o pufe, a cortina do provador), e o ouro continua so em fio.
  boutiqueCarvalho: 0xe6c9a1,
  boutiqueMarmore: 0xf4f1ec,
  boutiqueRosaAntigo: 0xd9a2ab,
  boutiqueRosaClaro: 0xf3dfe0,
  boutiqueNicho: 0xf1dcdc,
  boutiqueCabide: 0xc89a66,
  boutiqueSacola: 0xe7b8c0,
  boutiqueBiscoito: 0xe0b072,
  // a fita metrica amarela da costureira
  boutiqueFita: 0xf2cf5b,

  // o Cookie, o elefante da bilheteria. Cinza de elefante de verdade puxa para
  // o ROXO, e nao para o azul — cinza azulado sai como pedra. A orelha por
  // dentro e o dentro da tromba sao rosados, e e dai que vem o "fofo" que um
  // bloco cinza nao tem sozinho. A presa e creme: branco puro estoura o degrade
  // do toon e vira uma mancha chapada.
  elefantePele: 0x9a94a3,
  elefanteEscuro: 0x7a7585,
  elefanteClaro: 0xb5aebd,
  elefanteOrelha: 0xc79aa6,
  elefantePresa: 0xf3ead6,
  elefanteUnha: 0xe4dbc9,

  // o fundo da bilheteria, visto pelo guiche: o creme da parede um degrau
  // abaixo. Sem ele a cabine e um vao vazado — as paredes sao `FrontSide`, e
  // pela janela se via a paisagem ATRAVES da cabine
  bilheteriaDentro: 0xcbbfa8,

  // por dentro da cabine da roda gigante. Este interior só existe durante os
  // quarenta segundos de primeira pessoa lá em cima, e é a ÚNICA coisa que se
  // vê além do parque: piso de borracha escura, banco estofado azul, esquadria
  // branca da janela que dá a volta inteira, e a lâmpada morna do teto.
  cabinePiso: 0x4c545c,
  cabineBanco: 0xa06b34,
  cabineEstofado: 0x5b8fd6,
  cabineEsquadria: 0xeef3f6,
  cabineLuz: 0xffe9b8,

  // A RODA GIGANTE por fora (a reforma de outubro). As gôndolas ficam no
  // `metalWhite`: no parque de verdade elas são brancas. Aqui moram o vermelho
  // de circo da coroa, do miolo e da bilheteria, o piso de mosaico em raios da
  // laje (creme e terracota clarinho) e o veludo da fila.
  rodaVermelho: 0xd9473f,
  rodaMosaicoClaro: 0xf3ead9,
  rodaMosaicoEscuro: 0xe2a184,
  rodaVeludo: 0xb3263a,

  // A PRAÇA DE GELO, o piso do quiosque do Mano no Villa Lobos. O gelo aqui e
  // CIANO LAVADO, e nao azul cheio: azul cheio no chao vira piscina, e o que se
  // quer e uma lamina lisa e clara que ainda deixe a grama em volta ser o verde
  // da cena. Sao quatro degraus do mesmo tom, do mais claro (o cristal, que e
  // quase branco por ser translucido) ao mais fundo (a base da borda, que e a
  // sombra por baixo da neve pisada).
  geloPiso: 0xd7eff8,
  geloSombra: 0xb6dcec,
  geloCristal: 0xeafaff,
  geloFundo: 0x9ccbe0,
  // O LAGO CONGELADO do dia de Natal (eventos/natal/lagoCongelado.ts): o gelo de
  // lago e mais FUNDO que o do rinque (a agua escura por baixo aparece no meio),
  // e quase branco na beira, onde ele e fino e cheio de geada. Quatro degraus,
  // como as faixas da agua de sempre, do mesmo ciano lavado do rinque
  geloDoLagoRaso: 0xe3eff5,
  geloDoLagoMeio: 0xbcdbe9,
  geloDoLagoFundo: 0x93bfd6,
  geloDoLagoMaisFundo: 0x7aa9c4,
  geadaDoLago: 0xf3f8fb,
  // a neve: branca de verdade, com um degrau acinzentado para a sombra. Ela e
  // mais quente que o gelo de proposito — e isso que separa "monte de neve" de
  // "bloco de gelo" numa cena que ja e toda azul-clara
  neveFofa: 0xfbfdff,
  neveSombra: 0xdfe9f2,
  /** o pé de cada bola do boneco de neve, na sombra dela mesma: azulado, não cinza */
  neveFunda: 0xbfd3e4,
  // o rosa da sorveteria: a MESMA cor do quiosque e do avental do Mano
  // (0xf6a6c0), agora com nome, porque agora ela veste tambem os guarda-sois e
  // as cadeirinhas da praca. O `aventalDoMano` continua onde esta: aquele e
  // identidade de personagem, este e a cor da loja.
  sorveteriaRosa: 0xf6a6c0,
  sorveteriaCreme: 0xfdf3e7,
  // o chalezinho do Mano (`world/sorveteriaDoMano.ts`): o telhado de escama
  // é CHOCOLATE, com a neve escorrendo por cima feito cobertura de sorvete; a
  // moldura, o rodapé do balcão e metade das luzinhas são verde-menta; e os
  // quatro sabores novos da vitrine (os outros quatro já existiam)
  sorveteriaTelhado: 0x6b4230,
  sorveteriaMenta: 0x9fd9c6,
  sorveteriaPistache: 0xbcd98a,
  sorveteriaAcai: 0x7b4a86,
  sorveteriaDoceDeLeite: 0xd9a066,
  sorveteriaBaunilha: 0xfbe6b4,
  /** o morango de verdade (a fruta em cima da cuba), mais fundo que o sorvete */
  sorveteriaFruta: 0xe0394f,
  /** a raspa de chocolate amargo e o miolo do confeito */
  sorveteriaAmargo: 0x4a2c1d,

  // A arena de ping pong do Villa Lobos. O tablado reaproveita a madeira do
  // deque do clube (`dequeTabua`/`dequeRipa`/`dequeViga`) de proposito — os
  // dois sao estrado de area publica, e usar a mesma madeira e o que faz o
  // parque e o clube lerem como o mesmo mundo. Estas tres sao as cores que so
  // existem aqui.
  /*
   * O JEAN-LUC, o pato frances que mora no lago do Villa Lobos.
   *
   * A PENA E A DOS PATOS DO LAGO (`duck()` nasce em 0xf6f2e8), so um fio mais
   * clara: ele e um deles, e o que o separa dos outros e a roupa. Pato de cor
   * propria seria um bicho de outro lugar que veio visitar — e a piada e
   * justamente que ele estava ali o tempo todo, debaixo d'agua.
   *
   * O AZUL E O VERMELHO SAO OS DA BANDEIRA, e nao um azul e um vermelho
   * quaisquer: e o par que faz a boina e a faixa do peito lerem como Franca
   * sem precisar de legenda.
   */
  patoPena: 0xfaf5e9,
  patoPenaSombra: 0xe7dcc4,
  patoBico: 0xf2a23c,
  patoBicoEscuro: 0xd4802a,
  patoBochecha: 0xf5a7ad,
  azulFranca: 0x11488f,
  vermelhoFranca: 0xe0243c,
  camisaDoJeanLuc: 0xfcfbf6,

  pingBalde: 0x3f8fbe,     // o balde de bolinhas, plastico de clube
  pingCartela: 0x2f333c,   // a cartela de numero do placarzinho
  pingVerde: 0x4f9a7a,     // a terceira raquete do suporte, a que ninguem pega
  pingDourada: 0xe0b33f,   // a raquete da vaquinha, que a Estella pintou em tres demaos

  /* ------------------------------------------------------------------
   * A FESTA DA MESA DE PIQUENIQUE — a toalha, o que esta em cima dela e o
   * porta-retrato com a foto dos seis.
   *
   * A toalha e vermelha e branca porque toalha de piquenique e vermelha e
   * branca: e o unico objeto deste jogo cuja cor ja estava decidida antes de
   * alguem desenhar. O resto acompanha o quiosque do Mano e o cardapio do
   * Walter, que sao a comida que este mundo ja tem.
   * ------------------------------------------------------------------ */
  toalhaPano: 0xf8f3e8,
  toalhaXadrez: 0xd8453f,
  cestaVime: 0xc99a5a,
  cestaVimeEscuro: 0xa3763c,
  sanduichePao: 0xe8c489,
  sanduicheRecheio: 0x8fc46a,
  sanduicheQueijo: 0xf6d066,
  jarraSuco: 0xf2a03c,
  jarraVidro: 0xdfeef5,
  boloMassa: 0xf0d9a8,
  boloCobertura: 0xf6a6c0,
  portaRetratoMoldura: 0xb5793a,

  /* ------------------------------------------------------------------
   * OS QUATRO PREMIOS DA ARENA — um por desafiante do quadro.
   *
   * Cada conjunto sai do DONO dele, e nao de um gosto de cor: a jaqueta usa o
   * mesmo azul e o mesmo vermelho da camisa do Jean-Luc, o quepe usa o pano do
   * quepe que o Cookie de fato veste na bilheteria, e os patins usam o rosa do
   * Mano no sorvete. Peca de premio que nao lembra de quem veio e so mais uma
   * roupa na arara.
   * ------------------------------------------------------------------ */

  // Jean-Luc: a jaqueta azul da Franca, com o bico de pato no peito
  jaquetaFranca: 0x14539f,        // um tom acima do `azulFranca`, que e de bandeira
  jaquetaFrancaManga: 0x0e3d78,   // a manga, mais funda que o corpo
  jaquetaFrancaGola: 0xf4f1e8,    // gola e punho, o branco da bandeira
  jaquetaFrancaFita: 0xe0243c,    // a faixa vermelha do peito
  jaquetaFrancaBico: 0xf2a23c,    // o bico do patinho bordado no peito

  // Cookie: o quepe da bilheteria, o mesmo pano da manta dele
  quepeCookie: 0x4a7fe0,
  quepeCookieFita: 0xe0524a,      // a faixa vermelha na base da copa
  quepeCookieBotao: 0xf3e7d3,     // o botaozinho do alto e o debrum

  // Estella: o conjunto de xadrez, preto e branco de tabuleiro
  xadrezPano: 0xf2ece0,
  xadrezPanoEscuro: 0x2a2731,
  xadrezDourado: 0xd8b45e,        // o broche de dama e a coroa, o mesmo ouro do oculos dela
  xadrezForro: 0x8d3f4c,          // o forro vinho que aparece na gola e na barra

  // Mano: os patins da praca de gelo, azul-claro e branco
  patinsGelo: 0x8fd3ef,
  patinsGeloBota: 0xf7fbfd,
  patinsGeloRoda: 0x3fa9d6,
  patinsGeloCasquinha: 0xe0ac63,  // o waffle da casquinha do emblema
  patinsGeloSorvete: 0xf6a6c0,    // a bola de sorvete, o rosa do Mano
  // os PATINS DE GELO (`world/patinsDeGelo.ts`, o modelo que o rig calça no gelo): o salto de couro da bota de
  // patinação, a sola por baixo e o forro que aparece na boca do cano
  patinsDeGeloSalto: 0x6e4b35,
  patinsDeGeloSola: 0x3b302b,

  // O GATITO, o professor da escola, das fotos da pelúcia da casa deles:
  // creme no corpo, meia cara caramelo (com a orelha caramelo do mesmo lado),
  // a outra orelha chocolate, a língua rosa para fora e o bordado preto
  gatitoCreme: 0xf3ecdf,
  gatitoCaramelo: 0xcf8d5c,
  gatitoChocolate: 0x5f4a3f,
  gatitoLingua: 0xe57b90,
  gatitoBordado: 0x1f1b1d,
  // os oculinhos de professor: armação fina, castanho de casco de tartaruga
  gatitoOculos: 0x4a3226,

  // A ESCOLA DO GATITO. O amarelo e o azul são as cores que as bandeiras do
  // Brasil e da Venezuela têm em comum — a escola é pintada com elas, e o
  // verde e o vermelho ficam para os detalhes
  escolaParede: 0xf6e7b8,
  escolaParedeAzul: 0xd3e3f3,
  // a Sala 2 (espanhol), em pêssego, para não ser a Sala 1 com outra placa
  escolaParedeSala2: 0xf6d6bf,
  // a barra pintada na metade de baixo da parede, a "barra de tinta" de escola
  escolaBarra: 0x9fbde3,
  escolaBarraSala2: 0xe6a98a,
  escolaRodape: 0x3d68ad,
  escolaPiso: 0xe9e4da,
  escolaPisoSala: 0xd9b27c,
  escolaArmarioAzul: 0x4677c9,
  escolaArmarioAmarelo: 0xf0bf45,
  escolaArmarioPorta: 0x2f5596,
  escolaDegrau: 0xc99a62,
  escolaCorrimao: 0xf2f5f7,
  escolaLousa: 0x2f5a46,
  escolaCarteira: 0xd9a869,
  escolaCarteiraPe: 0x5d6770,
  escolaFaixa: 0xd9483f,
  // A ESCOLA POR FORA (o pátio da frente): o prédio de tijolinho de escola
  // de filme americana, da foto do Renan — o tijolo vermelho com o rejunte
  // creme, a pedra clara das faixas e da cornija, o caixilho branco, o vidro
  // escuro, a cúpula de metal cinza e a lanterninha branca no alto
  escolaTijoloFora: 0xa9483a,
  escolaRejunte: 0xeee4d3,
  escolaPedra: 0xe7dcc3,
  escolaPedraSombra: 0xcdbfa1,
  escolaCaixilho: 0xf7f5ef,
  escolaVidroFora: 0x34495a,
  escolaVidroBrilho: 0x9bbcd3,
  escolaCupula: 0xc3c9cf,
  escolaCupulaFriso: 0xe2e6ea,
  escolaLanterna: 0xf8f7f2,
  escolaLaje: 0x9ea2a6,
  escolaMaquinaDoTeto: 0xb9bec2,
  escolaLetra: 0x6a2f2a,
  // o banco do pátio, no bordô da foto (o ferro e a ripa da mesma cor)
  escolaBanco: 0x8e2b35,
  escolaBancoFerro: 0x5e1c25,
  escolaMastro: 0xdfe3e6,
  // a portaria e o estacionamento: o ferro batido do portão e da grade, o
  // granito da guia que contorna o concreto, e o azul da vaga de cadeira de rodas
  escolaFerro: 0x272b31,
  escolaGranito: 0xb3ada2,
  vagaAcessivel: 0x2f6db3,
  // as três bandeiras do pátio: a dos Gatitos no meio, e as do Brasil e da
  // Venezuela dos lados (as duas casas do Ari e do Renan)
  bandeiraGatitosAzul: 0x2f5596,
  brasilVerde: 0x2a9a4a,
  brasilAmarelo: 0xf6d02d,
  brasilAzul: 0x24418f,
  // (as da Venezuela já moram aqui, nas cores da Tia Liz: `venezuelaAmarelo`…)
  escolaQuadra: 0xd8a466,
  escolaQuadraLinha: 0xf7f3ea,
  escolaQuadraGarrafao: 0x4677c9,
  escolaPufe: 0xf08a5d,
  escolaSofa: 0x5f8f6b,
  escolaBolaDeBasquete: 0xe8792f,
  escolaTabela: 0xf7f7f4,
  // as cubas do balcão do refeitório: o prato feito de escola
  refeitorioArroz: 0xf7f2e6,
  refeitorioFeijao: 0x6a432b,
  refeitorioSalada: 0x74c150,
  refeitorioMacarrao: 0xf1c75a,
  refeitorioFrango: 0xd98d4a,
  refeitorioBandeja: 0xe46b5e,

  // A LUNA, a coelhinha cheerleader dos Gatitos (a atlética da escola). O pelo
  // é cinza-pérola, e não creme: o Gatito e o Pelusa já são creme, e três
  // bichos claros da mesma cor viram uma família só. O uniforme é o azul e o
  // amarelo da escola, porque torcida veste a cor da casa
  lunaPelo: 0xd8d4de,
  lunaPeloClaro: 0xf8f5f2,
  lunaOrelhaDentro: 0xf3a9ba,
  lunaNariz: 0xe8839a,
  lunaBochecha: 0xf6a3b4,
  lunaOlho: 0x2a2229,
  lunaUniforme: 0x3f6fc6,
  lunaUniformeFaixa: 0xf2c14a,
  lunaUniformeBranco: 0xf7f7f4,
  lunaPomponAmarelo: 0xf6c940,
  lunaPomponAzul: 0x4b7fd6,
  lunaLaco: 0xf2c14a,
  // a presilha de lua, que combina com o sol da Sol e a estrela da Estrella
  lunaLua: 0xf9d45c,
  // AS IRMÃS DA LUNA, também cheerleaders dos Gatitos (mesmo uniforme, mesmos
  // pompons). Cada uma de uma cor que a câmera separa de longe da cinza-pérola
  // da Luna: a SOL, a animada, cor de damasco — quente como o nome; a
  // ESTRELLA, a calma, chocolate ao leite. O enfeite de cabeça de cada uma é o
  // próprio nome: a presilha de sol, laranja, e a estrelinha dourada
  solPelo: 0xf0b27c,
  solPeloClaro: 0xfff2e1,
  solOrelhaDentro: 0xf59aa6,
  solBochecha: 0xf8907f,
  solPresilha: 0xff9a2c,
  solPresilhaMiolo: 0xffd24a,
  estrellaPelo: 0x8c6a55,
  estrellaPeloClaro: 0xf1e3d3,
  estrellaOrelhaDentro: 0xd99aa0,
  estrellaBochecha: 0xe3928f,
  estrellaEstrela: 0xf7d24e,
  // o piquenique dela: a toalha xadrez nas cores dos Gatitos (a cesta usa o
  // `cestaVime` da cesta da Estella)
  lunaToalha: 0xf7f1dc,
  lunaToalhaXadrez: 0x5b86d2,
  flamulaGatitos: 0x3f6fc6,

  // O UNIFORME DOS GATITOS, o prêmio da lição 3 (pedido do Renan: "das mesmas
  // paletas de cores que o time dos Gatitos"). O azul e o amarelo são os do
  // uniforme da Luna (`lunaUniforme`, `lunaUniformeFaixa`) — azul e amarelo,
  // as cores que Brasil e Venezuela dividem nas bandeiras. O azul-marinho é o
  // da ribana (gola, punho e cós de jaqueta de atlética), o branco é o do
  // couro da manga da jaquetona e da sola do tênis
  gatitosAzul: 0x3f6fc6,
  gatitosAzulEscuro: 0x243f78,
  gatitosAmarelo: 0xf2c14a,
  gatitosBranco: 0xf7f5ef,
  gatitosCreme: 0xefe6d2,
  gatitosIlhos: 0x1c2a4a,

  // O FLYNN, a raposa presidente da atlética dos Gatitos: o laranja de
  // raposa-vermelha, o creme do focinho, do peito e da ponta do rabo, e o
  // marrom-café das "meias" (patas da frente e ponta das orelhas). O olho é
  // âmbar. Fora do azul e amarelo do time, só dois detalhes: o cordão
  // vermelho do apito e a faixa coral do tênis
  flynnPelo: 0xe5793a,
  flynnPeloClaro: 0xfff4e6,
  flynnPeloEscuro: 0x5b3b2e,
  flynnOrelhaDentro: 0xfbdcc8,
  flynnNariz: 0x2b2020,
  flynnOlho: 0xc98a2b,
  flynnPupila: 0x2a2220,
  flynnBochecha: 0xf5a08a,
  flynnCordao: 0xd9473a,
  flynnApito: 0xc9d1d9,
  flynnTenisFaixa: 0xf26b4a,

  // O ROCCO, o lobo capitão dos DOGÕES (a escola rival, de cachorro — nós somos os Gatitos): o cinza de lobo (o claro
  // do focinho, do peito e da juba, o chumbo das meias e da ponta do rabo), o olho amarelo-dourado. E o time de
  // VERMELHO E CINZA com detalhe branco (a escolha do Renan); a plaquinha de cachorro e a corrente de metal
  roccoPelo: 0x8e939c,
  roccoPeloClaro: 0xe8e5de,
  roccoPeloEscuro: 0x474b55,
  roccoOrelhaDentro: 0xd8c8c3,
  roccoNariz: 0x222024,
  roccoOlho: 0xe3b23c,
  roccoPupila: 0x1f1c1e,
  roccoBochecha: 0xc9a5a2,
  dogoesVermelho: 0xc9343c,
  dogoesCinza: 0x3e414a,
  dogoesCinzaClaro: 0xb9bdc4,
  dogoesBranco: 0xf5f3ee,
  dogoesSola: 0xe6e1d6,
  dogoesCorrente: 0x9aa0a8,

  // A VALENTINA, a flamingo italiana do marketing dos Gatitos: o rosa de
  // flamingo (mais claro no rosto e no topete, coral forte nas asas, a ponta
  // das penas de voo quase preta), a perna rosa-salmão, o bico claro com a
  // ponta preta, o olho cor de mel e o delineado. E as joias: o dourado dos
  // botões, da armação e do fecho, a lente esfumada e a pérola
  valentinaPena: 0xf6a3b6,
  valentinaPenaClara: 0xfcd5dd,
  valentinaPenaForte: 0xee7896,
  valentinaPenaPonta: 0x3a2934,
  valentinaPerna: 0xf08aa2,
  valentinaBico: 0xf5d3d2,
  valentinaBicoPonta: 0x2b2229,
  valentinaOlho: 0xc98a3e,
  valentinaPupila: 0x2a2027,
  valentinaDelineado: 0x231a21,
  valentinaBochecha: 0xf27896,
  valentinaOuro: 0xe2b54a,
  valentinaLente: 0x4b2b3e,
  valentinaPerola: 0xfbf3ea,

  // A TIA LIZ, a ursa venezuelana da cantina da escola: o pelo caramelo
  // quente (o tom de pele da referência), o focinho claro, o nariz de
  // chocolate, a bochecha rosada; os cachos loiro-dourados com a raiz mais
  // escura e as trancinhas um tom abaixo; a blusa verde-oliva da foto, a
  // calça jeans, o avental creme e o tamanco lilás; o ouro do colar, do anel
  // e do relógio, e as unhas lilás. E as três cores da bandeira da
  // Venezuela, na barra do avental
  lizPelo: 0xc98a52,
  lizFocinho: 0xf2d6b0,
  lizNariz: 0x4b2e22,
  lizBoca: 0x6b2f2c,
  lizLingua: 0xef8f8a,
  lizBrilho: 0xfffaf2,
  lizOlho: 0x3a2318,
  lizBochecha: 0xf2958a,
  lizOrelhaDentro: 0xe9b39a,
  lizCabelo: 0xe9b54c,
  lizCabeloLuz: 0xf6d27a,
  lizCabeloRaiz: 0x8c6032,
  lizTranca: 0xc9933a,
  lizBlusa: 0x76813a,
  lizBlusaSombra: 0x5d6830,
  lizBotao: 0xe7dcc0,
  lizCalca: 0x3f4e6e,
  lizCalcaBarra: 0x33405c,
  lizAvental: 0xfbf0da,
  lizAventalBolso: 0xf3e2c0,
  lizTamanco: 0xc0a4e2,
  lizTamancoSola: 0xf3eefb,
  lizUnha: 0xb995e6,
  lizOuro: 0xe2b448,
  lizRelogio: 0xf7f1e0,
  venezuelaAmarelo: 0xf6c431,
  venezuelaAzul: 0x2a56a8,
  venezuelaVermelho: 0xd2373b,
  // o conversível da Tia Liz e das irmãs: o couro da mala antiga de viagem e o vime da cesta de arepinhas
  tiaLizMalaCouro: 0x9a5b34,
  vimeCesta: 0xd2a560,

  // A COMIDA DA TIA LIZ (a cantina da escola): a sopita de caldo dourado com
  // cenoura, batata, milho, abóbora e coentro; a pasta com almôndegas e o
  // molho de tomate; o fororo cremoso com a canela e os tostadinhos; o
  // pabellón (arroz branco, feijão preto, carne desfiada e as tajadas de
  // banana-da-terra fritas); e a torta tres leches com o chantilly, a canela,
  // o morango e a poça de leite. E a louça dela: a tigela creme de faixa
  // lilás, a caneca do fororo, o azulejo do balcão e o vaso de coentro
  sopaCaldo: 0xeab45a,
  sopaCenoura: 0xf08a2c,
  sopaBatata: 0xf4e2a4,
  sopaMilho: 0xf6cf3c,
  sopaAbobora: 0xf2a23c,
  sopaCoentro: 0x4f9a3a,
  massaEspaguete: 0xf2d68a,
  molhoDeTomate: 0xc8392b,
  almondega: 0x7c4229,
  queijoRalado: 0xfbf4d8,
  manjericao: 0x3d8a3a,
  fororoCreme: 0xe9d0a2,
  fororoTostado: 0xae7a3e,
  canela: 0x8a5229,
  arrozBranco: 0xfbf8ee,
  feijaoPreto: 0x30242a,
  feijaoBrilho: 0x5a4549,
  carneMechada: 0x9a4e30,
  carneMechadaLuz: 0xbb683f,
  tajada: 0xeaa53c,
  tajadaTostada: 0xb5651f,
  tresLechesMassa: 0xf6e3b2,
  tresLechesChantilly: 0xfffaf0,
  tresLechesLeite: 0xf8efd9,
  morangoFruta: 0xd8323f,
  morangoMiolo: 0xf7c1bb,
  morangoFolha: 0x4f9a3a,
  loucaCreme: 0xf6efe2,
  loucaFaixa: 0xb995e6,
  canecaDoFororo: 0xf2e7d4,
  canecaDoFororoFaixa: 0x2a56a8,
  azulejoDaCantina: 0xfbf6ea,
  azulejoDaCantinaRejunte: 0xd9d2c4,
  azulejoDaCantinaDesenho: 0x2a56a8,
  azulejoDaCantinaMiolo: 0xf6c431,

  // A COZINHA DA TIA LIZ por dentro: o fogão de esmalte creme (retrô, de
  // casa), as trempes escuras e o forno aceso; a bancada de preparo com o
  // tampo de madeira e as portinhas creme de puxador azul; a tábua de corte
  // clara; a frigideira de ferro com cabo de madeira, a panelinha de
  // esmalte vermelho do fororo; o pimentão; o queijo do ralador; o óleo
  // espirrando; o vidro do polvilhador e a forminha do arroz
  fogaoDaLiz: 0xf3ead8,
  fogaoDaLizFrente: 0xe8dcc4,
  fogaoDaLizTrempe: 0x34302e,
  fogaoDaLizForno: 0xf2913c,
  bancadaDaLizTampo: 0xc98d55,
  bancadaDaLizPorta: 0xf3ece0,
  bancadaDaLizPuxador: 0x2a56a8,
  tabuaDeCorte: 0xdcb072,
  frigideiraDeFerro: 0x35302d,
  panelinhaDeEsmalte: 0xc9473c,
  pimentaoVermelho: 0xd8382f,
  pimentaoMiolo: 0xf2cfa4,
  queijoEmBloco: 0xf6dc86,
  oleoQuente: 0xf7d870,
  vidroDoPolvilhador: 0xe7e9e2,
  forminhaDoArroz: 0xb995e6,

  // OS LANCHES DA MÁQUINA da escola: o pacote de biscoito, o chocolatinho, o
  // suco de caixinha e o salgadinho — cada um com a cor de embalagem que se
  // reconhece de longe no corredor
  lancheBiscoito: 0xe9b949,
  lancheBiscoitoFaixa: 0xb5552f,
  lancheBiscoitoMassa: 0xd9a05b,
  lancheChocolate: 0xd9483f,
  lancheChocolateMassa: 0x5a3322,
  lancheChocolatePapel: 0xd7dce0,
  lancheSuco: 0x6fbf5a,
  lancheSucoFruta: 0xf29a3a,
  lancheCanudo: 0xf7f7f4,
  lancheSalgadinho: 0x4677c9,
  lancheSalgadinhoFaixa: 0xf2c14a,

  // O LABORATÓRIO — o mundo dentro do computador do Ari. Um chão de tela
  // desligada, azul-marinho, e o NEON por cima: é a única parte do jogo com
  // cor acima de 1 (ver `neon()` em `core/shaders.ts`), que o brilho da tela
  // faz vazar
  labCeu: 0x0b1030,
  // a luz da noite do laboratório: o céu azulado e o luar
  labLuzAmbiente: 0x7d8de0,
  labLuar: 0xc4ceff,
  labChao: 0x1b2347,
  labChaoBorda: 0x10173a,
  labPedestal: 0x2a3566,
  labPedestalClaro: 0x3c4b88,
  labMetal: 0x8d9bc7,
  labBranco: 0xe9eefc,
  labCiano: 0x3fe0ff,
  labRosa: 0xff5fb3,
  labAmarelo: 0xffd84f,
  labVerde: 0x52f2a0,
  labRoxo: 0xa77bff,
  labLaranja: 0xff9a4d,
  labVermelho: 0xff5a5a,
  labAzul: 0x4f7bff,
  // a grama de vento: verde de tela, mais escura na raiz
  labGrama: 0x45d68a,
  labGramaRaiz: 0x1f7d55,
  // o lago de pixels
  labAguaFundo: 0x0c3f74,
  labAguaRaso: 0x1c9bd6,
  labAguaBrilho: 0xc9f7ff,
  labHolograma: 0x6ff5ff,
  // o sistema solar: o sol, o planeta Ari (cobre, como o cabelo), o planeta
  // Renan (escuro, como o moletom) e a lua Pelusa (branca e cinza)
  labSol: 0xffc24a,
  labPlanetaAri: 0xc8743f,
  labPlanetaRenan: 0x3d3a52,
  labLuaPelusa: 0xdfe3ea,
  // o robozinho e a cobrinha da estação de animação
  labRobo: 0xdfe6f5,
  labRoboTela: 0x101a36,
  labCobra: 0x63d672,
  labCobraBarriga: 0xf1e28c,

  // ---------------------------------------------- a clareira atrás do lago
  // a barraca iglu (escolha do Renan: laranja e cinza, a clássica de camping)
  barracaLaranja: 0xf07a2e,
  barracaCinza: 0x6f747a,
  barracaInterna: 0xeee4cf,
  barracaChao: 0x4b5157,
  barracaVareta: 0xc7ccd1,
  barracaClip: 0x2b2d30,
  barracaCorda: 0xffd23f,
  barracaTela: 0x3a3f45,
  barracaZiper: 0x34373b,
  // os colchões infláveis e os sacos de dormir (um de cada, para cada um)
  colchaoAzul: 0x3d8fb3,
  colchaoMostarda: 0xe2a93b,
  sacoVinho: 0xb5363f,
  sacoMarinho: 0x2f4d7a,
  sacoForro: 0xf2e6c4,
  travesseiroCamping: 0xe9edf0,
  // a lanterna de LED e o varal de luzinhas (acendem à noite)
  lanternaCorpo: 0x2f6b4f,
  lanternaGlobo: 0xfff4d6,
  luzinha: 0xfff0b8,
  luzinhaFio: 0x2d2a26,
  // o fogareiro de montanha, a panelinha e as canecas esmaltadas
  cartuchoAzul: 0x2a6fd1,
  cartuchoRotulo: 0xf3ead7,
  fogareiroMetal: 0xb9bec4,
  fogareiroLatao: 0xc9a14a,
  panelaAluminio: 0xc9cdd2,
  canecaEsmalte: 0xf7f4ee,
  canecaBorda: 0x2c4f86,
  mesinhaAluminio: 0xb7bcc2,
  // a canga listrada, as mochilas cargueiras e o tronco caído
  cangaCoral: 0xf08a6e,
  cangaTurquesa: 0x47b5b0,
  cangaCreme: 0xf6ead2,
  mochilaMusgo: 0x5f7a3a,
  mochilaVinho: 0x8e2f3c,
  mochilaAlca: 0x2e3033,
  troncoCasca: 0x6e4a2d,
  troncoMiolo: 0xd9b07a,
  cogumelo: 0xd9583f,
  musgo: 0x6d9b3a,
  samambaia: 0x4d9442,
  folhaSeca: 0xc98a3e,
  trilhaDeTerra: 0xb08857,
  /*
   * A NOITE NA CLAREIRA (etapa B do acampamento): os céus de cada momento
   * (o alto e o horizonte — o horizonte é também a névoa, para o fundo do
   * parque sumir na mesma cor), a luz ambiente e a do sol/lua de cada um, e
   * as luzes acesas. O dia é o `ambient` do próprio Villa Lobos.
   */
  ceuDouradoAlto: 0x9cc6ea,
  ceuDouradoBaixo: 0xf8d39c,
  luzDourada: 0xffdcb4,
  solDourado: 0xffc27a,
  ceuPorDoSolAlto: 0x7b8fcb,
  ceuPorDoSolBaixo: 0xf59a6e,
  luzPorDoSol: 0xf2b39b,
  solPorDoSol: 0xff8c5a,
  ceuCrepusculoAlto: 0x2f3d78,
  ceuCrepusculoBaixo: 0x9a6f9e,
  luzCrepusculo: 0x8279b9,
  solCrepusculo: 0xb48ad6,
  ceuNoiteAlto: 0x0e1634,
  ceuNoiteBaixo: 0x26355e,
  luzDaNoite: 0x6273b6,
  luar: 0xbfcbff,
  ceuAuroraAlto: 0x6479bd,
  ceuAuroraBaixo: 0xf7b48f,
  luzDaAurora: 0xe3bcc6,
  solNascente: 0xffb47c,
  ceuManhaAlto: 0x8fc3ec,
  ceuManhaBaixo: 0xfbe0c2,
  luzDaManha: 0xf3e2d6,
  solDaManha: 0xffd9a0,
  estrela: 0xfff6dc,
  /** a constelação de coração: as estrelas um tico rosadas e o risco fininho que as liga */
  estrelaDoCoracao: 0xffe6ee,
  linhaDaConstelacao: 0xb9c8ff,
  estrelaCadente: 0xfff8e6,
  lua: 0xfff3cf,
  solDoCeu: 0xfff0b0,
  // os arbustos floridos da beira da clareira (no lugar das duas árvores que
  // tapavam o sol nascendo atrás do lago, pedido do Renan)
  florDoArbusto: 0xffa6c9,
  florDoArbustoBranca: 0xfff4f6,
  florDoArbustoLilas: 0xcfa8f0,
  vagaLume: 0xd8ff6a,
  vagaLumeBrilho: 0xb8f04a,
  // acesas: o globo da lanterna, as lâmpadas do varal e o quente que vaza delas
  lanternaAcesa: 0xfff1c4,
  luzDaLanterna: 0xffd59a,
  luzinhaAcesa: 0xffe7a0,
  luzDoVaral: 0xffcf7a,
  /*
   * A COZINHA DO FOGAREIRO (etapa D do acampamento): a chama de gás (azul
   * fundo na base, a ponta quase branca), a faísca do acendedor, a coroa do
   * queimador em brasa, os líquidos da panelinha, a fumaça de cheiro e o que
   * mora no caixote de feira — o café, o chocolate, o miojo e as mini arepas
   * (pedido do Renan para o café da manhã).
   */
  chamaBase: 0x1f45e0,
  chamaMeio: 0x4f8fff,
  chamaPonta: 0x9cc8ff,
  faiscaDoFogareiro: 0xe8f4ff,
  coroaEmBrasa: 0xff7a3a,
  aguaDaPanela: 0xcfe6ef,
  leiteQuente: 0xfbf6ec,
  cafeCoado: 0x4a2a17,
  chocolateQuente: 0x7a4528,
  caldoDeMiojo: 0xeeb24a,
  macarraoInstantaneo: 0xf3d28a,
  temperoDeMiojo: 0xe8722c,
  vaporDoFogareiro: 0xfaf8f4,
  fumacinha: 0xd9d6d0,
  budareFerro: 0x3b3a3c,
  caboDeMadeira: 0x9a6a3c,
  arepaCrua: 0xf1dfaa,
  arepaDourada: 0xd9a14a,
  arepaMarca: 0x8a5a28,
  manteiga: 0xf7d96b,
  queijoBranco: 0xfdf6e2,
  caixoteMadeira: 0xd9b07a,
  caixoteEscuro: 0xa77c4c,
  pacoteDeCafe: 0xb73a2e,
  pacoteDeCafeFaixa: 0xf2c14e,
  lataDeChocolate: 0x6b3b22,
  lataDeChocolateRotulo: 0xf5e6c8,
  pacoteDeMiojo: 0xf0a23a,
  pacoteDeMiojoFaixa: 0xd8452f,
  potinhoPlastico: 0xe9f1f2,
  potinhoTampa: 0x7cc4b8,
  panoDoCoador: 0xf7f0de,
  coadorArame: 0x9aa0a6,
  marshmallow: 0xfff6f4,
  marshmallowRosa: 0xffc9d6,
  pratoEsmaltado: 0xf4f1ea,
  talher: 0xc4c9ce,
  /*
   * O RADINHO DE PILHA (a música da dança lenta, na clareira de noite): o
   * corpo verde-menta, o painel creme, o cromado, a grade do alto-falante, a
   * alça de couro, o mostrador que acende âmbar, a agulha vermelha, o
   * ledzinho e as notinhas que saem dele.
   */
  radinhoCorpo: 0x86cbb8,
  radinhoCorpoEscuro: 0x5fa894,
  radinhoPainel: 0xf3e6c8,
  radinhoCromo: 0xd3d8de,
  radinhoGrade: 0x5d5a57,
  radinhoAlca: 0x8a5636,
  radinhoBotao: 0xf6efe0,
  radinhoMostrador: 0xf6e7b4,
  radinhoMostradorAceso: 0xffc96b,
  radinhoAgulha: 0xd8443a,
  radinhoLedApagado: 0x6b3434,
  radinhoLedAceso: 0xff6a5c,
  radinhoPe: 0x3c3a3e,
  notaRosa: 0xff9ec4,
  notaAmarela: 0xffe08a,
  notaLilas: 0xc9a8ff,
  notaMenta: 0x9fe8cf,
  /*
   * O POTE DE VAGA-LUMES (a clareira de noite): o vidro de conserva meio
   * esverdeado, a tampa de lata furadinha, a alça de arame, o barbante e a
   * etiqueta de papel.
   */
  vidroDoPote: 0xd9f2ea,
  tampaDoPote: 0xc8a052,
  tampaDoPoteEscura: 0x8a6a2c,
  arameDoPote: 0xa7adb3,
  barbante: 0xd8bf8a,
  etiquetaDoPote: 0xfbf1d8,

  /*
   * O LAGO DO VILLA LOBOS, de cara nova (`world/lagoDoParque.ts` e a
   * `AguaDoLago` de `core/shaders.ts`).
   *
   * A água em quatro degraus, do raso turquesa (lago de parque puxa para o
   * verde na beira) ao azul fundo do meio — o `water` de sempre é o degrau do
   * meio. A crista e a espuma são quase brancas, e a sombra do peixe é um azul
   * fundo, nunca preto: debaixo d'água tudo fica da cor da água.
   */
  aguaRasa: 0x7fd3cf,
  aguaFunda: 0x3a9ccb,
  aguaMaisFunda: 0x2f84b8,
  cristaDaAgua: 0xd8f4f6,
  espumaDoLago: 0xf4fbfb,
  areiaMolhada: 0xc9b07c,
  sombraDePeixe: 0x255f86,
  moedaNoFundo: 0xe8c25a,
  // os seixos da beira, quatro cinzas de pedra de rio
  seixoClaro: 0xcfc6b5,
  seixoMeio: 0xb2ab9f,
  seixoEscuro: 0x948e85,
  seixoVerde: 0x8f9a86,
  // o trapiche (o deque que entra no lago): tábua de madeira tratada que já tomou sol e chuva (puxa para o
  // cinza), a viga e as estacas mais escuras, a corda e a boia salva-vidas
  trapicheTabua: 0xb88d5f,
  trapicheTabuaClara: 0xc9a172,
  trapicheTabuaVelha: 0xa58566,
  trapicheViga: 0x7f5b3a,
  trapicheEstaca: 0x6b4c33,
  cordaDoTrapiche: 0xd6c193,
  boiaSalvaVidas: 0xff6a3d,
  boiaSalvaVidasFaixa: 0xf7f3ea,
  placaDoLago: 0xfbf6ea,
  placaDoLagoTinta: 0xd84a3a,
  // a ninféia: folha em dois verdes, flor rosa e branca, o miolo amarelo e o botão
  ninfeiaFolha: 0x5fb257,
  ninfeiaFolhaEscura: 0x47984a,
  ninfeiaRosa: 0xf7a8c9,
  ninfeiaBranca: 0xfff7f9,
  ninfeiaMiolo: 0xffd24a,
  ninfeiaBotao: 0xe892b9,
  // o taboal: três verdes de folha e a espiga marrom da taboa
  juncoClaro: 0x8cc65a,
  juncoMeio: 0x5fa648,
  juncoEscuro: 0x3f8a3c,
  espigaDaTaboa: 0x7a5532,
  // os patinhos amarelos atrás da mãe
  patinho: 0xffe07a,
  patinhoSombra: 0xf2c24e,
  // a garça-branca: pena branca, bico amarelo, perna escura (grafite, não
  // preto: preto puro some no toon) e o olho amarelo
  garcaPena: 0xfbfbf6,
  garcaPenaSombra: 0xe2e6e1,
  garcaBico: 0xf4c430,
  garcaPerna: 0x3a3833,
  garcaOlho: 0xf2d43a,
  // o tigre-d'água: casco verde-oliva com a listra amarela, a pele e as
  // listras laranja da cabeça; o tronco, com a casca, o miolo e o musgo
  tigreDaguaCasco: 0x56703c,
  tigreDaguaCascoEscuro: 0x3f5530,
  tigreDaguaListra: 0xe0c65a,
  tigreDaguaPele: 0x5e7040,
  tigreDaguaRisco: 0xf0a640,
  troncoDoLago: 0x6b4f37,
  troncoDoLagoMiolo: 0xc49b6b,
  musgoDoTronco: 0x6f9a48,
  // a libélula: o corpo azul ou vermelho, a asa de vidro
  libelulaAzul: 0x3cb6e8,
  libelulaVermelha: 0xe8553c,
  asaDeLibelula: 0xe6f6ff,
  // o peixe que pula: barriga prateada, dorso escuro
  peixePrata: 0xc2ccd1,
  peixeDorso: 0x627888,

  // ui / afeto
  heart: 0xff6b8b,
  gold: 0xffc94d,
  frisbee: 0xff7a59,
  morango: 0xff8fa8,
  maracuja: 0xffc94d,
  chocolate: 0x7a4a2b,
  laranja: 0xff9b3d,
  limao: 0xc7de52,
  pessego: 0xffb066,
  // ---- a loja de patins do Villa Lobos (world/lojaDePatins.ts): pista de
  // patinação dos anos 80 — água-marinha, creme, coral e o amarelo do letreiro
  // as árvores (world/arvores.ts): a copa vai do fundo ao claro de baixo para
  // cima, e cada espécie tem o seu par
  copaFundo: 0x3d8a3f,
  copaClara: 0x8fd468,
  floridaFunda: 0xd9668f,
  floridaClara: 0xffc4d8,
  petala: 0xfff0f4,
  pinheiroFundo: 0x2b5e36,
  pinheiroClaro: 0x5f9e55,
  troncoEscuro: 0x6b4a2e,
  palmeiraTronco: 0xb39468,
  palmeiraTroncoEscuro: 0x8c7049,
  palmeiraFolha: 0x4f9a45,
  palmeiraFolhaClara: 0x9ccc5a,
  coco: 0x7a5a32,
  // a luz da lanterna dos postes e o saco da lixeira (world/mobiliarioDoParque.ts)
  luzDoPoste: 0xffe1a6,
  lixeiraSaco: 0x2f3437,
  // o ferro fundido do banco de praça (world/bancoDePraca.ts): verde-garrafa
  bancoFerro: 0x35574a,
  // o cascalho da beira dos caminhos do parque (world/caminhos.ts)
  beiraDoCaminho: 0xcdbd98,
  lojaPatinsParede: 0x9fd8d0,
  lojaPatinsCreme: 0xfbf1de,
  lojaPatinsCoral: 0xf2766b,
  lojaPatinsAmarelo: 0xffcf5a,
  lojaPatinsTijolo: 0xc96f5e,
  lojaPatinsTeto: 0x8d9aa3,
  lojaPatinsPisoClaro: 0xf7efe2,
  lojaPatinsPisoEscuro: 0x3d4f5c,
  lojaPatinsBorracha: 0x4a4a52,

  /*
   * A COR DA FALA DE CADA PERSONAGEM (sugestão do Ari): a etiqueta do nome e o
   * pontilhado da caixa de fala ganham a cor de quem está falando. É SÓ a fala
   * — o resto da interface continua no rosa de sempre, para não virar circo.
   * Cada cor lembra o personagem; duas que aparecem juntas não podem ser
   * parecidas (as três coelhinhas, o Walter e o Gatito no Mania).
   */
  falaAri: 0xff7a9c, // o rosa do jogo, que é dele
  falaRenan: 0x474b63, // o grafite do moletom
  falaMano: 0x7cc8ef, // azul claro de sorveteria (pedido do Ari)
  falaCookie: 0x9a94a3, // o cinza do elefante (pedido do Ari)
  falaGina: 0xe9b53b, // o amarelo da girafa
  falaCapy: 0xd9443a, // o vermelho de salva-vidas
  falaPato: 0xf2b632, // o amarelo de borracha do substituto do Capy
  falaNoel: 0x9cc23a, // o verde-limão do bar de sucos
  falaWalter: 0xb9773f, // o caramelo do pelo
  falaJosefina: 0x4f9a4a, // o verde da horta e do casco
  falaEstella: 0xa8416a, // o vinho da boutique
  falaJeanLuc: 0x2f4f8f, // o azul-marinho francês
  falaGatito: 0x6e5040, // o chocolate da pelúcia
  falaLuna: 0x8f86d4, // a lavanda da lua
  falaSol: 0xff9a2c, // o laranja da presilha de sol
  falaEstrella: 0x2fb3a6, // o turquesa (a estrela já é amarela como a Gina)
  falaFlynn: 0xc4562a, // a ferrugem da raposa
  falaRocco: 0x6b7280, // o cinza do lobo
  falaValentina: 0xd2337a, // o fúcsia de flamingo (mais forte que o rosa do Ari)
  falaLiz: 0x7d8a2e, // o verde-oliva da blusa dela
  falaPelusa: 0xc9b8a6, // o bege-acinzentado do pelo
  falaPietro: 0x1f63c6, // o azul do pavão
  // a turma do aeroporto (`entities/bichos/aeroporto/`, docs/VIAGEM-DOS-BEBITOS.md)
  falaAquino: 0x3a5484, // o azul do terno
  falaNemesio: 0xe9762c, // o laranja das escamas
  falaToco: 0xd98f1e, // o capacete de obra
  falaTora: 0xc9544a, // o lenço xadrez
  falaDoutor: 0xb04ab8, falaAquininho: 0x4d6fd0, falaSenhorGraveto: 0x6a5a86, falaPatos: 0x8a86b8, // (a Villa Koisa: as mesmas vozes, do avesso)
  falaGravetinho: 0x5f9e3a, // a folha de vela do barquinho
  falaTiao: 0xa9682f, // o couro do chapéu de vaqueiro
  falaAgatha: 0x6d7a4f, // o tweed da capa de detetive
  falaFilo: 0xb5524a, // o xadrez do avental
  falaCochilo: 0x7b93b8, // o azul do gorro de dormir
  falaTelefonista: 0x3d8f8a, // o verde-água do fone
  falaDesconhecida: 0x3b4052, // a voz do número proibido: chumbo, sem cor de ninguém
  luzDeBaile: 0xe7a9b8, // o saguão na dança do 1508
  linhaFriaCeu: 0x3c4869, // o saguão quando a voz desconhecida atende
  linhaFriaSol: 0xa9bce6,
  linhaFriaSombra: 0x6b7ba6,
  falaPreguica: 0x9a82c4, // o lilás do xale
  falaBento: 0x4f8a5a, // o verde do colete dele
  falaBeto: 0xf08a3e, // o laranja da camiseta dele
  falaRamon: 0x3f9a4c, // o verde do papagaio
  falaAmalia: 0x1f6f9a, // o azul do uniforme de bordo
  falaThemba: 0x3d4a78, // o azul-noite do quepe
  falaClotilde: 0xc9433c, // o vermelho da crista
  falaPibble: 0xe58a93, // o rosa da barriga

  /*
   * AS TINTAS DO ATELIÊ DE TINGIMENTO (mezanino da boutique da Estella): a
   * cartela que pinta a cor principal ou o detalhe de uma roupa. Família por
   * família, do claro para o escuro. Nada de preto nem de branco puros: preto
   * chapado come o degradê do toon (a peça vira um buraco), e branco puro
   * estoura no sol. A lista com os nomes da tela mora em `world/tintas.ts`.
   */
  // Vermelhos e corais
  tintaVermelhoCereja: 0xd93a4a,
  tintaTomate: 0xe8533c,
  tintaCoral: 0xff7f6a,
  tintaSalmao: 0xf6a08c,
  tintaTerracota: 0xc0603f,
  tintaFramboesa: 0xc23468,
  tintaVinho: 0x8e2a45,
  tintaBordo: 0x6e2238,
  // Rosas
  tintaRosaChiclete: 0xff6fa5,
  tintaRosaBebe: 0xf7c1d1,
  tintaRose: 0xeab0a6,
  tintaRosaAntigo: 0xd48f9c,
  tintaPessego: 0xffc4a3,
  tintaPink: 0xf0458e,
  tintaFucsia: 0xc72a8a,
  tintaMagenta: 0xa62a72,
  // Laranjas e amarelos
  tintaLaranja: 0xf28a2e,
  tintaTangerina: 0xffa15a,
  tintaDamasco: 0xf8bc72,
  tintaAmareloSol: 0xf7cf3c,
  tintaManteiga: 0xf8e3a0,
  tintaLimao: 0xe6e35e,
  tintaMostarda: 0xd5a12a,
  tintaOcre: 0xb5822f,
  // Verdes
  tintaMenta: 0xa9e0c2,
  tintaPistache: 0xbad68a,
  tintaVerdeFolha: 0x5ea84a,
  tintaVerdeBandeira: 0x2f8a52,
  tintaVerdeAgua: 0x7fd3c3,
  tintaOliva: 0x828c3c,
  tintaMusgo: 0x5b6e3a,
  tintaVerdeGarrafa: 0x24533f,
  // Azuis
  tintaAzulBebe: 0xbcdcf5,
  tintaAzulCeu: 0x8cc8f0,
  tintaCeleste: 0x5fa8e0,
  tintaTurquesa: 0x2fb8b0,
  tintaJeans: 0x4a6d96,
  tintaAzulRoyal: 0x3260c4,
  tintaPetroleo: 0x2a6670,
  tintaAzulMarinho: 0x24345e,
  // Roxos
  tintaLavanda: 0xc6b4ea,
  tintaOrquidea: 0xd59ad6,
  tintaLilas: 0xb48fd6,
  tintaMalva: 0xa8869e,
  tintaVioleta: 0x7e55c2,
  tintaAmeixa: 0x7a3e62,
  tintaUva: 0x5b2f7a,
  tintaIndigo: 0x3e3a8c,
  // Neutros e terrosos
  tintaBrancoGelo: 0xf3f0ea,
  tintaCreme: 0xf1e6cf,
  tintaAreia: 0xd9c6a3,
  tintaBege: 0xc8ad8a,
  tintaCaramelo: 0xb07a46,
  tintaChocolate: 0x6b4632,
  tintaCinzaClaro: 0xc3c4c8,
  tintaGrafite: 0x4a4c55,
  tintaQuasePreto: 0x2b2a33,
  // o balcão de tingimento (o mobiliário do ateliê, no mezanino da boutique)
  atelieCobre: 0xc8804f, // a tina de cobre
  atelieCobreEscuro: 0x9a5a34,
  atelieCeramica: 0xf4ede2, // a caneca dos pincéis, a etiqueta dos potes
  atelieGaveta: 0xf6efe4, // a frente das gavetas de pigmento
  atelieCerda: 0x3b2d25, // as cerdas e a tinta escura do caderno
  atelieZinco: 0xb6bec6, // o balde
  atelieTampo: 0xdcb98c, // o tampo de carvalho, antes das manchas de tinta
  atelieCordao: 0xe9ddc6, // o cordão das bandeirolas

  // ======================================== O ESPECIAL DE HALLOWEEN
  // (`docs/HALLOWEEN.md`) — laranja de abóbora, roxo de noite, o creme do
  // papel. Só o evento usa; fora dele, nada disto aparece.
  /** o envelope da carta da Estella: papel laranja-abóbora */
  cartaDeHalloween: 0xf0913f,
  /** a borda e o forro do envelope, creme */
  cartaDeHalloweenForro: 0xfbe2bc,
  /** o lacre de cera roxo, com o morceguinho */
  lacreDeMorcego: 0x6a2f8c,
  /** o morceguinho em relevo no lacre, um tom mais fundo */
  lacreDeMorcegoRelevo: 0x4a1d66,
  /** o balde de pipoca do filme: as listras vermelhas e as brancas */
  baldeDePipocaVermelho: 0xd9433f,
  baldeDePipocaBranco: 0xfff6e6,
  /** a pipoca: estourada clarinha, e a com manteiga */
  pipocaClara: 0xfff1cf,
  pipocaManteiga: 0xf6d26a,
  /** a luz azulada da TV no chão da sala, com o filme passando */
  luzDaTv: 0x8fa6ff,

  // --------------------------------------------- Halloween: o parque enfeitado
  /** a abóbora de Halloween: o laranja de sempre, um mais fundo e um mais claro */
  abobora: 0xf08a24,
  aboboraFunda: 0xd96a12,
  aboboraClara: 0xf7a948,
  /** a abóbora branca (fantasma), para variar a pilha */
  aboboraCreme: 0xf3e6c8,
  /** o cabinho, verde-musgo puxando pro marrom */
  aboboraCabinho: 0x6d7a3a,
  aboboraFolha: 0x5f8f3c,
  /** a polpa que aparece na beira do corte (a parede da abóbora) */
  aboboraPolpa: 0xffd27a,
  /** o fundo do corte, apagado: o escuro de dentro da abóbora */
  aboboraOco: 0x4a2414,
  /** a cara ACESA: o miolo da vela (o furo) e a beira da polpa iluminada por dentro */
  aboboraVela: 0xffc25a,
  aboboraPolpaAcesa: 0xffe6a8,
  /** o papel dos recortes (a beira clara do morceguinho, da abóbora e do fantasma) */
  papelDeRecorte: 0xfff4de,
  /** o morceguinho de papel: um roxo quase preto, que ainda mostra volume */
  morcegoDePapel: 0x3d2b4f,
  /** o fantasminha de pano e o de papel */
  fantasmaDePano: 0xf7f2e8,
  /** o olho do fantasminha e da aranhinha */
  olhoDeBoneco: 0x231b26,
  /** a bochecha rosada dos bonecos do Halloween */
  bochechaDeBoneco: 0xf2a3ad,
  /** as lanternas de papel sanfonadas */
  lanternaLaranja: 0xf39a3c,
  lanternaRoxa: 0x9461bf,
  /** o aro e a alça de arame das lanternas */
  aramePreto: 0x2f2a33,
  /** a lã das teias */
  laDaTeia: 0xf4efe6,
  /** o pompom da aranhinha de feltro */
  aranhaDeFeltro: 0x33283d,
  /** o fardo de feno: a palha e a sombra dela */
  feno: 0xe4c264,
  fenoEscuro: 0xb98f3a,
  /** o espantalho de boas-vindas: o saco de juta, o xadrez da camisa, o remendo e a palha do chapéu */
  sacoDeJuta: 0xd9bb8c,
  xadrezDoEspantalho: 0xd0583e,
  remendoDoEspantalho: 0x6f8fc4,
  chapeuDePalha: 0xe8c86e,
  /** o balão preto do arco (um roxo bem escuro, para mostrar volume) */
  balaoEscuro: 0x3e2f52,
  /** a lápide de isopor, o musgo de feltro e o montinho de terra */
  lapideDeIsopor: 0xbcb7c9,
  musgoDeFeltro: 0x7fae5a,
  terraDaCova: 0x7a5a3c,
  /** o caldeirão de ferro (um roxo-carvão) */
  caldeirao: 0x2e2a36,
  /** o chapéu de bruxa, a fita e a fivela */
  chapeuDeBruxa: 0x3d2c58,
  fitaDoChapeu: 0xf08a24,
  fivelaDourada: 0xe8c25a,
  /** a plaquinha de recado: o papel e a tinta de caneta */
  papelDoRecado: 0xfff8e6,
  tintaDoRecado: 0x2b3550,
  /** o laço roxo da guirlanda */
  lacoDaGuirlanda: 0x7d4fa8,
  /** o Nessie de boia: o vinil verde, a barriga clara, as pintas e a válvula amarela */
  nessieVinil: 0x63c26c,
  nessieBarriga: 0xd9ec8c,
  nessiePinta: 0x3e9a57,
  nessieValvula: 0xf2cf48,
  /**
   * AS CORES DO HALLOWEEN nos lugares do parque (a camada de repintura,
   * `world/halloween/repintar.ts`): o roxo e o laranja que entram no lugar do
   * rosa da sorveteria, do coral da loja de patins e do vermelho da roda
   */
  halloweenRoxo: 0x8a55c4,
  halloweenRoxoEscuro: 0x5e3590,
  halloweenLilas: 0xb48ee0,
  halloweenLaranja: 0xf2913a,
  halloweenLaranjaClaro: 0xffb867,
  /** o verde de poção (o amarelo da loja de patins vira ele) */
  verdePocao: 0x9bd04e,
  /** a cobertura do telhado da sorveteria: calda de abóbora no lugar da neve */
  caldaDeAbobora: 0xffa94d,
  caldaDeAboboraSombra: 0xe0832a,
  /** a luz dos postes no Halloween: laranja de vela */
  luzDeAbobora: 0xffa64d,
  /** as luzinhas da festa (o varal de lampadinhas da praça e da boutique) */
  luzinhaLaranja: 0xffa94a,
  luzinhaRoxa: 0xc08cff,
  luzinhaCreme: 0xfff0c2,
  /** os morcegos que voam em volta da roda: o corpo e a asa (roxo quase preto) */
  morcegoVoando: 0x2f2440,
  morcegoAsa: 0x3f3058,
  /**
   * AS FANTASIAS DO PARQUE na festa (§3): o Jean-Luc de Fantasma da Ópera (a
   * máscara de porcelana, a capa de ópera preta com forro vinho, a cartolinha
   * e a rosa no bico), os patos de diabinho (os chifrinhos, a tiara e a
   * capinha) e o laço na tromba do Cookie
   */
  mascaraDaOpera: 0xb8b3c9,
  mascaraDaOperaSombra: 0x6e6680,
  capaDaOpera: 0x221d29,
  forroDaOpera: 0x7d1f3a,
  cartolaDaOpera: 0x1e1a23,
  rosaDaOpera: 0xd42a45,
  rosaDaOperaFunda: 0x9e1830,
  folhaDaRosa: 0x3f7d43,
  chifreDeDiabinho: 0xe23a44,
  tiaraDeDiabinho: 0x2c2433,
  capinhaDeDiabinho: 0xd8343f,
  lacoDoCookie: 0xf2913a,
  lacoDoCookieFundo: 0xcf6f1c,
  /**
   * AS FANTASIAS DO CLUBE na festa (§3): a Gina noiva do Frankenstein (o
   * cabelo alto com as mechas de raio, os parafusos, a cicatriz, o véu e o
   * babado), o Capy tubarão (o capuz de pelúcia, a barriga clara, os
   * dentinhos de feltro e a barbatana), o Noel cientista (o jaleco, os óculos
   * de proteção, o algodão da crista e os tubos de ensaio), a Josefina
   * dragãozinho (o feltro verde, os espinhos dourados, os chifrinhos e a
   * fumaça de chá) e o Walter múmia (as ataduras e os doces na bandeja)
   */
  noivaCabelo: 0x2b2431,
  /** a pele de Frankenstein da Gina: o pelo, as manchas e o claro de girafa em verde */
  frankPele: 0x9ccc7c,
  frankMancha: 0x4e7d4c,
  frankClaro: 0xd3e9b8,
  frankOlheira: 0x5c4a70,
  frankParafuso: 0xd2d6e0,
  noivaMecha: 0xf4f1f6,
  noivaParafuso: 0x9a97a6,
  noivaParafusoEscuro: 0x6d6a7a,
  noivaCicatriz: 0x5b3b46,
  noivaVeu: 0xfdfbff,
  noivaRenda: 0xfbf7f1,
  tubaraoPelucia: 0x7f97b4,
  tubaraoPeluciaFunda: 0x5f7896,
  tubaraoBarriga: 0xf1f4f7,
  tubaraoDente: 0xfffdf8,
  jalecoBranco: 0xf6f7f4,
  jalecoForro: 0xd8dcd6,
  oculosDeProtecao: 0x5c7d6e,
  lenteDeProtecao: 0xbfe6dc,
  algodaoDaCrista: 0xfbfaf6,
  vidroDeEnsaio: 0xe5f3f2,
  dragaoFeltro: 0x6cbf8b,
  dragaoFeltroFundo: 0x4f9c6d,
  dragaoEspinho: 0xf2b84b,
  dragaoChifre: 0xfbe9c6,
  dragaoAsa: 0x8fd3a5,
  fumacaDeCha: 0xf4f1ee,
  atadura: 0xf2ead6,
  ataduraSombra: 0xd9cdb2,
  docePirulito: 0xff7aa8,
  /**
   * AS FANTASIAS DA ESCOLA na festa (§3): o Flynn lobisomem (o pelo cinza, as
   * garras e a orelha de lobo), a Luna coruja (as penas, os olhões de feltro,
   * o bico e a lua dourada), a Sol catrina (as cores das flores e o traço da
   * pintura) e a Estrella fadinha (o tule azul-noite, as asas e as estrelas)
   */
  lobisomemPelo: 0x8d8a96,
  lobisomemPeloClaro: 0xbab6c4,
  lobisomemGarra: 0xf3ead6,
  lobisomemOrelhaDentro: 0xdba6b6,
  corujaPena: 0x8a6a52,
  corujaPenaClara: 0xc9a27e,
  corujaPenaFunda: 0x5f4636,
  corujaOlhoAro: 0xf6edd9,
  corujaIris: 0xf2b23a,
  corujaBico: 0xe8962f,
  luaDourada: 0xf4d66b,
  catrinaRosa: 0xf2679a,
  catrinaLaranja: 0xf59a3c,
  catrinaAmarelo: 0xf6d24a,
  catrinaVerde: 0x58b87a,
  catrinaRoxo: 0x8b5cc8,
  catrinaTraco: 0x2e2433,
  catrinaFolha: 0x4e9a5a,
  fadaTule: 0x2f3f86,
  fadaEstrela: 0xffe27a,
  fadaAsa: 0xd8edff,
  fadaBrilho: 0xbfe3ff,
  /**
   * O CARRINHO DE POÇÕES do Noel na festa: a madeira pintada de roxo (a
   * tábua e a fresta), o friso laranja, a roda de madeira com o aro de ferro,
   * o toldo listrado, a placa de lousa, o papel das etiquetas e as cores das
   * poções; e o canteiro de abóboras da Josefina e a bacia de maçãs do Capy
   */
  carrinhoMadeira: 0x6a4685,
  carrinhoMadeiraFunda: 0x45295a,
  carrinhoFriso: 0xf2913a,
  carrinhoRoda: 0x8a6440,
  carrinhoFerro: 0x2f2a33,
  placaDeLousa: 0x2b2f2c,
  giz: 0xf6f1e4,
  etiquetaDePocao: 0xf7eccd,
  pocaoVerde: 0x8be04e,
  pocaoRoxa: 0xb47cff,
  pocaoRosa: 0xff6fb1,
  pocaoAzul: 0x62d0ff,
  pocaoLaranja: 0xffa94a,
  ervaSeca: 0x9a8a4f,
  terraDoCanteiro: 0x5a3e2b,
  madeiraDoCanteiro: 0x9b7046,
  folhaDeAbobora: 0x4f8f3e,
  aguaDaBacia: 0x8fd0e8,
  macaVermelha: 0xd8323d,
  toalhaDoCapy: 0xf2f0e8,
  /**
   * A BARRAQUINHA DE CACHORRO-QUENTE do Walter na festa: o vermelho de
   * barraca de rua (o mesmo vermelho de toalha do Mania, um tico mais vivo) e
   * o creme do friso, a lona listrada, o pão, a salsicha, os molhos e os
   * complementos de cachorro-quente completo, a massa da salsicha-múmia e o
   * ossinho do pote
   */
  barracaVermelho: 0xd23a3f,
  barracaVermelhoFundo: 0x8f2229,
  barracaCreme: 0xfbecd0,
  barracaMostarda: 0xf1b43a,
  paoDeCachorro: 0xe7aa62,
  paoDourado: 0xc47a3a,
  salsicha: 0xbd4f37,
  salsichaTostada: 0x86331f,
  molhoMostarda: 0xf6c62e,
  molhoKetchup: 0xd8232c,
  molhoMaionese: 0xfaf4e2,
  batataPalha: 0xf2cd5e,
  milhoVerde: 0xf7d84c,
  ervilha: 0x86ba4c,
  vinagrete: 0xd6493d,
  pureDeBatata: 0xf6e6b8,
  massaDeMumia: 0xf3e0b8,
  ossinho: 0xf2e5c6,
  chapaQuente: 0x3a3634,
  vimeDaCesta: 0xc89355,
  /** a noite da festa: o luar do lado da câmera, um tico lilás */
  luarDaFesta: 0xc4c8ff,
  /**
   * A BOUTIQUE NO HALLOWEEN (a luz de dentro, pelo `g.luzDoCeu`): o fundo de
   * ameixa, o ambiente lilás meio apagado e a luz principal de vela — a loja
   * de sempre é clara de propósito, a de Halloween é de abóbora acesa
   */
  boutiqueNoEscuroFundo: 0x2a1f38,
  boutiqueNoEscuroAmbiente: 0xa58fd0,
  boutiqueNoEscuroLuz: 0xffb47a,
  /** o lago de gelatina de uva */
  uvaRasa: 0xb98ae0,
  uvaMeio: 0x8f55c8,
  uvaFunda: 0x6c35a8,
  uvaMaisFunda: 0x522286,
  uvaCrista: 0xe8d2ff,
  uvaEspuma: 0xf5ebff,
  uvaPeixe: 0x3c1a63,
  /** os infláveis gigantes: o olho de gato, a língua, a lona do ventilador e a corda */
  olhoDeGato: 0xc8e04a,
  linguaInflavel: 0xf07a8e,
  ventiladorDeInflavel: 0x2b2b33,
  cordaDeInflavel: 0xe8e2d0,
  /**
   * AS FANTASIAS DA ESTELLA (`world/fantasias.ts`), o presente da etapa 3:
   * o VAMPIRO — a capa quase preta (um roxo de noite, que no toon não vira
   * buraco), o forro e a gema vermelho-vinho, o colete de cetim vinho, a
   * camisa marfim de babado, a calça e o verniz pretos e a luva branca —
   */
  vampiroCapa: 0x2a2233,
  vampiroCapaBorda: 0x3b3046,
  vampiroForro: 0xb8233f,
  vampiroForroSombra: 0x8e1830,
  vampiroColete: 0x7a1f35,
  vampiroCamisa: 0xf6efe2,
  vampiroCalca: 0x26232c,
  vampiroCetim: 0x3d3846,
  vampiroVerniz: 0x1f1c24,
  vampiroBrilho: 0x8d8798,
  vampiroLuva: 0xfbfaf6,
  vampiroPresa: 0xfffdf6,
  vampiroGema: 0xd0283f,
  /**
   * — e o MORCEGUINHO: o feltro roxo-escuro do moletom e das asinhas, a
   * barriguinha lilás, a membrana da asa um tom acima, a listra roxa da
   * calça e o creme das unhinhas e dos dentinhos
   */
  morceguinhoFeltro: 0x3f3150,
  morceguinhoFeltroClaro: 0x54436a,
  morceguinhoBarriga: 0xc9b2e6,
  morceguinhoMembrana: 0x6b5585,
  morceguinhoOrelha: 0xd9a8d6,
  morceguinhoListra: 0x8a55c4,
  morceguinhoListraEscura: 0x2c2436,
  morceguinhoUnha: 0xfff4e4,
  morceguinhoBotao: 0x18141d,
  /**
   * AS FANTASIAS DA CAÇA (`world/fantasiasDaCaca.ts`), a etapa 5b: uma
   * fantasia inteira a cada duas paradas. A ABÓBORA, que o Cookie entrega —
   * o laranja de abóbora madura com o fundo do gomo queimado, a carinha
   * marrom de bochecha rosada, o verde-musgo da camiseta, da meia-calça e da
   * botinha, e as folhas da gola em dois verdes —
   */
  fantasiaAbobora: 0xf28a26,
  fantasiaAboboraGomo: 0xc9651c,
  fantasiaAboboraClara: 0xffb45a,
  fantasiaAboboraCara: 0x3d2414,
  fantasiaAboboraBochecha: 0xf59a8c,
  fantasiaAboboraVerde: 0x4d8a3c,
  fantasiaAboboraVerdeEscuro: 0x356a2b,
  fantasiaAboboraFolha: 0x63a345,
  fantasiaAboboraFolhaClara: 0x9ccc5e,
  fantasiaAboboraCabinho: 0x6b4a2c,
  /**
   * — o PIRATA, do Jean-Luc: a listra vermelha na camisa branca, o colete
   * azul-marinho de vivo dourado, a faixa vermelha, a calça bufante de
   * camurça, a meia creme, o couro das botas e da luva, o chapéu preto com a
   * caveirinha e a pena, a espadinha de madeira e o PAPAGAIO, de arara
   * vermelha com asa amarela e azul —
   */
  pirataListra: 0xd2343d,
  pirataBranco: 0xfbf6ec,
  pirataColete: 0x24315c,
  pirataFaixa: 0xc22a38,
  pirataCalca: 0x6a4630,
  pirataMeia: 0xf1e7d2,
  pirataCouro: 0x3a2619,
  pirataCouroClaro: 0x8a5a36,
  pirataChapeu: 0x1f1c26,
  pirataPena: 0xe04b4f,
  pirataMadeira: 0xd2a568,
  pirataMadeiraEscura: 0x8f6237,
  papagaioVermelho: 0xe23b3c,
  papagaioAmarelo: 0xf6c63a,
  papagaioAzul: 0x2f7fd2,
  papagaioVerde: 0x3fae5a,
  papagaioBico: 0xf3e8cc,
  papagaioBicoEscuro: 0x3a3439,
  /**
   * — o GATO PRETO, das coelhinhas: o preto de pelúcia (um roxo bem fundo,
   * como o da capa, para não virar buraco), o babador branco, a almofadinha
   * rosa da patinha e o laço vermelho com o sininho dourado —
   */
  gatoPreto: 0x2a2730,
  gatoPretoClaro: 0x403b48,
  gatoBranco: 0xfaf6f0,
  gatoRosa: 0xf4a6b8,
  gatoLaco: 0xdf3a55,
  gatoSino: 0xf3c43a,
  /**
   * — o ESPANTALHO, da Josefina: o xadrez vermelho e mostarda da camisa, os
   * remendos (o azul e o caramelo), a calça de brim desbotado, a corda do
   * cinto, a palha, o couro gasto das botas e da luva, a bandana vermelha de
   * poá e o CORVINHO preto de bico laranja no chapéu —
   */
  espantalhoXadrez: 0xc4442f,
  espantalhoXadrezClaro: 0xe5a63c,
  espantalhoXadrezLinha: 0x3a2a22,
  espantalhoRemendo: 0x6c8fba,
  espantalhoRemendoCaramelo: 0xa47c4a,
  espantalhoCalca: 0x5f7593,
  espantalhoCorda: 0xcfae72,
  espantalhoPalha: 0xecca6c,
  espantalhoPalhaEscura: 0xc59e46,
  espantalhoChapeuDePalha: 0xd9b46a,
  espantalhoBota: 0x6c4a31,
  espantalhoBotaGasta: 0x977353,
  espantalhoLuva: 0xa98052,
  espantalhoBandana: 0xc8323a,
  corvo: 0x26232d,
  corvoBico: 0xf09a2e,
  /**
   * — e o BRUXINHO, do Noel, a última parada: o roxo da túnica e do chapéu,
   * o vivo dourado, a meia listrada de roxo e verde-limão, a botinha de bico
   * curvo, a capa anil de estrelinhas com o forro lilás, e a vassoura
   */
  bruxoRoxo: 0x5b3b8e,
  bruxoRoxoEscuro: 0x3d2865,
  bruxoDourado: 0xf2c443,
  bruxoListra: 0x9bd35c,
  bruxoBota: 0x2b2238,
  bruxoCapa: 0x2b2c5e,
  bruxoForro: 0xb79be2,
  bruxoEstrela: 0xffd650,
  bruxoCabo: 0x8b5b34,
  bruxoPalha: 0xe2b95c,
  bruxoCordao: 0xb63a4c,

  // ------------------------------- Halloween: a Casinha da Abóbora (etapa 6)
  /**
   * O PORTÃO LARANJA atrás da roda (o fim da caça): a tábua pintada de
   * laranja (e a fresta queimada entre elas), o ferro preto-roxo das
   * dobradiças, os mourões de pedra lilás, o arco de galho seco por cima e a
   * cerquinha torta roxa que fecha o mato dos dois lados
   */
  portaoLaranja: 0xec8a34,
  portaoLaranjaFundo: 0xa9521c,
  portaoLaranjaFerro: 0x2f2638,
  mouraoPedra: 0x9a90a8,
  mouraoPedraEscura: 0x6f6680,
  galhoSeco: 0x5e4636,
  galhoSecoClaro: 0x86684c,
  cerquinhaRoxa: 0x5e4876,
  cerquinhaRoxaClara: 0x7d6598,
  /** o mato do portão e da clareira: o arbusto fundo, o capim e o capim seco */
  matoEscuro: 0x2e5233,
  matoVerde: 0x41703f,
  capim: 0x6d8c45,
  capimSeco: 0xb09656,
  /**
   * A CLAREIRA DA CASINHA: o chão de grama de noite, as pedrinhas do
   * caminho, a névoa lilás rente ao chão e a fumacinha da chaminé
   */
  chaoDaClareira: 0x5f8f45,
  pedrinhaDoCaminho: 0xc2b8ad,
  pedrinhaDoCaminhoEscura: 0x948a80,
  nevoaDaClareira: 0xd9cff2,
  fumacaDaChamine: 0xd6d0e0,
  /**
   * A CASINHA TORTA grudada na abóbora gigante: a tábua roxa-acinzentada
   * (e a fresta), a telha de escama roxa-noite, a pedra da chaminé, a porta
   * de madeira escura com a aldrava de morcego, e o vidro da janela com a
   * vela acesa
   */
  casinhaMadeira: 0x76638a,
  casinhaMadeiraFresta: 0x4c3d5c,
  casinhaTelha: 0x40305e,
  casinhaTelhaClara: 0x5a4580,
  casinhaPedra: 0xa39789,
  casinhaPedraEscura: 0x7b7067,
  casinhaPorta: 0x6b412b,
  casinhaPortaEscura: 0x4a2b1d,
  casinhaJanela: 0xffcf6e,
  /**
   * A CASINHA POR DENTRO (a 6b): o fundo escuro de fora das salas, a luz de
   * vela do lado de dentro (o ambiente lilás e a luz quente), o papel de
   * parede listrado roxo e preto com as estrelinhas douradas, o lambri de
   * madeira, a moldura dourada dos quadros e o céu pintado neles
   */
  dentroFundo: 0x110d1a,
  dentroAmbiente: 0x5d4c80,
  dentroLuz: 0xffc68a,
  papelRoxo: 0x553478,
  papelRoxoEscuro: 0x2c1f42,
  papelEstrela: 0xd7ad4f,
  lambriMadeira: 0x5c3a2b,
  lambriFriso: 0x7d5240,
  molduraDourada: 0xcc9c40,
  molduraDouradaEscura: 0x8e6828,
  ceuDoQuadro: 0x2e2a58,
  luaDoQuadro: 0xf6e9b0,
  assoalhoDaCasinha: 0x8a6650,
  /** o relógio de pêndulo: a caixa de madeira escura, o mostrador creme e o latão */
  relogioMadeira: 0x5e3828,
  relogioDePenduloMostrador: 0xf3e6c8,
  relogioLatao: 0xd8aa4c,
  /**
   * A COZINHA DA BRUXA: o tijolo do fogão a lenha, o ferro da chapa, o fogo e
   * a brasa, a mesa, o livro de feitiço (a capa e o papel), o pano do
   * fantasminha de mola e a mola, o céu da janela redonda e a porta grande
   * do salão (madeira de abóbora)
   */
  fogaoTijolo: 0x934d3b,
  fogaoFerro: 0x2d2731,
  fogo: 0xff9a35,
  brasa: 0xff5e22,
  lenha: 0x7a5236,
  mesaDaBruxa: 0x6e4c37,
  livroDeFeiticoCapa: 0x5c2f4c,
  livroPapel: 0xf2e5c4,
  fantasminhaPano: 0xf7f3ff,
  fantasminhaSombra: 0xd9d2ee,
  molaDeMetal: 0xb9b5c7,
  ceuDaJanela: 0x252552,
  rolhaDePocao: 0xb48a5a,
  portaDoSalao: 0xdf7d2c,
  portaDoSalaoFundo: 0x8c4718,
  /**
   * O SALÃO DA ABÓBORA (6c): a polpa por dentro (o laranja vivo dos gomos, o
   * fundo do gomo, a polpa clara de baixo, a nervura da quina, os fiapos e as
   * sementes, e o cabinho visto de dentro), o céu de fora que se vê pelos
   * olhos e pela boca, o lustre de velas, a pista de dança, a mesa de doces
   * (a toalha, a barra, os doces) e as duas luzes do salão: o azul do escuro
   * de antes da surpresa e o quente da festa
   */
  salaoPolpa: 0xf5953a,
  salaoPolpaFunda: 0xdc7322,
  salaoPolpaClara: 0xffc879,
  salaoNervura: 0xb9581a,
  salaoFiapo: 0xffe1a3,
  salaoSemente: 0xfff4da,
  salaoCabinho: 0x7a6131,
  salaoCeuAlto: 0x151a44,
  salaoCeuBaixo: 0x3b3478,
  salaoLua: 0xfff2c4,
  salaoEstrela: 0xfff5cf,
  salaoMatoLonge: 0x0f1428,
  salaoCozinhaLonge: 0x4a2a2a,
  salaoEscuroFundo: 0x07080f,
  salaoEscuroAmbiente: 0x34407a,
  salaoEscuroLuz: 0x8090d0,
  salaoFestaFundo: 0x1a0e14,
  salaoFestaAmbiente: 0xffd2a0,
  salaoFestaLuz: 0xffb978,
  salaoLuar: 0x9fb4ff,
  lustreFerro: 0x2b2632,
  velaCera: 0xfff0d6,
  velaPingo: 0xf6e2bd,
  pistaLaranja: 0xf08a24,
  pistaRoxa: 0x3b2552,
  pistaBeira: 0xffd27a,
  toalhaDeDoces: 0x5f3a8f,
  toalhaDeDocesBarra: 0xf39a3c,
  balaRosa: 0xff8fbf,
  balaVerde: 0x7fd36a,
  balaAmarela: 0xffd451,
  balaRoxa: 0xa86bdc,
  balaLaranja: 0xff9a3c,
  balaBranca: 0xfff6ec,
  forminhaDeCupcake: 0x2f2a3a,
  forminhaDeCupcakeClara: 0xf2a24a,
  massaDeBolo: 0xe8b977,
  coberturaLaranja: 0xffa64a,
  coberturaRoxa: 0xb784e8,
  coberturaVerde: 0x9ee07a,
  macaDoAmor: 0xc81f33,
  macaDoAmorBrilho: 0xff6f7d,
  palitoDeDoce: 0xfbf3e2,
  boloDeAbobora: 0xf0902e,
  boloRecheio: 0xfff1cf,
  /**
   * AS COROAS DO CONCURSO (6d): o ouro e a sombra dele, as pedrinhas roxa e
   * laranja, a pérola das pontas, o arminho de Halloween da coroa de rei (o
   * roxo e as pintinhas), o veludo de dentro e a abóborinha da coroa de rainha
   */
  coroaOuro: 0xf2c14e,
  coroaOuroSombra: 0xc9952c,
  coroaPedraRoxa: 0x9a52e0,
  coroaPedraLaranja: 0xff8a2a,
  coroaPerola: 0xfff3e2,
  arminhoRoxo: 0x8a63c4,
  arminhoPinta: 0x2a1d3a,
  coroaVeludo: 0x6e2a86,
  coroaAboborinha: 0xf5861f,
  coroaAboborinhaCabinho: 0x5b7a2c,
  /** o palquinho do concurso: a tábua, a saia de pano e a placa */
  palquinhoTabua: 0x7a4e33,
  palquinhoSaia: 0x4a2a6e,
  palquinhoBarra: 0xf39a3c,
  plaquinhaDeVoto: 0xf5861f,
  flashDaFoto: 0xffffff,
  // as placas pintadas em canvas da estrada da escola: o branco que deixa o desenho com as cores dele
  placaPintada: 0xffffff,
  // a lambreta da Estella (a moto com sidecar e a pilha de roupas): menta pastel com creme,
  // o banco de couro caramelo, e o capacete rosa com os óculos grandes de aviador
  lambretaMenta: 0x9fd8c4,
  lambretaMentaSombra: 0x78bba6,
  lambretaCreme: 0xf6eedb,
  lambretaBanco: 0x9b5a3c,
  lambretaBorracha: 0x3a3a40,
  capaceteDaEstella: 0xf2a7b6,
  capaceteDaEstellaFaixa: 0xfff4ea,
  oculosDeAviador: 0x8a5a32,
  oculosDeAviadorLente: 0xbfe4f2,
  cordaDaPilha: 0xd8b98a,
  // a Kombi de sorvete do Mano: chocolate embaixo (com o granulado pintado), creme em cima,
  // o V creme no nariz, a neve escorrendo do teto e a geada que o ar do freezer deixa no para-brisa
  kombiChocolate: 0x6e4129,
  kombiChocolateEscuro: 0x4e2c1b,
  kombiCreme: 0xfbefdc,
  kombiVidro: 0x2f4a5a,
  geadaDoParaBrisa: 0xeef8ff,
  // o carrinho do Cookie: um microcarro rosa-bebê em que ele vai espremido, com as orelhas para
  // fora; o debrum e o forro creme, a borracha do furo da tromba e o brigadeirinho que ele dá
  carrinhoRosa: 0xf9c0d0,
  carrinhoRosaEscuro: 0xe790ac,
  carrinhoForro: 0xfff3e2,
  carrinhoBorracha: 0x3a3440,
  carrinhoLatao: 0xe9b949,
  docinhoForminha: 0xf7a8c4,
  docinhoGranulado: 0x3d2416,
  // o 2CV do Jean-Luc: o azul de carro francês (mais claro que a boina, para o pato não sumir na
  // lata), o vinco das nervuras, a lona creme da capota enrolada e do banco de rede, o couro das
  // cintas, e os óculos escuros (a armação de tartaruga escura e a lente fumê)
  doisCavalosAzul: 0x3a6fb3,
  doisCavalosAzulEscuro: 0x28548e,
  doisCavalosLona: 0xece3cc,
  doisCavalosLonaListra: 0xd9534b,
  doisCavalosCouro: 0x7a4a2a,
  oculosEscurosArmacao: 0x1d1a1f,
  oculosEscurosLente: 0x2b3448,
  baguete: 0xd9a35a,
  bagueteCasca: 0xb97a36,
  /**
   * a casa do Ari de madrugada, depois da festa (etapa 7): o céu e a luz azul
   * de dentro, o sol virando luar, o vidro escuro da janela com o reflexo, e
   * o luar que entra por ela no chão no lugar da claridade morna do dia
   */
  noiteEmCasaCeu: 0x1c2140,
  noiteEmCasaAmbiente: 0x8d97d6,
  noiteEmCasaLuar: 0xa9bcff,
  // a casa nas noites de Natal: a penumbra mais clara e a luz quente do pisca e das velas
  noiteDeNatalAmbiente: 0xc9b4cf,
  noiteDeNatalLuz: 0xffcf98,
  vidroDeNoite: 0x27305e,
  luarNaJanela: 0x9fb4ff,
  /**
   * O BEBITO MOBILE (`world/bebitoMobile/`), o carro que o Renan dá de presente
   * para o Ari. As três primeiras são a PINTURA DE FÁBRICA da ficha (a lataria
   * azul-céu que os dois escolheram, o teto creme e o estofado caramelo) — a
   * edição futura troca essas três pela ficha, e o resto é do carro: o cromo,
   * a borracha, o pneu com a banda branca, as luzes, o carpete, o painel e o
   * volante de baquelite creme.
   */
  bebitoAzulCeu: 0x86c8f2,
  bebitoCreme: 0xfbf2de,
  bebitoEstofado: 0xe2b184,
  bebitoEstofadoVivo: 0xfbf2de,
  bebitoCromo: 0xdfe5ea,
  bebitoBorracha: 0x262a31,
  bebitoPneu: 0x2d3037,
  bebitoBandaBranca: 0xf6f3ea,
  bebitoFarol: 0xfff4cf,
  bebitoPisca: 0xf5a93a,
  bebitoLanterna: 0xdc3f3a,
  bebitoRe: 0xf6f3e8,
  bebitoCarpete: 0x6e7f96,
  bebitoChassi: 0x30353d,
  bebitoPainel: 0x8a6a4c,
  bebitoVolante: 0xf7efdc,
  bebitoMostrador: 0xfdf8ea,
  /** as miudezas de dentro: o vaso de barro do girassol, a folha, o laço rosa da Josefina, a mola do Jean-Luc */
  bebitoVasinho: 0xc8774a,
  bebitoFolha: 0x5aa24e,
  bebitoLacoRosa: 0xf48fb1,
  bebitoMola: 0xb9c2ca,
  /** a estrela do retrovisor: a MESMA cor da presilha de estrela do cabelo do Ari (`CharacterRig`) */
  estrelaDoAri: 0xf2e6cf,
  bebitoCordao: 0xfaf6ee,
  /** a carga: a capa de pano do Bebito book, os dois livros, a mantinha de lã da Estella e o pote de biscoitos */
  bebitoBookCapa: 0xd98a6a,
  bebitoBookElastico: 0x7a3f2e,
  bebitoBookEtiqueta: 0xfdf6e6,
  livroDoAri: 0x2f7f9a,
  livroDoAriFaixa: 0xf2c14a,
  livroDoRenan: 0xd9652f,
  livroDoRenanFaixa: 0x2a1d1a,
  livroMiolo: 0xf7f0de,
  mantinhaLa: 0xfaf3e6,
  mantinhaListra: 0xf2a7b8,
  mantinhaEtiqueta: 0xc9a25e,
  poteTampa: 0xf2a7b8,
  /**
   * A FRENTE DA CASA DO ARI (`world/frenteDaCasa.ts`): a parede é a `wallCream`
   * da sala (é a mesma casa) e a porta, a `woodDark` de dentro. Aqui moram o
   * que só existe do lado de fora: a madeira branca das janelas e da cerca,
   * a veneziana menta, o rodapé e a caixa de correio.
   */
  casaBranco: 0xfbf8f1,
  casaVeneziana: 0x7ab8a1,
  casaRodape: 0xd9c4a6,
  casaCortina: 0xf6d9c9,
  // as casas VIZINHAS da rua do Ari (`scenes/frenteDaCasa.ts`): o mesmo molde
  // da casa dele, cada uma de uma cor de casinha de bairro
  vizinhaAmarela: 0xf6dfa0,
  vizinhaRosa: 0xf3c9c2,
  vizinhaAzul: 0xc3dcea,
  vizinhaVerde: 0xd3e4c4,
  vizinhaLilas: 0xddd0ea,
  vizinhaTelhaEscura: 0x97564a,
  vizinhaTelhaCinza: 0x7c8090,
  vizinhaVenezianaAzul: 0x6a97c4,
  vizinhaVenezianaVinho: 0xb5665f,
  vizinhaVenezianaMostarda: 0xd9a84e,
  // a casa do Ari por fora, modernizada (`world/frenteDaCasa.ts`): o muro
  // claro de reboco com o capeamento e a ferragem de grafite, o ripado de
  // madeira dos portões e do pergolado, e a laje do caminho
  casaMuro: 0xf2ede3,
  casaMuroBase: 0xbfb8ab,
  casaGrafite: 0x3d4046,
  casaRipa: 0xbd8a58,
  casaLaje: 0xddd9d0,
  casaLuzDoMuro: 0xfff0c8,
  // as plantas do jardim (`world/plantasDeJardim.ts`)
  capimVerde: 0x86b85a,
  capimPalha: 0xcfc27a,
  capimPluma: 0xf2dfc6,
  lavandaFolha: 0x9fb89d,
  lavandaEspiga: 0x8f7fd9,
  lavandaEspigaClara: 0xcbbcf5,
  hortensiaFolha: 0x3f8f47,
  hortensiaAzul: 0x7fa8ec,
  hortensiaLilas: 0xb99cea,
  hortensiaRosa: 0xf3a5c7,
  agaveFolha: 0x7fb09e,
  agaveBorda: 0xbcdcc8,
  agaveEspinho: 0x6b4a3a,
  margaridaBranca: 0xfffdf6,
  margaridaMiolo: 0xffc93a,
  costelaFolha: 0x2f8a45,
  costelaTalo: 0x6f8f4a,
  buxinho: 0x3a8a3c,
  vasoDeCimento: 0xc9c6bf,
  heraEscura: 0x2a6e34,
  heraMedia: 0x3f9544,
  heraClara: 0x7cc45a,
  cascaDePinus: 0x8a6244,
  pedriscoBranco: 0xf0ede6,
  // O QUINTAL DECORADO (`docs/QUINTAL.md`): os móveis do Papita Delivery
  // (`world/decoracoesDoQuintal.ts`) e as peças do correio e da garagem
  quintalFerro: 0x4f7a62, // o ferro pintado de verde-sálvia da mesinha bistrô
  quintalAlmofadaBistro: 0xf6d77a, // a almofadinha amarela das cadeiras
  quintalMadeira: 0xc98d55, // a madeira clara da espreguiçadeira (o veio vem do canvas)
  quintalAlmofada: 0xf3eadb, // o colchonete de lona cru
  quintalAlmofadaListra: 0x6fb3c9, // e a listra azul-piscina dele
  quintalLona: 0xf7f1e3, // o guarda-sol: os gomos claros…
  quintalLonaListra: 0xe9876f, // …e os de terracota, alternados
  quintalBaseDoGuardaSol: 0xb9b3a8,
  papelao: 0xc9a06a, // a caixa da encomenda
  papelaoEscuro: 0xa57d4c,
  fitaAdesiva: 0xe8d9a8,
  papitaAmarelo: 0xffd25a, // a etiqueta do Papita Delivery
  // o manequim de linho dos retratos de roupa (`world/retratoDeRoupa.ts`)
  manequimLinho: 0xe0cfb8,
  manequimCabelo: 0xcdb798,
  manequimMadeira: 0x9a6b42,
  // a porta do guarda-roupa na TELA: o verde do móvel do quarto (`wallMint`), um tom abaixo, para o espelho e as letras saltarem
  portaDoGuardaRoupa: 0xa9c4ae,
  // os armários dos vestiários na TELA: o ferro azul-piscina do clube e a porta amarela da escola
  vestiarioFerro: 0x9fd0d6,
  vestiarioCornija: 0x4f93a8,
  vestiarioFundo: 0x2b4250,
  // o diário na TELA: a capa de pano, o papel, as divisórias de cada capítulo e as fitas de colar
  capaDoDiario: 0xa8485a,
  papelDoDiario: 0xfbf4e4,
  abaDoRosto: 0xf6ead2,
  abaDaCasa: 0xe9a15b,
  abaDoParque: 0x86b26a,
  abaDoClube: 0x5fb3c4,
  abaDaEscola: 0x5c84cf,
  abaDaEstrada: 0xe07a86,
  abaDaViagem: 0x8f86cf,
  abaDoResort: 0x4fa391,
  abaDosOutros: 0xb79a72,
  fitaRosa: 0xf4b6bf,
  fitaVerde: 0xb9d8ac,
  fitaAzul: 0xaed4e6,
  fitaAmarela: 0xf6db93,
  fitaLavanda: 0xcfc2ea,
  tachinhaVermelha: 0xd9546c,
  tachinhaAzul: 0x4f8fc4,
  tachinhaAmarela: 0xe9b83c,
  tachinhaVerde: 0x6da05a,
  // o ateliê e as araras na TELA: o painel perfurado, o linho, a parede de moldura e o verde da Josefina
  ateliePainel: 0xe9dcc7,
  atelieLinho: 0xefe0d2,
  ateliePrateleira: 0x9a6a3f,
  boutiqueFundoDaArara: 0xf9eeeb,
  estufaFundoDaArara: 0xdfe8d2,
  estufaPortaDaArara: 0xcfe0bd,
  escolaPortaDoArmario: 0xf3cd67,
  escolaArmarioFundo: 0x222f55,
  // o app dos códigos no computador do quarto (as mesmas em `ui/appSecreto.css`)
  appSecretoFundo: 0x1b1430,
  appSecretoMenta: 0x9df0cc,
  appSecretoRosa: 0xff8fab,
  papitaVerde: 0x4fae6a,
  ferramentaCabo: 0xb7834e, // os cabos de madeira das ferramentas da garagem
  ferramentaMetal: 0x9aa3ab,
  ferramentaVerde: 0x5fae6e, // o cabo de plástico verde da tesoura e da pazinha
  painelDeFuros: 0xd9c9a8, // o painel de furinhos das ferramentas
  // os caminhos do quintal (`world/caminhosDoQuintal.ts`) e os pisos (`world/pisosDoQuintal.ts`)
  pedraDoCaminho: 0xc9c2b5, // a pedra de passar: o cinza-areia…
  pedraDoCaminhoClara: 0xddd6c8, // …o claro…
  pedraDoCaminhoEscura: 0x9c968c, // …e o escuro (também a guia da pedra portuguesa)
  tijolinhoDoCaminho: 0xd98a62, // o tijolinho da espinha de peixe
  tijolinhoGuia: 0xb8674a, // e o tijolo em pé da guia (e da serrilha do canteiro)
  dormenteMadeira: 0x8a6142, // o dormente de madeira escura
  pedraPortuguesa: 0xf1ede5, // a pedrinha branca da calçada portuguesa
  deckDoQuintal: 0xc79363, // a tábua do deck
  deckDoQuintalVao: 0x4d3a2a, // o escuro do vão entre as tábuas
  gramadoDeFlores: 0x5fae4f, // a grama mais funda embaixo das florzinhas
  // as peças de parede, de cima do muro, penduradas e de ponta a ponta (`world/decoracoesDeParede.ts`)
  casinhaDePassaro: 0x8fc7d9, // a casinha de passarinho, azul-céu
  espelhoDeJardim: 0xbfe0f2, // o espelho refletindo o céu
  suculenta: 0x8cc49a, // as rosetas: o verde-água…
  suculentaRosada: 0xe8a7b8, // …e a rosada
  gatinhoDeCeramica: 0x9aa0aa, // o gatinho de cerâmica cinza
  placaSolar: 0x2f3a5c, // a plaquinha solar da lanterninha
  cortinaDaSala: 0xf1c9d6, // as cortinas das janelas da frente da sala do Ari, rosa-claro
  sinoDeVento: 0xc9d3dc, // os tubos do sino de vento
  lanternaDePapel: 0xffc98a, // a lanterna de papel acesa, pêssego
  // os móveis de usar (`world/moveisDeUsar.ts`)
  redeListraA: 0xe9876f, // a rede: a listra terracota…
  redeListraB: 0x6fb3c9, // …e a azul-piscina (a terceira é a lona crua)
  casinhaDoPelusa: 0xf3c6d4, // a casinha do Pelusa, rosinha
  // a piscininha (`world/moveisDeUsar.ts`): a água, o fundo, a marolinha e o patinho
  piscininhaAgua: 0x86d4ea,
  piscininhaFundo: 0x9fd0e0,
  piscininhaOnda: 0xeefcff,
  // o fogo de chão: as pedras em três tons, a tora, o toquinho de sentar, a cinza e o fogo
  fogueiraPedra: 0x8f8a82,
  fogueiraPedraClara: 0xb2aca2,
  fogueiraPedraEscura: 0x6f6a64,
  fogueiraTora: 0x6b4a33,
  fogueiraBanco: 0xb98255,
  fogueiraBancoTopo: 0xd9b07a,
  fogueiraCinza: 0x3a3532,
  fogueiraBrasa: 0xff6a2a,
  fogueiraChama: 0xffa63a,
  fogueiraChamaClara: 0xffe08a,
  // a estrada da viagem de carro (`world/estrada.ts`)
  placaVerso: 0x8d949c,
  coneLaranja: 0xf28a2e,
  semaforoCaixa: 0x34373d,
  semaforoVermelho: 0xf0553f,
  semaforoAmarelo: 0xffc53a,
  semaforoVerde: 0x4fd07a,
  lombadaAsfalto: 0xe9e4d6,
  buracoBeira: 0x8a8d92,
  buracoFundo: 0x3d3f45,
  patoPe: 0xf2a23a,
  // o estacionamento do Villa Lobos (`world/estacionamento.ts`): os carros dos
  // outros (cores de carrinho de brinquedo, que não brigam com o azul-céu do
  // Bebito), o vidro, o pneu, a cancela e o rosa da vaga deles
  carroVermelho: 0xe0645a,
  carroAmarelo: 0xf2c94c,
  carroMenta: 0x8fd3b8,
  carroLilas: 0xb9a3e3,
  carroVidro: 0x6f97b3,
  carroParaChoque: 0xc9ccd1,
  pneu: 0x34363c,
  cancelaAmarela: 0xf2c431,
  vagaRosa: 0xff8fae,
  // o estacionamento do clube: concreto frio, piso cinza e metal acetinado;
  // os detalhes verdes reaproveitam o portão do próprio clube.
  clubeEstacionamentoPiso: 0x647175,
  clubeEstacionamentoConcreto: 0xd5dedb,
  clubeEstacionamentoMetal: 0x42555b,

  /*
   * O PIETRO, o pavão motorista da Valentina (`entities/bichos/Pavao.ts`,
   * `docs/CARROS-DA-ESCOLA.md` §4): o azul do pavão no corpo e no pescoço, a
   * cara branca, a asa canela listrada, a cauda verde-bronze com os OCELOS
   * (o anel bronze, o turquesa e o miolo azul-noite) — e o uniforme de
   * chofer: o quepe e a gravata quase pretos, o fio dourado e as luvas
   * brancas (sem branco puro: estoura no sol).
   */
  pavaoAzul: 0x2361c4,
  pavaoAzulClaro: 0x3f8fe0,
  pavaoRosto: 0xf7f5ee,
  pavaoBico: 0xc9b79c,
  pavaoPupila: 0x1d1a24,
  pavaoOlho: 0x7a4a24,
  pavaoBochecha: 0x9fc3f0,
  pavaoAsa: 0xc78a4e,
  pavaoAsaListra: 0x5e3b22,
  pavaoPerna: 0x8b8580,
  pavaoCauda: 0x2e8a57,
  pavaoCaudaClara: 0x7cc07c,
  pavaoBronze: 0xb88a3a,
  pavaoOcelo: 0x25b2ad,
  pavaoOceloMiolo: 0x1a2e78,
  pavaoCrista: 0x2aa0b8,
  motoristaQuepe: 0x23222c,
  motoristaDourado: 0xd8b45c,
  motoristaLuva: 0xfbf8f1,
  /*
   * A LIMUSINE CONVERSÍVEL DA VALENTINA (`world/limusineDaValentina.ts`): o rosa
   * da lataria é mais FUNDO e mais frio que as penas dela (em cima de um rosa
   * igual, ela sumiria), com a lança perolada; por dentro, couro branco-pérola
   * (o contraste que deixa a silhueta dela ler), o tapete vermelho e o dourado
   * só em fio, botão e no flamingo do capô.
   */
  limusineRosa: 0xe8578f,
  limusineRosaFundo: 0xc93f78,
  limusinePerola: 0xfbe0ea,
  limusineCouro: 0xfff6f0,
  limusineTapete: 0xc8283c,
  limusineDourado: 0xdcb65e,
  limusineChapeleira: 0xf7b8cf,
  /*
   * O ÔNIBUS ESCOLAR DOS GATITOS, estacionado na escola (`world/onibusEscolarDosGatitos.ts`): o amarelo de ônibus
   * escolar (mais laranja que o amarelo dos Gatitos, que fica nos detalhes), o preto dos frisos e das borrachas, o
   * vermelho do PARE e das luzes de alerta, e o rosinha de dentro das orelhinhas do teto.
   */
  onibusEscolarAmarelo: 0xf2ac1d,
  onibusEscolarPreto: 0x2a282e,
  onibusEscolarVidro: 0x5d7f99,
  onibusEscolarPare: 0xd9332f,
  onibusEscolarOrelha: 0xf6a9b4,
  /* o céu refletido no alto dos vidros, e a placa do Mercosul (o branco e a faixa azul) */
  onibusEscolarReflexo: 0xc4dceb,
  onibusEscolarPlaca: 0xf7f8fa,
  onibusEscolarPlacaAzul: 0x1f4fa8,
  /*
   * O GATITO LAVANDO O ÔNIBUS (`eventos/gatitoLavaOOnibus.ts`): a esponja amarela com a fibra verde, a espuma de
   * sabão quase branca e o balde de plástico azul dos Gatitos
   */
  esponjaAmarela: 0xf5d35a,
  esponjaVerde: 0x4f9a5a,
  espumaDeSabao: 0xf8fbff,
  baldeDeLavar: 0x4f8fd6,
  /* o mutirão da lavagem: a mangueira verde (e o verde da volta de baixo), a pistola laranja e o carrinho de enrolar */
  mangueiraVerde: 0x4fae5f,
  mangueiraVerdeEscuro: 0x2f7d43,
  pistolaDeMangueira: 0xf07a3c,
  carrinhoDeMangueira: 0x3f6fc6,
  /*
   * OS PRATOS DA TIA LIZ NA CEIA DE NATAL (`eventos/natal/pratosDaTiaLiz.ts`): o pan de jamón (a casca dourada de
   * pincelada de ovo e papelón, a massa, o presunto, a azeitona com pimentão e a uva-passa da espiral) na tábua de pão,
   * e a louça de festa do tres leches (a faixa vermelha e o azevinho com as frutinhas)
   */
  panDeJamonCasca: 0xc0782f,
  panDeJamonCascaEscura: 0x8f4c1c,
  panDeJamonMassa: 0xf7e2b3,
  presunto: 0xea9a95,
  azeitona: 0x7f9a3c,
  uvaPassa: 0x4b2a2c,
  tabuaDePao: 0xb98552,
  loucaDeNatal: 0xbf3d48,
  /** a estrelinha que flutua em cima do pilar do correio enquanto o convite da Gina não foi lido (`eventos/natal/primeiraNeve.ts`) */
  estrelaDoCorreio: 0xffcf5a,
  azevinho: 0x2f6e4b,
  /*
   * O ARROZ NATALINO E AS RABANADAS DA CEIA (`eventos/natal/pratosDaCeia.ts`): o arroz cozido, a ervilha, a árvore
   * de brócolis (dois verdes) com o tomatinho; e a rabanada (a casca do pão francês frito), o açúcar e o anis
   */
  arrozCozido: 0xfbf6ea,
  brocolis: 0x2f6f35,
  brocolisClaro: 0x55933f,
  tomatinho: 0xd93a33,
  rabanadaCasca: 0x9a5a2b,
  acucarDeConfeiteiro: 0xfffcf4,
  anisEstrelado: 0x6e3b22,
  /*
   * OS FIGURINOS DA TURMA (`world/natal/papaiNoel.ts`, `world/natal/gorrosDaTurma.ts`): o veludo vermelho do Papai
   * Noel (o Noel, peru) e a pelúcia branca da barra, do gorro e da barba, o cinto e a fivela, a bota de verniz, o saco de
   * aniagem com a corda, e o tricô dos cachecóis da turma (o verde-pinho e o creme)
   */
  papaiNoelVeludo: 0xc22a36,
  papaiNoelVeludoEscuro: 0x8f1d2a,
  // a caixinha de correio da árvore dos desejos (a ceia): a boca escura e a cartinha saindo por ela
  bocaDoCorreio: 0x2a1a14,
  papelDaCartinha: 0xfff1dc,
  peluciaBranca: 0xfff8ee,
  cintoDoNoel: 0x2a2228,
  botaDeVerniz: 0x231e24,
  sacoDeAniagem: 0xb48a58,
  cordaDoSaco: 0xd9b77e,
  cachecolPinho: 0x2f6e55,
  cachecolCreme: 0xf6e6c6,
  cachecolVinho: 0x9b2f45,
  /*
   * OS PRESENTES DA TURMA DA ESCOLA NA CEIA (`world/natal/presentesDaTurma.ts`): a colher de pau da Tia Liz, o
   * caderninho de lua da Luna, a fita dourada da Sol, a varinha da Estrella, a bola do Flynn, os óculos de estrela da
   * Valentina, as luvas do Pietro, a munhequeira do Rocco e o caderno de figurinos da Estella
   */
  colherDePau: 0xc8935b,
  colherDePauEscura: 0x7d4f2a,
  capaDeLua: 0x2b3a6e,
  folhaDeCaderno: 0xfbf3e0,
  varinhaRosa: 0xf3a6c4,
  fitaLilas: 0xb79ae6,
  fitaCeleste: 0x8fd0ef,
  bolaDeBasquete: 0xe07a2f,
  costuraDaBola: 0x2c1e1a,
  armacaoRosa: 0xff6fa8,
  lenteEscura: 0x2b2440,
  luvaBranca: 0xfbfbf6,
  munhequeiraVermelha: 0xc8323b,
  capaDoCaderno: 0xf1d9c4,
  fitaMetrica: 0xf6d257,
  brilhoDeVerniz: 0x6b6270,
  arameDaEspiral: 0x9aa3b0,
  /*
   * A MEIA-NOITE DE NATAL NA SALA (`eventos/natal/meiaNoite.ts`, `world/natal/fogos.ts`): as cores dos fogos vistos
   * pela janela e o ponteiro dos segundos do relógio da sala
   */
  fogoDourado: 0xffd27a,
  fogoVermelho: 0xff6b6b,
  fogoVerde: 0x7ee0a1,
  fogoRosa: 0xff9fd2,
  fogoAzul: 0x8cc8ff,
  fogoBranco: 0xfff7ea,
  ponteiroDosSegundos: 0xc23a3a,
  /*
   * O DIA DE NATAL NO PARQUE (`world/natal/arvoreDoParque.ts`, `eventos/natal/noParque.ts`): a árvore grande do
   * cruzamento (os dois verdes dos andares, a neve, o festão, as bolas, as luzinhas, a estrela), o canteiro de tijolo,
   * a saia de tecido e os enfeites dos postes (a guirlanda e a fita de bengala)
   */
  arvoreGrandeEscura: 0x1f4d34,
  arvoreGrandeClara: 0x2f6b45,
  neveNosGalhos: 0xf6fbff,
  festaoDourado: 0xf2c24e,
  bolaVermelha: 0xd2343f,
  bolaDourada: 0xf0b843,
  bolaAzul: 0x4f86d9,
  bolaPrateada: 0xd9dee6,
  bolaRosa: 0xec7fb0,
  troncoDaArvoreGrande: 0x6e4630,
  canteiroDeTijolo: 0xa85a46,
  saiaDaArvore: 0xc33a43,
  guirlandaDoPoste: 0x2c6a45,
  fitaDeBengala: 0xd83a43,
  /*
   * A ÁRVORE DA SALA DO NATAL DOS DOIS (`world/natal/arvoreDaSala.ts`, montada na abertura do evento): o pinheiro
   * de dentro de casa (um verde mais vivo que o do parque, sem neve), o cesto de vime, a fita de veludo, as bolas
   * coloridas a mais, as pinhas, a bengala doce, o sininho, o fio e as lâmpadas do pisca (apagadas, em mel e nas
   * quatro cores) e a estrela do topo apagada e acesa
   */
  arvoreDaSalaEscura: 0x22573b,
  arvoreDaSalaClara: 0x3a7f50,
  arvoreDaSalaPonta: 0x4f9864,
  cestoDeVime: 0xd2a467,
  cestoDeVimeEscuro: 0x9c6d3a,
  fitaDeVeludo: 0xbd2a3a,
  bolaMenta: 0x7fcfab,
  bolaLilas: 0xb48fe3,
  bolaTurquesa: 0x3fb3c0,
  bolaCoral: 0xf38a63,
  bolaVerde: 0x3f9a5d,
  pinha: 0x8a5733,
  pinhaClara: 0xb98352,
  sininhoDourado: 0xe8b84a,
  fioDoPiscaDaSala: 0x234a32,
  luzDoPiscaApagada: 0x776549,
  luzDoPiscaMel: 0xffdd8e,
  luzDoPiscaVermelha: 0xff9a8c,
  luzDoPiscaVerde: 0x91e2bf,
  luzDoPiscaAmarela: 0xffdd85,
  luzDoPiscaAzul: 0x9fcaff,
  estrelaApagada: 0xae8252,
  estrelaAcesa: 0xffefab,
  caixaDePapelao: 0xc89a66,
  caixaDePapelaoEscura: 0xa47a4c,
  velaVermelha: 0xc9323f,
  chamaDaVela: 0xffc35a,
  /*
   * O PARQUE NEVADO NO DIA DE NATAL (`eventos/natal/neveNoParque.ts`, `world/texturasDeNeve.ts`): a neve do chão (um
   * degrau abaixo do branco: o desenho e o cintilar é que clareiam), a amontoada na beira dos caminhos e a que pousa
   * em cima das coisas (mais clara, que é recém-caída), o floco que cai, e o céu de inverno — branco-azulado, com o sol
   * fraco e frio
   */
  neveDoChao: 0xeef3f8,
  neveAmontoada: 0xf6f9fc,
  neveMolhada: 0xcfdbe4,
  neveEmCima: 0xf5f9fd,
  flocoDeNeve: 0xfbfdff,
  ceuDeNeve: 0xd9e4ee,
  luzDeNeve: 0xe3ecf6,
  solDeInverno: 0xfff3e4,
  /*
   * A CASA ENFEITADA (`world/natal/casaDeNatal.ts`, depois da montagem): as meias penduradas na prateleira (o pano
   * vermelho e o verde, o punho de pelúcia e o bordado), o bico-de-papagaio no vaso de papel laminado (o miolo
   * amarelinho), a casinha de biscoito da bancada (o glacê, o telhado de neve, as balas), o copo de leite, o floco de
   * papel colado no vidro e a almofada de tricô do sofá
   */
  meiaDeNatalVermelha: 0xc4313f,
  meiaDeNatalVerde: 0x2e7a4c,
  punhoDaMeia: 0xfbf4e8,
  bordadoDaMeia: 0xb3263a,
  ganchoDourado: 0xd8a640,
  mioloDoBicoDePapagaio: 0xe9c94a,
  vasoLaminado: 0xdcae4c,
  glaceDeBiscoito: 0xfffaf1,
  pratoDeLouca: 0xf2ede4,
  leiteNoCopo: 0xfbf8f1,
  flocoDePapel: 0xfdfcf7,
  almofadaDeTrico: 0xb92e3c,
  /* os enfeites da beira dos caminhos nevados (`world/natal/enfeitesDaBeira.ts`) */
  lanternaDeFerro: 0x27332e,
  luzDaVela: 0xffd38a,
  bicoDePapagaio: 0xd8283a,
  folhaDePoinsetia: 0x2f6b3a,
  terraDoVaso: 0x4a3328,
  presenteVerde: 0x2f8a5a,
  presenteAzul: 0x3f6fc6,
  /*
   * O DETALHE A MAIS DO LOOK DE NATAL DA TURMA (`world/natal/gorrosDaTurma.ts`): a capinha de veludo verde (a
   * vermelha é a do Papai Noel), o pisca-pisca (o fio e as quatro luzinhas) e o guizo dourado do Pelusa
   */
  capinhaVerde: 0x2c6a4e,
  fioDoPisca: 0x1f3a2c,
  luzinhaVermelha: 0xff4a4a,
  luzinhaAmarela: 0xffd04a,
  luzinhaVerde: 0x5fe07a,
  luzinhaAzul: 0x5aa8ff,
  guizoDourado: 0xe9b949,
  /*
   * O KIT DE BONECO DE NEVE, o prêmio da primeira vitória na guerra de neve
   * (`world/natal/bonecoDeNeve.ts`): a neve fofa da barriga e a sombra azulada
   * de baixo de cada bola, o carvão dos botões, a cenoura, a cartola de feltro
   * com a fita vermelha e o azevinho, o cachecol listrado e a botinha caramelo
   */
  bonecoNeve: 0xf8fbff,
  bonecoNeveSombra: 0xcddcee,
  bonecoNeveBrilho: 0xffffff,
  bonecoCarvao: 0x2e2c33,
  bonecoCenoura: 0xf28a2e,
  bonecoCenouraRisco: 0xc9641c,
  bonecoCartola: 0x2a2731,
  bonecoFita: 0xd23a45,
  bonecoAzevinho: 0x2f7d4a,
  bonecoAzevinhoClaro: 0x4f9e5f,
  bonecoFrutinha: 0xe0283a,
  bonecoCachecol: 0xd8414b,
  bonecoCachecolListra: 0xfaf3e6,
  bonecoLuva: 0xd8414b,
  bonecoFloco: 0x9cc6ef,
  bonecoBota: 0xb7783f,
  bonecoBotaSola: 0x5a3a26,
  bonecoGalho: 0x7a5236,
  /*
   * O KIT QUEBRA-NOZES, o prêmio do show do Jean-Luc no gelo
   * (`world/natal/roupasDeInverno.ts`): o soldadinho do balé de Natal, em duas
   * versões que combinam — a jaqueta vermelha e a azul-real, com o mesmo
   * dourado dos alamares, a barretina preta envernizada e a calça branca
   * (o vermelho, o azul, o preto e o branco são os do enfeite quebra-nozes do
   * baú, `quebraNozes…` mais abaixo: o mesmo soldadinho)
   */
  quebraNozesDourado: 0xe7b84a,
  quebraNozesDouradoEscuro: 0xb4862c,
  quebraNozesPluma: 0xfbf7f0,
  /*
   * O UNIFORME DA CABANA, o prêmio da primeira vitória no curling: o suéter
   * nórdico tricotado pela Josefina (o vermelho e o verde, com os flocos e os
   * pinheirinhos creme) e a calça xadrez de time de curling, que é tradição
   */
  cabanaVermelho: 0xc53a3f,
  cabanaVerde: 0x2f6b4c,
  cabanaCreme: 0xf6ecd6,
  cabanaDourado: 0xe2b448,
  cabanaSapato: 0x2b2a30,
  cabanaSolaDeslizar: 0xf2f4f6,
  cabanaSolaFirme: 0x3a3330,
  /*
   * O KIT CISNE DE INVERNO, o segundo prêmio do show do Jean-Luc
   * (`world/natal/roupasDoShow.ts`): o cisne do balé em duas versões que
   * combinam — o cisne branco de bico laranja e o cisne negro de bico
   * vermelho (as penas da ponta da asa dele são brancas, como as do cisne
   * negro de verdade) —, e as botinhas de gala prateadas
   */
  cisneBranco: 0xf8f6f2,
  cisneNegro: 0x2b2833,
  cisnePontaClara: 0xdfe4ec,
  cisneBicoLaranja: 0xf08a3a,
  cisneBicoVermelho: 0xd83a48,
  cisneBicoBase: 0x231f26,
  cisneOlho: 0x1e1b24,
  cisnePrata: 0xcfd5de,
  cisnePrataEscura: 0x8f97a6,
  cisneCristal: 0xeaf4ff,
  /*
   * O PROVADOR DE NATAL do Villa-Lobos (`world/natal/provadorDeNatal.ts`): o
   * chalezinho de trocar de fantasia na beira do portão — as tábuas pintadas de
   * vermelho de trenó, o creme das guarnições e do lambrequim, o telhado verde de
   * escamas, a placa verde-pinheiro, o veludo da cortina e o forro creme de dentro
   */
  provadorVermelho: 0xb8343f,
  provadorVermelhoEscuro: 0x8f2532,
  provadorCreme: 0xf4e7cd,
  provadorForro: 0xf7eedd,
  provadorTelhado: 0x2f6a4b,
  provadorTelhadoEscuro: 0x22513a,
  provadorPlaca: 0x2a5e43,
  provadorVeludo: 0xa61f30,
  provadorPresenteAzul: 0x3f6fb0,
  provadorPresenteBranco: 0xf3f0ea,
  /*
   * O INVERNO EM PARIS, o terceiro prêmio do show (`world/natal/roupasDoShow.ts`):
   * o estilo do Jean-Luc — a boina (vermelha e marinho) com o raminho de
   * azevinho, o cachecol listrado azul, branco e vermelho com floquinhos, o
   * trench creme com a torre Eiffel na lapela e as luvas sem dedos
   */
  parisBoinaVermelha: 0xc4353f,
  parisBoinaMarinho: 0x2b3860,
  parisFaixaDaBoina: 0x2a2026,
  parisAzul: 0x2f58a6,
  parisBranco: 0xf7f3ea,
  parisVermelho: 0xd33c46,
  parisTrenchCreme: 0xecdcbc,
  parisTrenchCremeEscuro: 0xc5ab80,
  parisAzevinhoFolha: 0x2e7a45,
  parisAzevinhoFruto: 0xd9303e,
  parisTorreEiffel: 0xa9844e,

  // ---------------------------------------------- A CEIA DE NATAL DE NOITE (docs/NATAL.md §1.5)
  /** o alto do céu da ceia: azul de meia-noite */
  ceiaNoiteAlto: 0x0c1432,
  /** o horizonte e a névoa da ceia: um tico mais claro, o clarão da cidade atrás dos pinheiros */
  ceiaNoiteBaixo: 0x27365f,
  /** a luz que enche a festa de noite (o hemisfério): um lavanda claro — a mesa e a turma bem lidas, e a noite fica
   *  por conta do céu, da névoa e do escuro em volta (`sombraDaNoite`). A primeira versão (0x6f7fc0 × 0,78) deixou a
   *  mesa escura demais (o Renan, 2026-12-04) */
  luzDaNoiteDaCeia: 0xc4cbee,
  /** a luz principal da ceia: a das luzinhas e lanternas, morna, vinda do lado da câmera (e não o luar frio) */
  luzDaFestaDaCeia: 0xffdcb4,
  /** o escuro da noite na neve, fora da festa */
  escuroDaNoiteDaCeia: 0x101a3c,
  /** a luz morna das lanternas, das velas e das luzinhas, no chão de neve */
  luzDasLanternas: 0xffc27a,
  /** o vidro aceso da lanterna do caminho */
  vidroDaLanterna: 0xffe2a0,
  /** as luzinhas das árvores da festa */
  luzinhaQuente: 0xffd98c,
  luzinhaRosa: 0xffb4a6,
  luzinhaAgua: 0xbfeee4,
  /** o farol da moto do Capy aceso no escuro */
  farolDaMoto: 0xfff1cf,
  /** o chão de neve da clareira da ceia (o mesmo do `w.ground` de lá), estendido além dela no bosque por onde o Capy
   *  chega (`eventos/natal/preludioDaChegada.ts`) */
  chaoDeNeveDaCeia: 0xe6efff,
  /*
   * A CERCA E OS ENFEITES NA NEVE DA CEIA (`world/natal/cercaDeNatal.ts` e `world/natal/enfeitesDaCeia.ts`, a etapa 2
   * da ceia viva, NATAL.md §1.5): o tronco dos mourões e as ripas da cerca de fazenda, o laço de veludo do arco, o
   * trenó de madeira pintado de vermelho com o friso dourado, a rena de fio aceso e o ferro do lampião
   */
  cercaDaCeia: 0x6e4a33,
  cercaDaCeiaRipa: 0x91603f,
  lacoDoArco: 0xc0283c,
  trenoVermelho: 0xb5363d,
  trenoVermelhoEscuro: 0x7e2430,
  trenoDourado: 0xe2b65c,
  trenoMadeira: 0x5d3d2a,
  mantaDoTreno: 0x2f6b4f,
  renaDeLuz: 0xfff0c4,
  ferroDoLampiao: 0x2b3036,
  /**
   * as barraquinhas da ceia (a etapa 3, docs/NATAL.md §1.5): a madeira clara das tábuas, o telhadinho verde-pinheiro,
   * o lambrequim creme, o letreiro, e o que se vende — o brigadeiro, o pão de mel, o chocolate quente e o cobre do
   * caldeirão; e a manta xadrez dos troncos da fogueira
   */
  barraquinhaMadeira: 0xc79a6b,
  barraquinhaMadeiraEscura: 0x8a5d3e,
  barraquinhaTelhado: 0x2f5e46,
  barraquinhaLambrequim: 0xf6ead3,
  barraquinhaLetreiro: 0x8e2a33,
  brigadeiro: 0x4a2a1d,
  paoDeMel: 0x7a4527,
  cobreDoCaldeirao: 0xc0703f,
  canecaDeNatal: 0xf3ece0,
  vaporDoChocolate: 0xf4efe8,
  mantaXadrez: 0xb33b3f,
  mantaXadrezListra: 0xf2e3c4,
  /*
   * O CLUBE NO NATAL (`eventos/natal/noClube.ts`): o vapor da piscina aquecida (somado à água, clareia), a lona do
   * guarda-sol fechado e o fio verde dos piscas dos prédios
   */
  vaporDaPiscina: 0xdfeef4,
  /**
   * A VIDA NA NEVE (`eventos/natal/vidaNaNeve.ts`): o fundo da pegada (a sombra azul de dentro do buraco que o pé
   * deixa), a borda dela (a neve empurrada para cima, mais clara que o chão), o bafo de quem respira no frio e o pó
   * de neve que cai do galho.
   */
  pegadaFundo: 0xa6bdd5,
  pegadaBorda: 0xffffff,
  bafoDeFrio: 0xf3f7fb,
  // a entrada do Noel pela árvore da ceia: a neve que cai dos galhos quando ela balança, e as agulhas soltas
  neveDoGalhoDaCeia: 0xe4ebdf,
  agulhaDaArvoreDaCeia: 0x2f6a52,
  poDeNeve: 0xfbfdff,
  fioDoPiscaDeFora: 0x2f4a33,
  /*
   * OS PRESENTINHOS DO VILLA-LOBOS E AS DECORAÇÕES DE NATAL QUE SAEM DELES (pedido do Renan, 2026-12-10;
   * `eventos/natal/presentinhosDoParque.ts`, peças em `world/natal/decoracoesDeNatal.ts`).
   *
   * O papel dos presentinhos é pintado em canvas por cima de um branco (a cor vem do desenho). O globo de neve:
   * o mogno envernizado da base, o dourado dos frisos e da plaquinha, o vidro azulado quase invisível e o brilho
   * pintado nele, e a casinha vermelha de dentro. O quebra-nozes: a casaca vermelha (o soldado) e a azul-real (o
   * rei), o preto da barretina e das botas, o branco da calça e da barba, o rosto de madeira pintada com a
   * bochecha rosada e o olho azul, o ouro dos alamares, o arminho e a joia da coroa. A pirâmide de Natal: o pinho
   * claro dos andares, a nogueira das colunas, o vermelho e o verde da pintura e a cera das velas. A estrela de
   * papel: o papel creme aceso por dentro e a pontinha vermelha.
   */
  papelDePresente: 0xffffff,
  globoMadeira: 0x5a3324,
  globoOuro: 0xe2b65c,
  globoVidro: 0xdcefff,
  globoBrilho: 0xffffff,
  casinhaDoGlobo: 0xc8453f,
  telhaDoGlobo: 0x5b3a31,
  janelaDoGlobo: 0xffd98c,
  quebraNozesVermelho: 0xc0303b,
  quebraNozesAzul: 0x2f4f9a,
  quebraNozesPreto: 0x25232b,
  quebraNozesBranco: 0xf6f1e6,
  quebraNozesRosto: 0xf2d1b3,
  quebraNozesBochecha: 0xe98d8c,
  quebraNozesOlho: 0x3a6fc0,
  quebraNozesBoca: 0x7a2430,
  quebraNozesOuro: 0xe3b04b,
  quebraNozesBarba: 0xfbf7ee,
  quebraNozesMadeira: 0x7a4a2c,
  quebraNozesPrata: 0xd5dbe3,
  quebraNozesArminho: 0xfdfbf5,
  quebraNozesJoiaVerde: 0x2f9a6a,
  quebraNozesJoiaRubi: 0xc2263f,
  piramidePinho: 0xdcb88c,
  piramideNogueira: 0x8c5a3a,
  piramideVermelho: 0xc23a44,
  piramideVerde: 0x2f6b45,
  velaDeCera: 0xfaf3e3,
  estrelaDePapel: 0xfff1cc,
  estrelaDePapelPonta: 0xd8404a,
  /*
   * OS PRESENTES DOURADOS (`world/natal/decoracoesRaras.ts` e `world/natal/presenteDourado.ts`): os dois presentes
   * mais raros do parque nevado e o que vem dentro deles.
   *
   * O CARROSSEL DE CAVALINHOS: o vermelho-cereja e o creme dos gomos da cobertura, o verde-garrafa da saia do
   * estrado, o ouro dos frisos e das molduras, o latão torcido das barras, o espelho azulado com o brilho, o
   * assoalho de madeira encerada, as lâmpadas da marquise (acesas e apagadas) e o festão. Os seis cavalinhos são
   * pintados por cópia: a pelagem, a crina, a sela e a manta de cada um (branco de crina dourada, alazão,
   * tordilho, palomino, preto de crina prateada e o rosado de crina rosa), e o casco escuro de todos.
   * O TRENÓ: o vermelho laqueado e o mais escuro das sombras do entalhe, o ouro da filigrana e dos patins, o
   * veludo verde capitonê do banco, o saco de estopa com o cordão, a manta xadrez, o ferro forjado do braço da
   * lanterna e a luz dela, o azevinho e os guizos.
   * A CAIXA DOURADA: o roxo-real do papel com o damasco dourado, o cetim de ouro do laço, o brilho e o confete.
   */
  pinturaDoLote: 0xffffff,
  carrosselVermelho: 0xc8333f,
  carrosselVermelhoEscuro: 0x8f1f2c,
  carrosselCreme: 0xfaf0dc,
  carrosselVerde: 0x2e6a4f,
  carrosselOuro: 0xe9b44c,
  carrosselOuroEscuro: 0xa8742a,
  carrosselLatao: 0xd8a640,
  carrosselEspelho: 0xa9cde4,
  carrosselEspelhoBrilho: 0xf2faff,
  carrosselAssoalho: 0xc08d58,
  carrosselLampada: 0xfff1c2,
  carrosselLampadaApagada: 0xd9b57a,
  carrosselFestao: 0x2f7a4a,
  cavaloBranco: 0xfaf6ee,
  cavaloAlazao: 0xb06a3c,
  cavaloTordilho: 0xc6cbd4,
  cavaloPalomino: 0xe6c27c,
  cavaloPreto: 0x3d3743,
  cavaloRosado: 0xf2d3cb,
  crinaDourada: 0xf2cf72,
  crinaCreme: 0xf6e8c9,
  crinaBranca: 0xfbfaf6,
  crinaPrateada: 0xd6dbe5,
  crinaRosa: 0xe58fae,
  selaVermelha: 0xc8333f,
  selaVerde: 0x2e7d56,
  selaRoxa: 0x7a3f9a,
  selaAzul: 0x2f5aa8,
  selaTurquesa: 0x2aa3a0,
  mantaAzul: 0x4a6fc2,
  mantaCreme: 0xf4e6c4,
  mantaRosa: 0xe07fa6,
  mantaVermelha: 0xd2464f,
  mantaDourada: 0xe7b34f,
  mantaLilas: 0xb79ad8,
  cascoDoCavalo: 0x3a2f36,
  trenoLaca: 0xbd2a33,
  trenoLacaEscura: 0x7e1822,
  trenoOuro: 0xeab852,
  trenoVeludo: 0x2b6a48,
  trenoVeludoEscuro: 0x1d4a33,
  sacoDeEstopa: 0xc9a476,
  sacoCordao: 0x8a5a3a,
  mantaXadrezVermelho: 0xb8323c,
  mantaXadrezVerde: 0x2c5e43,
  ferroForjado: 0x2b2930,
  lanternaDoTreno: 0xffd27a,
  azevinhoFolha: 0x2a6b3d,
  azevinhoBaga: 0xd22a37,
  presenteDouradoRoxo: 0x5a2c86,
  presenteDouradoRoxoEscuro: 0x3c1c5c,
  presenteDouradoOuro: 0xf2c14e,
  presenteDouradoBrilho: 0xfff1b8,
  /*
   * O SHOW NO GELO DO JEAN-LUC (NATAL.md §5.11, parte 2; `world/natal/palcoDoGelo.ts`): o holofote de teatro (a lata
   * preta fosca, o ferro do tripé e o aro de alumínio), a lente apagada e a acesa, as quatro luzes do show (o branco
   * quente da luz de seguir e as três cores do final), o cabo no chão, a namoradeira de veludo do camarote com os pés
   * dourados, a placa do "RÉSERVÉ" e a lâmina dos patins do pato
   */
  holofoteLata: 0x2c2f38,
  holofoteLataEscura: 0x1d1f26,
  holofoteFerro: 0x4a505c,
  holofoteAluminio: 0xb9c1cc,
  holofoteLenteApagada: 0x5d6b7a,
  holofoteLenteAcesa: 0xfff4d8,
  luzDoShowBranca: 0xfff1cf,
  luzDoShowRosa: 0xffa9d2,
  luzDoShowAzul: 0x9fd4ff,
  luzDoShowDourada: 0xffd36e,
  caboDoHolofote: 0x24262c,
  camaroteVeludo: 0xa8253c,
  camaroteVeludoEscuro: 0x7a1a2b,
  camaroteDourado: 0xd9a948,
  placaReservada: 0x2a2440,
  laminaDosPatins: 0xdde4ec,
  // a plaquinha de nota dos jurados da dança no gelo (`plaquinhaDeNota`): o cartão branco, a borda e o cabo
  plaquinhaDeNota: 0xfbf6ea,
  plaquinhaDeNotaBorda: 0x2a2440,
  plaquinhaDeNotaCabo: 0xb98a55,
  /*
   * O CURLING NO RIO CONGELADO (NATAL.md §5.12; `world/natal/pistaDeCurling.ts` e `world/natal/cabanaDoCurling.ts`):
   * o granito da pedra (o corpo cinza-azulado, a faixa de batida escura e o pé que corre no gelo), as alças dos
   * dois times (vermelha da dupla, amarela da Cabana), a vassoura (o cabo de fibra e a escova), os anéis da casa
   * pintados debaixo do gelo (azul e vermelho), o apoio de borracha da largada, a corda das bandeirinhas e o placar
   * de lousa; e a CABANA que a Josefina, o Rocco e o Cookie construíram: o tronco com casca (e o corte claro na
   * ponta), a telha de madeira, o caixilho verde-pinheiro, o fogão de ferro, a pedra da chaminé, o banco e a
   * manta, a lousa do treino e a flâmula dos Dogões
   */
  pedraDeCurling: 0x9a9fa8,
  pedraDeCurlingFaixa: 0x5c616c,
  pedraDeCurlingPe: 0x474b53,
  alcaDaDupla: 0xd83a45,
  alcaDaCabana: 0xf3c13a,
  parafusoDaAlca: 0x2c2d33,
  caboDaVassoura: 0x2b3446,
  escovaDaVassoura: 0x3f62b8,
  escovaDaVassouraClara: 0xe6e9ef,
  casaDoCurlingAzul: 0x3d7fd0,
  casaDoCurlingVermelha: 0xd8434a,
  linhaDoCurling: 0x2b3b66,
  apoioDaLargada: 0x26272c,
  cordaDaPista: 0xc79b62,
  bandeirinhaDaCordaVermelha: 0xd9404a,
  bandeirinhaDaCordaVerde: 0x3e8a5a,
  bandeirinhaDaCordaBranca: 0xf4f1ea,
  estacaDaCorda: 0x9a6a3f,
  placaDeGeloFino: 0xf2c14e,
  lousaDoPlacar: 0x2e4a3e,
  molduraDoPlacar: 0x8b5e3c,
  troncoDaCabana: 0x8f5d38,
  troncoDaCabanaEscuro: 0x6c4327,
  corteDoTronco: 0xdcb27a,
  telhaDaCabana: 0x6b4a35,
  telhaDaCabanaClara: 0x845d41,
  caixilhoDaCabana: 0x2f6a4c,
  vidroDaCabana: 0xbfe0f0,
  assoalhoDaCabana: 0xb9844f,
  fogaoDeFerro: 0x2f2e34,
  fogaoDeFerroBrilho: 0x4a4952,
  janelaDoFogao: 0xffa64a,
  pedraDaChamine: 0x9c958d,
  pedraDaChamineEscura: 0x7a736c,
  fumacaDaCabana: 0xe9edf2,
  mantaDaCabana: 0xb8323a,
  lousaDoTreino: 0x34433d,
  garrafaTermica: 0xc94a3a,
  canecaDaCabana: 0xf3ede2,
  rejuntoDaCabana: 0xe6dac4,
  // a partida de curling: as estrelinhas de tontura da Josefina, os pontinhos da mira no gelo e o anel da pedra que pontua
  estrelaDeTontura: 0xffd84d,
  miraDoCurling: 0xfff3c4,
  anelDaPedraQuePontua: 0xfff7e0,
  gelo: 0xd6eef8,

  // A TORCIDA DO CURLING (NATAL.md §5.12): a faixa que as irmãs pintaram para a dupla. O pano é o azul dos Gatitos
  // (`gatitosAzul`), a letra e a barra amarelas; os mastros são cabos de vassoura de curling emprestados da cabana
  faixaDaTorcidaMastro: 0xc89058,
  faixaDaTorcidaPonteira: 0xf2c14a,
  faixaDaTorcidaVerso: 0x35609f,
  faixaDaTorcidaAmarra: 0xd2343f,
  // o balão do grito: o papel e o contorno
  gritoPapel: 0xfffdf6,
  gritoContorno: 0x2c2a3a,
  /*
   * A PROVA DO NOEL NA BOUTIQUE (o flashback do pedido da roupa de Papai Noel, `world/natal/provaDoNoel.ts`): o
   * macacão de rena de feltro (o marrom, a barriga clara, o chifre de feltro e o nariz vermelho aceso) e o elfo (o
   * verde da túnica e do chapéu, o vermelho da gola de pontas)
   */
  renaFeltro: 0x9a6744,
  renaFeltroClaro: 0xe2c29a,
  chifreDeFeltro: 0x6d4a2e,
  narizDeRena: 0xff3b3b,
  elfoVerde: 0x3d9a52,
  elfoVermelho: 0xd9434c,
  /*
   * A ESTRELA DA PONTA (o kit das coelhinhas, `world/natal/estrelaDaPonta.ts`): o pinheiro verde e o nevado (a túnica
   * e a manga), as bolinhas de cada um e a capinha de metal, a estrela de ouro e a de prata com o miolo de cristal, o
   * arame da molinha, a bengala doce (vermelha e a de gelo, o fundo e os filetes), as caixinhas de presente e a fita,
   * o festão de ouro e o de prata, e as luzinhas
   */
  estrelaPinho: 0x2f7d4b,
  estrelaPinhoManga: 0x25653d,
  estrelaPinhoNevado: 0xf1f5f8,
  estrelaPinhoNevadoManga: 0xdde7ee,
  estrelaBolaVermelha: 0xd8333f,
  estrelaBolaDourada: 0xeab53f,
  estrelaBolaAzul: 0x3e6fd2,
  estrelaBolaBranca: 0xf6f2ea,
  estrelaBolaPrata: 0xdde4ec,
  estrelaBolaGelo: 0xa8dcf5,
  estrelaBolaPerola: 0xf4ede2,
  estrelaCapinhaDourada: 0xd9b04a,
  estrelaCapinhaPrata: 0xb8c2cc,
  estrelaOuro: 0xf6c847,
  estrelaPrata: 0xdfe6ee,
  estrelaCristal: 0xfff6d6,
  estrelaCristalGelo: 0xd9f1ff,
  estrelaArame: 0xb39a5a,
  estrelaBengala: 0xd8343f,
  estrelaBengalaFundo: 0xfbf7f0,
  estrelaBengalaFilete: 0x2f8a55,
  estrelaBengalaGelo: 0x7fbfe3,
  estrelaBengalaFiletePrata: 0xb8c4d0,
  estrelaPresente: 0xc93a44,
  estrelaFita: 0xf0c24a,
  estrelaPresenteGelo: 0xb9d4ea,
  estrelaFitaPrata: 0xf4f7fa,
  estrelaFestaoOuro: 0xe9b43a,
  estrelaFestaoClaro: 0xfff0b0,
  estrelaFestaoPrata: 0xc9d3de,
  estrelaFestaoPrataClaro: 0xffffff,
  estrelaLuzVermelha: 0xff5a5a,
  estrelaLuzVerde: 0x6dea7d,
  estrelaLuzAzul: 0x6aa8ff,
  estrelaLuzAmarela: 0xffd86a,

  // o aeroporto da viagem dos bebitos (`world/aeroporto/`): o terminal de Guarulhos de memória — granito claro, aço
  // branco, ripado de madeira quente e a sinalização amarela de letra preta
  aeroCeu: 0xcfe6f3,
  // O TIÃO, o tatu-bola do despacho
  // o PIBBLE, o filhote CEO da WMB Airlines, e a mesa dele (as cores são as do desenho que o Renan mandou, 2026-12-22)
  pibblePelo: 0xb5a693, // castanho-acinzentado
  pibblePeloEscuro: 0x857665, // o nariz
  pibblePata: 0xcfb1a0, // as patas, o pelo já virando rosa
  pibbleTraco: 0x3b342f, // o risco do focinho e a boca
  pibbleRosa: 0xf3c0b5, // a barriga mais importante da empresa
  ceoMogno: 0x8a4a30,
  ceoMognoEscuro: 0x64331f,
  ceoOuro: 0xe6b84e,
  ceoCouro: 0x245a4c,
  ceoLouca: 0xfffaf3,
  tiaoCasco: 0xc79a62, // o casco dourado-areia (claro de propósito: cinza de tatu lia triste)
  tiaoCascoEscuro: 0x9a6f40, // a sombra entre uma placa e outra
  tiaoPele: 0xeccfa6, // a cara, a barriga e as patas
  tiaoOrelha: 0xf0a99a,
  tiaoUnha: 0xf6ead2,
  tiaoCouro: 0xa9682f, // o chapéu de vaqueiro
  tiaoCouroEscuro: 0x7a4620,
  tiaoColete: 0xff7a4d, // o colete do pátio
  tiaoRefletivo: 0xf3f79a,
  // A AGATHA, a coruja-das-torres da segurança
  agathaPena: 0xd9a35c, // o dourado das costas e da cabeça
  agathaPenaEscura: 0xa87440,
  agathaCara: 0xfff8ec, // o coração branco do rosto
  agathaBorda: 0xb67a3c, // a borda do coração
  agathaPinta: 0x8a6238,
  agathaBico: 0xf0c79a,
  agathaPata: 0xe9c39a,
  agathaTweed: 0x8b9468, // a capa e o boné de detetive
  agathaTweedEscuro: 0x5b6442,
  agathaVidroDaLupa: 0xdff2f5,
  // os TURISTAS e o vendedor (`entities/bichos/aeroporto/trajesDeViagem.ts`)
  turistaAzul: 0x9ccbe8, // a camisa passada do Bento, de aviõezinhos
  turistaCaqui: 0xcdb48a, // a bermuda dele e o chapéu de safári
  turistaCaquiEscuro: 0x9d8359,
  turistaPalha: 0xf2dca6,
  turistaFlorida: 0xf0643c, // a camisa havaiana do Beto
  turistaFolha: 0x1f8f7a,
  turistaBermuda: 0x3aa6a0,
  turistaChinelo: 0xffd24a,
  turistaCamera: 0x2d3138,
  turistaMeia: 0xfdfdf8,
  malinhaDoBento: 0x4f7fae, // a mala alinhada
  malinhaDoBeto: 0xe85d75, // a mala que não fecha
  sonecaRoxo: 0x8d7cc9, // o avental e os travesseiros do coala
  sonecaRosa: 0xf7a9c0,
  sonecaMenta: 0x9fdcc0,
  sonecaAmarelo: 0xffd98a,
  aviadorCouro: 0x8a5630, // a touca do Tiquinho
  // A DONA FILÓ, a vaca do café
  filoPelo: 0xfdf9f1,
  filoMancha: 0x4a3a35, // as manchas (um preto quente)
  filoFocinho: 0xf6b9b0,
  filoFocinhoEscuro: 0xd98a86,
  filoChifre: 0xead9b8,
  filoCasco: 0x5a463c,
  filoBlusa: 0xfff3df,
  filoAvental: 0xc8584e, // o xadrez vermelho
  filoFlor: 0xffb23e, // o ipê-amarelo atrás da orelha
  filoFlorMiolo: 0xe8862e,
  filoEsmalte: 0x4f86b8, // o bule de ágata azul
  filoCafe: 0x4b2a18,
  // O RAMÓN, o papagaio do alto-falante
  ramonPena: 0x4fb35a,
  ramonPenaEscura: 0x2f8545,
  ramonAmarelo: 0xffd548, // a cabeça amarela do papagaio mexicano
  ramonVermelho: 0xe0483e, // o ombro e o rabo
  ramonAzul: 0x3f74c4, // a ponta da asa
  ramonBico: 0xf3e3c3,
  ramonPata: 0xb9a48a,
  ramonVeludo: 0x7d2240, // o paletó de galã de novela
  ramonCetim: 0x35101d, // a lapela
  ramonRosa: 0xe8364f, // a rosa na lapela
  ramonBigode: 0x2b2024,
  // A AMÁLIA, a cegonha comissária
  amaliaPena: 0xfffdf8,
  amaliaPonta: 0x2c2f38, // a ponta preta da asa
  amaliaBico: 0xef6a4a,
  amaliaPerna: 0xe25f45,
  amaliaUniforme: 0x12607c, // o tailleur da WMB Airlines
  amaliaUniformeEscuro: 0x0c4459,
  amaliaLenco: 0xff7a66,
  amaliaManta: 0xf7c6cf, // a mantinha
  // O COMANDANTE THEMBA, o avestruz
  thembaPluma: 0x3a3338,
  thembaPlumaClara: 0x57494f,
  thembaBranco: 0xfdf8ef, // a ponta da asa e o rabo
  thembaPele: 0xf0b9a0, // o pescoço e as pernas
  thembaPeleEscura: 0xd9927a,
  thembaBico: 0xf0a254,
  thembaQuepe: 0x27325c,
  thembaCamisa: 0xffffff,
  // A CLOTILDE, a galinha copiloto
  clotildePena: 0xf6dcb4,
  clotildePenaEscura: 0xd9a869,
  clotildeCrista: 0xe2483f,
  clotildeBico: 0xf5b23c,
  clotildeColete: 0x27325c,
  clotildeOvo: 0xfff4e2,
  aeroGranito: 0xe9e6df,
  aeroGranitoEscuro: 0x8d8c8a,
  aeroParede: 0xf0eee8,
  aeroAco: 0xf6f8f9,
  aeroAluminio: 0xc9d0d5,
  aeroGrafite: 0x3c444c,
  aeroPreto: 0x1c2127,
  aeroRipado: 0xc68a52,
  aeroRipadoEscuro: 0x8a5a34,
  aeroPlaca: 0xffc72c,
  aeroPlacaTinta: 0x191b1f,
  aeroTatil: 0xf0b92f,
  aeroBorracha: 0x33383e,
  aeroVidro: 0xbfe3ee,
  aeroTela: 0x0e2438,
  aeroTelaClara: 0x4cc3e8,
  // a companhia de brincadeira, WMB Airlines: o azul-petróleo e o coral
  aeroMarca: 0x0f6e84,
  aeroMarcaClara: 0x35a7b8,
  aeroCoral: 0xff7a66,
  aeroCourino: 0x2f3b46,
  aeroCourinoAzul: 0x3d7f96,
  aeroAmareloCarrinho: 0xf2b632,
  aeroFilme: 0xbdeed8,
  aeroOceano: 0x4aa9cf,
  aeroContinente: 0x8ccf74,
  aeroSeda: 0xf5ead2,
  aeroBambu: 0xd9b26c,
  aeroVasoBranco: 0xf4f2ec,
  aeroTerra: 0x5a4030,
  aeroAsfalto: 0x5d6269,
  aeroTaxi: 0xf7f7f3,
  /** a avenida e o estacionamento do aeroporto (`world/aeroporto/avenidaDoAeroporto.ts`, `estacionamentoPremium.ts`) */
  aeroPista: 0x4a4f57,
  gramaDaPista: 0x93d063,
  aeroAguaFunda: 0x2f7f95,
  /** as nuvens fofas do céu do aeroporto: o alto, a barriga azulada e a que está mais longe */
  nuvemPorCima: 0xffffff,
  nuvemPorBaixo: 0xc4def2,
  nuvemLonge: 0xdff0fb,
  aeroLuzQuente: 0xffe9b8,
  aeroPalmeiraTronco: 0xcfc9bc,
  aeroPalmeiraAnel: 0xa8a294,
  aeroPalmito: 0x8fb35a,
  aeroPalmaFunda: 0x3f7a45,
  aeroPalmaClara: 0x86b957,
  aeroLuzDePista: 0xfff6da,
  aeroLuzVerde: 0x63f0a0,
  aeroLuzVermelha: 0xff5a4f,
  // as malas: a do Ari (manteiga com couro caramelo) e a do Renan (grafite com verde)
  malaDoAri: 0xffd98a,
  malaDoAriQuina: 0xb87443,
  malaDoRenan: 0x3b434d,
  malaDoRenanQuina: 0x5ecb8f,
  malaRoda: 0x24282d,

  // ================================================== OS CHALÉS DO RIO (`docs/CHALES.md`)
  // a água do rio da serra: verde-água na beira, esmeralda no fundo
  rioRaso: 0x9fe3cf,
  rioMeio: 0x55bfb6,
  rioFundo: 0x2f96a3,
  rioMaisFundo: 0x226f86,
  rioCrista: 0xd6f7ec,
  rioEspuma: 0xffffff,
  rioCeu: 0xd2effa,
  rioMata: 0x3f7d63,
  // a margem: a grama vira terra, a terra vira areia de rio e o leito é de seixo
  margemTerra: 0x9c7a52,
  margemAreia: 0xd9c194,
  margemMolhada: 0xa88c62,
  leitoFundo: 0x6d8f86,
  gramaDaSerra: 0x7cb84a,
  chaoDaMata: 0x86a552,
  agulhasSecas: 0xb8895a,
  chaleTrilhaDeTerra: 0xdcbd90,
  trilhaBeira: 0xb9965f,
  // a madeira dos chalés
  chaleTora: 0xb87b48,
  chaleToraEscura: 0x8a5733,
  chaleTabua: 0xc98d57,
  chaleTabuaClara: 0xe0b380,
  chaleViga: 0x6f4529,
  chaleMuralClaro: 0xe9c393,
  chaleSombraQueimada: 0x4a2c1a,
  chaleTelha: 0x7d5a44,
  chaleTelhaClara: 0x96705a,
  chaleTelhaEscura: 0x644636,
  chaleTelhaVerde: 0x5f7f5c,
  chaleTelhaVinho: 0x8d4a45,
  chaleTelhaAzul: 0x567289,
  chalePedra: 0xa7a296,
  chalePedraClara: 0xc3beb1,
  chalePedraEscura: 0x858074,
  chaleRejunto: 0xd9d3c4,
  chaleReboco: 0xf3e6cd,
  chaleCaixilho: 0xfff6e4,
  chaleVidroAceso: 0xffd58a,
  /** a janela de quem apagou a luz (o último chalé) */ chaleJanelaApagada: 0x2b3142,
  chaleVidro: 0x9fd0da,
  chalePortaVermelha: 0xc9584a,
  chalePortaVerde: 0x4f8a63,
  chalePortaAzul: 0x4f86a8,
  chalePortaAmarela: 0xe9b44c,
  chalePortaLilas: 0x9a7bb8,
  chaleFerro: 0x4a4540,
  chaleLatao: 0xe0b458,
  chaleTerraDeVaso: 0x6b4a34,
  chaleFumaca: 0xf4f2ee,
  // o Chalé VIP: ardósia, cedro, aço escuro, linho e a água acesa
  vipTelha: 0x4d5a66,
  vipCedro: 0xd99a5e,
  vipCedroClaro: 0xe8b47c,
  vipAco: 0x3b3d44,
  vipLinho: 0xf6ecdc,
  /** o felpudo do roupão e da toalha de peixinho (`world/roupaoDePeixinho.ts`) */
  roupaoFelpudo: 0xfffaf0,
  vipManta: 0xb5654f,
  vipAgua: 0x7edbe0,
  vipAguaFunda: 0x3fb0bd,
  vipFogo: 0xff9a3c,
  vipFogoClaro: 0xffdc7a,
  // a floresta
  pinheiroAltoFundo: 0x2c6148,
  pinheiroAltoMeio: 0x3f8259,
  pinheiroAltoClaro: 0x6fb06a,
  pinheiroAltoAzulado: 0x4c8f86,
  casaca: 0x7a5238,
  casacaClara: 0x9b6d49,
  betulaBranca: 0xf1ece0,
  betulaRisco: 0x5b5148,
  betulaFolha: 0xb9cf5c,
  betulaFolhaClara: 0xd9e07a,
  musgoClaro: 0x9dbd55,
  cogumeloVermelho: 0xe2564a,
  cogumeloCaramelo: 0xc98a4e,
  chaleMarcaVelha: 0xf3dcae,
  // ---- a Villa Koisa (docs/O-AVESSO.md)
  koiVermelha: 0xe0452f, koiVermelhaClara: 0xff8a5c, koiPerola: 0xfff3dc, koiLuaCheia: 0xfff0c4, koiLuaLuz: 0xffe9c0, pegadaMolhada: 0x3f6a63, papelTimbrado: 0xfdf6e3,
  koiNoite: 0x2a2733, koiNoiteClara: 0x4b4660, koiTraco: 0xfff3e4, koiOlho: 0x14121a, koiBochecha: 0xff9fb0,
  avessoCeu: 0x2a1b63, avessoCeuAlto: 0x120b38, avessoHorizonte: 0x7a5bd0, avessoNevoa: 0x4a379c, avessoLuz: 0x8c96f2, avessoSol: 0xb9b4ff, avessoLua: 0xcbbcff, avessoSombra: 0x0d0730, avessoEstrela: 0xe8e2ff,
  avessoBruma: 0xa98cff, avessoAceso: 0x58f0e0, avessoAcesoRosa: 0xff6fd0, avessoAcesoAzul: 0x6f8cff, avessoPe: 0xcfc4ff, avessoChapeu: 0x7a3fd0, avessoChapeuRosa: 0xd0409c, avessoChapeuAzul: 0x3a55d8, avessoLamela: 0xf0c8ff, avessoEscuro: 0x07031c,
  avessoLuva: 0xe9e4f6, avessoColarinho: 0x9a8fc4, avessoChapeuCoco: 0x2a1b4c, avessoFitaDoChapeu: 0xd0409c, avessoCoroa: 0xf2b53a, avessoPasta: 0x6a3a5c, avessoPapel: 0xdcd8f2, avessoPapelMolhado: 0xa9a8dc, avessoTinta: 0x5a2f9c, avessoCarimbo: 0xc23c86, avessoTerraFunda: 0x1c1233, avessoTerraSolta: 0x5b3f78,
  avessoOuro: 0xd9861c, avessoMadeira: 0x3b2456, avessoFolha: 0x3c86a8, avessoFolhaClara: 0x4a9fc0, avessoFolhaFunda: 0x356f9c, avessoFolhaNova: 0x6cc4dc, avessoXicara: 0xc9c3d6, avessoXicaraRosa: 0xd6a0c4, avessoXicaraAzul: 0x9db6dc, avessoXicaraLilas: 0xb49fdc, avessoMeia: 0xff6fb4, avessoSapato: 0x3a2370, avessoCara: 0xfff0e2,
  avessoRioRaso: 0x6f7bf0, avessoRioMeio: 0x3f46c8, avessoRioFundo: 0x2b2a94, avessoRioMaisFundo: 0x1a1560, avessoRioCrista: 0x8fb0ff, avessoRioEspuma: 0xd9d4ff, avessoLanterna: 0xffdca8,
  // (a Cachoeira no Escuro: a pedra de cada andar, apagada e acesa, e as paredes)
  escuroPegada: 0xffc46b, escuroMinha: 0x62f2e2, escuroLume: 0xd8ff7a, escuroPreto: 0x150f3a, escuroRaiz: 0x4a2f63, escuroRaizClara: 0x8a5fa6, escuroAnel: 0xe9b27a, escuroTerra: 0x2a1c48, escuroVeia: 0x3fd8cf,
  escuroCapaA: 0x8c3f8f, escuroCapaB: 0x3f5fb8, escuroCapaC: 0x2f8f94, escuroCapaD: 0xb4567a, escuroPagina: 0xf3e6cf, escuroEstante: 0x3d2450, escuroEstanteClara: 0x5f3b74, escuroOuro: 0xe8b95a,
  escuroNuvem: 0xd9ccff, escuroNuvemFunda: 0x6f5cc0, escuroFronha: 0xf4ecff, escuroListra: 0x9fb4ff, escuroLua: 0xffe9b0, escuroEstrela: 0xffdf8a, escuroEstrelaFunda: 0xb98a4a, escuroTelha: 0x59376e, escuroParede: 0x8378b8, escuroJanela: 0xffd98a,
  // (a Pescaria que Dança: o céu dentro do lago, a estrelinha, o globo e os achados)
  dancaCeu: 0x1a1258, dancaCeuClaro: 0x4536b0, dancaPoeira: 0xb98cff, dancaEstrela: 0xffd25e, dancaEstrelaClara: 0xfff6d0, dancaRoda: 0x9fd8ff, dancaCheio: 0xff7fc8, dancaVazio: 0x3a2f86, dancaGlobo: 0xdcd4ff, dancaGloboClaro: 0xffffff, dancaGloboFundo: 0x8f84d8,
  dancaMeiaA: 0xff7f9e, dancaMeiaB: 0xfff1e0, dancaMeiaC: 0x58b8c9, dancaPato: 0xfffaf0, dancaPatoMancha: 0x3d3450, dancaFocinho: 0xffa9bd, dancaSino: 0xf2b53a, dancaColher: 0xc3cbe0, dancaColherFunda: 0x8f99b8, dancaSete: 0xffb84a, dancaSeteFundo: 0xd9762f,
  // (os chaveiros esquisitos e a koisinha)
  esqPele: 0xf3b9a2, esqPeleFunda: 0xd98d7c, esqPeleClara: 0xffd6c4, esqAgua: 0x8fd6f2, esqAguaClara: 0xd6f3ff, esqMolho: 0x6f4bb8, esqMeia: 0xf6f1ff, esqLiga: 0xc23c50, esqChumbo: 0x8d93a6, esqChumboClaro: 0xc3c9d8,
  esqKoisa: 0x6a4fe0, esqKoisaClara: 0xa88cff, esqKoisaFunda: 0x3b2a9c, esqKoisaBarriga: 0x8ff0e0, esqPneu: 0x3a3448, esqMetal: 0x8a78d8, esqMetalRoxo: 0xc45ae0, esqMetalFinal: 0x54e6d4,
  esqPeleAri: 0xf2cfb2, esqPeleRenan: 0xefc8a4, esqOlhoAri: 0x4a3328, esqCabeloAri: 0x8f5c33, esqCabeloAriLuz: 0xa9713f, esqCabeloRenan: 0x1f1712, esqCabeloRenanLuz: 0x3a2d26, esqCamisaAri: 0xf8f5f0, esqCamisaRenan: 0x8d8f97, esqMoletom: 0x25262d, esqAboboraBlush: 0xff6f5e,
  cogumelao: 0xd9ccff, cogumelaoFundo: 0x9c86d8, cogumelaoRosa: 0xf0a8dc, cogumelaoNariz: 0xff9ccf, cogumelaoChapeu: 0x8a3fc9, cogumelaoChapeuFundo: 0x4d2392, cogumelaoPinta: 0xe9defc, cogumelaoBoca: 0x3a1747, cogumelaoLinha: 0x4a2c6e, cogumelaoLingua: 0xe0609c, cogumelaoGorro: 0x3f6fd8, cogumelaoGorroListra: 0xe6ecff, cogumelaoPompom: 0xfff2c8, cogumelaoBota: 0xc2387e, cogumelaoSola: 0x5a2350, cogumelaoMeia: 0xf3eaff, pintaAzul: 0x58c8ff, pintaRoxa: 0xe070ff, pintaFinal: 0xf6fff8, penaDoAvesso: 0xff7fd6, penaDoAvessoFunda: 0x8a4fe0, bolotaPreta: 0x1b1430,
  koisinha: 0x3a2f9e, koisinhaBeira: 0x1e1760, koisinhaCoracao: 0xff6fd0, koisinhaOlho: 0xcfc4ff,
  cogumeloAzul: 0x4f7dff,
  cogumeloLilas: 0xa45cff,
  cogumeloPinta: 0xeaf2ff,
  chaleCogumeloPe: 0xfaf1df,
  florDaMataRosa: 0xf59ac0,
  florDaMataLilas: 0xb59af0,
  florDaMataBranca: 0xfffaf0,
  florDaMataAmarela: 0xffd45e,
  florDaMataAzul: 0x7fb4f5,
  // a madeira que o castor roeu, e o barro da barragem
  roidoClaro: 0xf0cf95,
  roidoMiolo: 0xe2b574,
  barroDaBarragem: 0x7c5f45,
  gravetoCinza: 0xa28d74,
  gravetoMarrom: 0x86613f,
  // os castores
  castorPelo: 0x9a6238,
  castorPeloEscuro: 0x77482a,
  castorBarriga: 0xd9a871,
  castorFocinho: 0xe8c495,
  castorNariz: 0x3a2822,
  castorDente: 0xffb35c,
  castorRabo: 0x5b4a44,
  castorRaboRisco: 0x43352f,
  castorPe: 0xc07a45,
  castorBochecha: 0xb0763f,
  castorCapacete: 0xffc53d,
  castorLenco: 0xd8584c,
  castorLencoClaro: 0xfff1dc,
  castorFolha: 0x7fbf4f,
  // o barquinho de papel do Gravetinho (dobrado do mapa do condomínio), as boinhas de braço e a tinta das letras dele
  papelDoMapa: 0xfff6e0, mapaRio: 0x7fcbe0, mapaRioBeira: 0x4a9fc0, mapaTrilha: 0xc98e4e, mapaMata: 0x6fa84c, mapaChale: 0xb5703f,
  boinhaCoral: 0xff7a5c, boinhaBranca: 0xfffaf0, boinhaBico: 0xffd15c, carvaoDoCastor: 0x4a3a34, castorBoca: 0x8c3a3a, castorLingua: 0xff9a94,
  // a boia de dois lugares e o cais
  boiaAmarela: 0xffd15c,
  boiaBranca: 0xfffaf0,
  boiaCoral: 0xff8a73,
  // o ofurô
  ofuroAgua: 0x8fdcd6,
  vaporClaro: 0xffffff,
  // as montanhas ao longe
  serraPerto: 0x7fb1a0,
  serraMeio: 0x9cc7c4,
  serraLonge: 0xbcdce0,
  serraNeve: 0xf4fbfd,
  sombraDaMata: 0x6f8a5e,

  // ---- os CHAVEIROS da cintura (`world/chaveiros.ts`): o metal da argola por raridade e o ouro das douradas
  chaveiroAco: 0xcfd6dd,
  chaveiroRose: 0xe8a79a,
  chaveiroOuroFundo: 0x7a4a14,
  chaveiroOuro: 0xe0a02e,
  chaveiroOuroClaro: 0xffe9a3,
  chaveiroOlho: 0x2b2430,
  /** a Drooling Capy e a Bunni (os de desenho, com o traço preto em volta) */
  capyTraco: 0x17110f, capyMarrom: 0xc8874a, capyEscuro: 0x8f5a2c, capyAmarelo: 0xffd248, bunniRosa: 0xffd6e4, bunniLaco: 0xff4f8b, babaClara: 0xbdeaff, bunniBoca: 0xa52c44,
  /** de rainha e de bobo da corte */
  capyVermelho: 0xdb3a2c, capyCreme: 0xffedc2, bunniManto: 0xf4472f, bunniLacoClaro: 0xff8dbb,
  chaveiroBlush: 0xf6a5a5,
  chaveiroVidro: 0x4a6f92,
  chaveiroCoracao: 0xe2495f,
  chaveiroCoracaoVivo: 0xffd9cf,
  chaveiroPistache: 0xb5d68b,
  chaveiroPatinho: 0xffd24a,
  chaveiroEspuma: 0xffffff,
  chaveiroLouca: 0xf4f7fa,
  cogumeloDaNoite: 0x4fd6c9,
  cogumeloDaNoiteClaro: 0xd8fff4,
  cogumeloDaNoitePe: 0xdff3ee,
  // (a segunda leva: o Cinnamoroll e as coisas do jogo)
  poteVidroDoChaveiro: 0xcfeef2,
  poteVidroDaNoite: 0x24406e,
  chaveiroFrisbeeSulco: 0xe8623f,
  chaveiroCinna: 0xfbfdff,
  chaveiroCinnaOlho: 0x3d8fd1,
  chaveiroNuvem: 0xf6fbff,
  chaveiroNuvemFundo: 0xb9d9f0,
  chaveiroPena: 0xfffaf0,
  chaveiroNota: 0xf27a9b,
  chaveiroFitilho: 0x7b4fa3,       // o chapéu de bruxa da abóbora
  chaveiroPapel: 0xe86a8d,         // a forminha do brigadeiro
  chaveiroCocoRalado: 0xfff6e6,
  chaveiroPatim: 0xf49ab6,
  chaveiroPatimClaro: 0xffd3df,
  // ---- a segunda coleção (`world/chaveiros/turma.ts`)
  // a Rubina, a melhor amiga do Ari: o cabelo preto de cachos, a pele, a boca vermelha, a prata do medalhão e a maquiagem de palhacinha
  rubinaPele: 0xf3d0b8, rubinaPo: 0xf6f1f2, rubinaCabelo: 0x1c1a22, rubinaCabeloLuz: 0x413e50, rubinaBoca: 0xc4283c, rubinaBocaEscura: 0x5a1a2c, rubinaPrata: 0xc3c8d2, rubinaNariz: 0x6f717e, rubinaPreto: 0x201e26, rubinaPano: 0xfaf8f4, rubinaSombra: 0xfdfcff, rubinaRubi: 0xb8182f,
  // a Hello Kitty: o laço, o macacão, o nariz, e o moranguinho da rara
  kittyBranco: 0xfffdfb, kittyLaco: 0xe0293a, kittyLacoRosa: 0xf784a8, kittyMacacao: 0x3f74c9, kittyNariz: 0xf7c52f, kittyMorango: 0xe53b4a, kittySemente: 0xffe08a, kittyFolha: 0x58a94c,
  // o que veste a turma: o Papai Noel, o presente, a rena, o capacete da Estella
  chaveiroSanta: 0xd3303c, chaveiroNeve: 0xfffaf2, chaveiroPinheiro: 0x3f8a54, chaveiroPinheiroClaro: 0x5cab66, chaveiroRena: 0xa8713f, chaveiroRenaClara: 0xd9ab78, chaveiroGalhada: 0x7a5231, chaveiroPresente: 0x2f9a8c, chaveiroFita: 0xffd25a, chaveiroCapacete: 0xe5636b, chaveiroSuco: 0xffa62e, chaveiroGelo: 0xcdeefb, chaveiroLuaCheia: 0xffe08c, chaveiroSolRaio: 0xffa63a, chaveiroSolMiolo: 0xffd257, chaveiroEstrelona: 0xffd64f, chaveiroSopa: 0xf0a03c, chaveiroAquario: 0x7fd0e6, chaveiroPeixinho: 0xff8a4c,

  // ---- a RODA DA SORTE (`world/chales/rodaDaSorte.ts`): as bolotas do rio, os copos de cobre e as luzinhas
  bolotaCrua: 0xb98a55, bolotaCruaClara: 0xd9b27c,
  bolotaChapeu: 0x7a5232, bolotaChapeuClaro: 0x9c6d43,
  bolotaVerde: 0x7ba654, bolotaCoral: 0xe27d63, bolotaAzul: 0x5a9fc4, bolotaAmarela: 0xe8b84b, bolotaLilas: 0xa489cf, bolotaMenta: 0x6fc0a6,
  bolotaComum: 0x6fa9d6, bolotaRara: 0xef8fa6, bolotaDourada: 0xffc52e, bolotaSecreta: 0xb03a52,
  cobreDaRoda: 0xcf8455, cobreDaRodaClaro: 0xeaa878,
  luzinhaDaRodaApagada: 0xc9a878, luzinhaDaRodaAcesa: 0xffe9a8, luzinhaDaRodaOuro: 0xffc93c,
  // (a roda da vovó: o rosa, o lilás, a manteiga e a menta das pás e do xale, e o coque prateado)
  vovoRosa: 0xee8fa8, vovoLilas: 0xb79ad9, vovoManteiga: 0xf8dd8e, vovoMenta: 0x8fcfb0, vovoPrata: 0xdcd6d6,
  castorEntalhado: 0xc08a55, castorEntalhadoClaro: 0xe2bb86, castorEntalhadoEscuro: 0x7c4f2e,
  raioComum: 0xcfe8f7, raioRaro: 0xffd3dc, raioDourado: 0xffe6a0, raioSecreto: 0xffc9b0,
  moedinhaDoRio: 0xcc8250, moedinhaDoRioClara: 0xf0b98a,
  // ---- a PESCARIA SEM ANZOL (`world/chales/peixes.ts`, `varaDeCestinha.ts`)
  peixeBolota: 0xf3bb62, peixeBolotaCapa: 0x9a6237, peixeBolotaBarriga: 0xffe6bb,
  peixeLambari: 0xe3f4f5, peixeLambariDorso: 0x8fc7d6, peixeLambariCauda: 0xf26b4c,
  peixeCarpa: 0xfff3e4, peixeCarpaMancha: 0xf27a3d,
  peixeListrado: 0xffd65c, peixeListra: 0x6d4a9c, peixeListradoCauda: 0xf59ac0,
  peixeBigode: 0xa79be0, peixeBigodeClaro: 0xe6e0ff, peixeBigodeFio: 0xf6f1ff,
  peixeOlho: 0x2b2340, peixeBlush: 0xf58fa0, peixeBoca: 0xe07a86,
  miolinho: 0xf7dca8, miolinhoCasca: 0xcf9350,
  panoXadrezMeio: 0xf6b0a4, vimeClaro: 0xe6bb78, vimeEscuro: 0xb98146,
  bambu: 0xd9c06a, bambuNo: 0xa98c3f, linhaDePesca: 0xfdfaf0, boinhaVermelha: 0xe85a4f,
  tralhaBota: 0x4f8f6a, tralhaBotaSola: 0x33493d, tralhaPatinho: 0xffd23f, tralhaBico: 0xf58a3a, tralhaLata: 0xc9d3db, tralhaXicara: 0xf3a7b8, tralhaLente: 0x7ec4e8, tralhaGuarda: 0xf0566e,
  confianca: 0xf2607d, confiancaVazia: 0x5c3550, confiancaBorda: 0xfff6ea,
  // ---- a CASA GRANDE por dentro: o dono do condomínio (um ursão de terno), o peixe secretário e os aquários
  ursaoPelo: 0x5c4133, ursaoPeloClaro: 0x7d5a47, ursaoFocinho: 0xd3ad87, ursaoPrata: 0xdad3ca, ursaoNariz: 0x2b1f1d, ursaoBoca: 0x7a2f35, ursaoLingua: 0xe88a88,
  ursaoTerno: 0x3a4d78, ursaoTernoLapela: 0x566ca0, ursaoColete: 0x8e3b49, ursaoCamisa: 0xfdf8ee, ursaoGravata: 0x2f918d, ursaoSapato: 0x3c2824, ursaoOuro: 0xe6b34a,
  nemesioEscama: 0xf98a35, nemesioEscamaClara: 0xffb45c, nemesioBarriga: 0xffe9c9, nemesioVeu: 0xffc58a, nemesioVeuPonta: 0xfff0dc, nemesioGravata: 0x2b2a38,
  aquarioFundo: 0x0e557d, aquarioMeio: 0x2495ba, aquarioClaro: 0x7fdce0, aquarioLuz: 0xd2fbf2, aquarioAreia: 0xf1dcb0, aquarioPedra: 0x7f8ba6,
  coralRosa: 0xf57f97, coralLaranja: 0xff9a5a, coralRoxo: 0x9a78d6, coralAmarelo: 0xffd56b, algaClara: 0x7ccf73, algaFunda: 0x3d9a72,
  peixePalhaco: 0xff7b2e, peixeCirurgiao: 0x2f66e0, peixeCirurgiaoCauda: 0xffd83b, peixeBorboleta: 0xffdf45, peixeNeon: 0x2fd0ee, peixeNeonCauda: 0xf2425e, peixeDisco: 0xe56a4a, peixeDiscoRisco: 0x4fc7c4, peixeBaiacu: 0xf2d489, peixeBaiacuPinta: 0xb98544, peixeArraia: 0x6f86b8, peixeArraiaBarriga: 0xe9eefa, cavaloMarinho: 0xffb03b, cavaloMarinhoCrista: 0xf07a4a, aguaViva: 0xf7b6e2, aguaVivaLuz: 0xffe3f6,
  gabineteParede: 0x5f7d74, gabineteLambri: 0x7a4a2e, gabineteLambriClaro: 0x986040, gabineteCouro: 0x2f6a5c, gabineteTapete: 0x9c3f45, gabineteTapeteBorda: 0xe8c27a,
  // ---- o AEROPORTINHO da cidadezinha (`scenes/aeroportinho.ts`): o Caramelo que faz tudo, a estação, a pista de grama e o táxi
  carameloPelo: 0xdb9648, carameloEscuro: 0xb06f2f, carameloClaro: 0xffe3b4, carameloNariz: 0x30231f, carameloLingua: 0xf08a8f, carameloLenco: 0xd8453a, carameloLencoClaro: 0xfff0dc,
  falaCaramelo: 0xd98a2e, // o pelo dele, um tico mais aceso
  boneDeMalas: 0xf0803c, quepeDaAlfandega: 0x33507a, boinaDoTaxi: 0x7d6a4c, boinaDoTaxiClara: 0xa89470, foneDaTorre: 0x3f4652, toucaDoCafe: 0xfffaf0,
  estacaoParede: 0xfff3dc, estacaoFaixa: 0x4f93a8, estacaoMadeira: 0x9a6538, estacaoMadeiraClara: 0xc89058, estacaoTelha: 0xd0764c, estacaoTelhaClara: 0xe39768, estacaoPorta: 0x3f8296,
  estacaoPiso: 0xc9684a, estacaoPisoClaro: 0xf2d9b0, estacaoVidro: 0xbfe3ea,
  pistaDeTerra: 0xcfa878, pistaDeTerraClara: 0xe2c294, pistaCapim: 0x93bd5e, pistaCapimClaro: 0xa9cc72, pneuBranco: 0xfaf6ea, pneuDentro: 0x4a4744, birutaListra: 0xf07a3a, birutaClara: 0xfff7e8,
  morroPerto: 0x86b368, morroMeio: 0x9cc48c, morroLonge: 0xb5d3b6, casinhaRosa: 0xf4b3a6, casinhaAzul: 0x9cc9dc, casinhaAmarela: 0xf8d98a, casinhaVerde: 0xb4d6a4, igrejinha: 0xfffaf0,
  burrinhaPelo: 0x9c8f8a, burrinhaClaro: 0xf3e9dd, burrinhaCrina: 0x5d5250, burrinhaCasco: 0x453b38, cestoDePalha: 0xd9ab63, cestoEscuro: 0xb07f3f, mantaDaBurrinha: 0xe0604a, mantaClara: 0xffe2a6, mantaAzulDaBurrinha: 0x4f93a8,
// as férias do Capy (`world/aeroporto/coisasDoCapy.ts`): a camisa de laranjinhas, a mala e o pato de borracha
  capyCamisa: 0x57c3c0, capyCamisaBarra: 0xfff3df, capyMala: 0xe0673f, capyForro: 0xf6e2bd,
  unicornioRosa: 0xff9fc4, unicornioClaro: 0xfff0f5, unicornioCrina: 0xf0619f, unicornioLilas: 0xc9a2ec,
  // ---- a SALA DOS DESTINOS (`scenes/salaDosDestinos.ts`) e os peixinhos do resort (`world/chales/nome.ts`)
  destinoNoite: 0x213a66,
  destinoPiso: 0x263f70,
  destinoNoiteFunda: 0x14244a,
  destinoNoiteClara: 0x355a92,
  destinoCreme: 0xf7f0e2,
  destinoCremeSombra: 0xe2d6c1,
  destinoLatao: 0xd6a54a,
  destinoLataoClaro: 0xf2d08a,
  destinoEstrela: 0xfff2c9,
  destinoVeludo: 0xd9705f,
  destinoVeludoFundo: 0xb95648,
  /** a ilha flutuando: a nuvem e a barriga dela, e as camadas da terra cortada */
  destinoNuvem: 0xffffff,
  destinoNuvemSombra: 0xbfd0ea,
  destinoTerraClara: 0xb07f55,
  destinoTerra: 0x8a5f41,
  destinoTerraFunda: 0x5f4334,
  /** as carpas do coração */
  koiLaranja: 0xf0803c,
  koiLaranjaFundo: 0xd45f28,
  koiCreme: 0xfff4e2,
  koiPreto: 0x2f3440,
  patoSombra: 0xe9b23c, bicoDeBorracha: 0xff8b3d, bicoDeBorrachaSombra: 0xe06f28,
  potroPelo: 0xb9713f, potroClaro: 0xf1dcbd, potroCrina: 0xf6e7c8, laranjaDaEstrada: 0xf49b32,
  cabritaBranca: 0xfff8ec, cabritaCaramelo: 0xd9995c, cabritaPreta: 0x59504e, cabritaChifre: 0xcdb58e, sininhoDaCabrita: 0xf0c04a,
  fogaoVermelhao: 0xb8493a,
  taxiCreme: 0xffedc4, taxiAmarelo: 0xf7bd3c, taxiMadeira: 0xa56b3a, taxiMadeiraClara: 0xd6a066, taxiCouro: 0xa8503c, taxiCromo: 0xe3e6e6, taxiPneu: 0x3a3836, taxiPreto: 0x3b3a40, taxiBarro: 0xb98d5c, taxiLuz: 0xffe9a4, taxiVidro: 0xcbe8ec,

  /*
   * CACHOEIRA ACIMA (o minigame da subida, `docs/CHALES.md`): a laje morna (o descanso tem que se ler de longe contra a
   * água turquesa), o bambuzal da tarde, os bordos, as cerejeiras da aurora, a lanterna da noite, o ouro das escamas e os
   * bichinhos do caminho
   */
  subidaLaje: 0xd3c5a4, subidaLajeClara: 0xe9dcbd, subidaLajeEscura: 0x9c8f78,
  subidaEspumaSombra: 0xbfe3ee, /** o branco da espuma: um tico frio, porque o sol da subida é quente */ subidaBranco: 0xecf8ff,
  subidaBambu: 0x7fae4c, subidaBambuClaro: 0xc6dc7e, subidaBambuFolha: 0x5f9a47,
  subidaBordoFundo: 0xb8452f, subidaBordo: 0xe0693a, subidaBordoClaro: 0xf7a24e,
  subidaCerejeiraFundo: 0xe08fae, subidaCerejeira: 0xf6b8cc, subidaCerejeiraClara: 0xffe0e9,
  subidaLanterna: 0xb9b7c4, subidaLuz: 0xffd98a,
  subidaEscama: 0xffc83d, subidaEscamaClara: 0xffeba0, subidaEscamaFunda: 0xe39a1f, subidaCarpa: 0xffd657, subidaCarpaRisco: 0xf0a32c,
  subidaTronco: 0xa8713f, subidaTroncoClaro: 0xc99158, subidaTroncoCorte: 0xf0d2a0, subidaPodre: 0x8f8a72, subidaPodreClaro: 0xb5af8f,
  subidaNinfeia: 0x5fb85a, subidaNinfeiaClara: 0x9bdc77, subidaNinfeiaFlor: 0xffb3cf,
  subidaCasco: 0x5d8a4a, subidaCascoClaro: 0x9cc063, subidaCascoJunta: 0x3f5f38, subidaTartaruga: 0x86b85d,
  subidaCapivara: 0xa9744a, subidaCapivaraClara: 0xc99566, subidaCapivaraEscura: 0x6f4a30,
  subidaLontra: 0x8a6047, subidaLontraClara: 0xe9cfae, subidaLontraEscura: 0x4f362a,
  subidaSapo: 0x63bf55, subidaSapoClaro: 0xd8f0a0, subidaLingua: 0xff7f96,
  subidaDragao: 0x2fa6a0, subidaDragaoClaro: 0x9be3cf, subidaDragaoCrina: 0xff8a4c,

  /*
   * O OFURÔ LOTADO (o minigame dos abraços, `docs/CHALES.md`): o fundo do olho e a boca dos hóspedes, a roupa de banho, o
   * hinoki da tina, a água de sais, o vapor e o fim de tarde da varanda
   */
  ofuroOlhoFundo: 0x6d5560, ofuroBoca: 0x8a3446, ofuroLingua: 0xff8f9f, ofuroToalha: 0xfffaf0,
  ofuroPatinhoClaro: 0xffeaa6, ofuroPatinhoAsa: 0xf7bd36, ofuroBicoEmbaixo: 0xcf9f4f, ofuroLente: 0x8fd6ee, ofuroTouca: 0xff9db8, ofuroToucaBabado: 0xffc4d4, ofuroBarba: 0xf2ede6, ofuroPibbleOrelha: 0x9a8875, ofuroPibbleClaro: 0xe3d3c2,
  ofuroAguaRasa: 0x5fd8d2, ofuroAguaFunda: 0x1c8fa8, ofuroAguaLuz: 0xeafff4, ofuroEspuma: 0xffffff,
// O PEDIDO DO DIA (`world/chales/pedidoDoDia.ts`): a caixinha de recados e as coisas que os moradores perdem
  recadoTelha: 0xd05a4c, recadoPapel: 0xfff3d6, marmitaVerde: 0x86c9a8, marmitaLata: 0xe9e4d4, barroMolhado: 0x6b4a36, pedraMagica: 0x8fe0f0, gravataDePeixinhos: 0x2f5f8f,
  hinoki: 0xe6bd86, hinokiClaro: 0xf3d3a2, hinokiEscuro: 0xc99860, hinokiFundo: 0xecc994, hinokiFundo2: 0xe6c08a, ofuroCobre: 0xd08a52, ofuroPlaca: 0x6f4327, ofuroPlacaLetra: 0xffe9c2,
  ofuroCeuAlto: 0x7d8fd6, ofuroCeuMeio: 0xf7b7a3, ofuroCeuBaixo: 0xffe3b0, ofuroSol: 0xfff1c4, ofuroSerra1: 0xc7a7cf, ofuroSerra2: 0xa795cc, ofuroSerra3: 0x86a7b4, ofuroNuvem: 0xfff0e4,
  ofuroLanterna: 0xffb35c, ofuroLanternaClara: 0xffd08a, ofuroCorda: 0xf5ead2, ofuroCordaVermelha: 0xd8453f, ofuroDeque: 0xb98052, ofuroDequeClaro: 0xcf9a68, ofuroDequeEscuro: 0x94623d,

} as const;

export type PaletteKey = keyof typeof PALETTE;
