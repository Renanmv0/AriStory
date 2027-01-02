import { chiado, dado, nota, tom } from './nucleo';

/**
 * A música de fundo — no espírito de Animal Crossing: andamento lento, acordes
 * com sétima, marimba em cima e nada de tensão. Ela não é um arquivo tocando em
 * loop: é escrita quadro a quadro por um sequenciador, então nunca repete igual
 * e cada cenário tem o seu clima.
 *
 * O que faz soar "fofo", em três decisões:
 *   1. **acordes maj7/m7 e sexta** — nenhum acorde pede resolução urgente;
 *   2. **melodia presa à pentatônica** do tom, onde nota errada não existe;
 *   3. **suingue**: a colcheia do contratempo chega atrasada, como quem não tem
 *      pressa. É o oposto do ritmo quadrado de música de jogo antigo.
 *
 * O relógio é o do AudioContext, nunca o do jogo: som agendado por
 * requestAnimationFrame engasga toda vez que o quadro atrasa.
 */

/** de quanto em quanto tempo o agendador acorda */
const TIQUE = 0.2;
/** quanto ele agenda para a frente; tem que cobrir uma aba em segundo plano */
const ADIANTE = 1.3;

type Acorde = {
  /** semitons acima da tônica do clima */
  raiz: number;
  /** intervalos do acorde, a partir da raiz */
  notas: number[];
};

const maj7 = (raiz: number): Acorde => ({ raiz, notas: [0, 4, 7, 11] });
const m7 = (raiz: number): Acorde => ({ raiz, notas: [0, 3, 7, 10] });
const dom7 = (raiz: number): Acorde => ({ raiz, notas: [0, 4, 7, 10] });
const maj6 = (raiz: number): Acorde => ({ raiz, notas: [0, 4, 7, 9] });

export interface Clima {
  /** batidas por minuto */
  bpm: number;
  /** nota MIDI da tônica, na oitava do baixo */
  tonica: number;
  /** uma volta inteira da harmonia, um acorde por compasso */
  giro: Acorde[];
  /** quanto a marimba aparece (0..1) */
  melodia: number;
  /** chocalho no contratempo */
  chocalho: boolean;
  /** graus da escala usados pela melodia, em semitons */
  escala: number[];
  /*
   * OS INGREDIENTES DE TENSÃO — só a defesa da estufa usa, e cada um é uma
   * chave: o clima de passeio continua sem nenhum.
   */
  /** colcheias RETAS, sem o suingue preguiçoso: quem tem pressa não balança */
  reto?: boolean;
  /** um pizzicato correndo em colcheias (tônica, quinta, oitava): o relógio que anda */
  ostinato?: boolean;
  /** um bumbo macio no 1 e no 3 */
  bumbo?: boolean;
  /** o tique-taque de um bloco de madeira em cada tempo */
  tique?: boolean;
  /** PALMAS no 2 e no 4 — a batida de torcida (a festa das coelhinhas) */
  palmas?: boolean;
  /**
   * O ARPEJO DE BAILE (a dança lenta do radinho, na clareira): as notas do
   * acorde uma por colcheia, subindo e descendo, num timbre de caixinha de
   * música — o piano das baladas de antigamente. Com ele, o acorde vira um
   * fundo comprido no primeiro tempo, em vez do comping no contratempo.
   */
  arpejo?: boolean;
  /** as notas ENCHEM e cortam, em vez de bater e sumir: fita tocada ao contrário (a Villa Koisa) */
  avesso?: boolean;
  /** só a melodia, sem baixo nem acorde */
  soSino?: boolean;
  /*
   * O NATAL (o parque nevado, a ceia e a noite na sala; docs/NATAL.md §6): duas chaves de dezembro.
   */
  /** a melodia num SININHO de celesta, e não na marimba: a fundamental mais comprida e o brilho da 3ª e da 4ª */
  sinos?: boolean;
  /** o GUIZO de trenó no contratempo (no lugar do chocalho): um chacoalhar metálico de dois tempinhos */
  guizo?: boolean;
  /**
   * A VALSA (a dança dos dois no gelo, `eventos/natal/dancaNoGelo.ts`): o compasso de TRÊS tempos (seis colcheias,
   * e não oito), o baixo só no "um" e o acorde no "dois" e no "três" — o tum-pá-pá. Os outros climas não mudam: o
   * compasso tem o contador dele, e em 4/4 ele bate com o de antes, colcheia por colcheia.
   */
  valsa?: boolean;
}

const PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19];
const PENTA_MENOR_DOCE = [0, 2, 3, 5, 7, 9, 10, 12, 14];
/** a menor com a segunda: menor para a tensão, e a segunda para não ficar triste */
const MENOR_COM_SEGUNDA = [0, 2, 3, 7, 10, 12, 14, 15, 19];

/**
 * Um clima por cenário. A casa é lenta e quentinha, o parque é o mais alegre e
 * o clube tem cara de tarde de sol — mesma família, humores diferentes.
 */
export const CLIMAS: Record<string, Clima> = {
  casa: {
    bpm: 82,
    tonica: 41, // fá
    giro: [maj7(0), m7(9), m7(2), dom7(7)],
    melodia: 0.62,
    chocalho: false,
    escala: PENTA,
  },
  'villa-lobos': {
    bpm: 100,
    tonica: 36, // dó
    giro: [maj7(0), maj7(5), m7(9), dom7(7)],
    melodia: 0.8,
    chocalho: true,
    escala: PENTA,
  },
  clube: {
    bpm: 92,
    tonica: 38, // ré
    giro: [maj6(0), m7(2), maj7(5), dom7(7)],
    melodia: 0.72,
    chocalho: true,
    escala: PENTA,
  },
  // a corrida de carrinho do aeroporto: a família da viagem de carro com pressa — reto, pizzicato correndo, palmas e bumbo
  'corrida-de-carrinho': {
    bpm: 146,
    tonica: 38, // ré
    giro: [maj6(0), dom7(7), m7(2), dom7(7)],
    melodia: 0.9,
    chocalho: true,
    reto: true,
    ostinato: true,
    bumbo: true,
    palmas: true,
    escala: PENTA,
  },
  /**
   * A VIAGEM DE CARRO (o Bebito Mobile): música de estrada, de janela aberta —
   * a família do parque (maior, marimba, sétimas), mais andada (112), com o
   * bumbo macio e o chocalho marcando a roda girando. Sem tensão nenhuma: o
   * que avisa do perigo é a pista, não a música.
   */
  'viagem-de-carro': {
    bpm: 112,
    tonica: 41, // fá
    giro: [maj7(0), maj6(5), m7(2), dom7(7)],
    melodia: 0.86,
    chocalho: true,
    escala: PENTA,
    bumbo: true,
  },
  /**
   * A DEFESA DA ESTUFA — pedido do Renan: "ainda fofa, mas com tensão". Ela
   * não é de cena nenhuma: a rodada do jardim liga ao começar e desliga no
   * fim (`g.trocarMusica`). É a MESMA família dos outros climas (marimba,
   * acordes com sétima, nada de metal), com quatro ingredientes a mais:
   *
   * - **mais rápida e reta** (118, sem suingue): o balanço preguiçoso é o que
   *   faz os outros climas soarem "sem pressa";
   * - **em menor**, com um dominante (B7) no fim do giro que PEDE resolução —
   *   a tensão de verdade vem de acorde que não descansa;
   * - **o pizzicato em colcheias**, o relógio que não para;
   * - **bumbo macio e tique-taque** de bloco de madeira: pressa de relógio de
   *   cozinha, e não de filme de ação.
   */
  'rodada-do-jardim': {
    bpm: 118,
    tonica: 40, // mi
    giro: [m7(0), maj7(8), m7(5), dom7(7)],
    melodia: 0.7,
    chocalho: false,
    escala: MENOR_COM_SEGUNDA,
    reto: true,
    ostinato: true,
    bumbo: true,
    tique: true,
  },
  /**
   * A FESTA DA TORCIDA: a dança das três coelhinhas no fim do Módulo 1
   * (ligada e desligada pela cena do ginásio com `g.trocarMusica`). A família
   * de sempre — marimba, acordes com sétima —, só que de torcida: 120 por
   * minuto (dois tempos por segundo, a contagem da coreografia), colcheia reta
   * para a dança não mancar, bumbo macio, chocalho e PALMAS no 2 e no 4. Em
   * maior e de giro subindo, sem dominante pendurado: é comemoração.
   */
  'festa-da-torcida': {
    bpm: 120,
    tonica: 38, // ré
    giro: [maj7(0), maj7(5), m7(9), maj7(7)],
    melodia: 0.92,
    chocalho: true,
    escala: PENTA,
    reto: true,
    bumbo: true,
    palmas: true,
  },
  /**
   * A COREOGRAFIA DE NATAL DAS COELHINHAS (o show do tablado na praça da roda, `eventos/natal/apresentacaoDasCoelhas.ts`):
   * a festa da torcida vestida de dezembro — os mesmos 120 por minuto da contagem delas (um tempo a cada meio segundo),
   * reto, bumbo e palmas no 2 e no 4, com a melodia no sininho e o guizo de trenó no contratempo. Em sol, o giro
   * I–vi–ii–V das canções de Natal.
   */
  'coreografia-das-coelhas': {
    bpm: 120,
    tonica: 43, // sol
    giro: [maj7(0), m7(9), m7(2), dom7(7)],
    melodia: 0.9,
    chocalho: false,
    escala: PENTA,
    reto: true,
    bumbo: true,
    palmas: true,
    sinos: true,
    guizo: true,
  },
  /**
   * A MONTAGEM DE NATAL (a abertura do Natal, `eventos/natal/montagemDaCasa.ts`): os dois enfeitando a casa, sem
   * fala — a música é que conta. Caixinha de música de dezembro: 104 bpm em fá, o giro I–IV–ii–V que volta para
   * casa, o arpejo de caixinha correndo, a marimba cantando bastante e o chocalho de guizo no contratempo. Sem
   * bumbo nem palmas: é aconchego, não festa.
   */
  'montagem-de-natal': {
    bpm: 104,
    tonica: 41, // fá
    giro: [maj7(0), maj7(5), m7(2), dom7(7)],
    melodia: 0.78,
    chocalho: true,
    escala: PENTA,
    arpejo: true,
  },
  /**
   * O NATAL NA NEVE (o Villa-Lobos e o clube nevados, desde a primeira neve: `musicaDaNeve`, `eventos/Natal.ts`):
   * a família do parque vestida de dezembro — 100 bpm em sol, o giro I–vi–ii–V das canções de Natal, a melodia no
   * sininho e o guizo de trenó no contratempo. Alegre, sem bumbo: é passeio.
   */
  'natal-na-neve': {
    bpm: 100,
    tonica: 43, // sol
    giro: [maj7(0), m7(9), m7(2), dom7(7)],
    melodia: 0.72,
    chocalho: false,
    escala: PENTA,
    sinos: true,
    guizo: true,
  },
  /**
   * A CEIA DE NATAL (a cena `ceia-de-natal`, pelo id): o jantar quentinho de noite — 88 bpm em ré, I–iii–IV–V, o
   * comping de rhodes no contratempo como na casa, a melodia no sininho cantando menos (é fundo de conversa) e o
   * guizo bem de leve.
   */
  'ceia-de-natal': {
    bpm: 88,
    tonica: 38, // ré
    giro: [maj7(0), m7(4), maj7(5), dom7(7)],
    melodia: 0.55,
    chocalho: false,
    escala: PENTA,
    sinos: true,
    guizo: true,
  },
  /**
   * A NOITE DE NATAL NA SALA (de volta da ceia, esperando a meia-noite: `musicaDaNoiteEmCasa`,
   * `eventos/natal/meiaNoite.ts`): uma canção de ninar de sininhos — 64 bpm em fá, o arpejo de caixinha, a melodia
   * rara no sininho e nada de percussão. Amanhecendo o dia 25, a casa volta à música de sempre.
   */
  'noite-de-natal': {
    bpm: 64,
    tonica: 41, // fá
    giro: [maj7(0), m7(9), maj7(5), dom7(7)],
    melodia: 0.4,
    chocalho: false,
    escala: PENTA,
    arpejo: true,
    sinos: true,
  },
  /**
   * O SHOW DO JEAN-LUC NO LAGO CONGELADO (`eventos/natal/showNoGelo.ts`, NATAL.md §5.11): três climas que a cena
   * troca no relógio do show. `show-no-gelo` é o balé de caixinha de música — uma valsinha de Natal a 112 bpm em
   * ré, o arpejo correndo, o sininho cantando bastante e o guizo; `show-no-gelo-suspense` é o rufar antes do
   * quádruplo (132 bpm, reto, o pizzicato e o tique, quase sem melodia: o relógio que anda); e
   * `show-no-gelo-final` é o grand finale das luzes coloridas, de festa (bumbo, palmas e sininho).
   */
  'show-no-gelo': {
    bpm: 112,
    tonica: 38, // ré
    giro: [maj7(0), maj6(5), m7(2), dom7(7)],
    melodia: 0.85,
    chocalho: false,
    escala: PENTA,
    arpejo: true,
    sinos: true,
    guizo: true,
  },
  'show-no-gelo-suspense': {
    bpm: 132,
    tonica: 38, // ré
    giro: [m7(0), m7(0), m7(5), dom7(7)],
    melodia: 0.1,
    chocalho: false,
    escala: MENOR_COM_SEGUNDA,
    reto: true,
    ostinato: true,
    tique: true,
  },
  'show-no-gelo-final': {
    bpm: 120,
    tonica: 38, // ré
    giro: [maj7(0), maj7(5), m7(9), maj7(7)],
    melodia: 0.9,
    chocalho: false,
    escala: PENTA,
    reto: true,
    bumbo: true,
    palmas: true,
    sinos: true,
    guizo: true,
  },
  /**
   * A NOITE NA CLAREIRA (a etapa B do acampamento): uma canção de ninar de
   * caixinha — devagar, em fá, a marimba rara e sem chocalho. Ligada pela
   * cena quando anoitece e desligada quando o dia volta.
   */
  'noite-na-clareira': {
    bpm: 66,
    tonica: 41, // fá
    giro: [maj7(0), m7(9), maj7(5), m7(2)],
    melodia: 0.42,
    chocalho: false,
    escala: PENTA,
  },
  /**
   * A DANÇA LENTA (o radinho da clareira, de noite): a balada de baile, no
   * giro I–vi–ii–V das músicas de dançar agarradinho, 66 bpm com o suingue
   * de sempre (vira um 12/8 preguiçoso), o arpejo de caixinha e a marimba
   * cantando pouco. Provisória: o Renan pode ter a música do casal.
   */
  /**
   * A VALSA NO GELO (a dança dos dois depois do show do Jean-Luc): uma valsa de caixinha de música em ré, 88 bpm (o
   * compasso de três tempos dura ~2 s, o balanço da coreografia), o tum-pá-pá, o sininho de Natal cantando bastante
   * e um giro romântico que volta para casa. Provisória: o Renan pode ter a valsa do casal.
   */
  'valsa-no-gelo': {
    bpm: 88,
    tonica: 38, // ré
    giro: [maj7(0), m7(9), m7(2), dom7(7), maj7(0), maj7(5), m7(4), dom7(7)],
    melodia: 0.8,
    chocalho: false,
    escala: PENTA,
    reto: true,
    sinos: true,
    valsa: true,
  },
  /** o AEROPORTINHO da cidade de lá e a estradinha do táxi: um xotezinho preguiçoso em sol, de varanda */
  aeroportinho: {
    bpm: 84,
    tonica: 43, // sol
    giro: [maj6(0), maj6(0), maj7(5), dom7(7), maj6(0), m7(9), m7(2), dom7(7)],
    melodia: 0.62,
    chocalho: true,
    escala: PENTA,
  },
  // os chalés do rio: rede, varanda e água correndo — devagar, a marimba rala, um arpejo de caixinha no lugar do comping
  chales: {
    bpm: 74,
    tonica: 38, // ré
    giro: [maj7(0), maj6(5), m7(9), maj7(5), m7(2), dom7(7), maj7(0), maj6(0)],
    melodia: 0.42,
    chocalho: false,
    escala: PENTA,
    arpejo: true,
  },
  /** a VILLA KOISA: a rede dos chalés tocada de trás para a frente — o mesmo giro ao contrário, e a caixinha de vidro enchendo em vez de bater */
  'villa-do-avesso': { bpm: 66, tonica: 38, giro: [maj6(0), maj7(0), dom7(7), m7(2), maj7(5), m7(9), maj6(5), maj7(0)], melodia: 0.46, chocalho: false, escala: PENTA, arpejo: true, avesso: true },
  // o final (docs/O-AVESSO.md, §9): com a lua cheia a música da Villa Koisa anda para a frente pela primeira vez
  'villa-de-lua-cheia': { bpm: 70, tonica: 38, giro: [maj7(0), maj6(5), m7(9), maj7(5), m7(2), dom7(7), maj7(0), maj6(0)], melodia: 0.5, chocalho: false, escala: PENTA, arpejo: true, sinos: true },
  // as duas carpas no céu: uma valsa de caixinha, devagar
  'as-duas-carpas': { bpm: 84, tonica: 38, giro: [maj7(0), m7(9), maj7(5), dom7(7), maj7(0), m7(4), maj7(5), dom7(7)], melodia: 0.62, chocalho: false, escala: PENTA, valsa: true, arpejo: false, sinos: true },
  // o último chalé por dentro: quase nada, um sininho de vez em quando por cima dos dois relógios; e, diante da chave, nem isso
  'ultimo-chale': { bpm: 48, tonica: 38, giro: [maj7(0), maj7(5)], melodia: 0.2, chocalho: false, escala: PENTA, sinos: true, soSino: true },
  silencio: { bpm: 48, tonica: 38, giro: [maj7(0)], melodia: 0, chocalho: false, escala: PENTA, sinos: true, soSino: true },
  /** a TRAVESSIA da roda de cogumelos: o mundo some, feito orelha embaixo d'água, e fica um sininho */
  'debaixo-dagua': { bpm: 52, tonica: 38, giro: [maj7(0), maj7(5)], melodia: 0.5, chocalho: false, escala: PENTA, sinos: true, soSino: true },
  /** o OFURÔ LOTADO: banho de fim de tarde — a rede dos chalés andando, macia, com suingue e caixinha por baixo; dá para ouvir por dez minutos */
  // a Cachoeira no Escuro: quase só o arpejo, baixinho e de trás para a frente. A melodia quem faz são as pegadas do guia
  'cachoeira-no-escuro': { bpm: 72, tonica: 36, giro: [maj7(0), m7(9), maj7(5), dom7(7), maj7(0), m7(4), maj7(5), maj6(5)], melodia: 0.12, chocalho: false, escala: PENTA, arpejo: true, avesso: true },
  // a Pescaria que Dança: a caixinha da Villa Koisa em três tempos, o tum-pá-pá macio de baile na beira d'água
  'pescaria-que-danca': { bpm: 104, tonica: 38, giro: [maj7(0), m7(9), m7(2), dom7(7), maj7(5), m7(4), m7(2), dom7(7)], melodia: 0.74, chocalho: false, escala: PENTA, valsa: true, arpejo: false, sinos: true },
  'ofuro-vazio': { bpm: 88, tonica: 38, giro: [maj7(0), dom7(7), m7(2), m7(4), maj7(0), dom7(7), maj7(5), m7(9)], melodia: 0.6, chocalho: true, escala: PENTA, bumbo: true, arpejo: true, avesso: true },
  'ofuro-lotado': { bpm: 96, tonica: 38, giro: [maj7(0), m7(9), maj7(5), dom7(7), maj7(0), m7(4), m7(2), dom7(7)], melodia: 0.66, chocalho: true, escala: PENTA, bumbo: true, arpejo: true },
  /** a CACHOEIRA ACIMA: corrida de brincadeira — a rede dos chalés de pé, no dobro do passo, com pizzicato e palmas */
  'cachoeira-acima': {
    bpm: 132,
    tonica: 38, // ré, a dos chalés
    giro: [maj6(0), maj6(0), maj7(5), dom7(7), m7(9), maj7(5), m7(2), dom7(7)],
    melodia: 0.74,
    chocalho: true,
    escala: PENTA,
    reto: true,
    ostinato: true,
    bumbo: true,
    palmas: true,
  },
  /** a SALA DOS DESTINOS do aeroporto: planetário de bolso — o arpejo de caixinha devagar, em mi, a marimba quase calada */
  'sala-dos-destinos': {
    bpm: 70,
    tonica: 40, // mi
    giro: [maj7(0), maj7(5), m7(9), maj7(5), maj7(0), m7(2), maj7(5), dom7(7)],
    melodia: 0.36,
    chocalho: false,
    escala: PENTA,
    arpejo: true,
  },
  'danca-lenta': {
    bpm: 66,
    tonica: 43, // sol
    giro: [maj7(0), m7(9), m7(2), dom7(7)],
    melodia: 0.5,
    chocalho: false,
    escala: PENTA,
    arpejo: true,
  },
  /**
   * O SALÃO DA ABÓBORA NO ESCURO (antes da surpresa): quase nada — um acorde
   * menor comprido, a marimba raríssima e o tique-taque de relógio de cozinha
   * contando os segundos de silêncio. É suspense de desenho, não de filme.
   */
  'abobora-no-escuro': {
    bpm: 58,
    tonica: 40, // mi
    giro: [m7(0), m7(5)],
    melodia: 0.16,
    chocalho: false,
    escala: PENTA_MENOR_DOCE,
    tique: true,
  },
  /**
   * A FESTA DENTRO DA ABÓBORA (o salão, depois do "SURPRESA!"): a festa de
   * Halloween fofa — em menor, mas de giro que anda e resolve (sem o dominante
   * pendurado da estufa), com o suingue de sempre (um boogie de monstrinho),
   * o pizzicato correndo feito baixo andante, bumbo macio, chocalho e as
   * palmas no 2 e no 4 da festa da torcida. A cena é o clima dela.
   */
  'casinha-da-abobora-salao': {
    bpm: 112,
    tonica: 38, // ré
    giro: [m7(0), maj7(3), m7(5), dom7(7)],
    melodia: 0.85,
    chocalho: true,
    escala: PENTA_MENOR_DOCE,
    ostinato: true,
    bumbo: true,
    palmas: true,
  },
  /** usado enquanto nenhuma cena pediu clima */
  /** dentro do avião da viagem dos bebitos, já nas nuvens: calmo e claro, o arpejo de vidro no lugar do comping */
  'nas-nuvens': {
    bpm: 76,
    tonica: 41, // fá
    giro: [maj7(0), maj7(5), m7(9), maj7(5)],
    melodia: 0.55,
    chocalho: false,
    escala: PENTA,
    arpejo: true,
  },
  padrao: {
    bpm: 88,
    tonica: 40,
    giro: [maj7(0), m7(9), maj7(5), dom7(7)],
    melodia: 0.6,
    chocalho: false,
    escala: PENTA_MENOR_DOCE,
  },
};

/** desenhos rítmicos de um compasso: em quais colcheias a melodia toca */
const RITMOS = [
  [0, 2, 3, 6],
  [0, 3, 4, 6, 7],
  [2, 3, 5, 6],
  [0, 1, 3, 6],
  [0, 4, 6],
  [1, 3, 4, 7],
];
/** os da valsa: seis colcheias, a melodia caindo no "um" quase sempre */
const RITMOS_DA_VALSA = [
  [0, 2, 4],
  [0, 3, 4],
  [0, 2, 3, 4],
  [0, 4],
  [0, 1, 2, 4],
  [2, 4, 5],
];

export class Musica {
  private clima: Clima = CLIMAS.padrao;
  private proximoClima: Clima | null = null;
  private passo = 0;
  private proximo = 0;
  private timer: number | null = null;
  private sorte = dado(20260827);
  /** desenho da melodia do compasso atual, decidido no início dele */
  private frase: number[] = [];
  /** grau da escala em que a melodia está agora; ela anda daqui por passos */
  private grau = 2;
  /** a colcheia dentro do compasso e o número do compasso (o compasso da valsa tem seis; o de sempre, oito) */
  private noCompasso = 0;
  private nCompasso = 0;

  constructor(
    private readonly ctx: AudioContext,
    private readonly destino: AudioNode,
  ) {}

  get tocando(): boolean {
    return this.timer !== null;
  }

  /** Troca o clima; a virada espera o compasso fechar, para não soar tropeço. */
  setClima(id: string): void {
    const novo = CLIMAS[id] ?? CLIMAS.padrao;
    if (novo === this.clima) return;
    if (!this.tocando) this.clima = novo;
    else this.proximoClima = novo;
  }

  start(): void {
    if (this.timer !== null) return;
    this.proximo = this.ctx.currentTime + 0.15;
    this.timer = window.setInterval(() => this.agendar(), TIQUE * 1000);
    this.agendar();
  }

  stop(): void {
    if (this.timer === null) return;
    window.clearInterval(this.timer);
    this.timer = null;
  }

  /**
   * Agenda de uma vez `segundos` de música, sem depender do relógio andando.
   * Serve para renderizar num OfflineAudioContext — é assim que
   * `scripts/musica.mjs` gera um .wav com exatamente a música que toca no jogo.
   */
  preAgendar(segundos: number): void {
    this.proximo = 0;
    this.passo = 0;
    this.noCompasso = 0;
    this.nCompasso = 0;
    while (this.proximo < segundos) {
      this.tocarPasso(this.passo, this.proximo);
      const colcheia = 30 / this.clima.bpm;
      const suingue = this.clima.reto ? 1 : this.passo % 2 === 0 ? 1.18 : 0.82;
      this.proximo += colcheia * suingue;
      this.passo += 1;
    }
  }

  // --------------------------------------------------------------- motor

  private agendar(): void {
    const limite = this.ctx.currentTime + ADIANTE;
    let voltas = 0;
    while (this.proximo < limite && voltas++ < 64) {
      this.tocarPasso(this.passo, this.proximo);
      // suingue: a colcheia do tempo forte é mais longa que a do contratempo
      const colcheia = 30 / this.clima.bpm;
      const suingue = this.clima.reto ? 1 : this.passo % 2 === 0 ? 1.18 : 0.82;
      this.proximo += colcheia * suingue;
      this.passo += 1;
    }
  }

  private tocarPasso(passo: number, t: number): void {
    this.tocarNoCompasso(passo, t);
    // o compasso anda depois de tocada a colcheia (o clima novo, se chegou, entrou no "um" dela)
    this.noCompasso += 1;
    if (this.noCompasso >= (this.clima.valsa ? 6 : 8)) {
      this.noCompasso = 0;
      this.nCompasso += 1;
    }
  }

  private tocarNoCompasso(_passo: number, t: number): void {
    const naBarra = this.noCompasso;
    if (naBarra === 0) {
      // troca de clima e sorteio da frase acontecem no começo do compasso
      if (this.proximoClima) {
        this.clima = this.proximoClima;
        this.proximoClima = null;
      }
      // um desenho novo a cada dois compassos: o primeiro pergunta, o segundo
      // responde com o mesmo ritmo. Sorteando todo compasso a melodia vira
      // conversa de doido, sem nada para o ouvido segurar.
      const compassoAtual = this.nCompasso;
      if (compassoAtual % 2 === 0 || this.frase.length === 0) {
        const ritmos = this.clima.valsa ? RITMOS_DA_VALSA : RITMOS;
        this.frase = ritmos[Math.floor(this.sorte() * ritmos.length)];
      }
    }

    const c = this.clima;
    const compasso = this.nCompasso;
    const acorde = c.giro[compasso % c.giro.length];
    const raiz = c.tonica + acorde.raiz;

    // ------------------------------------------------------------- a valsa: o tum-pá-pá
    if (c.valsa) {
      if (naBarra === 0) {
        // o "tum": o baixo comprido, alternando a fundamental e a quinta a cada compasso
        tom(this.ctx, this.destino, { freq: nota(compasso % 2 ? raiz + 7 - 12 : raiz), quando: t, dur: 0.95, vol: 0.2, tipo: 'sine', abafo: 420 });
      }
      if (naBarra === 2 || naBarra === 4) {
        // o "pá": o acorde curtinho e macio, na oitava do meio (sem a fundamental, que o baixo já disse)
        for (const [i, intervalo] of acorde.notas.entries()) {
          if (i === 0) continue;
          tom(this.ctx, this.destino, {
            freq: nota(raiz + 24 + intervalo), quando: t, dur: 0.34, vol: naBarra === 2 ? 0.05 : 0.04, tipo: 'triangle',
            ataque: 0.015, detune: i % 2 ? 5 : -5, abafo: 2200,
          });
        }
      }
    }

    // ------------------------------------------------------------- baixo
    if (!c.valsa && !c.soSino && (naBarra === 0 || naBarra === 4)) {
      const alvo = naBarra === 0 ? raiz : raiz + (this.sorte() < 0.4 ? 7 : 4);
      tom(this.ctx, this.destino, {
        freq: nota(alvo),
        quando: t,
        dur: naBarra === 0 ? 0.6 : 0.45,
        vol: 0.2,
        tipo: 'sine',
        abafo: 420,
      });
    }

    // --------------------------------------------- o arpejo de baile (a dança)
    if (c.arpejo) {
      // o acorde de fundo: comprido, entrando devagar, uma oitava abaixo do arpejo
      if (naBarra === 0) {
        for (const [i, intervalo] of acorde.notas.entries()) {
          if (i === 0) continue;
          tom(this.ctx, this.destino, {
            freq: nota(raiz + 12 + intervalo), quando: t, dur: 3.1, vol: 0.03, tipo: 'triangle',
            ataque: 0.35, detune: i % 2 ? 4 : -4, abafo: 1600,
          });
        }
      }
      // sobe e desce pelo acorde, uma nota por colcheia: o "plim" de caixinha
      const ordem = c.avesso ? [3, 2, 1, 2, 3, 2, 1, 0] : [0, 1, 2, 3, 2, 1, 2, 3];
      const alvo = raiz + 24 + acorde.notas[ordem[naBarra]];
      const forte = naBarra === 0 || naBarra === 4;
      if (c.avesso) { this.aoContrario(nota(alvo), t, 0.62, forte ? 0.05 : 0.036); } else {
      tom(this.ctx, this.destino, { freq: nota(alvo), quando: t, dur: 0.7, vol: forte ? 0.05 : 0.036, tipo: 'sine' });
      tom(this.ctx, this.destino, { freq: nota(alvo) * 3, quando: t, dur: 0.07, vol: 0.008, tipo: 'sine' });
      }
    }

    // ------------------------------------------------ acordes (tipo rhodes)
    // comping preguiçoso: entra no contratempo, que é o que dá o balanço
    if (!c.arpejo && !c.valsa && !c.soSino && (naBarra === 2 || naBarra === 5 || (naBarra === 7 && this.sorte() < 0.35))) {
      const base = raiz + 24; // oitava do meio, longe do baixo e da melodia
      for (const [i, intervalo] of acorde.notas.entries()) {
        if (i === 0 && naBarra !== 2) continue; // nem sempre repete a fundamental
        tom(this.ctx, this.destino, {
          freq: nota(base + intervalo),
          quando: t,
          dur: 0.85,
          vol: 0.07,
          tipo: 'triangle',
          ataque: 0.03,
          detune: i % 2 ? 5 : -5,
          abafo: 2400,
        });
      }
    }

    // ------------------------------------------------- melodia (marimba)
    if (this.frase.includes(naBarra) && this.sorte() < c.melodia) {
      // a linha CAMINHA: passo curto na escala, salto de vez em quando. Sortear
      // a nota solta dá pentatônica aleatória, que agrada mas não vira melodia.
      const passos = [-2, -1, -1, 0, 1, 1, 2];
      this.grau += passos[Math.floor(this.sorte() * passos.length)];
      // e é puxada de volta ao meio nas pontas, senão o passeio encosta no teto
      // da escala e a melodia fica pendurada na nota mais aguda
      if (this.grau > c.escala.length - 3) this.grau -= 2;
      if (this.grau < 2) this.grau += 2;
      this.grau = Math.max(0, Math.min(c.escala.length - 1, this.grau));
      // fecha o compasso numa nota do acorde: é o que soa resolvido
      const alvo =
        naBarra >= (c.valsa ? 4 : 6) ? acorde.notas[Math.floor(this.sorte() * 3)] : c.escala[this.grau];
      // registro da marimba: uma oitava e meia acima dos acordes, que é onde a
      // melodia canta sem virar apito. Mais alto que isto cansa em dois minutos.
      const base = c.tonica + 31;
      const tocar = c.avesso ? (f: number, q: number, k = 1): void => this.aoContrario(f, q, 0.95, 0.085 * k) : c.sinos ? this.sininho.bind(this) : this.marimba.bind(this);
      tocar(nota(base + alvo), t);
      // oitava por cima só nas notas graves, senão o dobro já sai estridente
      if (alvo <= 9 && this.sorte() < 0.22) tocar(nota(base + alvo + 12), t + 0.03, 0.4);
    }

    // ------------------------------------------- a tensão (a defesa da estufa)
    if (c.ostinato) {
      // tônica, quinta, oitava, quinta — em toda colcheia, curtinho e abafado:
      // é o pizzicato que não deixa a música sentar
      const desenho = [0, 7, 12, 7];
      tom(this.ctx, this.destino, {
        freq: nota(raiz + 12 + desenho[naBarra % 4]),
        quando: t,
        dur: 0.13,
        vol: naBarra % 2 === 0 ? 0.05 : 0.032,
        tipo: 'triangle',
        abafo: 1400,
      });
    }
    if (c.bumbo && (naBarra === 0 || naBarra === 4)) {
      // baixo: o baixo já bate no 1, e somados eles estouravam o pico (0,54)
      tom(this.ctx, this.destino, { freq: 120, glide: 48, quando: t, dur: 0.2, vol: 0.09, tipo: 'sine' });
    }
    if (c.tique && naBarra % 2 === 0) {
      // bloco de madeira: um estalo afinado, mais forte no primeiro tempo
      chiado(this.ctx, this.destino, { quando: t, dur: 0.035, vol: naBarra === 0 ? 0.05 : 0.03, freq: 2400, q: 7 });
      tom(this.ctx, this.destino, { freq: naBarra === 0 ? 1250 : 1050, quando: t, dur: 0.05, vol: 0.02, tipo: 'sine' });
    }

    if (c.palmas && (naBarra === 2 || naBarra === 6)) {
      // a palma: três estalinhos de ruído quase juntos (são várias mãos, não
      // uma), na faixa do meio — mais grave que o chocalho, mais agudo que o bumbo
      for (const [atraso, forca] of [[0, 1], [0.011, 0.7], [0.023, 0.5]] as const) {
        chiado(this.ctx, this.destino, { quando: t + atraso, dur: 0.07, vol: 0.05 * forca, freq: 1500, q: 1.1 });
      }
    }

    // ------------------------------------------------------- guizo de trenó
    if (c.guizo && naBarra % 2 === 1) {
      // o guizo chacoalha: dois chiados metálicos quase juntos (as bolinhas batendo), agudos e estreitos, mais
      // forte no 2 e no 4; o tom alto e curtinho por cima é o "tlin" de metal
      const forte = naBarra === 3 || naBarra === 7;
      chiado(this.ctx, this.destino, { quando: t, dur: 0.08, vol: forte ? 0.03 : 0.018, freq: 8600, q: 2.4 });
      chiado(this.ctx, this.destino, { quando: t + 0.032, dur: 0.07, vol: forte ? 0.02 : 0.012, freq: 7000, q: 2.4 });
      if (forte) tom(this.ctx, this.destino, { freq: 5274, quando: t, dur: 0.05, vol: 0.006, tipo: 'sine' });
    }

    // ------------------------------------------------------------ chocalho
    if (c.chocalho && naBarra % 2 === 1) {
      chiado(this.ctx, this.destino, {
        quando: t,
        dur: 0.06,
        vol: naBarra === 3 || naBarra === 7 ? 0.035 : 0.02,
        freq: 6200,
        q: 0.8,
      });
    }
  }

  /** a nota ao CONTRÁRIO: enche devagar, chega no alto e corta, com o "plim" do vidro no fim */
  private aoContrario(freq: number, t: number, dur: number, vol: number): void {
    tom(this.ctx, this.destino, { freq, quando: t, dur, vol, tipo: 'sine', ataque: dur * 0.82 });
    if (freq < 1100) tom(this.ctx, this.destino, { freq: freq * 3, quando: t + dur * 0.3, dur: dur * 0.62, vol: vol * 0.16, tipo: 'sine', ataque: dur * 0.5 });
  }

  /**
   * Sininho de celesta (o Natal): a fundamental soa mais tempo que a da marimba (o sino que fica no ar), e o brilho
   * é a 3ª e a 4ª harmônicas bem curtinhas — o "plim" de metal. Acima de ~1 kHz elas só apitam, e ficam de fora.
   */
  private sininho(freq: number, t: number, forca = 1): void {
    tom(this.ctx, this.destino, { freq, quando: t, dur: 1.1, vol: 0.1 * forca, tipo: 'sine' });
    if (freq < 1000) {
      tom(this.ctx, this.destino, { freq: freq * 3, quando: t, dur: 0.16, vol: 0.022 * forca, tipo: 'sine' });
      tom(this.ctx, this.destino, { freq: freq * 4, quando: t, dur: 0.07, vol: 0.012 * forca, tipo: 'sine' });
    }
  }

  /** Marimba: fundamental redonda + um harmônico curtinho por cima. */
  private marimba(freq: number, t: number, forca = 1): void {
    tom(this.ctx, this.destino, {
      freq,
      quando: t,
      dur: 0.42,
      vol: 0.13 * forca,
      tipo: 'sine',
    });
    // o harmônico é o que dá o "toc" de madeira; acima de 900 Hz ele só apita
    if (freq < 900) {
      tom(this.ctx, this.destino, {
        freq: freq * 2,
        quando: t,
        dur: 0.1,
        vol: 0.04 * forca,
        tipo: 'sine',
      });
    }
  }
}
