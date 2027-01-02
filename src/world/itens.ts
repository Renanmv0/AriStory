import { NATAL_DO_ARI, NATAL_DO_RENAN, PECAS_DE_NATAL } from './figurinosDeNatal';
import * as THREE from 'three';
import { PALETTE as P } from '../palette';
import type { HoldPose, ItemDef } from '../core/types';
import { biscoitoDaEstella, copoDeSuco, docinhoDoCookie, frisbee, iceCream, lancheDaMaquina, osso, type LancheDaMaquina } from './props';
import { miniArepa } from './cozinhaDeAcampamento';
import { borrifadorDeJardim, esguichoDeMangueira, pistolaDagua, regadorDeJardim, type EstiloDeRegador } from './regador';
import {
  bermudaListrada, bermudaDeBolinhas, bermudaHavaiana, bermudaDeAbacaxi, bermudaDeMelancia, bermudaDeOndinhas,
  oculosRedondo, oculosGatinho, oculosDeCoracao, oculosEspelhado, oculosDeNatacao,
  chineloAzul, chineloFlorido, chineloDeMelancia, chineloSlide,
  chapeuDePraia, toucaDeNatacao, tiaraDeConchinhas,
  boiaDePatinho, colarHavaiano, camisaHavaiana, mangaHavaiana, regataListrada,
  camisaHavaianaSolta, mangaHavaianaSolta, regataListradaSolta,
} from './roupasDePiscina';
import {
  aventalDaJosefina, blazerXadrez, canoDaBota, chapeuDeJardineira, coroaDeDama, gargantilhaDeLaco,
  boneDaGina, chapeuJoaninha, estampaLaranja, estampaRodaGigante, estampaSalvaVidas, girassolNoPeito,
  gorroDeLa, gravataDoWalter, tiaraDoPelusa, tiaraDoWalter,
  jaquetaFrancesa, maidJapones, mangaDaJaquetaFrancesa, mangaDeMoletom, mangaDeQuimono,
  mangaDoBlazer, meiaDeCoxa, moletomComCapuz, oculosDeSol, perneiraXadrez, quepeDoCookie,
  vestidoDaLoja, vestidoGatinho, vestidoMarinheiro, vestidoRosa,
  luvasDeJardim, pulseiraDeMicangas, presilhaDeEstrela, adesivoDeCoracao,
} from './roupas';
import {
  luvasDeGirassol, luvasDeJoaninha, luvasDeFolha, luvasDeGotinha,
  pulseiraDeFlores, pulseiraDePedrinhas,
  pinDeMargarida, pinDeJoaninha, pinDeAbelhinha, pinDeBorboleta,
  estampaJoaninha, estampaBorboleta, estampaAbelha, estampaFlorzinhas, mangaDeFlorzinhas,
  camisetaLargaCogumelo, camisetaLargaSapo, camisetaLargaLavanda, mangaLarga,
  vestidoDeMargaridas, vestidoDeRosinhas, vestidoDoCampo,
  calcaCargoDeJardim, calcaPantalona, calcaDeJardineiro,
} from './roupasDoJardim';
import {
  boneDosGatitos, calcaDosGatitos, camisetaDosGatitos, camisetaLargaDosGatitos, cosDoShortDosGatitos,
  jaquetonaDosGatitos, mangaDaCamisetaDosGatitos, mangaDaJaquetona, mangaLargaDosGatitos,
  pernaDoShortDosGatitos, tenisDosGatitos,
} from './uniformeDosGatitos';
import { lacoDeTorcida, meiaoDeTorcida, pomponsDeTorcida, uniformeDeTorcida } from './torcidaDosGatitos';
import { mochilaCascoDaJosefina, mochilaDoRenan } from './mochilas';
import {
  aventalDeGarcom, bandanaDeChurrasqueiro, bloquinhoNaMao, chapeuDeCozinheiro, coleteDeGarcom, dolmaDeCozinheiro,
  lapisNaOrelha, tenisDeGarcom,
} from './roupasDoMania';
import {
  blusaCiganinha, mangaDaCiganinha, camisaDeSeda, mangaDeSeda, sueterDeTrancas, mangaDoSueter, casacoTrench, mangaDoTrench,
  vestidoDePoa, mangaDoPoa, vestidoDeLinho, vestidoEnvelope, mangaDoEnvelope, vestidoChemise, mangaDoChemise,
  vestidoDeBaile, mangaDoBaile, vestidoDeCetim, vestidoDeVeludo, mangaDeVeludo,
  saiaPlissada, saiaDeTule, jardineira, pernaDaJardineira, nadaNaPerna,
  sapatilha, botaDeMontaria, chapeuDePalha, chapeuFedora, tiaraDePerolas,
  relogioDourado, luvasLongas, bolsaDeMao, colarDePerolas, lencoDeSeda, bolsaTransversal,
} from './roupasDaBoutique';
import {
  presinhasDeVampiro, coleteDeVampiro, mangaDeVampiro, calcaDeVampiro, sapatoDeVerniz, luvasDeVampiro, capaDeVampiro,
  tiaraDeMorcego, moletomDeMorcego, mangaDeMorcego, calcaListrada, pantufasDeMorcego, luvinhasDeMorcego, asinhasDeMorcego,
} from './fantasias';
import { coroaDeRainha, coroaDeRei } from './coroasDoConcurso';
import {
  crachaDaPortaria, apitoDaPortaria, quepeDaPortaria, coleteDaPortaria, pulseiraVipDaPortaria,
  camisaDaPortaria, mangaDaPortaria, calcaDaPortaria, cosDaPortaria, tenisDaPortaria,
} from './roupasDaPortaria';
import {
  chapeuDeAbobora, macacaoDeAbobora, mangaDeAbobora, meiaCalcaVerde, botinhaVerde, luvinhasVerdes, golaDeFolhas,
  tricornio, camisaDePirata, mangaDePirata, calcaBufante, botasDePirata, luvasDePirata, papagaio,
  orelhasDeGato, moletomDeGato, mangaDeGato, leggingPreta, patinhasDeGato, luvasDePatinha, raboDeGato,
  chapeuDePalhaAmassado, camisaXadrez, mangaXadrez, calcaDeRemendo, cintoDeCorda, botasGastas, luvasComPalha, bandanaDePoa,
  chapeuDeBruxo, tunicaDeBruxo, mangaDeBruxo, meiaListradaDeBruxo, botinhaDeBicoCurvo, vassoura, capaDeEstrelinhas,
} from './fantasiasDaCaca';
import { barrigaDeNeve, botinhaDeNeve, cachecolDeNeve, calcaDeNeve, cartolaDeNeve, luvinhasDeNeve, mangaDeNeve } from './natal/bonecoDeNeve';
import {
  barretina, botasDeQuebraNozes, calcaDeGala, calcaXadrezDeCurling, gorroNordico, jaquetaDeQuebraNozes, luvasDeGala,
  mangaDeQuebraNozes, mangaNordica, sapatoDeCurling, sueterNordico,
} from './natal/roupasDeInverno';
import {
  asinhasDeCisne, boinaDeParis, botinhasDeGala, cachecolDeParis, capuzDeCisne, luvasSemDedos, mangaDoTrenchDeParis,
  meiaDeBailarina, punhoDeCisne, trenchDeParis, vestidoDeCisne,
} from './natal/roupasDoShow';
import { mangaDoRoupao, pantufaDePeixe, roupaoDePeixinho, toalhaNaCabeca } from './roupaoDePeixinho';
import { NOME_DO_RESORT } from './chales/nome';
import {
  BOLAS_DA_NEVE, BOLAS_DO_PINHEIRO, arvoreDeVestir, estrelaNaCabeca, festaoNoPeito, meiaDeBengala, punhoDePinho,
  sapatinhosDePresente,
} from './natal/estrelaDaPonta';
import { cestaDeAbobora, mapinhaEnrolado } from './halloween/boutique';
import { CHAVE_DA_CACA, mapinhaDaEstella, pistasDaCaca } from './halloween/mapinha';

/**
 * O catalogo de itens do jogo.
 *
 * Um lugar so para as tres coisas que precisam andar juntas: a FICHA do item
 * (id, nome, emoji, pose), o MODELO que aparece na mao e o DONO, quando o item
 * e de uma pessoa so. Espalhar isso pelas cenas foi tentador e daria errado no
 * primeiro item que aparecesse em dois cenarios.
 *
 * Zero asset externo, como o resto: o emoji e o rosto do item no painel e o
 * corpo dele vem de `props.ts`, geometria procedural como qualquer peca.
 */

/** so para nao escrever a mesma string em quatro lugares */
export const ITENS = {
  ...PECAS_DE_NATAL,
  sorveteMorango: {
    id: 'sorvete-morango',
    nome: 'Sorvete de morango',
    icone: '🍦',
    tipo: 'mao',
    nota: 'do Ari',
    holdPose: 'upright',
  },
  sorveteMaracuja: {
    id: 'sorvete-maracuja',
    nome: 'Sorvete de maracujá',
    icone: '🍦',
    tipo: 'mao',
    nota: 'do Renan',
    holdPose: 'upright',
  },
  /**
   * Os dois sabores da CASA. Eles só existem porque a mesinha da praça de gelo
   * deixa pedir "o que o Mano escolher", e ele escolhe estes — no balcão o
   * pedido continua sendo o de sempre, morango e maracujá.
   *
   * O dono de cada um segue a mesma regra dos de sempre: um para cada, e o que
   * decide não é o sabor, é de quem é a mão.
   */
  sorveteChocolate: {
    id: 'sorvete-chocolate',
    nome: 'Sorvete de chocolate',
    icone: '🍫',
    tipo: 'mao',
    nota: 'do Ari',
    holdPose: 'upright',
  },
  sorveteLimao: {
    id: 'sorvete-limao',
    nome: 'Sorvete de limão',
    icone: '🍋',
    tipo: 'mao',
    nota: 'do Renan',
    holdPose: 'upright',
  },
  sucoPessego: {
    id: 'suco-pessego',
    nome: 'Suco de pêssego',
    icone: '🥤',
    tipo: 'mao',
    nota: 'do Ari',
    holdPose: 'upright',
  },
  sucoMorango: {
    id: 'suco-morango',
    nome: 'Suco de morango',
    icone: '🥤',
    tipo: 'mao',
    nota: 'do Renan',
    holdPose: 'upright',
  },
  /**
   * O BRIGADEIRINHO DO COOKIE: o docinho pequenininho que ele passa com a
   * tromba quando cruza o Bebito de carrinho (`docs/CARRINHO-DO-COOKIE.md`).
   * Um para cada um, como o biscoitinho da Estella.
   */
  /**
   * A AREPITA DA TIA LIZ: a que ela passa pela janela do conversível na
   * estrada, uma para cada um (`docs/CARROS-DA-ESCOLA.md` §2). É a mini arepa
   * do budare da clareira, no tamanho de mão.
   */
  arepitaDaTiaLiz: {
    id: 'arepita-tia-liz',
    nome: 'Arepita da Tia Liz',
    icone: '🫓',
    tipo: 'mao',
    nota: 'da Tia Liz · feita de manhã, ainda morninha',
    holdPose: 'upright',
    comivel: 'comer',
    artigo: 'a',
  },
  docinhoDoCookie: {
    id: 'docinho-cookie',
    nome: 'Brigadeirinho do Cookie',
    icone: '🍫',
    tipo: 'mao',
    nota: 'do Cookie · pequenininho, do jeito que ele gosta',
    holdPose: 'upright',
    comivel: 'comer',
  },
  /**
   * O BRINDE DA ESTELLA. Ela nao vende doce — ela DA, junto com a roupa, e foi
   * assim que o Cookie ganhou o dele no dia do uniforme. Um so para os dois,
   * cada um com o seu: e a mesma regra dos sorvetes do Mano, e o que decide nao
   * e o sabor, e de quem e a mao.
   */
  biscoitoDaEstella: {
    id: 'biscoito-estella',
    nome: 'Biscoitinho da Estella',
    icone: '🍪',
    tipo: 'mao',
    nota: 'brinde da lojinha do parque',
    holdPose: 'upright',
  },
  /**
   * OS LANCHES DA MÁQUINA DA ESCOLA (R$ 3 cada): caem da prateleira, a dupla
   * pega na gaveta, eles vão para a mochila e, na mão, dão para comer.
   */
  lancheBiscoito: {
    id: 'lanche-biscoito', nome: 'Pacotinho de biscoito', icone: '🍪',
    tipo: 'mao', nota: 'da máquina da escola', holdPose: 'upright', comivel: 'comer',
  },
  lancheChocolate: {
    id: 'lanche-chocolate', nome: 'Chocolatinho', icone: '🍫',
    tipo: 'mao', nota: 'da máquina da escola', holdPose: 'upright', comivel: 'comer',
  },
  lancheSuco: {
    id: 'lanche-suco', nome: 'Suco de caixinha', icone: '🧃',
    tipo: 'mao', nota: 'da máquina da escola', holdPose: 'upright', comivel: 'beber',
  },
  lancheSalgadinho: {
    id: 'lanche-salgadinho', nome: 'Salgadinho', icone: '🥨',
    tipo: 'mao', nota: 'da máquina da escola', holdPose: 'upright', comivel: 'comer',
  },

  // ------------------------------------------------------------ vestiveis
  // Todo vestivel declara o `slot`, porque as 4 vagas de vestimenta SAO as 4
  // partes do corpo. E o que faz chapeu e patins conviverem (cabeca e pe sao
  // vagas diferentes) e dois chapeus nao conviverem.
  chapeuPingPong: {
    id: 'chapeu-ping-pong',
    nome: 'Chapéu de campeão',
    icone: '👑',
    tipo: 'vestivel',
    slot: 'cabeca',
    tintaDoModelo: P.gold,
    detalheDoModelo: P.chapeuCampeaoCreme,
    nota: 'ping pong, 5 a 0',
  },
  patins: {
    id: 'patins',
    nome: 'Patins',
    icone: '🛼',
    tipo: 'vestivel',
    slot: 'pes',
    // FUNCIONAL: dao 1,3x de velocidade, entao sao equipamento e nao roupa.
    // E o que deixa eles viajarem na mochila e serem calcados no parque, sem
    // ter que voltar no armario do quarto do Ari.
    funcional: true,
    nota: 'da lojinha do parque · +velocidade',
  },
  gorroDeLa: {
    id: 'gorro-la',
    nome: 'Gorro de lã',
    icone: '🧢',
    tipo: 'vestivel',
    slot: 'cabeca',
    cor: P.roupaLa,
    corDetalhe: P.roupaLaBarra,
    nota: 'para o frio que nunca faz',
    // SEM `cobreCabelo`: ele POUSA em cima da juba, como o quepe da bilheteria
    // e o chapeu de campeao. Justo, ele sumia com o cabelo e tapava os olhos
    extra: gorroDeLa,
  },
  camisaListrada: {
    id: 'camisa-listrada',
    nome: 'Camisa listrada',
    icone: '👕',
    tipo: 'vestivel',
    slot: 'tronco',
    cor: P.roupaListra,
    corDetalhe: P.roupaListraManga,
    nota: 'mangas claras',
  },
  calcaJeans: {
    id: 'calca-jeans',
    nome: 'Calça jeans',
    icone: '👖',
    tipo: 'vestivel',
    slot: 'pernas',
    cor: P.roupaJeans,
    nota: 'a de sempre',
  },
  vestidoRosa: {
    id: 'vestido-rosa',
    nome: 'Vestido rosa de babados',
    icone: '👗',
    tipo: 'vestivel',
    slot: 'tronco',
    cor: P.vestidoRosa,
    corDetalhe: P.vestidoRenda,
    nota: 'da vitrine que o Renan viu',
    // sem manga e com a perna de fora, como na foto
    bracosNus: true,
    pernasNuas: true,
    extra: vestidoRosa,
  },
  maidMarinheiro: {
    id: 'maid-marinheiro',
    nome: 'Maid marinheiro',
    icone: '🖤',
    tipo: 'vestivel',
    slot: 'tronco',
    cor: P.maidPreto,
    // a manga bufante da foto e BRANCA, e a manga do rig e o `detalhe`
    corDetalhe: P.maidCreme,
    nota: 'gola de marinheiro e cadarço',
    pernasNuas: true,
    extra: vestidoMarinheiro,
  },
  maidGatinho: {
    id: 'maid-gatinho',
    nome: 'Maid gatinho',
    icone: '🐱',
    tipo: 'vestivel',
    slot: 'tronco',
    cor: P.maidPreto,
    // neste a manga bufante e preta, igual ao corpo
    corDetalhe: P.maidPreto,
    nota: 'com guizo e cara de gato',
    pernasNuas: true,
    extra: vestidoGatinho,
  },
  maidJapones: {
    id: 'maid-japones',
    nome: 'Maid japonês',
    icone: '🌸',
    tipo: 'vestivel',
    slot: 'tronco',
    cor: P.waRosa,
    // a manga da ficha some por baixo da manga de quimono, entao ela fica na
    // cor do quimono para nao aparecer uma faixa estranha no ombro
    corDetalhe: P.waRosa,
    nota: 'manga de quimono e festão de corações',
    pernasNuas: true,
    extra: maidJapones,
    extraBraco: mangaDeQuimono,
  },
  moletomPreto: {
    id: 'moletom-preto',
    nome: 'Moletom preto',
    icone: '🧥',
    tipo: 'vestivel',
    slot: 'tronco',
    cor: P.moletomPreto,
    // a manga da ficha fica por baixo da manga do moletom: preta, para nao
    // aparecer uma faixa de outra cor entre a bola do ombro e o punho
    corDetalhe: P.moletomPreto,
    nota: 'com capuz e zíper, o da foto no espelho',
    // nada de perna nem de braco nu: ele veste por CIMA, e a calca e o que
    // estiver na vaga das pernas continua aparecendo
    extra: moletomComCapuz,
    extraBraco: mangaDeMoletom,
  },
  meiaDeCoxa: {
    id: 'meia-de-coxa',
    nome: 'Meia de coxa',
    icone: '🧦',
    tipo: 'vestivel',
    slot: 'pernas',
    cor: P.waBranco,
    nota: 'com a liga rosa',
    extra: meiaDeCoxa,
  },
  gargantilhaDeLaco: {
    id: 'gargantilha-laco',
    nome: 'Gargantilha de laço',
    icone: '🎀',
    tipo: 'vestivel',
    slot: 'cabeca',
    cor: P.vestidoFita,
    corDetalhe: P.vestidoRenda,
    nota: 'combina com o vestido',
    extra: gargantilhaDeLaco,
  },
  /**
   * A gravatinha do Walter — presente dele, e nao peca de vitrine.
   *
   * Ela SO existe no armario depois que o turno do Mania fecha com tres
   * estrelas (a flag `gravata-do-walter`): foi a PRIMEIRA peca do guarda-roupa
   * que se ganha jogando, e o molde das quatro da arena que vieram depois. Por
   * isso a `nota` diz de quem ela veio.
   */
  gravataDoWalter: {
    id: 'gravata-do-walter',
    nome: 'Gravatinha do Walter',
    icone: '🎀',
    tipo: 'vestivel',
    slot: 'cabeca',
    cor: P.gravataBorboleta,
    nota: 'presente dele, depois das três estrelas',
    extra: gravataDoWalter,
  },
  /*
   * OS PRÊMIOS DOS MARCOS DA ESTUFA (`minigames/jardim/premios.ts`): a
   * Josefina dá o chapéu na primeira vez que a dupla vence a onda 10, e o
   * avental na 20. Como a gravatinha e os prêmios da arena, não têm `preco`
   * nem entram na lista do armário: quem entrega é `g.ganharPeca`, que anota
   * em `save.premios` e faz a peça voltar a cada abertura.
   */
  chapeuDeJardineira: {
    id: 'chapeu-de-jardineira',
    nome: 'Chapéu de jardineira',
    icone: '👒',
    tipo: 'vestivel',
    slot: 'cabeca',
    cor: P.chapeuPalha,
    corDetalhe: P.chapeuPalhaFita,
    nota: 'da Josefina, pelas dez levas',
    extra: chapeuDeJardineira,
  },
  aventalDaJosefina: {
    id: 'avental-da-josefina',
    nome: 'Avental da Josefina',
    icone: '🧺',
    tipo: 'vestivel',
    slot: 'tronco',
    // SEM `cor` e SEM `corDetalhe`: numa peça de tronco elas pintam a camiseta
    // e a MANGA — com `corDetalhe` verde, a primeira foto saiu de manga verde.
    // O avental vai por cima e não mexe no que está embaixo; a tinta do
    // ateliê chega pelo `tintaDoModelo` (o pano) e o `detalheDoModelo` (as alças)
    tintaDoModelo: P.aventalVerde,
    detalheDoModelo: P.aventalAlca,
    nota: 'da Josefina, pelas vinte levas',
    extra: aventalDaJosefina,
  },
  /*
   * Presentes da Gina pelas três estrelas de cada dia. São roupas permanentes
   * dos dois, sem preço; a entrega usa `PREMIOS_DA_PORTARIA` lá embaixo.
   */
  crachaDaPortaria: {
    id: 'cracha-da-portaria', nome: 'Crachá da portaria', icone: '🪪',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'corpo', amostra: P.portariaCreme,
    tintaDoModelo: P.portariaCreme,
    detalheDoModelo: P.portariaVerde,
    nota: 'da Gina · dia 1 com três estrelas · cordão costurado, girafinha e três estrelinhas',
    extra: crachaDaPortaria,
  },
  apitoDaPortaria: {
    id: 'apito-da-portaria', nome: 'Apito dourado da Gina', icone: '📯',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'corpo', amostra: P.portariaOuro,
    tintaDoModelo: P.portariaOuro,
    detalheDoModelo: P.portariaMenta,
    nota: 'da Gina · dia 2 com três estrelas · latão polido, cordão menta e coraçãozinho',
    extra: apitoDaPortaria,
  },
  quepeDaPortaria: {
    id: 'quepe-da-portaria', nome: 'Quepe da portaria', icone: '🧢',
    tipo: 'vestivel', slot: 'cabeca', amostra: P.portariaVerde,
    tintaDoModelo: P.portariaVerde,
    detalheDoModelo: P.portariaCreme,
    nota: 'da Gina · dia 3 com três estrelas · copa creme, aba verde e escudo esmaltado',
    extra: quepeDaPortaria,
  },
  coleteDaPortaria: {
    id: 'colete-da-portaria', nome: 'Colete refletivo da portaria', icone: '🦺',
    tipo: 'vestivel', slot: 'tronco', cor: P.portariaCreme, corDetalhe: P.portariaCreme,
    tintaDoModelo: P.portariaVerde,
    detalheDoModelo: P.portariaOuro,
    nota: 'da Gina · dia 4 com três estrelas · sarja verde, bolsos e faixas refletivas',
    extra: coleteDaPortaria,
  },
  pulseiraVipDaPortaria: {
    id: 'pulseira-vip-da-portaria', nome: 'Pulseira VIP do clube', icone: '🎟️',
    tipo: 'vestivel', slot: 'maos', amostra: P.portariaMenta, praia: true,
    tintaDoModelo: P.portariaMenta,
    detalheDoModelo: P.portariaOuro,
    nota: 'da Gina · dia 5 com três estrelas · no pulso esquerdo, com estrelinhas e coração',
    extra: pulseiraVipDaPortaria,
  },
  camisaDaPortaria: {
    id: 'camisa-da-portaria', nome: 'Camisa do uniforme da portaria', icone: '👔',
    tipo: 'vestivel', slot: 'tronco', cor: P.portariaVerde, corDetalhe: P.portariaCreme,
    nota: 'da Gina · dia 6 com três estrelas · gola creme, botões dourados e bordado nas costas',
    extra: camisaDaPortaria, extraBraco: mangaDaPortaria,
  },
  calcaDaPortaria: {
    id: 'calca-da-portaria', nome: 'Calça do uniforme da portaria', icone: '👖',
    tipo: 'vestivel', slot: 'pernas', cor: P.portariaVerdeEscuro, corDetalhe: P.portariaMenta,
    nota: 'da Gina · dia 6 com três estrelas · bolso lateral, filetes e barra dobrada',
    extra: calcaDaPortaria, extraQuadril: cosDaPortaria,
  },
  tenisDaPortaria: {
    id: 'tenis-da-portaria', nome: 'Tênis do uniforme da portaria', icone: '👟',
    tipo: 'vestivel', slot: 'pes', cor: P.portariaCreme, corDetalhe: P.portariaVerde,
    substituiPe: true,
    nota: 'da Gina · dia 6 com três estrelas · sola em camadas, cadarço menta e forrinho rosa',
    extra: tenisDaPortaria,
  },
  /*
   * OS PRÊMIOS DA TEMPORADA DE TURNOS DO MANIA (`PREMIOS_DO_MANIA`, lá
   * embaixo): o Walter dá na primeira vez das três estrelas de cada turno.
   * Como o avental da Josefina, vão POR CIMA e não levam `cor`.
   *
   * O avental é ACESSÓRIO preso no corpo, e não peça de tronco (pedido do
   * Renan: dá para usar com qualquer roupa — o colete, a camiseta, o
   * vestido). O referencial é o mesmo do tronco (y = 0 no chão, no corpo), então
   * a geometria não mudou; save antigo com ele na vaga do tronco muda de vaga
   * sozinho (a vaga sai do catálogo, `SaveState.normalizar`).
   */
  aventalDoMania: {
    id: 'avental-do-mania',
    nome: 'Avental de garçom do Mania',
    icone: '🍽️',
    tipo: 'vestivel',
    slot: 'acessorio',
    tintaDoModelo: P.aventalGarcom,
    detalheDoModelo: P.aventalGarcomBordado,
    presoEm: 'corpo',
    nota: 'do Walter, pelas três estrelas do turno 2',
    extra: aventalDeGarcom,
  },
  // o prêmio do turno 3 são DUAS peças, que vestem juntas: o lápis na
  // orelha (acessório, na cabeça) e o bloquinho na mão esquerda (mãos)
  lapisNaOrelha: {
    id: 'lapis-na-orelha',
    nome: 'Lápis na orelha',
    icone: '✏️',
    tipo: 'vestivel',
    slot: 'acessorio',
    tintaDoModelo: P.churrascoLapis,
    detalheDoModelo: P.churrascoBorracha,
    presoEm: 'cabeca',
    nota: 'do Walter, pelas três estrelas do turno 3',
    extra: lapisNaOrelha,
  },
  bloquinhoNaMao: {
    id: 'bloquinho-na-mao',
    nome: 'Bloquinho de comandas',
    icone: '📒',
    tipo: 'vestivel',
    slot: 'maos',
    tintaDoModelo: P.churrascoCouro,
    detalheDoModelo: P.churrascoLapis,
    nota: 'do Walter, pelas três estrelas do turno 3',
    extra: bloquinhoNaMao,
  },
  /*
   * O colete do turno 4 é de TRONCO e pinta a camiseta: a `cor` é a camisa
   * branca por baixo, a `corDetalhe` a manga dela — o colete é a geometria.
   */
  coleteDeGarcom: {
    id: 'colete-de-garcom',
    nome: 'Colete de garçom',
    icone: '🦺',
    tipo: 'vestivel',
    slot: 'tronco',
    tintaDoModelo: P.coleteGarcom,
    detalheDoModelo: P.aventalGarcomBordado,
    cor: P.camisaDeGarcom,
    corDetalhe: P.camisaDeGarcom,
    nota: 'do Walter, pelas três estrelas do turno 4 — a Estella que costurou',
    extra: coleteDeGarcom,
  },
  bandanaDeChurrasqueiro: {
    id: 'bandana-de-churrasqueiro',
    nome: 'Bandana de churrasqueiro',
    icone: '🧣',
    tipo: 'vestivel',
    slot: 'cabeca',
    tintaDoModelo: P.bandanaChurrasco,
    detalheDoModelo: P.bandanaChurrascoEstampa,
    nota: 'do Walter, pelas três estrelas do turno 5',
    extra: bandanaDeChurrasqueiro,
  },
  // o prêmio do turno 6 são DUAS peças, que vestem juntas: o dólmã (tronco,
  // pinta o corpo e as mangas de branco) e o chapéu de cozinheiro (cabeça)
  dolmaDeCozinheiro: {
    id: 'dolma-de-cozinheiro',
    nome: 'Dólmã de cozinheiro',
    icone: '👨‍🍳',
    tipo: 'vestivel',
    slot: 'tronco',
    cor: P.dolmaBranco,
    corDetalhe: P.dolmaBranco,
    nota: 'do Walter, pelas três estrelas do turno 6',
    extra: dolmaDeCozinheiro,
  },
  chapeuDeCozinheiro: {
    id: 'chapeu-de-cozinheiro',
    nome: 'Chapéu de cozinheiro',
    icone: '🍳',
    tipo: 'vestivel',
    slot: 'cabeca',
    tintaDoModelo: P.dolmaBranco,
    detalheDoModelo: P.dolmaVivo,
    nota: 'do Walter, pelas três estrelas do turno 6',
    extra: chapeuDeCozinheiro,
  },
  /*
   * O TÊNIS DO TURNO: a melhoria "Tênis de garçom" do Mania. Não é prêmio
   * nem está à venda — não entra em lista nenhuma: a cena calça os dois só
   * enquanto o turno roda (`g.vestirNaCena`). Ele mora no catálogo porque o
   * rig acha a peça pelo id.
   */
  tenisDeGarcom: {
    id: 'tenis-de-garcom',
    nome: 'Tênis de garçom',
    icone: '👟',
    tipo: 'vestivel',
    slot: 'pes',
    cor: P.aventalGarcom, corDetalhe: P.aventalGarcomBordado,
    substituiPe: true,
    nota: 'do turno do Mania',
    extra: tenisDeGarcom,
  },
  /*
   * A LOJINHA DA JOSEFINA (a banca no canto da estufa): roupa de mexer na
   * terra. Todas com `preco` e fora das araras da Estella — quem as põe à
   * venda é `ROUPAS_DA_JOSEFINA`, lá embaixo. Três são a MESMA geometria em
   * outra cor (bota, gorro, camiseta lisa); a camiseta de girassol traz a flor.
   */
  galochaVerde: {
    id: 'galocha-verde', nome: 'Galocha verde', icone: '🥾',
    tipo: 'vestivel', slot: 'pes',
    cor: P.galochaVerde, corDetalhe: P.galochaVerdeCano,
    nota: 'para pisar na terra molhada', preco: 48,
    extra: canoDaBota,
  },
  camisetaDeGirassol: {
    id: 'camiseta-de-girassol', nome: 'Camiseta de girassol', icone: '🌻',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.camisetaGirassol, corDetalhe: P.camisetaGirassolManga,
    nota: 'com a flor bordada no peito', preco: 38,
    extra: girassolNoPeito,
  },
  camisetaVerdeFolha: {
    id: 'camiseta-verde-folha', nome: 'Camiseta verde-folha', icone: '👕',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.camisetaFolha, corDetalhe: P.camisetaFolhaManga,
    nota: 'da cor da estufa', preco: 32,
  },
  /*
   * O CHAPÉU JOANINHA era o "gorro joaninha" (o gorro de lã em vermelho). O
   * Renan pediu um chapéu de jardinagem pequeno com o desenho da joaninha, e
   * o ID FICOU O MESMO de propósito: quem já tinha comprado o gorro abre o
   * guarda-roupa e acha o chapéu, sem perder a compra.
   */
  gorroJoaninha: {
    id: 'gorro-joaninha', nome: 'Chapéu joaninha', icone: '🐞',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.joaninhaVermelho,
    nota: 'vermelho, de bolinha branca e anteninha', preco: 40,
    extra: chapeuJoaninha,
  },
  // --- os de personagem (a lojinha da Josefina): cada peça lembra alguém
  tiaraDoWalter: {
    id: 'tiara-do-walter', nome: 'Orelhinhas do Walter', icone: '🐶',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.cachorroPelo,
    nota: 'orelha caída e a gravatinha dele', preco: 36,
    extra: tiaraDoWalter,
  },
  // O Pelusa é UM gatinho. O id ficou com o "da" de quando a peça saiu
  // escrita errado: o save guarda a peça pelo id, e trocar deixaria órfã a
  // tiara de quem já comprou. O nome, que é o que aparece, está certo.
  tiaraDoPelusa: {
    id: 'tiara-da-pelusa', nome: 'Orelhinhas do Pelusa', icone: '🐱',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.pelusaBranco,
    nota: 'de gatinho, com o miolo rosa', preco: 36,
    extra: tiaraDoPelusa,
  },
  boneDaGina: {
    id: 'bone-da-gina', nome: 'Boné da Gina', icone: '🦒',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.girafaPelo,
    nota: 'de girafa, com os chifrinhos', preco: 44,
    extra: boneDaGina,
  },
  mochilaCasco: {
    id: 'mochila-casco', nome: 'Mochila casco da Josefina', icone: '🐢',
    // ACESSÓRIO preso no corpo, e não tronco (pedido do Ari: "it's on the
    // upper section, so u can only wear it with the default shirt"). Vai por
    // cima da roupa, como o avental do Mania: o referencial é o mesmo do
    // tronco, e o save antigo muda a peça de vaga sozinho.
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'corpo', nasCostas: true,
    // acessório não pinta o corpo: `cor` é o casco e `corDetalhe` o laço, e
    // os dois se pintam no ateliê da Estella
    cor: P.tartarugaCasco, corDetalhe: P.lacoDaJosefina,
    nota: 'com o laço rosa dela', preco: 58,
    extra: mochilaCascoDaJosefina,
  },
  mochilaDoRenan: {
    id: 'mochila-do-renan', nome: 'Mochila do Renan', icone: '🎒',
    // era parte da FICHA do Renan (as costas dele nunca ficavam sem ela); a
    // pedido dele virou acessório do guarda-roupa, e o modelo padrão ficou só
    // com a camiseta cinza e o moletom preto. Mora no armário do quarto
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'corpo', nasCostas: true,
    // `cor` é o pano e `corDetalhe` os zíperes, a plaquinha e as fitas
    cor: P.mochilaDoRenan, corDetalhe: P.mochilaDoRenanVivo,
    nota: 'a preta de sempre, de alça acolchoada',
    extra: mochilaDoRenan,
  },
  camisetaSalvaVidas: {
    id: 'camiseta-salva-vidas', nome: 'Camiseta salva-vidas do Capy', icone: '🛟',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.camisetaSalvaVidas, corDetalhe: P.camisetaSalvaVidasManga,
    nota: 'da piscina do clube', preco: 40,
    extra: estampaSalvaVidas,
  },
  /* ====================================================================
   *      A SEGUNDA LEVA DA LOJINHA DA JOSEFINA (`world/roupasDoJardim.ts`)
   * ====================================================================
   * Pedido do Renan: luvas estampadas com coisas do jogo (uma verde), pins de
   * flor e de bichinho, pulseiras de flor e de pedrinha, vestidos floridos,
   * camisetas de natureza, camisetas largas e calças largas de jardinagem.
   * Destrancam aos poucos pelo recorde da estufa (`LOJA_ABRE`, em
   * `minigames/jardim/premios.ts`).
   */
  // ---- luvas (vaga das mãos): cada uma estampa uma coisa do jogo
  luvasDeFolha: {
    id: 'luvas-de-folha', nome: 'Luvas verde-folha', icone: '🌿',
    tipo: 'vestivel', slot: 'maos',
    cor: P.luvaFolha, corDetalhe: P.luvaFolhaPunho,
    nota: 'com uma folha no dorso, da cor da estufa', preco: 34,
    extra: luvasDeFolha,
  },
  luvasDeGirassol: {
    id: 'luvas-de-girassol', nome: 'Luvas de girassol', icone: '🌻',
    tipo: 'vestivel', slot: 'maos',
    cor: P.luvaGirassol, corDetalhe: P.luvaGirassolPunho,
    nota: 'o girassol da estufa bordado no dorso', preco: 36,
    extra: luvasDeGirassol,
  },
  luvasDeJoaninha: {
    id: 'luvas-de-joaninha', nome: 'Luvas de joaninha', icone: '🐞',
    tipo: 'vestivel', slot: 'maos',
    cor: P.luvaJoaninha, corDetalhe: P.joaninhaPreto,
    nota: 'de bolinha, com uma joaninha pousada', preco: 38,
    extra: luvasDeJoaninha,
  },
  luvasDeGotinha: {
    id: 'luvas-de-gotinha', nome: 'Luvas de gotinha', icone: '💧',
    tipo: 'vestivel', slot: 'maos',
    cor: P.luvaGota, corDetalhe: P.luvaGotaPunho,
    nota: 'com as gotinhas azuis que os bichos soltam', preco: 38,
    extra: luvasDeGotinha,
  },
  // ---- pulseiras (vaga das mãos), no pulso esquerdo
  pulseiraDeFlores: {
    id: 'pulseira-de-flores', nome: 'Pulseira de florzinhas', icone: '🌼',
    tipo: 'vestivel', slot: 'maos',
    nota: 'um cordão verde cheio de flor', preco: 28,
    // `cor` é a flor da amostra: pintada, as oito florzinhas ficam da tinta
    cor: P.florRosa, corDetalhe: P.cordaDeFlor,
    extra: pulseiraDeFlores,
  },
  pulseiraDePedrinhas: {
    id: 'pulseira-de-pedrinhas', nome: 'Pulseira de pedrinhas', icone: '💎',
    tipo: 'vestivel', slot: 'maos',
    nota: 'quartzo, ametista, água-marinha, citrino e jade', preco: 34,
    // `cor` é a pedra da amostra: pintada, as doze pedrinhas ficam da tinta
    cor: P.pedraAmetista, corDetalhe: P.fechoDourado,
    extra: pulseiraDePedrinhas,
  },
  // ---- pins de cabelo (vaga do acessório, presos na cabeça)
  pinDeMargarida: {
    id: 'pin-de-margarida', nome: 'Pin de margarida', icone: '🌼',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'cabeca',
    nota: 'preso no cabelo', preco: 22,
    cor: P.florBranca, corDetalhe: P.flowerYellow,
    extra: pinDeMargarida,
  },
  pinDeJoaninha: {
    id: 'pin-de-joaninha', nome: 'Pin de joaninha', icone: '🐞',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'cabeca',
    nota: 'uma joaninha subindo pelo cabelo', preco: 24,
    cor: P.joaninhaVermelho, corDetalhe: P.joaninhaPreto,
    extra: pinDeJoaninha,
  },
  pinDeAbelhinha: {
    id: 'pin-de-abelhinha', nome: 'Pin de abelhinha', icone: '🐝',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'cabeca',
    nota: 'a abelha e a florzinha dela', preco: 24,
    cor: P.abelhaAmarela, corDetalhe: P.florRosa,
    extra: pinDeAbelhinha,
  },
  pinDeBorboleta: {
    id: 'pin-de-borboleta', nome: 'Pin de borboleta', icone: '🦋',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'cabeca',
    nota: 'lilás e rosa, de asa aberta', preco: 26,
    cor: P.borboletaAsa, corDetalhe: P.borboletaAsaBaixa,
    extra: pinDeBorboleta,
  },
  // ---- camisetas de natureza (justas, com estampa)
  camisetaDeFlorzinhas: {
    id: 'camiseta-de-florzinhas', nome: 'Camiseta de florzinhas', icone: '🌸',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.camisetaFlorzinha, corDetalhe: P.camisetaFlorzinhaManga,
    nota: 'florida de ponta a ponta, até na manga', preco: 42,
    extra: estampaFlorzinhas, extraBraco: mangaDeFlorzinhas,
  },
  camisetaDeJoaninha: {
    id: 'camiseta-de-joaninha', nome: 'Camiseta de joaninha', icone: '🐞',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.camisetaJoaninha, corDetalhe: P.camisetaJoaninhaManga,
    nota: 'a joaninha subindo pela folha', preco: 40,
    extra: estampaJoaninha,
  },
  camisetaDeAbelhinha: {
    id: 'camiseta-de-abelhinha', nome: 'Camiseta de abelhinha', icone: '🐝',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.camisetaAbelha, corDetalhe: P.camisetaAbelhaManga,
    nota: 'a abelha voando até a flor', preco: 40,
    extra: estampaAbelha,
  },
  camisetaDeBorboleta: {
    id: 'camiseta-de-borboleta', nome: 'Camiseta de borboleta', icone: '🦋',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.camisetaBorboleta, corDetalhe: P.camisetaBorboletaManga,
    nota: 'três borboletas no peito', preco: 42,
    extra: estampaBorboleta,
  },
  // ---- camisetas largas (soltas do corpo, manga larga até o cotovelo)
  camisetaLargaCogumelo: {
    id: 'larga-de-cogumelo', nome: 'Camiseta larga de cogumelo', icone: '🍄',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.largaCogumelo, corDetalhe: P.largaCogumeloBarra,
    nota: 'larguinha, com o cogumelo de bolinha', preco: 52,
    extra: camisetaLargaCogumelo, extraBraco: mangaLarga,
  },
  camisetaLargaSapo: {
    id: 'larga-de-sapinho', nome: 'Camiseta larga de sapinho', icone: '🐸',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.largaSapo, corDetalhe: P.largaSapoBarra,
    nota: 'larguinha, com a carinha do sapo', preco: 52,
    extra: camisetaLargaSapo, extraBraco: mangaLarga,
  },
  camisetaLargaLavanda: {
    id: 'larga-de-lavanda', nome: 'Camiseta larga de lavanda', icone: '💜',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.largaLavanda, corDetalhe: P.largaLavandaBarra,
    nota: 'larguinha, com o raminho de lavanda', preco: 55,
    extra: camisetaLargaLavanda, extraBraco: mangaLarga,
  },
  // ---- vestidos floridos (de alça: braço e perna à mostra)
  vestidoDeMargaridas: {
    id: 'vestido-de-margaridas', nome: 'Vestido de margaridas', icone: '🌼',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.vestidoMargarida, corDetalhe: P.vestidoMargaridaBarra,
    nota: 'verde-água, com margaridas nos dois babados', preco: 68,
    bracosNus: true, pernasNuas: true,
    extra: vestidoDeMargaridas,
  },
  vestidoDeRosinhas: {
    id: 'vestido-de-rosinhas', nome: 'Vestido de rosinhas', icone: '🌷',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.vestidoRosinha, corDetalhe: P.vestidoRosinhaBarra,
    nota: 'rosa-claro, florido de rosinha', preco: 68,
    bracosNus: true, pernasNuas: true,
    extra: vestidoDeRosinhas,
  },
  vestidoDoCampo: {
    id: 'vestido-do-campo', nome: 'Vestido do campo', icone: '💐',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.vestidoCampo, corDetalhe: P.vestidoCampoBarra,
    nota: 'azul-céu, com flor amarela, branca e lilás', preco: 72,
    bracosNus: true, pernasNuas: true,
    extra: vestidoDoCampo,
  },
  // ---- calças largas de jardinagem
  calcaCargoDeJardim: {
    id: 'calca-cargo-de-jardim', nome: 'Calça cargo de jardim', icone: '👖',
    tipo: 'vestivel', slot: 'pernas',
    cor: P.calcaCargo, corDetalhe: P.calcaCargoBolso,
    nota: 'larga, com bolsão e joelheira para ajoelhar na horta', preco: 58,
    extra: calcaCargoDeJardim,
  },
  calcaPantalona: {
    id: 'calca-pantalona', nome: 'Pantalona verde-musgo', icone: '🌱',
    tipo: 'vestivel', slot: 'pernas',
    cor: P.calcaPantalona, corDetalhe: P.calcaPantalonaBarra,
    nota: 'bem aberta embaixo, com um raminho bordado', preco: 60,
    extra: calcaPantalona,
  },
  calcaDeJardineiro: {
    id: 'calca-de-jardineiro', nome: 'Calça de jardineiro', icone: '🪴',
    tipo: 'vestivel', slot: 'pernas',
    cor: P.calcaJardineiro, corDetalhe: P.calcaJardineiroCostura,
    nota: 'de brim, com a pazinha no bolso e remendo de flor', preco: 58,
    extra: calcaDeJardineiro,
  },
  camisetaRodaGigante: {
    id: 'camiseta-roda-gigante', nome: 'Camiseta da roda gigante', icone: '🎡',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.camisetaRoda, corDetalhe: P.camisetaRodaManga,
    nota: 'lembrança do Villa Lobos', preco: 40,
    extra: estampaRodaGigante,
  },
  camisetaBarDeSucos: {
    id: 'camiseta-bar-de-sucos', nome: 'Camiseta do bar de sucos', icone: '🍊',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.camisetaSucos, corDetalhe: P.camisetaSucosManga,
    nota: 'o teal do Noel, com a laranja', preco: 40,
    extra: estampaLaranja,
  },
  botaAmarela: {
    id: 'bota-amarela',
    nome: 'Bota amarela',
    icone: '🥾',
    tipo: 'vestivel',
    slot: 'pes',
    cor: P.roupaBota,
    corDetalhe: P.roupaBotaCano,
    nota: 'chama atenção de longe',
    extra: canoDaBota,
  },
  // ------------------------------------------------------- moda praia
  // O VESTIÁRIO DO CLUBE (pedido do Renan: o vestiário virou guarda-roupa, com
  // uma aba de roupas de piscina para desbloquear a até R$ 20 cada). Tudo aqui
  // tem `preco` — desbloquear é comprar, pela carteira do casal — e a lista do
  // que o vestiário vende é `MODA_PRAIA`, lá embaixo.
  //
  // As BERMUDAS declaram `corBanho` e NÃO declaram `cor`: essa ausência é o
  // que diz ao rig "isto é uma bermuda". No clube ela pinta o calção do traje
  // de banho (sem camiseta); fora dele, desde o pedido do Renan de usar o
  // shorts no parque e no resto, o rig veste o MESMO calção e as mesmas pernas
  // de shorts por cima da perna de pele, com a camiseta de sempre
  // (`aplicarVisual`, "a bermuda na rua"). As estampadas novas põem a estampa
  // por cima do calção: `extraQuadril` no quadril, `extra` em cada perna, e
  // `corDetalhe` é a cor da estampa.
  //
  // `praia` é a marca da peça que continua no corpo DENTRO do clube (chinelo,
  // boia, colar, a estampa da bermuda): lá é traje de banho, e sem a marca só
  // ficam a cabeça e o acessório.
  //
  // O ÓCULOS ESCURO é ACESSÓRIO (preso na cabeça), e não mais cabeça: pedido
  // do Renan, para dar para usar óculos junto com chapéu. O save antigo que o
  // tinha na vaga da cabeça muda ele de vaga sozinho (`SaveState`).
  oculosEscuros: {
    id: 'oculos-escuros',
    nome: 'Óculos escuros',
    icone: '🕶️',
    tipo: 'vestivel',
    slot: 'acessorio',
    presoEm: 'cabeca',
    praia: true,
    preco: 10,
    cor: P.oculosLente,
    corDetalhe: P.oculosArmacao,
    nota: 'o de sempre do vestiário',
    extra: oculosDeSol,
  },
  oculosRedondo: {
    id: 'oculos-redondo', nome: 'Óculos redondinho', icone: '👓',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'cabeca', praia: true,
    preco: 14, cor: P.oculosDourado, corDetalhe: P.oculosAmbar,
    nota: 'aro dourado fino e lente âmbar',
    extra: oculosRedondo,
  },
  oculosGatinho: {
    id: 'oculos-gatinho', nome: 'Óculos gatinho', icone: '😼',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'cabeca', praia: true,
    preco: 15, cor: P.oculosGatinhoRosa, corDetalhe: P.oculosGatinhoLente,
    nota: 'rosa, de pontinha, com strass',
    extra: oculosGatinho,
  },
  oculosDeCoracao: {
    id: 'oculos-de-coracao', nome: 'Óculos de coração', icone: '😍',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'cabeca', praia: true,
    preco: 15, cor: P.oculosCoracaoAro, corDetalhe: P.oculosCoracaoLente,
    nota: 'para ver a piscina toda cor-de-rosa',
    extra: oculosDeCoracao,
  },
  oculosEspelhado: {
    id: 'oculos-espelhado', nome: 'Óculos espelhado', icone: '😎',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'cabeca', praia: true,
    preco: 18, cor: P.oculosEspelhado, corDetalhe: P.oculosEspelhadoAro,
    nota: 'esportivo, a lente azul dando a volta',
    extra: oculosEspelhado,
  },
  oculosDeNatacao: {
    id: 'oculos-de-natacao', nome: 'Óculos de natação', icone: '🥽',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'cabeca', praia: true,
    preco: 12, cor: P.oculosNatacaoLente, corDetalhe: P.oculosNatacaoAro,
    nota: 'com a tira em volta da cabeça',
    extra: oculosDeNatacao,
  },
  bermudaAzul: {
    id: 'bermuda-azul',
    nome: 'Bermuda azul',
    icone: '🩳',
    tipo: 'vestivel',
    slot: 'pernas',
    corBanho: P.bermudaAzul,
    praia: true,
    preco: 10,
    nota: 'a cor da própria piscina',
  },
  bermudaVermelha: {
    id: 'bermuda-vermelha',
    nome: 'Bermuda vermelha',
    icone: '🩳',
    tipo: 'vestivel',
    slot: 'pernas',
    corBanho: P.bermudaVermelha,
    praia: true,
    preco: 10,
    nota: 'dá pra achar de longe',
  },
  bermudaAmarela: {
    id: 'bermuda-amarela',
    nome: 'Bermuda amarela',
    icone: '🩳',
    tipo: 'vestivel',
    slot: 'pernas',
    corBanho: P.bermudaAmarela,
    praia: true,
    preco: 10,
    nota: 'sol de tarde',
  },
  bermudaEstampada: {
    id: 'bermuda-estampada',
    nome: 'Bermuda estampada',
    icone: '🌺',
    tipo: 'vestivel',
    slot: 'pernas',
    corBanho: P.bermudaEstampa,
    estampaBanho: P.bermudaEstampaFaixa,
    praia: true,
    preco: 12,
    nota: 'duas faixas cor de areia',
  },
  bermudaListrada: {
    id: 'bermuda-listrada', nome: 'Bermuda listrada', icone: '⚓',
    tipo: 'vestivel', slot: 'pernas', praia: true, preco: 14,
    corBanho: P.bermudaMarinho, corDetalhe: P.bermudaListraCreme,
    nota: 'de marinheiro, com âncora e cordão',
    extra: bermudaListrada.perna, extraQuadril: bermudaListrada.quadril,
  },
  bermudaDeBolinhas: {
    id: 'bermuda-de-bolinhas', nome: 'Bermuda de bolinhas', icone: '🫧',
    tipo: 'vestivel', slot: 'pernas', praia: true, preco: 14,
    corBanho: P.bermudaVerdeAgua, corDetalhe: P.bermudaBolinha,
    nota: 'verde-água de bolinha branca',
    extra: bermudaDeBolinhas.perna, extraQuadril: bermudaDeBolinhas.quadril,
  },
  bermudaHavaiana: {
    id: 'bermuda-havaiana', nome: 'Bermuda havaiana', icone: '🌺',
    tipo: 'vestivel', slot: 'pernas', praia: true, preco: 18,
    corBanho: P.bermudaHavaiana, corDetalhe: P.hibiscoVermelho,
    nota: 'hibisco vermelho e rosa, folha escura',
    extra: bermudaHavaiana.perna, extraQuadril: bermudaHavaiana.quadril,
  },
  bermudaDeAbacaxi: {
    id: 'bermuda-de-abacaxi', nome: 'Bermuda de abacaxi', icone: '🍍',
    tipo: 'vestivel', slot: 'pernas', praia: true, preco: 18,
    corBanho: P.bermudaRosaAbacaxi, corDetalhe: P.abacaxiAmarelo,
    nota: 'rosa, de abacaxizinho',
    extra: bermudaDeAbacaxi.perna, extraQuadril: bermudaDeAbacaxi.quadril,
  },
  bermudaDeMelancia: {
    id: 'bermuda-de-melancia', nome: 'Bermuda de melancia', icone: '🍉',
    tipo: 'vestivel', slot: 'pernas', praia: true, preco: 18,
    corBanho: P.bermudaMelancia, corDetalhe: P.melanciaSemente,
    nota: 'com semente, e a casca na barra',
    extra: bermudaDeMelancia.perna, extraQuadril: bermudaDeMelancia.quadril,
  },
  bermudaDeOndinhas: {
    id: 'bermuda-de-ondinhas', nome: 'Bermuda de ondinhas', icone: '🌊',
    tipo: 'vestivel', slot: 'pernas', praia: true, preco: 16,
    corBanho: P.bermudaAzulMar, corDetalhe: P.ondaEspuma,
    nota: 'azul-mar com a crista das ondas',
    extra: bermudaDeOndinhas.perna, extraQuadril: bermudaDeOndinhas.quadril,
  },
  chineloAzul: {
    id: 'chinelo-azul', nome: 'Chinelo azul', icone: '🩴',
    tipo: 'vestivel', slot: 'pes', praia: true, pesNus: true, preco: 8,
    cor: P.chineloAzul, corDetalhe: P.chineloSolaBranca,
    nota: 'o de dedo, de sola branca',
    extra: chineloAzul,
  },
  chineloVerdeLimao: {
    id: 'chinelo-verde-limao', nome: 'Chinelo verde-limão', icone: '🩴',
    tipo: 'vestivel', slot: 'pes', praia: true, pesNus: true, preco: 8,
    cor: P.chineloAmarelo, corDetalhe: P.chineloVerdeLimao,
    nota: 'sola verde e tira amarela',
    extra: chineloAzul,
  },
  chineloFlorido: {
    id: 'chinelo-florido', nome: 'Chinelo florido', icone: '🌸',
    tipo: 'vestivel', slot: 'pes', praia: true, pesNus: true, preco: 12,
    cor: P.chineloRosa, corDetalhe: P.chineloSolaRosa,
    nota: 'rosa, com a florzinha na tira',
    extra: chineloFlorido,
  },
  chineloDeMelancia: {
    id: 'chinelo-de-melancia', nome: 'Chinelo de melancia', icone: '🍉',
    tipo: 'vestivel', slot: 'pes', praia: true, pesNus: true, preco: 14,
    cor: P.melanciaCasca, corDetalhe: P.bermudaMelancia,
    nota: 'a sola é uma fatia, com semente',
    extra: chineloDeMelancia,
  },
  chineloSlide: {
    id: 'chinelo-slide', nome: 'Chinelo slide do clube', icone: '🌊',
    tipo: 'vestivel', slot: 'pes', praia: true, pesNus: true, preco: 16,
    cor: P.chineloSlide, corDetalhe: P.chineloSolaBranca,
    nota: 'faixa larga com a ondinha do clube',
    extra: chineloSlide,
  },
  chapeuDePraia: {
    id: 'chapeu-de-praia', nome: 'Chapéu de praia', icone: '👒',
    tipo: 'vestivel', slot: 'cabeca', preco: 18,
    cor: P.chapeuPraia, corDetalhe: P.chapeuPraiaListra,
    nota: 'de pescador, listrado de azul',
    extra: chapeuDePraia,
  },
  toucaDeNatacao: {
    id: 'touca-de-natacao', nome: 'Touca de natação', icone: '🏊',
    tipo: 'vestivel', slot: 'cabeca', preco: 15, cobreCabelo: true,
    cor: P.toucaNatacao,
    nota: 'das antigas, com flor de borracha',
    extra: toucaDeNatacao,
  },
  tiaraDeConchinhas: {
    id: 'tiara-de-conchinhas', nome: 'Tiara de conchinhas', icone: '🐚',
    tipo: 'vestivel', slot: 'cabeca', preco: 16,
    cor: P.estrelaDoMar, corDetalhe: P.tiaraAreia,
    nota: 'estrela-do-mar, concha e pérola',
    extra: tiaraDeConchinhas,
  },
  boiaDePatinho: {
    id: 'boia-de-patinho', nome: 'Boia de braço de patinho', icone: '🦆',
    tipo: 'vestivel', slot: 'maos', praia: true, preco: 14,
    cor: P.boiaLaranja, corDetalhe: P.boiaCostura,
    nota: 'as braçadeiras, com um patinho',
    extra: boiaDePatinho,
  },
  colarHavaiano: {
    id: 'colar-havaiano', nome: 'Colar havaiano', icone: '🌼',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'corpo', praia: true, preco: 12,
    // `cor` é a flor da amostra: pintado, o colar fica da tinta
    cor: P.colarRosa, corDetalhe: P.colarFolha,
    nota: 'de flor, fica até dentro do clube',
    extra: colarHavaiano,
  },
  camisaHavaiana: {
    id: 'camisa-havaiana', nome: 'Camisa havaiana justa', icone: '🌴',
    tipo: 'vestivel', slot: 'tronco', preco: 20,
    cor: P.camisaHavaiana, corDetalhe: P.camisaHavaiana,
    nota: 'para depois da piscina',
    extra: camisaHavaiana, extraBraco: mangaHavaiana,
  },
  regataListrada: {
    id: 'regata-listrada', nome: 'Regata listrada justa', icone: '🎽',
    tipo: 'vestivel', slot: 'tronco', preco: 16, bracosNus: true,
    cor: P.regataCreme, corDetalhe: P.regataListra,
    nota: 'de marinheiro, com a âncora no peito',
    extra: regataListrada,
  },
  // as versões SOLTAS das duas camisetas (pedido do Renan): o casco largo da
  // camiseta da Josefina, barra abaixo do quadril e manga folgada; a justa
  // manteve o id, então quem já comprou continua com ela
  camisaHavaianaSolta: {
    id: 'camisa-havaiana-solta', nome: 'Camisa havaiana solta', icone: '🌺',
    tipo: 'vestivel', slot: 'tronco', preco: 20, peitoNu: true,
    cor: P.camisaHavaiana, corDetalhe: P.camisaHavaiana,
    nota: 'larga, de botão, gola V de verão',
    extra: camisaHavaianaSolta, extraBraco: mangaHavaianaSolta,
  },
  regataListradaSolta: {
    id: 'regata-listrada-solta', nome: 'Regata listrada solta', icone: '⚓',
    tipo: 'vestivel', slot: 'tronco', preco: 18, bracosNus: true, peitoNu: true,
    cor: P.regataCreme, corDetalhe: P.regataListra,
    nota: 'larga, de marinheiro, gola V',
    extra: regataListradaSolta,
  },
  frisbee: {
    id: 'frisbee',
    nome: 'Frisbee',
    icone: '🥏',
    tipo: 'mao',
    nota: 'do parque',
    holdPose: 'relaxed',
  },
  /**
   * O BILHETE DA RODA GIGANTE, comprado na bilheteria do Villa Lobos.
   *
   * Ele é o primeiro item do jogo que CUSTA dinheiro — a carteira do casal
   * existe desde o turno do Mania, e este é o primeiro lugar que gasta dela.
   * Um bilhete vale a dupla inteira (é sempre uma cabine para os dois), e ele
   * é consumido ao passar pela catraca.
   */
  bilheteDaRoda: {
    id: 'bilhete-roda',
    nome: 'Bilhete da roda gigante',
    icone: '🎟️',
    tipo: 'mao',
    nota: 'dois lugares na mesma cabine',
    holdPose: 'relaxed',
  },
  /**
   * O osso desenterrado no jardim da Josefina.
   *
   * Ele nao serve para nada sozinho — e uma CHAVE: existe para ser entregue ao
   * Walter, no Mania de Churrasco. A `nota` diz de onde ele veio porque, entre
   * achar e entregar, pode passar muito tempo e muita cena.
   */
  osso: {
    id: 'osso',
    nome: 'Osso',
    icone: '🦴',
    tipo: 'mao',
    nota: 'desenterrado no jardim do clube',
    holdPose: 'relaxed',
  },

  /*
   * OS DOIS SACOS DA QUEST DO ADUBO (`docs/MINIGAME-JARDIM.md` §2).
   *
   * As `nota` dizem de ONDE a coisa veio, e nunca para ONDE ela vai. E a regra
   * da quest inteira: o jogo entrega os dois fios (semente, adubo) e quem liga
   * "quem come semente por aqui?" e "quem cuida de planta por aqui?" e o
   * jogador. Um item chamado "Sementes pro Noel" acabaria com a charada numa
   * palavra.
   */
  sementes: {
    id: 'sementes',
    nome: 'Saco de sementes',
    icone: '🌾',
    tipo: 'mao',
    nota: 'esquecido num banco do parque',
    holdPose: 'relaxed',
  },
  adubo: {
    id: 'adubo',
    nome: 'Saco de adubo',
    icone: '🪱',
    tipo: 'mao',
    nota: 'presente do Noel, do bar de sucos',
    holdPose: 'relaxed',
  },
  /**
   * O REGADOR da bancada da estufa — e a arma do minigame do jardim.
   *
   * Ele e um item de MAO como qualquer outro, e isso nao e detalhe: o Renan
   * quis que a estufa continue sendo um lugar onde se anda normalmente, e que o
   * minigame comece porque o jogador FOI PEGAR O REGADOR e regou as plantas.
   * Uma arma que so existe dentro de um modo de jogo precisaria de um sistema
   * de estado proprio; um item que se pega numa bancada nao precisa de nada
   * novo — a mochila ja sabe guardar, largar e mostrar na mao.
   *
   * A `holdPose` e a unica coisa dele que e especial: braco levantado, que e a
   * pose que faz a lata aparecer acima da linha do canteiro.
   */
  regador: {
    id: 'regador',
    nome: 'Regador',
    icone: '🪣',
    tipo: 'mao',
    nota: 'da bancada da Josefina',
    holdPose: 'regando',
  },

  /* ====================================================================
   *              A COLECAO DA ESTELLA — o que esta a venda
   * ====================================================================
   *
   * Vinte pecas, e QUASE NENHUMA GEOMETRIA NOVA. Isso e de proposito, e e a
   * primeira pergunta da skill de roupa: "da para resolver so com cor?".
   *
   * - camisa, regata e calca nao tem `extra` nenhum — repintam a malha que o
   *   corpo ja tem, que e a peca mais barata que existe neste jogo;
   * - os sete vestidos sao o MESMO `vestidoRosa` em sete cores, e os gorros e
   *   as botas idem. A geometria estava paga; o que faltava era o mostruario.
   *
   * Vinte pecas desenhadas do zero seriam vinte oportunidades de manga torta.
   * Vinte fichas de cor sao vinte linhas que nao podem quebrar a caminhada.
   *
   * O `preco` e o que poe cada uma na vitrine — sem ele a peca nao esta a
   * venda em lugar nenhum.
   */

  // ---------------------------------------------- arara 1: camisaria clara
  camisaLinho: {
    id: 'camisa-linho', nome: 'Camisa de linho', icone: '👔',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.lojaLinho, corDetalhe: P.lojaLinhoManga,
    nota: 'crua, de manga dobrada', preco: 48,
  },
  camisaMenta: {
    id: 'camisa-menta', nome: 'Camisa verde-menta', icone: '👕',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.lojaMenta, corDetalhe: P.lojaMentaManga,
    nota: 'a cor preferida da Estella', preco: 52,
  },
  camisaTerracota: {
    id: 'camisa-terracota', nome: 'Camisa terracota', icone: '👕',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.lojaTerracota, corDetalhe: P.lojaTerracotaManga,
    nota: 'cor de telha nova', preco: 52,
  },
  regataPiscina: {
    id: 'regata-piscina', nome: 'Regata azul-piscina', icone: '🎽',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.lojaRegata,
    nota: 'sem manga, para o calor', preco: 38,
    bracosNus: true,
  },

  // ------------------------------------------------------ arara 2: vestidos
  vestidoNoite: {
    id: 'vestido-noite', nome: 'Vestido azul-noite', icone: '👗',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.lojaVestidoNoite, corDetalhe: P.lojaVestidoNoiteRenda,
    nota: 'babado cor de nuvem', preco: 96,
    bracosNus: true, pernasNuas: true, extra: vestidoDaLoja,
  },
  vestidoJade: {
    id: 'vestido-jade', nome: 'Vestido jade', icone: '👗',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.lojaVestidoJade, corDetalhe: P.lojaVestidoJadeRenda,
    nota: 'verde de água funda', preco: 96,
    bracosNus: true, pernasNuas: true, extra: vestidoDaLoja,
  },
  vestidoLilas: {
    id: 'vestido-lilas', nome: 'Vestido lilás', icone: '👗',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.lojaVestidoLilas, corDetalhe: P.lojaVestidoLilasRenda,
    nota: 'o mais leve da arara', preco: 88,
    bracosNus: true, pernasNuas: true, extra: vestidoDaLoja,
  },
  vestidoManteiga: {
    id: 'vestido-manteiga', nome: 'Vestido manteiga', icone: '👗',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.lojaVestidoManteiga, corDetalhe: P.lojaVestidoManteigaRenda,
    nota: 'amarelo de bolo', preco: 88,
    bracosNus: true, pernasNuas: true, extra: vestidoDaLoja,
  },

  // ----------------------------------------------------- arara 3: calcaria
  calcaAlfaiataria: {
    id: 'calca-alfaiataria', nome: 'Calça de alfaiataria', icone: '👖',
    tipo: 'vestivel', slot: 'pernas',
    cor: P.lojaAlfaiataria,
    nota: 'chumbo, de prega', preco: 74,
  },
  calcaBege: {
    id: 'calca-bege', nome: 'Calça bege', icone: '👖',
    tipo: 'vestivel', slot: 'pernas',
    cor: P.lojaCalcaBege,
    nota: 'combina com tudo, diz ela', preco: 58,
  },
  calcaVinho: {
    id: 'calca-vinho', nome: 'Calça vinho', icone: '👖',
    tipo: 'vestivel', slot: 'pernas',
    cor: P.lojaCalcaVinho,
    nota: 'a mais ousada da fila', preco: 62,
  },
  calcaOliva: {
    id: 'calca-oliva', nome: 'Calça oliva', icone: '👖',
    tipo: 'vestivel', slot: 'pernas',
    cor: P.lojaCalcaOliva,
    nota: 'verde de jardim', preco: 58,
  },

  // ------------------------------------------------- arara 4: frio e pé
  gorroAzul: {
    id: 'gorro-azul', nome: 'Gorro azul', icone: '🧢',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.lojaGorroAzul, corDetalhe: P.lojaGorroAzulBarra,
    nota: 'barra dobrada', preco: 42,
    extra: gorroDeLa,
  },
  gorroMusgo: {
    id: 'gorro-musgo', nome: 'Gorro musgo', icone: '🧢',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.lojaGorroMusgo, corDetalhe: P.lojaGorroMusgoBarra,
    nota: 'lã grossa', preco: 42,
    extra: gorroDeLa,
  },
  botaVermelha: {
    id: 'bota-vermelha', nome: 'Bota vermelha', icone: '🥾',
    tipo: 'vestivel', slot: 'pes',
    cor: P.lojaBotaVermelha, corDetalhe: P.lojaBotaVermelhaCano,
    nota: 'cano curto, bico redondo', preco: 86,
    extra: canoDaBota,
  },
  botaCreme: {
    id: 'bota-creme', nome: 'Bota creme', icone: '🥾',
    tipo: 'vestivel', slot: 'pes',
    cor: P.lojaBotaCreme, corDetalhe: P.lojaBotaCremeCano,
    nota: 'a que ela não deixa ninguém provar de meia suja', preco: 92,
    extra: canoDaBota,
  },
  /*
   * AS MIUDEZAS: as primeiras peças das duas vagas novas (pedido do Renan: uma
   * vaga de MÃOS, para luva e pulseira, e uma de ACESSÓRIO, para as coisas
   * pequenas que vão em qualquer parte do corpo). Moram na arara de frio e pé.
   */
  luvasDeJardim: {
    id: 'luvas-de-jardim', nome: 'Luvas de jardim', icone: '🧤',
    tipo: 'vestivel', slot: 'maos',
    cor: P.luvaDeJardim, corDetalhe: P.bandeirinhaVerde,
    nota: 'coral com o punho verde', preco: 45,
    extra: luvasDeJardim,
  },
  pulseiraDeMicangas: {
    id: 'pulseira-micangas', nome: 'Pulseira de miçangas', icone: '📿',
    tipo: 'vestivel', slot: 'maos',
    cor: P.bandeirinhaRosa, corDetalhe: P.cadeadoOuro,
    nota: 'no pulso esquerdo, com um coraçãozinho', preco: 38,
    extra: pulseiraDeMicangas,
  },
  presilhaDeEstrela: {
    id: 'presilha-estrela', nome: 'Presilha de estrela', icone: '⭐',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'cabeca',
    cor: P.cadeadoOuro, corDetalhe: P.metalWhite,
    nota: 'presa no cabelo, do lado direito', preco: 35,
    extra: presilhaDeEstrela,
  },
  adesivoDeCoracao: {
    id: 'adesivo-coracao', nome: 'Adesivo de coração', icone: '💟',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'corpo',
    cor: P.flowerPink, corDetalhe: P.metalWhite,
    nota: 'colado no peito da camiseta', preco: 35,
    extra: adesivoDeCoracao,
  },

  // ------------------------------------------- mezanino: a linha premium
  vestidoDeGala: {
    id: 'vestido-gala', nome: 'Vestido de gala dourado', icone: '✨',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.lojaGala, corDetalhe: P.lojaGalaRenda,
    nota: 'ela levou três meses nesse', preco: 210,
    bracosNus: true, pernasNuas: true, extra: vestidoDaLoja,
  },
  vestidoDePrata: {
    id: 'vestido-prata', nome: 'Vestido de gala prata', icone: '✨',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.lojaGalaPrata, corDetalhe: P.lojaGalaPrataRenda,
    nota: 'o par do dourado', preco: 210,
    bracosNus: true, pernasNuas: true, extra: vestidoDaLoja,
  },
  boinaDeVeludo: {
    id: 'boina-veludo', nome: 'Boina de veludo', icone: '🎩',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.lojaVeludo, corDetalhe: P.lojaVeludoBarra,
    nota: 'vinho, de festa', preco: 150,
    extra: gorroDeLa,
  },
  botaDeGala: {
    id: 'bota-gala', nome: 'Bota de gala dourada', icone: '👢',
    tipo: 'vestivel', slot: 'pes',
    cor: P.lojaGala, corDetalhe: P.lojaVeludo,
    nota: 'para usar com o vestido, e só com ele', preco: 165,
    extra: canoDaBota,
  },
  calcaDeVeludo: {
    id: 'calca-veludo', nome: 'Calça de veludo', icone: '👖',
    tipo: 'vestivel', slot: 'pernas',
    cor: P.lojaVeludo,
    nota: 'o mesmo veludo da boina', preco: 160,
  },

  /* ====================================================================
   *        A COLEÇÃO NOVA DA ESTELLA — peças com MODELO próprio
   * ====================================================================
   *
   * Pedido do Renan: "vestidos detalhados, vestido mais simples porém bem
   * feitos, diversos acessórios", de todo tipo de roupa. Ao contrário das
   * vinte de cima, estas têm geometria própria (`world/roupasDaBoutique.ts`):
   * o corpete com o decote na malha, a saia viva que acompanha a perna, a
   * gola dobrada no corpo, a estampa pintada em canvas.
   *
   * `peitoNu` nos vestidos de corpete: a cápsula do tronco vira pele e o
   * corpete é a roupa — é o que deixa o decote ser decote.
   */
  // ------------------------------------------ térreo: camisas e casacos
  blusaCiganinha: {
    id: 'blusa-ciganinha', nome: 'Blusa ciganinha', icone: '👚',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.ciganinha, corDetalhe: P.ciganinhaBordado,
    nota: 'ombro a ombro, bordada à mão', preco: 58,
    peitoNu: true, bracosNus: true,
    extra: blusaCiganinha, extraBraco: mangaDaCiganinha,
  },
  camisaDeSeda: {
    id: 'camisa-de-seda', nome: 'Camisa de seda com laço', icone: '👔',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.sedaChampanhe, corDetalhe: P.sedaChampanheLaco,
    nota: 'champanhe, com o laço na gola', preco: 78,
    extra: camisaDeSeda, extraBraco: mangaDeSeda,
  },
  sueterDeTrancas: {
    id: 'sueter-de-trancas', nome: 'Suéter de tranças', icone: '🧶',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.sueterAveia, corDetalhe: P.sueterAveiaRibana,
    nota: 'tricô grosso cor de aveia', preco: 92,
    extra: sueterDeTrancas, extraBraco: mangaDoSueter,
  },
  casacoTrench: {
    id: 'casaco-trench', nome: 'Casaco trench', icone: '🧥',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.trenchCaqui, corDetalhe: P.trenchCaquiEscuro,
    nota: 'transpassado, de cinto e dragona', preco: 110,
    extra: casacoTrench, extraBraco: mangaDoTrench,
  },

  // ------------------------------------------------- térreo: vestidos
  vestidoDeLinho: {
    id: 'vestido-de-linho', nome: 'Vestido de alcinha de linho', icone: '🌿',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.linhoSalvia, corDetalhe: P.linhoSalviaPesponto,
    nota: 'simples, de botão de coco', preco: 68,
    peitoNu: true, bracosNus: true, pernasNuas: true,
    extra: vestidoDeLinho,
  },
  vestidoDePoa: {
    id: 'vestido-de-poa', nome: 'Vestido de poá', icone: '👗',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.poaVermelho, corDetalhe: P.poaBolinha,
    nota: 'gola Peter Pan e manga bufante', preco: 86,
    peitoNu: true, pernasNuas: true,
    extra: vestidoDePoa, extraBraco: mangaDoPoa,
  },
  vestidoChemise: {
    id: 'vestido-chemise', nome: 'Vestido chemise listrado', icone: '👗',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.chemiseFundo, corDetalhe: P.chemiseListra,
    nota: 'a camisa que virou vestido, com cinto', preco: 98,
    peitoNu: true, bracosNus: true, pernasNuas: true,
    extra: vestidoChemise, extraBraco: mangaDoChemise,
  },
  vestidoEnvelope: {
    id: 'vestido-envelope', nome: 'Vestido envelope floral', icone: '🌺',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.envelopeFundo, corDetalhe: P.envelopeFlor,
    nota: 'transpassado, amarra na cintura', preco: 104,
    peitoNu: true, bracosNus: true, pernasNuas: true,
    extra: vestidoEnvelope, extraBraco: mangaDoEnvelope,
  },

  // --------------------------------------------- térreo: calças e saias
  saiaPlissada: {
    id: 'saia-plissada', nome: 'Saia plissada midi', icone: '🌸',
    tipo: 'vestivel', slot: 'pernas',
    cor: P.plissadaRosa, corDetalhe: P.plissadaRosaCos,
    nota: 'rosa antigo, pregas até a canela', preco: 82,
    pernasNuas: true,
    extra: nadaNaPerna, extraQuadril: saiaPlissada,
  },
  saiaDeTule: {
    id: 'saia-de-tule', nome: 'Saia de tule', icone: '🎀',
    tipo: 'vestivel', slot: 'pernas',
    cor: P.tuleRosaBale, corDetalhe: P.tuleRosaBaleCetim,
    nota: 'três camadas, rosa-balé', preco: 76,
    pernasNuas: true,
    extra: nadaNaPerna, extraQuadril: saiaDeTule,
  },
  jardineira: {
    id: 'jardineira-jeans', nome: 'Jardineira jeans', icone: '👖',
    tipo: 'vestivel', slot: 'pernas',
    cor: P.jardineiraJeans, corDetalhe: P.jardineiraPesponto,
    nota: 'de peitilho, pesponto mostarda', preco: 88,
    extra: pernaDaJardineira, extraQuadril: jardineira,
  },

  // ------------------------------------------------------ térreo: pés
  sapatilhaRosa: {
    id: 'sapatilha-rosa', nome: 'Sapatilha rosa de laço', icone: '🩰',
    tipo: 'vestivel', slot: 'pes',
    cor: P.sapatilhaRosa, corDetalhe: P.sapatilhaRosaLaco,
    nota: 'de balé, com lacinho no bico', preco: 68,
    substituiPe: true, extra: sapatilha,
  },
  sapatilhaPreta: {
    id: 'sapatilha-preta', nome: 'Sapatilha preta de laço', icone: '🩰',
    tipo: 'vestivel', slot: 'pes',
    cor: P.sapatilhaPreta, corDetalhe: P.sapatilhaPretaLaco,
    nota: 'a que vai com tudo', preco: 68,
    substituiPe: true, extra: sapatilha,
  },
  botaDeMontaria: {
    id: 'bota-de-montaria', nome: 'Bota de montaria', icone: '👢',
    tipo: 'vestivel', slot: 'pes',
    cor: P.montariaCouro, corDetalhe: P.montariaSola,
    nota: 'couro chocolate, cano até o joelho', preco: 108,
    substituiPe: true, extra: botaDeMontaria,
  },

  // ------------------------------------------------ mezanino: a gala
  vestidoDeBaile: {
    id: 'vestido-de-baile', nome: 'Vestido de baile rosé', icone: '👑',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.baileRose, corDetalhe: P.baileChampanhe,
    nota: 'até o chão, com tule e laçarote', preco: 220,
    peitoNu: true, bracosNus: true, pernasNuas: true,
    extra: vestidoDeBaile, extraBraco: mangaDoBaile,
  },
  vestidoDeCetim: {
    id: 'vestido-de-cetim', nome: 'Vestido longo de cetim', icone: '💚',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.cetimEsmeralda, corDetalhe: P.cetimEsmeraldaFundo,
    nota: 'esmeralda, cortado no viés', preco: 195,
    peitoNu: true, bracosNus: true, pernasNuas: true,
    extra: vestidoDeCetim,
  },
  vestidoDeVeludo: {
    id: 'vestido-de-veludo', nome: 'Vestido de veludo com renda', icone: '🪻',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.veludoNoite, corDetalhe: P.rendaMarfim,
    nota: 'azul-noite, gola e punho de renda', preco: 180,
    peitoNu: true, pernasNuas: true,
    extra: vestidoDeVeludo, extraBraco: mangaDeVeludo,
  },
  luvasLongas: {
    id: 'luvas-longas', nome: 'Luvas longas de cetim', icone: '🧤',
    tipo: 'vestivel', slot: 'maos',
    cor: P.luvaMarfim, corDetalhe: P.perolaDeColar,
    nota: 'de ópera, até acima do cotovelo', preco: 150,
    extra: luvasLongas,
  },

  // ------------------------------------------ mezanino: joias e chapéus
  colarDePerolas: {
    id: 'colar-de-perolas', nome: 'Colar de pérolas', icone: '📿',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'corpo',
    cor: P.perolaDeColar, corDetalhe: P.ouroDeJoia,
    nota: 'duas voltas', preco: 190,
    extra: colarDePerolas,
  },
  tiaraDePerolas: {
    id: 'tiara-de-perolas', nome: 'Tiara de pérolas', icone: '👑',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.tiaraVeludo, corDetalhe: P.perolaDeColar,
    nota: 'veludo marinho e pérolas graduadas', preco: 160,
    extra: tiaraDePerolas,
  },
  relogioDourado: {
    id: 'relogio-dourado', nome: 'Relógio dourado', icone: '⌚',
    tipo: 'vestivel', slot: 'maos',
    cor: P.ouroDeJoia, corDetalhe: P.relogioMostrador,
    nota: 'no pulso esquerdo', preco: 170,
    extra: relogioDourado,
  },
  chapeuDePalha: {
    id: 'chapeu-de-palha', nome: 'Chapéu de palha com fita', icone: '👒',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.palhaDeChapeu, corDetalhe: P.palhaDeChapeuFita,
    nota: 'aba larga e mole', preco: 150,
    extra: chapeuDePalha,
  },
  chapeuFedora: {
    id: 'chapeu-fedora', nome: 'Chapéu fedora', icone: '🎩',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.fedoraFeltro, corDetalhe: P.fedoraFita,
    nota: 'feltro caramelo', preco: 155,
    extra: chapeuFedora,
  },
  bolsaDeMao: {
    id: 'bolsa-de-mao', nome: 'Bolsa de mão vinho', icone: '👜',
    tipo: 'vestivel', slot: 'maos',
    cor: P.bolsaVinho, corDetalhe: P.ouroDeJoia,
    nota: 'na mão esquerda, de alça curta', preco: 185,
    extra: bolsaDeMao,
  },
  bolsaTransversal: {
    id: 'bolsa-transversal', nome: 'Bolsa transversal matelassê', icone: '👛',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'corpo',
    cor: P.bolsaCaramelo, corDetalhe: P.ouroDeJoia,
    nota: 'caramelo, alça na diagonal', preco: 165,
    extra: bolsaTransversal,
  },
  lencoDeSeda: {
    id: 'lenco-de-seda', nome: 'Lenço de seda', icone: '🧣',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'corpo',
    cor: P.lencoAmarelo, corDetalhe: P.lencoEstampa,
    nota: 'amarrado no pescoço', preco: 150,
    extra: lencoDeSeda,
  },

  /* ====================================================================
   *        OS PREMIOS DA ARENA — o que cada desafiante batido da
   * ====================================================================
   *
   * Nenhuma delas tem `preco`: NAO ESTAO A VENDA em lugar nenhum, e nao estao
   * no armario do Ari. E o mesmo precedente da gravatinha do Walter, so que
   * com quatro donos — a peca so entra no guarda-roupa quando a partida contra
   * aquele bicho for ganha e o papel dele for clicado no quadro.
   *
   * A `nota` de cada uma diz de quem ela veio, que e a unica coisa que separa
   * um premio de mais uma roupa na arara.
   */

  // ------------------------------------------------------ Jean-Luc: a jaqueta
  jaquetaDoJeanLuc: {
    id: 'jaqueta-jean-luc',
    nome: 'Jaqueta da França',
    icone: '🧥',
    tipo: 'vestivel',
    slot: 'tronco',
    cor: P.jaquetaFranca,
    corDetalhe: P.jaquetaFrancaManga,
    nota: 'do Jean-Luc · com o patinho no peito',
    extra: jaquetaFrancesa,
    extraBraco: mangaDaJaquetaFrancesa,
  },

  // ------------------------------------------------------- Cookie: o quepe
  quepeDoCookie: {
    id: 'quepe-cookie',
    nome: 'Quepe da bilheteria',
    icone: '🧢',
    tipo: 'vestivel',
    slot: 'cabeca',
    cor: P.quepeCookie,
    corDetalhe: P.quepeCookieFita,
    nota: 'do Cookie · ele tem outro igual',
    // SEM `cobreCabelo`: ele POUSA em cima do cabelo, como o chapeu de campeao,
    // e nao aperta a cabeca como o gorro de la. Sumir com a juba de alguem para
    // um bone caber e o contrario do que um bone faz
    extra: quepeDoCookie,
  },

  /* ------------------------------------------- Estella: o conjunto de xadrez
   *
   * Quatro pecas, uma por vaga do corpo, e nao uma peca so: ela e ESTILISTA, e
   * estilista nao presenteia uma blusa avulsa. Vestir as quatro juntas e o
   * conjunto inteiro; vestir so o blazer tambem funciona, porque cada uma
   * continua sendo uma peca normal do guarda-roupa.
   *
   * O CLARO E A COR DA FICHA e o escuro sao as casas por cima — ver
   * `casasDeXadrez`, em `roupas.ts`. Na calca isso fica ainda mais barato: a
   * `cor` repinta a perna que o corpo ja tem, e a geometria so acrescenta as
   * casas escuras.
   */
  blazerDaEstella: {
    id: 'blazer-xadrez',
    nome: 'Blazer de xadrez',
    icone: '♟️',
    tipo: 'vestivel',
    slot: 'tronco',
    cor: P.xadrezPano,
    corDetalhe: P.xadrezPanoEscuro,
    nota: 'da Estella · com o broche de dama na lapela',
    extra: blazerXadrez,
    extraBraco: mangaDoBlazer,
  },
  calcaDaEstella: {
    id: 'calca-xadrez',
    nome: 'Calça de xadrez',
    icone: '♟️',
    tipo: 'vestivel',
    slot: 'pernas',
    cor: P.xadrezPano,
    corDetalhe: P.xadrezPanoEscuro,
    nota: 'da Estella · o par do blazer',
    extra: perneiraXadrez,
  },
  coroaDaEstella: {
    id: 'coroa-dama',
    nome: 'Coroa de dama',
    icone: '👑',
    tipo: 'vestivel',
    slot: 'cabeca',
    cor: P.xadrezDourado,
    corDetalhe: P.xadrezForro,
    nota: 'da Estella · «a dama anda como quiser, meu bem»',
    extra: coroaDeDama,
  },
  botaDaEstella: {
    id: 'bota-xadrez',
    nome: 'Bota de xadrez',
    icone: '👢',
    tipo: 'vestivel',
    slot: 'pes',
    cor: P.xadrezPanoEscuro,
    corDetalhe: P.xadrezDourado,
    nota: 'da Estella · fecha o conjunto',
    extra: canoDaBota,
  },

  // ------------------------------------------------------- Mano: os patins
  /**
   * OS PATINS DA PRACA DE GELO. Sao FUNCIONAIS, como os da lojinha: dao a
   * mesma 1,3x de velocidade e viajam na mochila. Calcar um tira o outro — os
   * dois sao da vaga dos pes, e a vaga e uma so.
   *
   * A `cor` aqui pinta a BOTA do patins, e nao o sapato do corpo (que o patins
   * esconde inteiro) — ver `enfeite`, em `core/types.ts`.
   */
  patinsDoMano: {
    id: 'patins-mano',
    nome: 'Patins da praça de gelo',
    icone: '🛼',
    tipo: 'vestivel',
    slot: 'pes',
    funcional: true,
    cor: P.patinsGeloBota,
    corDetalhe: P.patinsGeloRoda,
    enfeite: 'sorvete',
    nota: 'do Mano · +velocidade, e uma casquinha de cada lado',
  },

  /* ====================================================================
   *      O UNIFORME DOS GATITOS (`world/uniformeDosGatitos.ts`)
   * ====================================================================
   * O prêmio do fim da lição 3 da apostila (`PREMIOS_DA_APOSTILA`): o Gatito
   * entrega o uniforme inteiro do time, nas cores dos Gatitos. Prêmio não tem
   * `preco` — não está à venda em lugar nenhum.
   */
  boneDosGatitos: {
    id: 'bone-dos-gatitos', nome: 'Boné dos Gatitos', icone: '🧢',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.gatitosAzul, corDetalhe: P.gatitosAmarelo,
    nota: 'do time · com orelhinhas de gato e o G na testa',
    // SEM `cobreCabelo`: boné pousa no cabelo, não some com ele
    extra: boneDosGatitos,
  },
  camisetaDosGatitos: {
    id: 'camiseta-dos-gatitos', nome: 'Camiseta dos Gatitos', icone: '👕',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.gatitosAzul, corDetalhe: P.gatitosAzul,
    nota: 'do time · justinha, com a gola amarela',
    extra: camisetaDosGatitos, extraBraco: mangaDaCamisetaDosGatitos,
  },
  camisetaLargaDosGatitos: {
    id: 'camiseta-larga-dos-gatitos', nome: 'Camiseta larga dos Gatitos', icone: '🐱',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.gatitosBranco, corDetalhe: P.gatitosAzul,
    nota: 'do time · larguinha, com o emblema grandão e três estrelas',
    extra: camisetaLargaDosGatitos, extraBraco: mangaLargaDosGatitos,
  },
  jaquetonaDosGatitos: {
    id: 'jaquetona-dos-gatitos', nome: 'Jaquetona dos Gatitos', icone: '🧥',
    tipo: 'vestivel', slot: 'tronco',
    // `cor` pinta o tronco do rig por baixo; `corDetalhe`, a manga de couro
    cor: P.gatitosAzul, corDetalhe: P.gatitosBranco,
    nota: 'do time · de atlética, com o G bordado e GATITOS nas costas',
    extra: jaquetonaDosGatitos, extraBraco: mangaDaJaquetona,
  },
  shortDosGatitos: {
    id: 'short-dos-gatitos', nome: 'Short dos Gatitos', icone: '🩳',
    tipo: 'vestivel', slot: 'pernas',
    // SEM `cor`: é uma bermuda do rig (o calção e as pernas de shorts), na rua
    // e no clube; o `praia` deixa a faixa e o cós aparecerem na piscina também
    corBanho: P.gatitosAzul, amostra: P.gatitosAzul, praia: true,
    nota: 'do time · de treino, com a faixa amarela do lado',
    extra: pernaDoShortDosGatitos, extraQuadril: cosDoShortDosGatitos,
  },
  calcaDosGatitos: {
    id: 'calca-dos-gatitos', nome: 'Calça dos Gatitos', icone: '👖',
    tipo: 'vestivel', slot: 'pernas',
    cor: P.gatitosAzul, corDetalhe: P.gatitosAzulEscuro,
    nota: 'do time · de moletom, com as três listras e o punho no tornozelo',
    extra: calcaDosGatitos,
  },
  tenisDosGatitos: {
    id: 'tenis-dos-gatitos', nome: 'Tênis dos Gatitos', icone: '👟',
    tipo: 'vestivel', slot: 'pes',
    cor: P.gatitosBranco, corDetalhe: P.gatitosAzul,
    substituiPe: true,
    nota: 'do time · com o cadarço amarelo e o emblema na língua',
    extra: tenisDosGatitos,
  },

  /* ====================================================================
   *      A ROUPA DE CHEERLEADER DOS GATITOS (`world/torcidaDosGatitos.ts`)
   * ====================================================================
   * O prêmio da FESTA DA TORCIDA: no fim do Módulo 1, as três coelhinhas
   * dançam no ginásio e dão à dupla a roupa delas (`PREMIOS_DA_FESTA`). O
   * mesmo modelo do uniforme da Luna, da Sol e da Estrella.
   */
  uniformeDeTorcida: {
    id: 'uniforme-de-torcida', nome: 'Uniforme de cheerleader', icone: '📣',
    tipo: 'vestivel', slot: 'tronco',
    corDetalhe: P.gatitosAmarelo,
    // o top pinta o tronco do rig; o braço e a perna saem de pele (sem manga, de saia)
    cor: P.gatitosAzul,
    bracosNus: true, pernasNuas: true,
    nota: 'das coelhinhas · top com o G e saia pregueada',
    extra: uniformeDeTorcida,
  },
  meiaoDeTorcida: {
    id: 'meiao-de-torcida', nome: 'Shortinho e meião de torcida', icone: '🧦',
    tipo: 'vestivel', slot: 'pernas',
    // SEM `cor`: o shortinho é o calção do rig (como as bermudas), e a perna
    // sai de pele até o meião
    corBanho: P.gatitosAzul, amostra: P.gatitosBranco,
    nota: 'das coelhinhas · o shortinho de baixo da saia e o meião listrado',
    extra: meiaoDeTorcida,
  },
  lacoDeTorcida: {
    id: 'laco-de-torcida', nome: 'Laço de torcida', icone: '🎀',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'cabeca',
    cor: P.gatitosAmarelo, corDetalhe: P.gatitosAzul,
    nota: 'das coelhinhas · o laçarote amarelo de cheerleader',
    extra: lacoDeTorcida,
  },
  pomponsDeTorcida: {
    id: 'pompons-de-torcida', nome: 'Pompons dos Gatitos', icone: '✨',
    tipo: 'vestivel', slot: 'maos',
    tintaDoModelo: P.lunaPomponAmarelo,
    detalheDoModelo: P.lunaPomponAzul,
    amostra: P.lunaPomponAmarelo,
    nota: 'das coelhinhas · um em cada mão, amarelo e azul',
    extra: pomponsDeTorcida,
  },

  /* ====================================================================
   *      AS FANTASIAS DA ESTELLA (`world/fantasias.ts`)
   * ====================================================================
   * O presente do Halloween (`docs/HALLOWEEN.md`, §2.3.1): as duas caixas que
   * a Estella costurou, uma para cada um — o vampiro na do Ari e o
   * morceguinho na do Renan —, seis peças cada, uma por vaga do corpo. Ficam
   * para sempre no guarda-roupa dos dois (`FANTASIAS_DA_ESTELLA`, pelo
   * `g.ganharPeca`); se pintam no ateliê como qualquer roupa (o Renan liberou
   * em 2026-12-15).
   */
  /**
   * A CESTINHA DE ABÓBORA e o MAPINHA, que a Estella dá junto com as
   * fantasias: o balde de doces (as balas enchendo são da etapa 5) e o papel
   * das pistas da caça, que se lê com o E (`leitura`).
   */
  cestaDeAbobora: {
    id: 'cesta-de-abobora', nome: 'Cestinha de abóbora', icone: '🎃',
    tipo: 'mao',
    nota: 'da Estella · para encher de balas na caça',
    holdPose: 'relaxed',
  },
  mapinhaDaEstella: {
    id: 'mapinha-da-estella', nome: 'Mapinha da Estella', icone: '🗺️',
    tipo: 'mao',
    nota: 'da Estella · o parque e as pistas da caça',
    holdPose: 'upright',
    // as pistas saem do save: cada parada da caça acrescenta a da próxima
    leitura: (g) => mapinhaDaEstella(pistasDaCaca(g.stat(CHAVE_DA_CACA))),
  },
  presinhasDeVampiro: {
    id: 'presinhas-de-vampiro', nome: 'Presinhas de vampiro', icone: '🧛',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.vampiroPresa,
    nota: 'da Estella · duas presinhas no sorriso',
    extra: presinhasDeVampiro,
  },
  coleteDeVampiro: {
    id: 'colete-de-vampiro', nome: 'Colete de vampiro', icone: '🦇',
    tipo: 'vestivel', slot: 'tronco',
    // `cor` e `corDetalhe` pintam a CAMISA (o tronco e a manga do rig)
    cor: P.vampiroCamisa, corDetalhe: P.vampiroCamisa,
    nota: 'da Estella · colete de cetim vinho, babado de renda e broche de rubi',
    extra: coleteDeVampiro, extraBraco: mangaDeVampiro,
  },
  calcaDeVampiro: {
    id: 'calca-de-vampiro', nome: 'Calça de vampiro', icone: '👖',
    tipo: 'vestivel', slot: 'pernas',
    cor: P.vampiroCalca, corDetalhe: P.vampiroCetim,
    nota: 'da Estella · social, com a faixa de cetim do lado',
    extra: calcaDeVampiro,
  },
  sapatoDeVerniz: {
    id: 'sapato-de-verniz', nome: 'Sapato de verniz', icone: '👞',
    tipo: 'vestivel', slot: 'pes',
    cor: P.vampiroVerniz, corDetalhe: P.fivelaDourada,
    substituiPe: true,
    nota: 'da Estella · bico fino e fivela dourada',
    extra: sapatoDeVerniz,
  },
  luvasDeVampiro: {
    id: 'luvas-de-vampiro', nome: 'Luvas de vampiro', icone: '🧤',
    tipo: 'vestivel', slot: 'maos',
    cor: P.vampiroLuva,
    nota: 'da Estella · brancas, de punho largo',
    extra: luvasDeVampiro,
  },
  capaDeVampiro: {
    id: 'capa-de-vampiro', nome: 'Capa de vampiro', icone: '🧛',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'corpo', nasCostas: true,
    cor: P.vampiroCapa, corDetalhe: P.vampiroForro,
    nota: 'da Estella · forro vermelho, gola em pé e fecho de rubi',
    extra: capaDeVampiro,
  },
  tiaraDeMorcego: {
    id: 'tiara-de-morcego', nome: 'Orelhinhas de morcego', icone: '🦇',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.morceguinhoFeltro, corDetalhe: P.morceguinhoOrelha,
    nota: 'da Estella · tiara de orelhas pontudas de feltro',
    extra: tiaraDeMorcego,
  },
  moletomDeMorcego: {
    id: 'moletom-de-morcego', nome: 'Moletom de morceguinho', icone: '🦇',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.morceguinhoFeltro, corDetalhe: P.morceguinhoBarriga,
    nota: 'da Estella · barriguinha lilás e a barra recortada de asa',
    extra: moletomDeMorcego, extraBraco: mangaDeMorcego,
  },
  calcaListrada: {
    id: 'calca-listrada-de-morcego', nome: 'Calça listrada', icone: '👖',
    tipo: 'vestivel', slot: 'pernas',
    cor: P.morceguinhoListraEscura, corDetalhe: P.morceguinhoListra,
    nota: 'da Estella · listrada de roxo e preto',
    extra: calcaListrada,
  },
  pantufasDeMorcego: {
    id: 'pantufas-de-morcego', nome: 'Pantufas de morceguinho', icone: '🥿',
    tipo: 'vestivel', slot: 'pes',
    cor: P.morceguinhoFeltro,
    substituiPe: true,
    nota: 'da Estella · com orelhinhas, olhos de botão e dentinhos',
    extra: pantufasDeMorcego,
  },
  luvinhasDeMorcego: {
    id: 'luvinhas-de-morcego', nome: 'Luvinhas com unhinha', icone: '🧤',
    tipo: 'vestivel', slot: 'maos',
    cor: P.morceguinhoFeltro, corDetalhe: P.morceguinhoUnha,
    nota: 'da Estella · de feltro, com quatro unhinhas',
    extra: luvinhasDeMorcego,
  },
  asinhasDeMorcego: {
    id: 'asinhas-de-morcego', nome: 'Asinhas de morcego', icone: '🦇',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'corpo', nasCostas: true,
    cor: P.morceguinhoFeltro, corDetalhe: P.morceguinhoMembrana,
    nota: 'da Estella · batem devagar parado e depressa andando',
    extra: asinhasDeMorcego,
  },

  /* ====================================================================
   *      AS COROAS DO CONCURSO (`world/coroasDoConcurso.ts`)
   * ====================================================================
   * A 6d do Halloween (`docs/HALLOWEEN.md`, §7.1, F e G): o prêmio do
   * concurso de fantasias no salão da abóbora. A Estella põe a de rainha no
   * Ari e a de rei no Renan, e as duas vão para o guarda-roupa dos dois
   * (`g.ganharPeca`), no filtro 🎃; se pintam no ateliê (liberado em 2026-12-15).
   */
  coroaDeRainha: {
    id: 'coroa-de-rainha', nome: 'Coroa de rainha', icone: '👑',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.coroaOuro, corDetalhe: P.coroaPedraRoxa,
    nota: 'do concurso de fantasias · pontas em arco, pérolas e a abóborinha',
    extra: coroaDeRainha,
  },
  coroaDeRei: {
    id: 'coroa-de-rei', nome: 'Coroa de rei', icone: '👑',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.coroaOuro, corDetalhe: P.coroaVeludo,
    nota: 'do concurso de fantasias · borda de arminho roxo e o morceguinho',
    extra: coroaDeRei,
  },

  /* ====================================================================
   *      O KIT DE BONECO DE NEVE (`world/natal/bonecoDeNeve.ts`)
   * ====================================================================
   * O prêmio da primeira vitória na guerra de neve do Natal (`docs/NATAL.md`
   * §5.3), desenhado pela Valentina: as seis vagas do corpo, para os dois, pelo
   * `g.ganharPeca` (`KIT_DE_BONECO_DE_NEVE`). Aparece no filtro 🎃 Fantasias e,
   * como todo prêmio, se pinta no ateliê (o Renan liberou em 2026-12-15).
   */
  cartolaDeNeve: {
    id: 'cartola-de-boneco-de-neve', nome: 'Cartola de boneco de neve', icone: '🎩',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.bonecoCartola, corDetalhe: P.bonecoFita,
    nota: 'da Valentina · a fita, o azevinho, a cenoura de reserva e a neve em cima',
    extra: cartolaDeNeve,
  },
  barrigaDeNeve: {
    id: 'barriga-de-boneco-de-neve', nome: 'Barriga de boneco de neve', icone: '⛄',
    tipo: 'vestivel', slot: 'tronco',
    // `cor` e `corDetalhe` pintam o tronco e a manga do rig de branco-neve, por baixo da casca
    cor: P.bonecoNeve, corDetalhe: P.bonecoNeve,
    nota: 'da Valentina · duas bolas de neve, três carvõezinhos e os galhinhos',
    extra: barrigaDeNeve, extraBraco: mangaDeNeve,
  },
  calcaDeNeve: {
    id: 'calca-de-neve', nome: 'Calça de neve fofinha', icone: '❄️',
    tipo: 'vestivel', slot: 'pernas',
    cor: P.bonecoNeve, corDetalhe: P.bonecoFloco,
    nota: 'da Valentina · com o floco bordado e a barra de pelúcia',
    extra: calcaDeNeve,
  },
  botinhaDeNeve: {
    id: 'botinha-de-neve', nome: 'Botinha de neve', icone: '🥾',
    tipo: 'vestivel', slot: 'pes',
    cor: P.bonecoBota, corDetalhe: P.bonecoBotaSola,
    substituiPe: true,
    nota: 'da Valentina · punho de pelúcia e dois pompons',
    extra: botinhaDeNeve,
  },
  luvinhasDeNeve: {
    id: 'luvinhas-de-floco', nome: 'Luvinhas de floco', icone: '🧤',
    tipo: 'vestivel', slot: 'maos',
    cor: P.bonecoLuva, corDetalhe: P.bonecoNeve,
    nota: 'da Valentina · de tricô, com o floco de neve no dorso',
    extra: luvinhasDeNeve,
  },
  cachecolDeNeve: {
    id: 'cachecol-de-boneco-de-neve', nome: 'Cachecol de boneco de neve', icone: '🧣',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'corpo',
    cor: P.bonecoCachecol, corDetalhe: P.bonecoCachecolListra,
    nota: 'da Valentina · listrado, duas voltas e a franja',
    extra: cachecolDeNeve,
  },

  /* ====================================================================
   *      AS ROUPAS DE INVERNO DO NATAL (`world/natal/roupasDeInverno.ts`)
   * ====================================================================
   * Prêmios dos eventos do dia 25 (pedido do Renan, 2026-12-15), em DUAS
   * versões que combinam (a mesma geometria, duas fichas). O QUEBRA-NOZES vem
   * do show do Jean-Luc no gelo e é fantasia (filtro 🎃); o UNIFORME DA
   * CABANA vem da primeira vitória no curling e é roupa. Os dois se pintam
   * no ateliê (o Renan liberou prêmio e fantasia em 2026-12-15).
   */
  barretinaVermelha: {
    id: 'barretina-quebra-nozes-vermelha', nome: 'Barretina do quebra-nozes (vermelha)', icone: '💂',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.quebraNozesVermelho, corDetalhe: P.quebraNozesDourado,
    nota: 'do Jean-Luc · envernizada, com a estrela, a roseta e o penacho',
    extra: barretina,
  },
  barretinaAzul: {
    id: 'barretina-quebra-nozes-azul', nome: 'Barretina do quebra-nozes (azul)', icone: '💂',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.quebraNozesAzul, corDetalhe: P.quebraNozesDourado,
    nota: 'do Jean-Luc · envernizada, com a estrela, a roseta e o penacho',
    extra: barretina,
  },
  jaquetaDeGalaVermelha: {
    id: 'jaqueta-quebra-nozes-vermelha', nome: 'Jaqueta de gala vermelha', icone: '🎖️',
    tipo: 'vestivel', slot: 'tronco',
    detalheDoModelo: P.quebraNozesDourado,
    cor: P.quebraNozesVermelho, corDetalhe: P.quebraNozesVermelho,
    nota: 'do Jean-Luc · alamares dourados, dragonas e cinturão',
    extra: jaquetaDeQuebraNozes, extraBraco: mangaDeQuebraNozes,
  },
  jaquetaDeGalaAzul: {
    id: 'jaqueta-quebra-nozes-azul', nome: 'Jaqueta de gala azul', icone: '🎖️',
    tipo: 'vestivel', slot: 'tronco',
    detalheDoModelo: P.quebraNozesDourado,
    cor: P.quebraNozesAzul, corDetalhe: P.quebraNozesAzul,
    nota: 'do Jean-Luc · alamares dourados, dragonas e cinturão',
    extra: jaquetaDeQuebraNozes, extraBraco: mangaDeQuebraNozes,
  },
  calcaDeGalaVermelha: {
    id: 'calca-quebra-nozes-vermelha', nome: 'Calça de gala de listra vermelha', icone: '👖',
    tipo: 'vestivel', slot: 'pernas',
    cor: P.quebraNozesBranco, corDetalhe: P.quebraNozesVermelho,
    nota: 'do Jean-Luc · branca, com a listra do lado',
    extra: calcaDeGala,
  },
  calcaDeGalaAzul: {
    id: 'calca-quebra-nozes-azul', nome: 'Calça de gala de listra azul', icone: '👖',
    tipo: 'vestivel', slot: 'pernas',
    cor: P.quebraNozesBranco, corDetalhe: P.quebraNozesAzul,
    nota: 'do Jean-Luc · branca, com a listra do lado',
    extra: calcaDeGala,
  },
  botasDeQuebraNozes: {
    id: 'botas-quebra-nozes', nome: 'Botas de verniz do quebra-nozes', icone: '👢',
    tipo: 'vestivel', slot: 'pes',
    cor: P.quebraNozesPreto, corDetalhe: P.quebraNozesDourado,
    substituiPe: true,
    nota: 'do Jean-Luc · altas, com o aro e a borla dourados',
    extra: botasDeQuebraNozes,
  },
  luvasDeGala: {
    id: 'luvas-quebra-nozes', nome: 'Luvas brancas de gala', icone: '🧤',
    tipo: 'vestivel', slot: 'maos',
    cor: P.quebraNozesBranco, corDetalhe: P.quebraNozesDourado,
    nota: 'do Jean-Luc · de cano largo, com o vivo dourado',
    extra: luvasDeGala,
  },
  gorroNordicoVermelho: {
    id: 'gorro-da-cabana-vermelho', nome: 'Gorro nórdico vermelho', icone: '🧶',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.cabanaVermelho, corDetalhe: P.cabanaCreme,
    nota: 'da Josefina · punho de flocos e pinheirinhos, pompom fofo',
    extra: gorroNordico,
  },
  gorroNordicoVerde: {
    id: 'gorro-da-cabana-verde', nome: 'Gorro nórdico verde', icone: '🧶',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.cabanaVerde, corDetalhe: P.cabanaCreme,
    nota: 'da Josefina · punho de flocos e pinheirinhos, pompom fofo',
    extra: gorroNordico,
  },
  sueterDaCabanaVermelho: {
    id: 'sueter-da-cabana-vermelho', nome: 'Suéter nórdico da Cabana (vermelho)', icone: '🧶',
    tipo: 'vestivel', slot: 'tronco',
    detalheDoModelo: P.cabanaCreme,
    cor: P.cabanaVermelho, corDetalhe: P.cabanaVermelho,
    nota: 'tricotado pela Josefina · flocos e pinheirinhos no peito',
    extra: sueterNordico, extraBraco: mangaNordica,
  },
  sueterDaCabanaVerde: {
    id: 'sueter-da-cabana-verde', nome: 'Suéter nórdico da Cabana (verde)', icone: '🧶',
    tipo: 'vestivel', slot: 'tronco',
    detalheDoModelo: P.cabanaCreme,
    cor: P.cabanaVerde, corDetalhe: P.cabanaVerde,
    nota: 'tricotado pela Josefina · flocos e pinheirinhos no peito',
    extra: sueterNordico, extraBraco: mangaNordica,
  },
  calcaDeCurlingVermelha: {
    id: 'calca-de-curling-vermelha', nome: 'Calça xadrez de curling (vermelha)', icone: '👖',
    tipo: 'vestivel', slot: 'pernas',
    cor: P.cabanaVermelho, corDetalhe: P.cabanaVerde,
    nota: 'do Rocco · calça de time de curling, é tradição',
    extra: calcaXadrezDeCurling,
  },
  calcaDeCurlingVerde: {
    id: 'calca-de-curling-verde', nome: 'Calça xadrez de curling (verde)', icone: '👖',
    tipo: 'vestivel', slot: 'pernas',
    cor: P.cabanaVerde, corDetalhe: P.cabanaVermelho,
    nota: 'do Rocco · calça de time de curling, é tradição',
    extra: calcaXadrezDeCurling,
  },
  sapatosDeCurling: {
    id: 'sapatos-de-curling', nome: 'Sapatos de curling', icone: '👟',
    tipo: 'vestivel', slot: 'pes',
    cor: P.cabanaSapato, corDetalhe: P.cabanaDourado,
    substituiPe: true,
    nota: 'da Cabana · um pé desliza, o outro segura',
    extra: sapatoDeCurling,
  },
  /* ====================================================================
   *      OS KITS DO SHOW DO JEAN-LUC, 2 e 3 (`world/natal/roupasDoShow.ts`)
   * ====================================================================
   * O CISNE DE INVERNO (fantasia, o filtro 🎃: o cisne branco e o cisne
   * negro, e as botinhas de gala prateadas para os dois) e o INVERNO EM PARIS
   * (roupa: a boina e as luvas em vermelho e em marinho, o trench creme e o
   * cachecol tricolor). Pedido do Renan, 2026-12-16.
   */
  capuzDeCisneBranco: {
    id: 'capuz-de-cisne-branco', nome: 'Capuz de cisne branco', icone: '🦢',
    tipo: 'vestivel', slot: 'cabeca', cobreCabelo: true,
    cor: P.cisneBranco, corDetalhe: P.cisneBicoLaranja,
    nota: 'do Jean-Luc · com o bico, os olhinhos e a gola de penas',
    extra: capuzDeCisne,
  },
  capuzDeCisneNegro: {
    id: 'capuz-de-cisne-negro', nome: 'Capuz de cisne negro', icone: '🦢',
    tipo: 'vestivel', slot: 'cabeca', cobreCabelo: true,
    cor: P.cisneNegro, corDetalhe: P.cisneBicoVermelho,
    nota: 'do Jean-Luc · com o bico vermelho, os olhinhos e a gola de penas',
    extra: capuzDeCisne,
  },
  vestidoDeCisneBranco: {
    id: 'vestido-de-cisne-branco', nome: 'Vestido de cisne branco', icone: '🩰',
    tipo: 'vestivel', slot: 'tronco',
    detalheDoModelo: P.cisnePrata,
    cor: P.cisneBranco, corDetalhe: P.cisneBranco,
    bracosNus: true, pernasNuas: true, peitoNu: true,
    nota: 'do Jean-Luc · o tutu de penas fofas e o cós de cristal',
    extra: vestidoDeCisne, extraBraco: punhoDeCisne,
  },
  vestidoDeCisneNegro: {
    id: 'vestido-de-cisne-negro', nome: 'Vestido de cisne negro', icone: '🩰',
    tipo: 'vestivel', slot: 'tronco',
    detalheDoModelo: P.cisnePrata,
    cor: P.cisneNegro, corDetalhe: P.cisneNegro,
    bracosNus: true, pernasNuas: true, peitoNu: true,
    nota: 'do Jean-Luc · o tutu de penas fofas e o cós de cristal',
    extra: vestidoDeCisne, extraBraco: punhoDeCisne,
  },
  asinhasDeCisneBranco: {
    id: 'asinhas-de-cisne-branco', nome: 'Asinhas de cisne branco', icone: '🪽',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'corpo', nasCostas: true,
    cor: P.cisneBranco, corDetalhe: P.cisnePontaClara,
    nota: 'do Jean-Luc · batem devagar parado e depressa andando',
    extra: asinhasDeCisne,
  },
  asinhasDeCisneNegro: {
    id: 'asinhas-de-cisne-negro', nome: 'Asinhas de cisne negro', icone: '🪽',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'corpo', nasCostas: true,
    cor: P.cisneNegro, corDetalhe: P.cisneBranco,
    nota: 'do Jean-Luc · pretas, com a ponta branca',
    extra: asinhasDeCisne,
  },
  meiaCalcaDeCisneBranca: {
    id: 'meia-calca-de-cisne-branca', nome: 'Meia-calça de cisne branca', icone: '🧦',
    tipo: 'vestivel', slot: 'pernas',
    cor: P.cisneBranco,
    nota: 'do Jean-Luc · de bailarina, com os cristaizinhos do lado',
    extra: meiaDeBailarina,
  },
  meiaCalcaDeCisneNegra: {
    id: 'meia-calca-de-cisne-negra', nome: 'Meia-calça de cisne negra', icone: '🧦',
    tipo: 'vestivel', slot: 'pernas',
    cor: P.cisneNegro,
    nota: 'do Jean-Luc · de bailarina, com os cristaizinhos do lado',
    extra: meiaDeBailarina,
  },
  botinhasDeGalaPrateadas: {
    id: 'botinhas-de-gala-prateadas', nome: 'Botinhas de gala prateadas', icone: '⛸️',
    tipo: 'vestivel', slot: 'pes',
    cor: P.cisnePrata, corDetalhe: P.cisneBranco,
    substituiPe: true,
    nota: 'do Jean-Luc · de patinação, com a gola de penas',
    extra: botinhasDeGala,
  },
  boinaDeParisVermelha: {
    id: 'boina-de-paris-vermelha', nome: 'Boina vermelha de Paris', icone: '🇫🇷',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.parisBoinaVermelha, corDetalhe: P.parisFaixaDaBoina,
    nota: 'do Jean-Luc · com o raminho de azevinho',
    extra: boinaDeParis,
  },
  boinaDeParisMarinho: {
    id: 'boina-de-paris-marinho', nome: 'Boina marinho de Paris', icone: '🇫🇷',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.parisBoinaMarinho, corDetalhe: P.parisFaixaDaBoina,
    nota: 'do Jean-Luc · com o raminho de azevinho',
    extra: boinaDeParis,
  },
  trenchDeParis: {
    id: 'trench-de-paris', nome: 'Trench creme de Paris', icone: '🧥',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.parisTrenchCreme, corDetalhe: P.parisTrenchCremeEscuro,
    nota: 'do Jean-Luc · com a torre Eiffel na lapela',
    extra: trenchDeParis, extraBraco: mangaDoTrenchDeParis,
  },
  cachecolDeParis: {
    id: 'cachecol-de-paris', nome: 'Cachecol de Paris', icone: '🧣',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'corpo',
    cor: P.parisAzul, corDetalhe: P.parisVermelho,
    nota: 'do Jean-Luc · azul, branco e vermelho, com floquinhos',
    extra: cachecolDeParis,
  },
  luvasSemDedosVermelhas: {
    id: 'luvas-sem-dedos-vermelhas', nome: 'Luvas sem dedos vermelhas', icone: '🧤',
    tipo: 'vestivel', slot: 'maos',
    cor: P.parisBoinaVermelha, corDetalhe: P.parisBranco,
    nota: 'do Jean-Luc · de tricô, com o floquinho no dorso',
    extra: luvasSemDedos,
  },
  /*
   * ================= O CONJUNTO DE PEIXINHO (`world/roupaoDePeixinho.ts`)
   *
   * Os roupões dos guarda-roupas dos chalés, que viraram roupa de verdade (pedido do Renan, 2026-12-28): o presente do Seu
   * Aquino, em azul e em vermelho. `cor` é o felpudo (na pantufa, o peixe) e `corDetalhe` é o vivo.
   */
  roupaoAzul: {
    id: 'roupao-de-peixinho-azul', nome: 'Roupão azul de peixinho', icone: '🐟',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.roupaoFelpudo, corDetalhe: P.chalePortaAzul, bracosNus: true, pernasNuas: true, peitoNu: true,
    nota: 'com o peixinho no bolso e as carpas nas costas',
    extra: roupaoDePeixinho, extraBraco: mangaDoRoupao,
  },
  pantufasDePeixeAzuis: {
    id: 'pantufas-de-peixe-azuis', nome: 'Pantufas azuis de peixe', icone: '🐠',
    tipo: 'vestivel', slot: 'pes', substituiPe: true,
    cor: P.chalePortaAzul, corDetalhe: P.koiCreme,
    nota: 'elas nadam um pouquinho a cada passo',
    extra: pantufaDePeixe,
  },
  toalhaNaCabecaAzul: {
    id: 'toalha-na-cabeca-azul', nome: 'Toalha na cabeça (azul)', icone: '🛁',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.roupaoFelpudo, corDetalhe: P.chalePortaAzul,
    nota: 'quem segura é o peixinho',
    cobreCabelo: true, extra: toalhaNaCabeca,
  },
  roupaoVermelho: {
    id: 'roupao-de-peixinho-vermelho', nome: 'Roupão vermelho de peixinho', icone: '🐟',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.roupaoFelpudo, corDetalhe: P.chalePortaVermelha, bracosNus: true, pernasNuas: true, peitoNu: true,
    nota: 'com o peixinho no bolso e as carpas nas costas',
    extra: roupaoDePeixinho, extraBraco: mangaDoRoupao,
  },
  pantufasDePeixeVermelhas: {
    id: 'pantufas-de-peixe-vermelhas', nome: 'Pantufas vermelhas de peixe', icone: '🐠',
    tipo: 'vestivel', slot: 'pes', substituiPe: true,
    cor: P.chalePortaVermelha, corDetalhe: P.koiCreme,
    nota: 'elas nadam um pouquinho a cada passo',
    extra: pantufaDePeixe,
  },
  toalhaNaCabecaVermelha: {
    id: 'toalha-na-cabeca-vermelha', nome: 'Toalha na cabeça (vermelha)', icone: '🛁',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.roupaoFelpudo, corDetalhe: P.chalePortaVermelha,
    nota: 'quem segura é o peixinho',
    cobreCabelo: true, extra: toalhaNaCabeca,
  },
  /* ====================================================================
   *  A ESTRELA DA PONTA, o kit das coelhinhas (`world/natal/estrelaDaPonta.ts`)
   * ====================================================================
   * O prêmio da primeira vez que a dupla assiste à coreografia de Natal das
   * coelhinhas (pedido do Renan, 2026-12-18): a dupla vira a árvore de Natal.
   * O PINHEIRO VERDE e o PINHEIRO NEVADO (branco e prata). É fantasia.
   */
  estrelaDaPontaDourada: {
    id: 'estrela-da-ponta-dourada', nome: 'Estrela da ponta dourada', icone: '⭐',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.estrelaOuro, corDetalhe: P.estrelaCristal,
    nota: 'das coelhinhas · acesa, numa molinha que balança',
    extra: estrelaNaCabeca,
  },
  estrelaDaPontaPrateada: {
    id: 'estrela-da-ponta-prateada', nome: 'Estrela da ponta prateada', icone: '🌟',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.estrelaPrata, corDetalhe: P.estrelaCristalGelo,
    nota: 'das coelhinhas · acesa, numa molinha que balança',
    extra: estrelaNaCabeca,
  },
  arvoreDeNatalVerde: {
    id: 'arvore-de-natal-verde', nome: 'Árvore de Natal', icone: '🎄',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.estrelaPinho, corDetalhe: P.estrelaPinhoManga,
    nota: 'das coelhinhas · três saias de galhos e as bolinhas balançando',
    extra: arvoreDeVestir(BOLAS_DO_PINHEIRO), extraBraco: punhoDePinho,
  },
  arvoreDeNatalNevada: {
    id: 'arvore-de-natal-nevada', nome: 'Árvore de Natal nevada', icone: '❄️',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.estrelaPinhoNevado, corDetalhe: P.estrelaPinhoNevadoManga,
    nota: 'das coelhinhas · o pinheiro branco, com as bolinhas de prata e de gelo',
    extra: arvoreDeVestir(BOLAS_DA_NEVE), extraBraco: punhoDePinho,
  },
  meiasDeBengala: {
    id: 'meias-de-bengala', nome: 'Meias de bengala doce', icone: '🍭',
    tipo: 'vestivel', slot: 'pernas',
    cor: P.estrelaBengala, corDetalhe: P.estrelaBengalaFundo,
    nota: 'das coelhinhas · listradas em espiral, vermelho e branco',
    extra: meiaDeBengala(P.estrelaBengalaFilete),
  },
  meiasDeBengalaDeGelo: {
    id: 'meias-de-bengala-de-gelo', nome: 'Meias de bengala de gelo', icone: '🧦',
    tipo: 'vestivel', slot: 'pernas',
    cor: P.estrelaBengalaGelo, corDetalhe: P.estrelaBengalaFundo,
    nota: 'das coelhinhas · listradas em espiral, azul-gelo e branco',
    extra: meiaDeBengala(P.estrelaBengalaFiletePrata),
  },
  sapatinhosDePresente: {
    id: 'sapatinhos-de-presente', nome: 'Sapatinhos de presente', icone: '🎁',
    tipo: 'vestivel', slot: 'pes',
    cor: P.estrelaPresente, corDetalhe: P.estrelaFita,
    substituiPe: true,
    nota: 'das coelhinhas · uma caixinha em cada pé, com fita e laço',
    extra: sapatinhosDePresente,
  },
  sapatinhosDePresenteDeGelo: {
    id: 'sapatinhos-de-presente-de-gelo', nome: 'Sapatinhos de presente de gelo', icone: '🎁',
    tipo: 'vestivel', slot: 'pes',
    cor: P.estrelaPresenteGelo, corDetalhe: P.estrelaFitaPrata,
    substituiPe: true,
    nota: 'das coelhinhas · caixinhas azul-gelo com a fita prateada',
    extra: sapatinhosDePresente,
  },
  festaoDourado: {
    id: 'festao-dourado', nome: 'Festão dourado', icone: '✨',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'corpo',
    cor: P.estrelaFestaoOuro, corDetalhe: P.estrelaFestaoClaro,
    nota: 'das coelhinhas · atravessado no peito, com as luzinhas piscando',
    extra: festaoNoPeito,
  },
  festaoPrateado: {
    id: 'festao-prateado', nome: 'Festão prateado', icone: '✨',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'corpo',
    cor: P.estrelaFestaoPrata, corDetalhe: P.estrelaFestaoPrataClaro,
    nota: 'das coelhinhas · atravessado no peito, com as luzinhas piscando',
    extra: festaoNoPeito,
  },
  luvasSemDedosMarinho: {
    id: 'luvas-sem-dedos-marinho', nome: 'Luvas sem dedos marinho', icone: '🧤',
    tipo: 'vestivel', slot: 'maos',
    cor: P.parisBoinaMarinho, corDetalhe: P.parisBranco,
    nota: 'do Jean-Luc · de tricô, com o floquinho no dorso',
    extra: luvasSemDedos,
  },

  /* ====================================================================
   *      AS FANTASIAS DA CAÇA (`world/fantasiasDaCaca.ts`)
   * ====================================================================
   * A etapa 5b do Halloween (`docs/HALLOWEEN.md`, §5.2): uma fantasia INTEIRA
   * a cada duas paradas da caça de doces ou travessuras, costurada pela
   * Estella e entregue por quem está na parada — a ABÓBORA (o Cookie), o
   * PIRATA (o Jean-Luc), o GATO PRETO (as coelhinhas), o ESPANTALHO (a
   * Josefina) e o BRUXINHO (o Noel). Vão para o guarda-roupa dos dois pelo
   * `g.ganharPeca` (`FANTASIAS_DA_CACA`), aparecem no filtro 🎃 e se pintam
   * no ateliê (o Renan liberou em 2026-12-15).
   */
  chapeuDeAbobora: {
    id: 'chapeu-de-abobora', nome: 'Chapeuzinho de abóbora', icone: '🎃',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.fantasiaAbobora, corDetalhe: P.fantasiaAboboraFolha,
    nota: 'do Cookie · oito gomos, o cabinho, a folha e a gavinha',
    extra: chapeuDeAbobora,
  },
  macacaoDeAbobora: {
    id: 'macacao-de-abobora', nome: 'Macacão de abóbora', icone: '🎃',
    tipo: 'vestivel', slot: 'tronco',
    // `cor` e `corDetalhe` pintam a CAMISETA verde por baixo (o tronco e a manga do rig)
    cor: P.fantasiaAboboraVerdeEscuro, corDetalhe: P.fantasiaAboboraVerdeEscuro,
    nota: 'do Cookie · a abóbora de gomos com a carinha sorrindo',
    extra: macacaoDeAbobora, extraBraco: mangaDeAbobora,
  },
  meiaCalcaVerde: {
    id: 'meia-calca-verde', nome: 'Meia-calça verde', icone: '🧦',
    tipo: 'vestivel', slot: 'pernas',
    cor: P.fantasiaAboboraVerde,
    nota: 'do Cookie · de tricô, com a folhinha no joelho',
    extra: meiaCalcaVerde,
  },
  botinhaVerde: {
    id: 'botinha-de-abobora', nome: 'Botinha de abóbora', icone: '🥾',
    tipo: 'vestivel', slot: 'pes',
    cor: P.fantasiaAboboraVerde,
    substituiPe: true,
    nota: 'do Cookie · de feltro, com o cálice de folhas',
    extra: botinhaVerde,
  },
  luvinhasVerdes: {
    id: 'luvinhas-de-abobora', nome: 'Luvinhas verdes', icone: '🧤',
    tipo: 'vestivel', slot: 'maos',
    cor: P.fantasiaAboboraVerde,
    nota: 'do Cookie · com uma folhinha no dorso',
    extra: luvinhasVerdes,
  },
  golaDeFolhas: {
    id: 'gola-de-folhas', nome: 'Gola de folhas', icone: '🍃',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'corpo',
    cor: P.fantasiaAboboraFolha, corDetalhe: P.fantasiaAboboraFolhaClara,
    nota: 'do Cookie · nove folhas de abóbora e uma gavinha',
    extra: golaDeFolhas,
  },
  tricornio: {
    id: 'chapeu-de-pirata', nome: 'Chapéu de pirata', icone: '🏴‍☠️',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.pirataChapeu, corDetalhe: P.fivelaDourada,
    nota: 'do Jean-Luc · tricórnio, a caveirinha sorridente e a pena',
    extra: tricornio,
  },
  camisaDePirata: {
    id: 'camisa-de-pirata', nome: 'Camisa de pirata', icone: '🏴‍☠️',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.pirataBranco, corDetalhe: P.pirataBranco,
    nota: 'do Jean-Luc · listrada, colete azul-marinho e a faixa vermelha',
    extra: camisaDePirata, extraBraco: mangaDePirata,
  },
  calcaBufante: {
    id: 'calca-bufante', nome: 'Calça bufante', icone: '👖',
    tipo: 'vestivel', slot: 'pernas',
    // a `cor` pinta a meia creme (a perna do rig); o balão de camurça é a geometria
    cor: P.pirataMeia, corDetalhe: P.pirataCalca,
    nota: 'do Jean-Luc · franzida até o joelho, com o botão dourado',
    extra: calcaBufante,
  },
  botasDePirata: {
    id: 'botas-de-pirata', nome: 'Botas de pirata', icone: '👢',
    tipo: 'vestivel', slot: 'pes',
    cor: P.pirataCouro, corDetalhe: P.pirataCouroClaro,
    substituiPe: true,
    nota: 'do Jean-Luc · cano dobrado e fivela',
    extra: botasDePirata,
  },
  luvasDePirata: {
    id: 'espadinha-de-pirata', nome: 'Espadinha de madeira', icone: '🗡️',
    tipo: 'vestivel', slot: 'maos',
    cor: P.pirataCouroClaro,
    nota: 'do Jean-Luc · luva de punho largo e a espadinha na mão esquerda',
    extra: luvasDePirata,
  },
  papagaio: {
    id: 'papagaio-de-pirata', nome: 'Papagaio', icone: '🦜',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'corpo',
    cor: P.papagaioVermelho,
    nota: 'do Jean-Luc · no ombro, mexendo a cabeça',
    extra: papagaio,
  },
  orelhasDeGato: {
    id: 'orelhinhas-de-gato', nome: 'Orelhinhas de gato', icone: '🐈‍⬛',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.gatoPreto, corDetalhe: P.gatoRosa,
    nota: 'das coelhinhas · de pelúcia, com o lacinho',
    extra: orelhasDeGato,
  },
  moletomDeGato: {
    id: 'moletom-de-gato', nome: 'Moletom de gato preto', icone: '🐈‍⬛',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.gatoPreto, corDetalhe: P.gatoPreto,
    nota: 'das coelhinhas · babador branco, coleira e sininho',
    extra: moletomDeGato, extraBraco: mangaDeGato,
  },
  leggingPreta: {
    id: 'legging-de-gato', nome: 'Legging preta', icone: '🧦',
    tipo: 'vestivel', slot: 'pernas',
    cor: P.gatoPreto,
    nota: 'das coelhinhas · com o punho branco fofinho',
    extra: leggingPreta,
  },
  patinhasDeGato: {
    id: 'patinhas-de-gato', nome: 'Pantufas de patinha', icone: '🐾',
    tipo: 'vestivel', slot: 'pes',
    cor: P.gatoPreto, corDetalhe: P.gatoRosa,
    substituiPe: true,
    nota: 'das coelhinhas · quatro dedinhos e as almofadinhas',
    extra: patinhasDeGato,
  },
  luvasDePatinha: {
    id: 'luvas-de-patinha', nome: 'Luvas de patinha', icone: '🐾',
    tipo: 'vestivel', slot: 'maos',
    cor: P.gatoPreto, corDetalhe: P.gatoRosa,
    nota: 'das coelhinhas · com a almofadinha rosa',
    extra: luvasDePatinha,
  },
  raboDeGato: {
    id: 'rabo-de-gato', nome: 'Rabo de gato', icone: '🎀',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'corpo',
    cor: P.gatoPreto,
    nota: 'das coelhinhas · com laço e sininho, balança andando',
    extra: raboDeGato,
  },
  chapeuDePalhaAmassado: {
    id: 'chapeu-de-espantalho', nome: 'Chapéu de espantalho', icone: '👒',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.espantalhoChapeuDePalha,
    nota: 'da Josefina · palha amassada e o corvinho na aba',
    extra: chapeuDePalhaAmassado,
  },
  camisaXadrez: {
    id: 'camisa-de-espantalho', nome: 'Camisa xadrez de remendos', icone: '🌾',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.espantalhoXadrez, corDetalhe: P.espantalhoXadrez,
    // o detalhe do ATELIÊ é a faixa clara do xadrez (a manga do rig fica por baixo da flanela)
    detalheDoModelo: P.espantalhoXadrezClaro,
    nota: 'da Josefina · flanela, remendos e palha saindo das mangas',
    extra: camisaXadrez, extraBraco: mangaXadrez,
  },
  calcaDeRemendo: {
    id: 'calca-de-espantalho', nome: 'Calça de remendo', icone: '👖',
    tipo: 'vestivel', slot: 'pernas',
    cor: P.espantalhoCalca,
    nota: 'da Josefina · com o cinto de corda',
    extra: calcaDeRemendo, extraQuadril: cintoDeCorda,
  },
  botasGastas: {
    id: 'botas-de-espantalho', nome: 'Botas gastas', icone: '🥾',
    tipo: 'vestivel', slot: 'pes',
    cor: P.espantalhoBota,
    substituiPe: true,
    nota: 'da Josefina · arranhadas, de cadarço',
    extra: botasGastas,
  },
  luvasComPalha: {
    id: 'luvas-de-espantalho', nome: 'Luvas com palha', icone: '🧤',
    tipo: 'vestivel', slot: 'maos',
    cor: P.espantalhoLuva,
    nota: 'da Josefina · de couro, com palha escapando',
    extra: luvasComPalha,
  },
  bandanaDePoa: {
    id: 'bandana-de-espantalho', nome: 'Bandana de poá', icone: '🧣',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'corpo',
    cor: P.espantalhoBandana,
    nota: 'da Josefina · vermelha de bolinhas, no pescoço',
    extra: bandanaDePoa,
  },
  chapeuDeBruxo: {
    id: 'chapeu-de-bruxo', nome: 'Chapéu de bruxo', icone: '🧙',
    tipo: 'vestivel', slot: 'cabeca',
    cor: P.bruxoRoxo, corDetalhe: P.bruxoDourado,
    nota: 'do Noel · pontudo, torto na ponta, com a estrela',
    extra: chapeuDeBruxo,
  },
  tunicaDeBruxo: {
    id: 'tunica-de-bruxo', nome: 'Túnica de bruxo', icone: '🧙',
    tipo: 'vestivel', slot: 'tronco',
    cor: P.bruxoRoxo, corDetalhe: P.bruxoRoxo,
    // o detalhe do ATELIÊ é o dourado (a barra, a fivela, os pompons e o vivo da manga)
    detalheDoModelo: P.bruxoDourado,
    nota: 'do Noel · manga larga, a gola de pontas e a lua bordada',
    extra: tunicaDeBruxo, extraBraco: mangaDeBruxo,
  },
  meiaListradaDeBruxo: {
    id: 'meia-listrada-de-bruxo', nome: 'Meia listrada', icone: '🧦',
    tipo: 'vestivel', slot: 'pernas',
    cor: P.bruxoRoxo, corDetalhe: P.bruxoListra,
    nota: 'do Noel · roxa e verde-limão',
    extra: meiaListradaDeBruxo,
  },
  botinhaDeBicoCurvo: {
    id: 'botinha-de-bruxo', nome: 'Botinha de bico curvo', icone: '👢',
    tipo: 'vestivel', slot: 'pes',
    cor: P.bruxoBota,
    substituiPe: true,
    nota: 'do Noel · o bico enrola, com a estrelinha',
    extra: botinhaDeBicoCurvo,
  },
  vassoura: {
    id: 'vassoura-de-bruxo', nome: 'Vassoura', icone: '🧹',
    tipo: 'vestivel', slot: 'maos',
    cor: P.bruxoCabo,
    nota: 'do Noel · na mão esquerda, amarrada de cordão',
    extra: vassoura,
  },
  capaDeEstrelinhas: {
    id: 'capa-de-estrelinhas', nome: 'Capa de estrelinhas', icone: '✨',
    tipo: 'vestivel', slot: 'acessorio', presoEm: 'corpo', nasCostas: true,
    cor: P.bruxoCapa, corDetalhe: P.bruxoForro,
    nota: 'do Noel · anil, de estrelinhas, forro lilás',
    extra: capaDeEstrelinhas,
  },
} as const satisfies Record<string, ItemDef>;

/**
 * O PREMIO DE CADA DESAFIANTE DO QUADRO, pelo `id` dele.
 *
 * Um lugar so, pelo mesmo motivo do `MODA_PRAIA` e das araras: a cena grava a
 * vitoria, o painel desenha o premio e o guarda-roupa repoe a peca, e os tres
 * nao tem como discordar sobre o que o Cookie da.
 *
 * A dupla (`parceiro`) NAO esta aqui de proposito: o premio de ganhar deles
 * e o chapeu de campeao, que ja existia antes do quadro e entra pela mao, e
 * nao pelo papel pregado.
 */
export const PREMIOS_DA_ARENA: Record<string, readonly ItemDef[]> = {
  'jean-luc': [ITENS.jaquetaDoJeanLuc],
  cookie: [ITENS.quepeDoCookie],
  estella: [
    ITENS.blazerDaEstella, ITENS.calcaDaEstella, ITENS.coroaDaEstella, ITENS.botaDaEstella,
  ],
  mano: [ITENS.patinsDoMano],
};

/**
 * O PRÊMIO DE CADA TURNO DO MANIA, pelo NÚMERO do turno (§13.5 de
 * `docs/MINIGAME-RESTAURANTE.md`). Quem entrega é o Walter, no fim do turno
 * (`scenes/maniaDeChurrasco.ts`), com `g.ganharPeca`; quem repõe é o
 * `reporPremios`. O turno 1 não está aqui: a gravatinha é de antes da
 * temporada e volta pela flag `gravata-do-walter`, como sempre voltou.
 */
export const PREMIOS_DO_MANIA: Readonly<Record<number, readonly ItemDef[]>> = {
  2: [ITENS.aventalDoMania],
  3: [ITENS.lapisNaOrelha, ITENS.bloquinhoNaMao],
  4: [ITENS.coleteDeGarcom],
  5: [ITENS.bandanaDeChurrasqueiro],
  6: [ITENS.dolmaDeCozinheiro, ITENS.chapeuDeCozinheiro],
};

/** Os três pontos de cada dia dão peças permanentes para os DOIS guarda-roupas. */
export const PREMIOS_DA_PORTARIA: Readonly<Record<number, readonly ItemDef[]>> = {
  1: [ITENS.crachaDaPortaria],
  2: [ITENS.apitoDaPortaria],
  3: [ITENS.quepeDaPortaria],
  4: [ITENS.coleteDaPortaria],
  5: [ITENS.pulseiraVipDaPortaria],
  6: [ITENS.camisaDaPortaria, ITENS.calcaDaPortaria, ITENS.tenisDaPortaria],
};

/**
 * A PEÇA É DO UNIFORME DO MANIA: a gravatinha do Walter ou qualquer prêmio
 * da temporada de turnos. É o que a Estella repara no turno 4 (gorjeta
 * dobrada para quem anota o pedido dela de uniforme).
 */
export function ehPecaDoMania(id: string): boolean {
  return id === ITENS.gravataDoWalter.id || Object.values(PREMIOS_DO_MANIA).some((pecas) => pecas.some((p) => p.id === id));
}

/**
 * O PRÊMIO DE CADA LIÇÃO DA APOSTILA DO GATITO, pelo `id` da lição.
 *
 * Quem entrega é o Gatito, no fim da aula (`scenes/escolaAula.ts`); quem
 * repõe é o guarda-roupa (`Game.reporPremios`), que também dá a quem já tinha
 * concluído a lição antes de o prêmio existir.
 */
export const PREMIOS_DA_APOSTILA: Record<string, readonly ItemDef[]> = {
  // pedido do Renan: "após completar a lição 3, desbloquear o uniforme dos
  // Gatitos" — o uniforme inteiro, as sete peças
  'cade-o-novelo': [
    ITENS.boneDosGatitos, ITENS.camisetaDosGatitos, ITENS.camisetaLargaDosGatitos, ITENS.jaquetonaDosGatitos,
    ITENS.shortDosGatitos, ITENS.calcaDosGatitos, ITENS.tenisDosGatitos,
  ],
};

/**
 * AS PEÇAS DE SEMPRE: o que já era da dupla antes de virar peça do
 * guarda-roupa. A mochila do Renan era parte da FICHA dele (as costas nunca
 * ficavam sem ela); virou acessório, e só o armário do quarto a repunha —
 * quem abria o guarda-roupa pelo espelho da Estella ou pelo vestiário não a
 * achava. O `reporPremios` repõe estas em TODO guarda-roupa, nos dois.
 */
export const PECAS_DE_SEMPRE: readonly ItemDef[] = [ITENS.mochilaDoRenan];

/**
 * O PRÊMIO DA FESTA DA TORCIDA: a roupa de cheerleader, que as três
 * coelhinhas dão depois da dança no ginásio, no fim do Módulo 1
 * (`scenes/escolaGinasio.ts`). Quem repõe é o `reporPremios`, pelo `save.premios`.
 */
export const PREMIOS_DA_FESTA: readonly ItemDef[] = [
  ITENS.uniformeDeTorcida, ITENS.meiaoDeTorcida, ITENS.lacoDeTorcida, ITENS.pomponsDeTorcida,
];

/**
 * AS FANTASIAS DA ESTELLA, o presente do Halloween (`docs/HALLOWEEN.md`,
 * §2.3.1): a caixa do Ari (o vampiro) e a do Renan (o morceguinho), cada uma
 * a fantasia inteira, uma peça por vaga. Quem entrega é a Estella, na
 * boutique (`eventos/halloween/naBoutique.ts`), com `g.ganharPeca`; quem repõe
 * é o `reporPremios`, pelo `save.premios`. As cinco da caça entram aqui na
 * etapa 5.
 */
export const FANTASIA_DE_VAMPIRO: readonly ItemDef[] = [
  ITENS.presinhasDeVampiro, ITENS.coleteDeVampiro, ITENS.calcaDeVampiro,
  ITENS.sapatoDeVerniz, ITENS.luvasDeVampiro, ITENS.capaDeVampiro,
];
export const FANTASIA_DE_MORCEGUINHO: readonly ItemDef[] = [
  ITENS.tiaraDeMorcego, ITENS.moletomDeMorcego, ITENS.calcaListrada,
  ITENS.pantufasDeMorcego, ITENS.luvinhasDeMorcego, ITENS.asinhasDeMorcego,
];
export const FANTASIAS_DA_ESTELLA: readonly ItemDef[] = [...FANTASIA_DE_VAMPIRO, ...FANTASIA_DE_MORCEGUINHO];

/**
 * AS FANTASIAS DA CAÇA (a etapa 5b, `docs/HALLOWEEN.md`, §5.2): o número da
 * parada da caça de doces ou travessuras para a fantasia inteira que ela dá
 * — uma a cada duas paradas. Quem entrega é quem está na parada
 * (`eventos/halloween/caca.ts`), com `g.ganharPeca`; quem repõe é o
 * `reporPremios`, pelo `save.premios`.
 */
export const FANTASIAS_DA_CACA: Readonly<Record<number, readonly ItemDef[]>> = {
  2: [ITENS.chapeuDeAbobora, ITENS.macacaoDeAbobora, ITENS.meiaCalcaVerde, ITENS.botinhaVerde, ITENS.luvinhasVerdes, ITENS.golaDeFolhas],
  4: [ITENS.tricornio, ITENS.camisaDePirata, ITENS.calcaBufante, ITENS.botasDePirata, ITENS.luvasDePirata, ITENS.papagaio],
  6: [ITENS.orelhasDeGato, ITENS.moletomDeGato, ITENS.leggingPreta, ITENS.patinhasDeGato, ITENS.luvasDePatinha, ITENS.raboDeGato],
  8: [ITENS.chapeuDePalhaAmassado, ITENS.camisaXadrez, ITENS.calcaDeRemendo, ITENS.botasGastas, ITENS.luvasComPalha, ITENS.bandanaDePoa],
  10: [ITENS.chapeuDeBruxo, ITENS.tunicaDeBruxo, ITENS.meiaListradaDeBruxo, ITENS.botinhaDeBicoCurvo, ITENS.vassoura, ITENS.capaDeEstrelinhas],
};

/** as coroas do concurso de fantasias (a 6d): a de rainha é do Ari, a de rei, do Renan */
export const COROAS_DO_CONCURSO: readonly ItemDef[] = [ITENS.coroaDeRainha, ITENS.coroaDeRei];

/** o kit de boneco de neve, o prêmio da primeira vitória na guerra de neve do Natal (`eventos/natal/guerraDeNeve.ts`) */
export const KIT_DE_BONECO_DE_NEVE: readonly ItemDef[] = [
  ITENS.cartolaDeNeve, ITENS.barrigaDeNeve, ITENS.calcaDeNeve, ITENS.botinhaDeNeve, ITENS.luvinhasDeNeve, ITENS.cachecolDeNeve,
];

/** o kit QUEBRA-NOZES, o prêmio do show do Jean-Luc no gelo (`eventos/natal/showNoGelo.ts`): a versão vermelha e a azul */
export const KIT_QUEBRA_NOZES: readonly ItemDef[] = [
  ITENS.barretinaVermelha, ITENS.barretinaAzul, ITENS.jaquetaDeGalaVermelha, ITENS.jaquetaDeGalaAzul,
  ITENS.calcaDeGalaVermelha, ITENS.calcaDeGalaAzul, ITENS.botasDeQuebraNozes, ITENS.luvasDeGala,
];

/** o kit CISNE DE INVERNO, o segundo prêmio do show do Jean-Luc: o cisne branco, o cisne negro e as botinhas de gala */
export const KIT_CISNE_DE_INVERNO: readonly ItemDef[] = [
  ITENS.capuzDeCisneBranco, ITENS.capuzDeCisneNegro, ITENS.vestidoDeCisneBranco, ITENS.vestidoDeCisneNegro,
  ITENS.asinhasDeCisneBranco, ITENS.asinhasDeCisneNegro, ITENS.meiaCalcaDeCisneBranca, ITENS.meiaCalcaDeCisneNegra,
  ITENS.botinhasDeGalaPrateadas,
];

/** o INVERNO EM PARIS, o terceiro prêmio do show do Jean-Luc: o estilo dele, a boina e as luvas em vermelho e em marinho */
export const KIT_INVERNO_EM_PARIS: readonly ItemDef[] = [
  ITENS.boinaDeParisVermelha, ITENS.boinaDeParisMarinho, ITENS.trenchDeParis, ITENS.cachecolDeParis,
  ITENS.luvasSemDedosVermelhas, ITENS.luvasSemDedosMarinho,
];

/** a ESTRELA DA PONTA, o prêmio da primeira vez que a dupla assiste à coreografia das coelhinhas: o pinheiro verde e o nevado */
export const KIT_ESTRELA_DA_PONTA: readonly ItemDef[] = [
  ITENS.estrelaDaPontaDourada, ITENS.estrelaDaPontaPrateada, ITENS.arvoreDeNatalVerde, ITENS.arvoreDeNatalNevada,
  ITENS.meiasDeBengala, ITENS.meiasDeBengalaDeGelo, ITENS.sapatinhosDePresente, ITENS.sapatinhosDePresenteDeGelo,
  ITENS.festaoDourado, ITENS.festaoPrateado,
];

/** o CONJUNTO DE PEIXINHO, o presente do Seu Aquino nos guarda-roupas dos chalés (`eventos/chales/guardaRoupas.ts`): o azul e o vermelho */
export const CONJUNTO_DE_PEIXINHO: readonly ItemDef[] = [
  ITENS.roupaoAzul, ITENS.pantufasDePeixeAzuis, ITENS.toalhaNaCabecaAzul,
  ITENS.roupaoVermelho, ITENS.pantufasDePeixeVermelhas, ITENS.toalhaNaCabecaVermelha,
];

/** o UNIFORME DA CABANA, o prêmio da primeira vitória no curling (`eventos/natal/jogoDeCurling.ts`): o vermelho e o verde */
export const UNIFORME_DA_CABANA: readonly ItemDef[] = [
  ITENS.gorroNordicoVermelho, ITENS.gorroNordicoVerde, ITENS.sueterDaCabanaVermelho, ITENS.sueterDaCabanaVerde,
  ITENS.calcaDeCurlingVermelha, ITENS.calcaDeCurlingVerde, ITENS.sapatosDeCurling,
];

/**
 * todas as FANTASIAS (o filtro 🎃 do guarda-roupa): as duas da Estella, as
 * cinco da caça e as coroas do concurso do Halloween, e o boneco de neve, o
 * quebra-nozes e o cisne de inverno do Natal
 */
export const TODAS_AS_FANTASIAS: readonly ItemDef[] = [...FANTASIAS_DA_ESTELLA, ...Object.values(FANTASIAS_DA_CACA).flat(), ...COROAS_DO_CONCURSO, ...KIT_DE_BONECO_DE_NEVE, ...KIT_QUEBRA_NOZES, ...KIT_CISNE_DE_INVERNO, ...KIT_ESTRELA_DA_PONTA];

/**
 * UM CONJUNTO INTEIRO (pedido do Renan, 2026-12-17; e em 2026-12-18 a aba 🎃
 * Fantasias virou 👗 CONJUNTOS: "eu quero que tenha todos os conjuntos lá"):
 * o filtro Conjuntos do guarda-roupa mostra cada conjunto completo — as
 * fantasias, os uniformes, os kits de prêmio —, e um toque veste o conjunto
 * TODO de uma vez (`Game.vestirConjuntoInteiro`) — ou tira, se ele já está no
 * corpo. O conjunto só aparece quando a pessoa tem todas as peças dele. As
 * peças continuam soltas no "peça por peça" do mesmo filtro. Uma peça por
 * vaga: o conjunto de duas versões (o quebra-nozes, a Cabana) vira dois.
 */
export interface ConjuntoDeRoupa {
  id: string;
  nome: string;
  icone: string;
  /** de onde ele veio (o subtítulo do cartão) */
  de: 'Halloween' | 'Natal' | 'Escola' | 'Parque' | 'Boutique' | 'Clube' | 'Estufa' | 'Casa' | typeof NOME_DO_RESORT;
  pecas: readonly ItemDef[];
}

export const CONJUNTOS: readonly ConjuntoDeRoupa[] = [
  { id: 'peixinho-azul', nome: 'Roupão de peixinho azul', icone: '🐟', de: NOME_DO_RESORT, pecas: CONJUNTO_DE_PEIXINHO.slice(0, 3) },
  { id: 'peixinho-vermelho', nome: 'Roupão de peixinho vermelho', icone: '🐠', de: NOME_DO_RESORT, pecas: CONJUNTO_DE_PEIXINHO.slice(3) },
  { id: 'vampiro', nome: 'Vampiro', icone: '🧛', de: 'Halloween', pecas: FANTASIA_DE_VAMPIRO },
  { id: 'morceguinho', nome: 'Morceguinho', icone: '🦇', de: 'Halloween', pecas: FANTASIA_DE_MORCEGUINHO },
  { id: 'abobora', nome: 'Abóbora', icone: '🎃', de: 'Halloween', pecas: FANTASIAS_DA_CACA[2] },
  { id: 'pirata', nome: 'Pirata', icone: '🏴‍☠️', de: 'Halloween', pecas: FANTASIAS_DA_CACA[4] },
  { id: 'gato-preto', nome: 'Gato preto', icone: '🐈‍⬛', de: 'Halloween', pecas: FANTASIAS_DA_CACA[6] },
  { id: 'espantalho', nome: 'Espantalho', icone: '🌾', de: 'Halloween', pecas: FANTASIAS_DA_CACA[8] },
  { id: 'bruxinho', nome: 'Bruxinho', icone: '🧙', de: 'Halloween', pecas: FANTASIAS_DA_CACA[10] },
  { id: 'boneco-de-neve', nome: 'Boneco de neve', icone: '⛄', de: 'Natal', pecas: KIT_DE_BONECO_DE_NEVE },
  // a roupa de Natal do pedido do Papita (`world/figurinosDeNatal.ts`): a do Ari e a do Renan
  { id: 'noite-de-estrelas', nome: 'Noite de Estrelas', icone: '🌟', de: 'Natal', pecas: NATAL_DO_ARI },
  { id: 'rena-do-bosque', nome: 'Rena do Bosque', icone: '🦌', de: 'Natal', pecas: NATAL_DO_RENAN },
  {
    id: 'quebra-nozes-vermelho', nome: 'Quebra-nozes vermelho', icone: '💂', de: 'Natal',
    pecas: [ITENS.barretinaVermelha, ITENS.jaquetaDeGalaVermelha, ITENS.calcaDeGalaVermelha, ITENS.botasDeQuebraNozes, ITENS.luvasDeGala],
  },
  {
    id: 'quebra-nozes-azul', nome: 'Quebra-nozes azul', icone: '💂', de: 'Natal',
    pecas: [ITENS.barretinaAzul, ITENS.jaquetaDeGalaAzul, ITENS.calcaDeGalaAzul, ITENS.botasDeQuebraNozes, ITENS.luvasDeGala],
  },
  {
    id: 'cisne-branco', nome: 'Cisne branco', icone: '🦢', de: 'Natal',
    pecas: [ITENS.capuzDeCisneBranco, ITENS.vestidoDeCisneBranco, ITENS.meiaCalcaDeCisneBranca, ITENS.botinhasDeGalaPrateadas, ITENS.asinhasDeCisneBranco],
  },
  {
    id: 'cisne-negro', nome: 'Cisne negro', icone: '🖤', de: 'Natal',
    pecas: [ITENS.capuzDeCisneNegro, ITENS.vestidoDeCisneNegro, ITENS.meiaCalcaDeCisneNegra, ITENS.botinhasDeGalaPrateadas, ITENS.asinhasDeCisneNegro],
  },
  {
    id: 'estrela-da-ponta', nome: 'Estrela da ponta', icone: '🎄', de: 'Natal',
    pecas: [ITENS.estrelaDaPontaDourada, ITENS.arvoreDeNatalVerde, ITENS.meiasDeBengala, ITENS.sapatinhosDePresente, ITENS.festaoDourado],
  },
  {
    id: 'estrela-da-ponta-nevada', nome: 'Estrela da ponta nevada', icone: '❄️', de: 'Natal',
    pecas: [ITENS.estrelaDaPontaPrateada, ITENS.arvoreDeNatalNevada, ITENS.meiasDeBengalaDeGelo, ITENS.sapatinhosDePresenteDeGelo, ITENS.festaoPrateado],
  },
  {
    id: 'paris-vermelho', nome: 'Inverno em Paris', icone: '🥖', de: 'Natal',
    pecas: [ITENS.boinaDeParisVermelha, ITENS.trenchDeParis, ITENS.cachecolDeParis, ITENS.luvasSemDedosVermelhas],
  },
  {
    id: 'paris-marinho', nome: 'Inverno em Paris (marinho)', icone: '🗼', de: 'Natal',
    pecas: [ITENS.boinaDeParisMarinho, ITENS.trenchDeParis, ITENS.cachecolDeParis, ITENS.luvasSemDedosMarinho],
  },
  {
    id: 'cabana-vermelho', nome: 'Uniforme da Cabana', icone: '🥌', de: 'Natal',
    pecas: [ITENS.gorroNordicoVermelho, ITENS.sueterDaCabanaVermelho, ITENS.calcaDeCurlingVermelha, ITENS.sapatosDeCurling],
  },
  {
    id: 'cabana-verde', nome: 'Uniforme da Cabana (verde)', icone: '🌲', de: 'Natal',
    pecas: [ITENS.gorroNordicoVerde, ITENS.sueterDaCabanaVerde, ITENS.calcaDeCurlingVerde, ITENS.sapatosDeCurling],
  },
  {
    id: 'uniforme-dos-gatitos', nome: 'Uniforme dos Gatitos', icone: '🏀', de: 'Escola',
    pecas: [ITENS.boneDosGatitos, ITENS.jaquetonaDosGatitos, ITENS.calcaDosGatitos, ITENS.tenisDosGatitos],
  },
  {
    id: 'gatitos-de-camiseta-larga', nome: 'Gatitos de camiseta larga', icone: '🐾', de: 'Escola',
    pecas: [ITENS.boneDosGatitos, ITENS.camisetaLargaDosGatitos, ITENS.calcaDosGatitos, ITENS.tenisDosGatitos],
  },
  {
    id: 'treino-dos-gatitos', nome: 'Treino dos Gatitos', icone: '👟', de: 'Escola',
    pecas: [ITENS.boneDosGatitos, ITENS.camisetaDosGatitos, ITENS.shortDosGatitos, ITENS.tenisDosGatitos],
  },
  {
    id: 'torcida-dos-gatitos', nome: 'Torcida dos Gatitos', icone: '📣', de: 'Escola',
    pecas: PREMIOS_DA_FESTA,
  },
  {
    id: 'dama-do-xadrez', nome: 'Dama do xadrez', icone: '♛', de: 'Parque',
    pecas: [ITENS.coroaDaEstella, ITENS.blazerDaEstella, ITENS.calcaDaEstella, ITENS.botaDaEstella],
  },
  // a vitrine que o Renan viu: o vestido e a gargantilha no pescoço do manequim
  { id: 'vestido-da-vitrine', nome: 'Vestido da vitrine', icone: '🎀', de: 'Casa', pecas: [ITENS.gargantilhaDeLaco, ITENS.vestidoRosa] },
  // o mezanino da Estella: a bota é "para usar com o vestido, e só com ele"; a calça, "o mesmo veludo da boina"
  { id: 'gala-dourada', nome: 'Gala dourada', icone: '✨', de: 'Boutique', pecas: [ITENS.vestidoDeGala, ITENS.botaDeGala] },
  { id: 'veludo-de-festa', nome: 'Veludo de festa', icone: '🍷', de: 'Boutique', pecas: [ITENS.boinaDeVeludo, ITENS.calcaDeVeludo] },
  // os marcos da estufa: o chapéu das dez levas e o avental das vinte
  {
    id: 'jardineiro-da-josefina', nome: 'Jardineiro da Josefina', icone: '🌻', de: 'Estufa',
    pecas: [ITENS.chapeuDeJardineira, ITENS.aventalDaJosefina],
  },
  {
    id: 'garcom-do-mania', nome: 'Garçom do Mania', icone: '🍽️', de: 'Clube',
    pecas: [ITENS.gravataDoWalter, ITENS.coleteDeGarcom, ITENS.bloquinhoNaMao, ITENS.aventalDoMania],
  },
  {
    id: 'garcom-de-comanda', nome: 'Garçom de comanda', icone: '📝', de: 'Clube',
    pecas: [ITENS.gravataDoWalter, ITENS.coleteDeGarcom, ITENS.bloquinhoNaMao, ITENS.lapisNaOrelha],
  },
  {
    id: 'churrasqueiro-do-mania', nome: 'Churrasqueiro do Mania', icone: '🔥', de: 'Clube',
    pecas: [ITENS.bandanaDeChurrasqueiro, ITENS.dolmaDeCozinheiro],
  },
  {
    id: 'cozinheiro-do-mania', nome: 'Cozinheiro do Mania', icone: '👨‍🍳', de: 'Clube',
    pecas: [ITENS.chapeuDeCozinheiro, ITENS.dolmaDeCozinheiro],
  },
  {
    id: 'uniforme-da-portaria', nome: 'Uniforme da portaria', icone: '🦒', de: 'Clube',
    pecas: [ITENS.quepeDaPortaria, ITENS.camisaDaPortaria, ITENS.calcaDaPortaria, ITENS.tenisDaPortaria, ITENS.pulseiraVipDaPortaria, ITENS.crachaDaPortaria],
  },
  {
    id: 'portaria-de-colete', nome: 'Portaria de colete', icone: '🦺', de: 'Clube',
    pecas: [ITENS.quepeDaPortaria, ITENS.coleteDaPortaria, ITENS.calcaDaPortaria, ITENS.tenisDaPortaria, ITENS.pulseiraVipDaPortaria, ITENS.apitoDaPortaria],
  },
];

/** a peça faz parte de algum CONJUNTO (o filtro Conjuntos do guarda-roupa: as fantasias e as peças dos conjuntos) */
export function ehDeConjunto(id: string): boolean {
  return ehFantasia(id) || CONJUNTOS.some((c) => c.pecas.some((p) => p.id === id));
}

/** a peça é de FANTASIA de Halloween (o filtro 🎃 do guarda-roupa) */
export function ehFantasia(id: string): boolean {
  return TODAS_AS_FANTASIAS.some((p) => p.id === id);
}

/** o número da lição de cada prêmio, para dizer onde a peça se ganha */
const NUMERO_DA_LICAO: Record<string, number> = { 'cade-o-novelo': 3 };

/**
 * OS UNIFORMES DA ESCOLA: o que a aba "Uniformes" do vestiário do ginásio
 * mostra — todas as peças que as lições da apostila dão, na ordem, cada uma
 * com a frase de onde ela se ganha (para a vaga trancada).
 */
export const UNIFORMES_DA_ESCOLA: ReadonlyArray<{ peca: ItemDef; comoGanhar: string }> = [
  ...Object.entries(PREMIOS_DA_APOSTILA).flatMap(([licao, pecas]) =>
    pecas.map((peca) => ({
      peca,
      comoGanhar: NUMERO_DA_LICAO[licao] ? `ganha na lição ${NUMERO_DA_LICAO[licao]}` : 'ganha numa lição',
    }))),
  ...PREMIOS_DA_FESTA.map((peca) => ({ peca, comoGanhar: 'ganha ao terminar o módulo' })),
];

/**
 * AS ARARAS DA BOUTIQUE: o que cada uma vende, na ordem em que elas estao na
 * planta da loja (`scenes/lojinha.ts`).
 *
 * Um lugar so, pelo mesmo motivo do `MODA_PRAIA`: a cena liga a interacao por
 * esta lista e o painel desenha por ela, e as duas nao tem como discordar
 * sobre o que esta pendurado. O `titulo` e o que aparece no alto do painel —
 * e o nome que a Estella daria para a arara, nao "arara 3".
 */
export interface AraraDaLoja {
  readonly titulo: string;
  readonly fala: string;
  readonly pecas: readonly ItemDef[];
}

export const ARARAS_DA_ESTELLA: readonly AraraDaLoja[] = [
  {
    titulo: 'Camisas e casacos',
    fala: 'Essa fila é a que mais sai. Linho não amassa se você não sentar em cima.',
    pecas: [
      ITENS.camisaLinho, ITENS.camisaMenta, ITENS.camisaTerracota, ITENS.regataPiscina,
      ITENS.blusaCiganinha, ITENS.camisaDeSeda, ITENS.sueterDeTrancas, ITENS.casacoTrench,
    ],
  },
  {
    titulo: 'Vestidos',
    fala: 'Aqui eu não deixo ninguém mexer sem provar. Prova, meu amor. PROVA.',
    pecas: [
      ITENS.vestidoNoite, ITENS.vestidoJade, ITENS.vestidoLilas, ITENS.vestidoManteiga,
      ITENS.vestidoDeLinho, ITENS.vestidoDePoa, ITENS.vestidoChemise, ITENS.vestidoEnvelope,
    ],
  },
  {
    titulo: 'Calças e saias',
    fala: 'Cintura alta. Todas. Não me venha pedir cintura baixa que eu não faço.',
    pecas: [
      ITENS.calcaAlfaiataria, ITENS.calcaBege, ITENS.calcaVinho, ITENS.calcaOliva,
      ITENS.saiaPlissada, ITENS.saiaDeTule, ITENS.jardineira,
    ],
  },
  {
    titulo: 'Frio, pé e miudezas',
    fala: 'Gorro e bota. Nesta cidade não faz frio, e mesmo assim isso aqui esgota.',
    pecas: [
      ITENS.gorroAzul, ITENS.gorroMusgo, ITENS.botaVermelha, ITENS.botaCreme,
      ITENS.sapatilhaRosa, ITENS.sapatilhaPreta, ITENS.botaDeMontaria,
      ITENS.luvasDeJardim, ITENS.pulseiraDeMicangas, ITENS.presilhaDeEstrela, ITENS.adesivoDeCoracao,
    ],
  },
];

/** As três araras douradas do mezanino. A mesma ideia, outra faixa de preço. */
export const PREMIUM_DA_ESTELLA: readonly AraraDaLoja[] = [
  {
    titulo: 'Gala',
    fala: 'Estes aqui eu não vendo pra qualquer um. Vocês eu vendo.',
    pecas: [ITENS.vestidoDeGala, ITENS.vestidoDePrata, ITENS.vestidoDeBaile, ITENS.vestidoDeCetim],
  },
  {
    titulo: 'Veludo',
    fala: 'Veludo pede ocasião. Arrumem uma ocasião.',
    pecas: [ITENS.boinaDeVeludo, ITENS.calcaDeVeludo, ITENS.vestidoDeVeludo],
  },
  {
    titulo: 'Acabamento',
    fala: 'A bota fecha o look. Sem ela vocês são gente bonita de pé descalço.',
    pecas: [ITENS.botaDeGala, ITENS.luvasLongas],
  },
];

/**
 * A VITRINE DE JOIAS do mezanino, que antes só enfeitava: agora ela vende, e
 * o que está debaixo do vidro são as próprias peças (o colar, a tiara, o
 * relógio), como nas araras.
 */
export const JOIAS_DA_ESTELLA: AraraDaLoja = {
  titulo: 'Joias',
  fala: 'Pérola de verdade não, meu bem. Mas ninguém precisa saber.',
  pecas: [ITENS.colarDePerolas, ITENS.tiaraDePerolas, ITENS.relogioDourado],
};

/** a mesa redonda de chapéus e bolsas, no meio do mezanino */
export const CHAPEUS_DA_ESTELLA: AraraDaLoja = {
  titulo: 'Chapéus e bolsas',
  fala: 'O chapéu é a última coisa que se põe e a primeira que se vê. Anotem.',
  pecas: [ITENS.chapeuDePalha, ITENS.chapeuFedora, ITENS.bolsaDeMao, ITENS.bolsaTransversal, ITENS.lencoDeSeda],
};

/**
 * O que o vestiário do clube VENDE — a aba "Roupas de piscina".
 *
 * Um lugar só: o painel DESENHA por esta lista, e a conta de quem já tinha as
 * peças de antes (o óculos e as quatro bermudas saíam de graça no vestiário
 * antigo) também passa por ela. Na ordem das partes do corpo, que é a ordem
 * em que o painel as mostra.
 */
export const MODA_PRAIA: readonly ItemDef[] = [
  // cabeça
  ITENS.chapeuDePraia, ITENS.toucaDeNatacao, ITENS.tiaraDeConchinhas,
  // tronco
  ITENS.camisaHavaiana, ITENS.camisaHavaianaSolta, ITENS.regataListrada, ITENS.regataListradaSolta,
  // pernas
  ITENS.bermudaAzul, ITENS.bermudaVermelha, ITENS.bermudaAmarela, ITENS.bermudaEstampada,
  ITENS.bermudaListrada, ITENS.bermudaDeBolinhas, ITENS.bermudaDeOndinhas,
  ITENS.bermudaHavaiana, ITENS.bermudaDeAbacaxi, ITENS.bermudaDeMelancia,
  // pés
  ITENS.chineloAzul, ITENS.chineloVerdeLimao, ITENS.chineloFlorido, ITENS.chineloDeMelancia, ITENS.chineloSlide,
  // mãos
  ITENS.boiaDePatinho,
  // acessório
  ITENS.colarHavaiano, ITENS.oculosEscuros, ITENS.oculosRedondo, ITENS.oculosDeNatacao, ITENS.oculosGatinho,
  ITENS.oculosDeCoracao, ITENS.oculosEspelhado,
];

/**
 * As peças que o vestiário ANTIGO dava de graça (o óculos e as quatro
 * bermudas). Quem já tem alguma delas no guarda-roupa não paga de novo: o
 * `Game` registra como comprada (e aí ela é reposta como qualquer compra).
 */
export const MODA_PRAIA_ANTIGA: readonly ItemDef[] = [
  ITENS.oculosEscuros, ITENS.bermudaAzul, ITENS.bermudaVermelha, ITENS.bermudaAmarela, ITENS.bermudaEstampada,
];

/**
 * O corpo de cada item, na MAO.
 *
 * O que se veste nao entra aqui: acessorio e parte do corpo (o chapeu de
 * campeao ja nasce dentro do `CharacterRig`), e o inventario so decide se ele
 * aparece ou nao.
 *
 * Cada chamada devolve uma malha NOVA: o mesmo `Object3D` nao pode ter dois
 * pais, e a mesma ficha pode acabar na mao de duas pessoas em cenas diferentes.
 */
/**
 * O DESENHO DO REGADOR QUE ESTÁ NA MÃO — o único item cujo modelo muda com o jogo.
 *
 * As cartas do jardim melhoram o regador e a peça da mão muda junto (§6 do
 * plano). O motor troca isto por `definirEstiloDoRegador` e força a mão a ser
 * refeita; fora da rodada ele volta ao vazio, que é o regador de fábrica.
 */
let estiloDoRegadorNaMao: Partial<EstiloDeRegador> = {};

export function definirEstiloDoRegador(estilo: Partial<EstiloDeRegador> | null): void {
  estiloDoRegadorNaMao = estilo ? { ...estilo } : {};
}

/**
 * A POSE DE SEGURAR um item. É a `holdPose` da ficha — menos o regador na
 * rodada de BORRIFADOR: borrifador não se carrega pendurado como lata, se
 * segura pelo gargalo com o braço esticado para a frente, apontando
 * (`borrifando`, em `CharacterRig`).
 */
export function poseNaMao(item: ItemDef | null): HoldPose {
  if (item?.id === 'regador' && estiloDoRegadorNaMao.arma === 'borrifador') return 'borrifando';
  return item?.holdPose ?? 'none';
}

const MODELOS: Record<string, () => THREE.Object3D> = {
  'sorvete-morango': () => iceCream(P.morango),
  'sorvete-maracuja': () => iceCream(P.maracuja),
  'sorvete-chocolate': () => iceCream(P.chocolate),
  'sorvete-limao': () => iceCream(P.limao),
  'suco-pessego': () => copoDeSuco(P.pessego),
  'suco-morango': () => copoDeSuco(P.morango),
  'frisbee': () => frisbee(P.frisbee),
  'osso': () => osso(P.osso),
  'cesta-de-abobora': () => cestaDeAbobora(),
  'mapinha-da-estella': () => mapinhaEnrolado(),
  'biscoito-estella': () => biscoitoDaEstella(),
  // (na mão ele vai maior que o de verdade: do tamanho real, some entre os dedos)
  'docinho-cookie': () => { const d = docinhoDoCookie(); d.scale.setScalar(1.7); return d; },
  'arepita-tia-liz': () => { const a = miniArepa(); a.scale.setScalar(3.6); a.rotation.x = 0.9; return a; },
  'lanche-biscoito': () => lancheDaMaquina('biscoito'),
  'lanche-chocolate': () => lancheDaMaquina('chocolate'),
  'lanche-suco': () => lancheDaMaquina('suco'),
  'lanche-salgadinho': () => lancheDaMaquina('salgadinho'),
  /**
   * O REGADOR PENDURA PELA ALCA DE CIMA, e nao nasce apoiado na mao.
   *
   * Pedido do Renan olhando a foto, e ele esta certo: e assim que se carrega um
   * regador de verdade. A peca do kit nasce com a BASE em `y = 0`, como todo o
   * kit, entao segurando-a no ponto da mao a lata ficava equilibrada em cima do
   * punho como uma bandeja — o gesto errado.
   *
   * A correcao e um grupo a mais que DESCE a peca ate a barra da alca cair na
   * mao. A altura dela sai de `userData.partes.alturaDaAlca`, e nao de um
   * numero cravado aqui: a carta "Braco solto" troca o arco por um cabo reto
   * mais alto, e sem ler a peca esse regador ficaria pendurado pelo ar.
   *
   * Ele tambem sai MENOR que o do chao (0,78): a peca tem 37 cm, que e a medida
   * ao lado de uma pessoa de 1,75. Pendurada na mao de um boneco chibi, cujo
   * braco e curto, essa medida raspa no chao.
   */
  'regador': () => {
    const g = new THREE.Group();
    // na rodada de mangueira (`armas.ts`) a mão carrega o esguicho no lugar
    const arma = estiloDoRegadorNaMao.arma;
    // o esguicho, a pistola e o borrifador são bem menores que a lata: na mão
    // eles crescem para os detalhes aparecerem
    const lata = arma === 'mangueira' ? esguichoDeMangueira(estiloDoRegadorNaMao, 1.6)
      : arma === 'pistola' ? pistolaDagua(1.6)
        : arma === 'borrifador' ? borrifadorDeJardim(estiloDoRegadorNaMao, 1.45)
          : regadorDeJardim(estiloDoRegadorNaMao);
    const ESCALA = 0.78;
    lata.scale.setScalar(ESCALA);
    lata.position.y = -(lata.userData.partes.alturaDaAlca as number) * ESCALA;
    g.add(lata);
    return g;
  },
};

const PORID: Record<string, ItemDef> = Object.fromEntries(
  Object.values(ITENS).map((i) => [i.id, i as ItemDef]),
);

/**
 * A ficha oficial de um item, pelo id.
 *
 * O save guarda uma COPIA do item dentro da vaga, e copia envelhece: uma versao
 * antiga do jogo chegou a reescrever o `tipo` ao mover de lista, e o chapeu
 * salvo naquele dia virou um item de mao que nao dava mais para vestir. Por
 * isso o catalogo, e nao o save, e quem manda na categoria.
 *
 * Devolve null para id que nao esta no catalogo (item de teste, por exemplo).
 */
export function fichaDoItem(id: string): ItemDef | null {
  return PORID[id] ?? null;
}

/** Modelo do item para pendurar na mao, ou null se ele nao tem corpo. */
/** (o retrato da mochila pergunta antes de fotografar) */
export const temModelo = (id: string): boolean => id in MODELOS;
export function modeloDoItem(id: string): THREE.Object3D | null {
  const obj = MODELOS[id]?.();
  if (!obj) return null;
  // etiqueta para o teste conseguir dizer o que cada mao esta segurando
  obj.userData.item = id;
  return obj;
}

/**
 * AS ROUPAS DA LOJINHA DA JOSEFINA, na ordem da aba de roupas. A cena da
 * estufa vende por esta lista, e a prova (o boneco) usa a mesma arara da
 * boutique (`g.abrirLoja`).
 */
export const ROUPAS_DA_JOSEFINA: readonly ItemDef[] = [
  // de jardim
  ITENS.camisetaVerdeFolha,
  ITENS.camisetaDeGirassol,
  ITENS.gorroJoaninha,
  ITENS.galochaVerde,
  // de personagem e de lugar: o clube, o parque e quem mora lá
  ITENS.tiaraDoWalter,
  ITENS.tiaraDoPelusa,
  ITENS.boneDaGina,
  ITENS.mochilaCasco,
  ITENS.camisetaSalvaVidas,
  ITENS.camisetaBarDeSucos,
  ITENS.camisetaRodaGigante,
  // a segunda leva (pedido do Renan)
  ITENS.luvasDeFolha, ITENS.luvasDeGirassol, ITENS.luvasDeJoaninha, ITENS.luvasDeGotinha,
  ITENS.pulseiraDeFlores, ITENS.pulseiraDePedrinhas,
  ITENS.pinDeMargarida, ITENS.pinDeJoaninha, ITENS.pinDeAbelhinha, ITENS.pinDeBorboleta,
  ITENS.camisetaDeFlorzinhas, ITENS.camisetaDeJoaninha, ITENS.camisetaDeAbelhinha, ITENS.camisetaDeBorboleta,
  ITENS.camisetaLargaCogumelo, ITENS.camisetaLargaSapo, ITENS.camisetaLargaLavanda,
  ITENS.vestidoDeMargaridas, ITENS.vestidoDeRosinhas, ITENS.vestidoDoCampo,
  ITENS.calcaCargoDeJardim, ITENS.calcaPantalona, ITENS.calcaDeJardineiro,
];

/**
 * O QUE A MÁQUINA DE LANCHES DA ESCOLA VENDE, cada um com a peça que cai da
 * prateleira (a mesma que vai para a mão). A cena sorteia um por compra.
 */
export const LANCHES_DA_MAQUINA: ReadonlyArray<{ item: ItemDef; tipo: LancheDaMaquina; artigo: 'o' | 'a' }> = [
  { item: ITENS.lancheBiscoito, tipo: 'biscoito', artigo: 'o' },
  { item: ITENS.lancheChocolate, tipo: 'chocolate', artigo: 'o' },
  { item: ITENS.lancheSuco, tipo: 'suco', artigo: 'o' },
  { item: ITENS.lancheSalgadinho, tipo: 'salgadinho', artigo: 'o' },
];
