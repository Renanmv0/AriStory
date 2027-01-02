import { fundir } from '../../world/fundir';
import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { colar } from '../../world/roupasDoJardim';
import { emblemaDosGatitos, estrela, letra, textoEmArco } from '../../world/uniformeDosGatitos';
import { Bicho, type AreaDoBicho, type PoseDoBicho } from './Bicho';
import type { VozDaFala } from '../../core/types';

/**
 * O FLYNN — a raposa presidente da atlética dos Gatitos, o primeiro atleta da
 * escola (pedido do Renan). Super entusiasta de esporte, fala de jogo o tempo
 * todo… e é muito respeitoso: anima todo mundo, convida sem forçar, dá os
 * parabéns até para o time que ganhou dele. Ele sempre está de BANDANA dos
 * Gatitos.
 *
 * É um bicho de duas patas, no molde das coelhinhas (`CoelhaDaTorcida`): o
 * corpo em números de bicho de chão e a escala no fim. Um pouco mais alto que
 * elas — é o capitão.
 *
 * O QUE FAZ ELE SER LIDO COMO RAPOSA, nesta ordem:
 *
 * 1. as ORELHAS em triângulo, altas, com a PONTA MARROM — a silhueta;
 * 2. o FOCINHO comprido e fino, creme, com o nariz preto na ponta, e as
 *    BOCHECHAS brancas com o tufo apontando para fora;
 * 3. o RABO enorme e fofo, laranja com a PONTA BRANCA, curvado para cima;
 * 4. as "MEIAS" marrom-café nas patas da frente.
 *
 * O QUE DIZ QUE ELE É O PRESIDENTE DA ATLÉTICA (o uniforme transforma bicho
 * em alguém, a regra do avental do Mano):
 *
 *  - a BANDANA azul na testa, com as duas listras amarelas, o emblema dos
 *    Gatitos na frente e o nó atrás com as duas pontas balançando;
 *  - a REGATA azul com o número 1 (branco com borda amarela), "GATITOS" no
 *    peito, "FLYNN" e o 1 nas costas, a gola e as cavas amarelas, e o pin de
 *    estrela;
 *  - a BRAÇADEIRA DE CAPITÃO amarela com o "C", no braço esquerdo;
 *  - as MUNHEQUEIRAS brancas com a listra azul, nos dois pulsos;
 *  - o APITO prateado no cordão vermelho;
 *  - o SHORT marinho com a listra amarela do lado e o cordão do cós;
 *  - o MEIÃO branco listrado e o TÊNIS branco com a faixa coral e o cadarço
 *    amarelo.
 *
 * E DOIS GESTOS que a cena aciona na conversa: ACENAR (a pata direita no alto,
 * abanando — é como ele chega em todo mundo) e COMEMORAR (os dois punhos para
 * cima, pulinhos, o rabo a mil).
 *
 * E O TREINO, no ginásio (a partir do Módulo 2): CORRER (a passada larga e
 * rápida, inclinado para a frente, os braços bombeando) e o ARREMESSO — dobra
 * na cintura, pega a bola do chão, sobe com ela no peito, pula e solta no alto
 * do pulo, de uma mão, pelo lado da cabeça. A bola é da cena: ele só oferece a MÃO (`maoDaBola`, o meio das
 * duas patas, que anda com a pose) e o relógio do gesto (`tempoNoArremesso`),
 * e a cena prende e solta a bola nas marcas `PEGA` e `SOLTA`.
 */

/** as marcas do arremesso, em segundos do gesto */
export const ARREMESSO = {
  /** o fundo da dobra: a bola sai do chão e vai para as patas */
  PEGA: 0.42,
  /** de pé, a bola no peito; dali ele toma impulso */
  NO_PEITO: 0.72,
  /** o alto do pulo: a bola sai da mão */
  SOLTA: 1.04,
  /** os pés de volta no chão, e o gesto acabou */
  FIM: 1.5,
} as const;

/** a altura do quadril, em números do corpo: é em volta dele que o tronco dobra */
const QUADRIL = 0.29;

/**
 * A FICHA DO ATLETA: tudo o que separa o Flynn (a raposa dos Gatitos) do Rocco (o lobo dos Dogões, o rival — ver
 * `Rocco.ts`). O corpo de atleta, os gestos, a corrida e o arremesso são os mesmos; a ficha diz o pelo, a forma da
 * cabeça e do rabo, o jeito (o sorrisão e o rabo abanando, ou o meio sorriso marrento e o rabo baixo) e o uniforme
 * do time. Bicho parecido com outro ganha ficha, e não cópia do arquivo (a regra das coelhinhas).
 */
export interface FichaDeAtleta {
  /** a etiqueta (`userData.peca`) e o nome da cabeça (`cabeca-do-…`) */
  peca: string;
  semente: number;
  /** a escala do corpo montado em números de bicho de chão */
  escala: number;
  pelo: number;
  peloClaro: number;
  peloEscuro: number;
  nariz: number;
  olho: number;
  pupila: number;
  orelhaDentro: number;
  bochecha: number;
  lingua: number;
  /** a orelha em cone: o raio da base, a altura, a abertura para fora e o tamanho da ponta escura */
  orelha: { raio: number; alto: number; abre: number; ponta: number };
  /** o focinho: o comprimento e a largura (multiplicam os do Flynn) */
  focinho: { comprido: number; largo: number };
  /** o RABO em gomos encadeados (comprimento, largura e a dobra de cada um) e a cor da ponta */
  rabo: { gomos: ReadonlyArray<{ comp: number; larg: number; dobra: number }>; ponta: 'clara' | 'escura'; abana: number };
  /** o jeito: `sorriso` é o sorrisão de boca aberta (o Flynn); `de-lado` é o meio sorriso de quem se acha (o Rocco) */
  boca: 'sorriso' | 'de-lado';
  /** a sobrancelha: o giro (mais deitada é mais segura de si) e a grossura */
  sobrancelha: { giro: number; grossa: number };
  /** a JUBA de pelo em volta do pescoço (o lobo tem; a raposa não) */
  juba: boolean;
  /** o que pendura no peito: o apito (o presidente) ou a plaquinha de cachorro (os Dogões) */
  pingente: 'apito' | 'plaquinha';
  /** o pin do peito: a estrela (os Gatitos) ou o osso (os Dogões) */
  pin: 'estrela' | 'osso';
  /** o TIME: as quatro cores do uniforme, o nome no peito, o nome nas costas, o número e o emblema */
  time: {
    principal: number;
    escuro: number;
    detalhe: number;
    branco: number;
    creme: number;
    tenisFaixa: number;
    cordao: number;
    nome: string;
    costas: string;
    numero: string;
    /** o passo das letras em arco (palavra mais comprida, passo menor) */
    passoDoNome: number;
    /** a cor do nome do time no peito (se não, a de detalhe) */
    corDoNome?: number;
    bandana: string;
    emblema: (raio: number) => THREE.Object3D;
  };
}

/** a ficha do FLYNN: a raposa presidente da atlética dos Gatitos */
export const FICHA_DO_FLYNN: FichaDeAtleta = {
  peca: 'flynn',
  semente: 20261003,
  escala: 1.35,
  pelo: P.flynnPelo,
  peloClaro: P.flynnPeloClaro,
  peloEscuro: P.flynnPeloEscuro,
  nariz: P.flynnNariz,
  olho: P.flynnOlho,
  pupila: P.flynnPupila,
  orelhaDentro: P.flynnOrelhaDentro,
  bochecha: P.flynnBochecha,
  lingua: P.lunaNariz,
  orelha: { raio: 0.062, alto: 0.16, abre: 0.3, ponta: 1 },
  focinho: { comprido: 1, largo: 1 },
  rabo: {
    gomos: [
      { comp: 0.055, larg: 0.038, dobra: -1.95 },
      { comp: 0.07, larg: 0.055, dobra: 0.45 },
      { comp: 0.075, larg: 0.068, dobra: 0.42 },
      { comp: 0.075, larg: 0.072, dobra: 0.42 },
      { comp: 0.07, larg: 0.064, dobra: 0.35 },
    ],
    ponta: 'clara',
    abana: 1,
  },
  boca: 'sorriso',
  sobrancelha: { giro: Math.PI * 0.2, grossa: 0.0042 },
  juba: false,
  pingente: 'apito',
  pin: 'estrela',
  time: {
    principal: P.gatitosAzul,
    escuro: P.gatitosAzulEscuro,
    detalhe: P.gatitosAmarelo,
    branco: P.gatitosBranco,
    creme: P.gatitosCreme,
    tenisFaixa: P.flynnTenisFaixa,
    cordao: P.flynnCordao,
    nome: 'GATITOS',
    costas: 'FLYNN',
    numero: '1',
    passoDoNome: 0.17,
    bandana: 'bandana-dos-gatitos',
    emblema: (r) => emblemaDosGatitos(r),
  },
};

/** a casca da regata (o elipsoide por fora do tronco), em números do corpo */
const REGATA = { y: 0.452, rx: 0.12, ry: 0.138, rz: 0.098 };

/** um ponto na casca da regata, na frente (`costas` atrás), com uma folga para fora */
function naRegata(x: number, y: number, folga = 0.004, costas = false): THREE.Vector3 {
  const u = 1 - (x / REGATA.rx) ** 2 - ((y - REGATA.y) / REGATA.ry) ** 2;
  const z = REGATA.rz * Math.sqrt(Math.max(0, u)) + folga;
  return new THREE.Vector3(x, y, costas ? -z : z);
}

/** um OSSINHO de cachorro deitado no plano XY, olhando para `+Z` (o pin dos Dogões): a haste e as duas bolinhas de cada ponta */
function ossinho(meio: number, cor: number): THREE.Group {
  const g = new THREE.Group();
  const mat = toon(cor);
  const haste = new THREE.Mesh(new THREE.CapsuleGeometry(meio * 0.28, meio * 1.1, 3, 8).rotateZ(Math.PI / 2), mat);
  haste.scale.z = 0.5;
  g.add(haste);
  for (const sx of [-1, 1]) {
    for (const sy of [-1, 1]) {
      const bola = new THREE.Mesh(new THREE.SphereGeometry(meio * 0.36, 8, 6), mat);
      bola.scale.z = 0.5;
      bola.position.set(sx * meio * 0.82, sy * meio * 0.28, 0);
      g.add(bola);
    }
  }
  return g;
}

export class Flynn extends Bicho {
  override get membroDeEntrega(): THREE.Object3D | null { return this.bracos[0] ?? null; }

  /** a voz dele na caixa de fala: o nome e a cor da etiqueta (`vozes.ts`) */
  static readonly voz: VozDaFala = { nome: 'Flynn', cor: P.falaFlynn };

  private readonly corpo = new THREE.Group();
  private readonly cabeca = new THREE.Group();
  private readonly pernas: THREE.Group[] = [];
  /** os dois braços, com pivô no ombro: [esquerdo, direito] */
  private readonly bracos: THREE.Group[] = [];
  /** o rabo em gomos encadeados, da base para a ponta */
  private readonly gomosDoRabo: THREE.Group[] = [];
  private readonly orelhas: THREE.Group[] = [];
  private readonly olhos: THREE.Group[] = [];
  /** as duas pontas do nó da bandana, que balançam */
  private readonly pontasDaBandana: THREE.Group[] = [];

  /** o relógio dele (os senos), e quanto falta de cada gesto */
  private relogio = 0;
  private acenando = 0;
  private comemorando = 0;
  private misturaAceno = 0;
  private misturaFesta = 0;
  private proximaPiscada = 2.5;
  private proximaOrelhada = 4;
  private orelhada = -1;
  /** a altura do pulinho neste quadro (o teste lê) */
  private puloAgora = 0;
  /** o treino: correndo (a mistura da passada larga) e o relógio do arremesso (-1 parado) */
  private correndo = false;
  private misturaCorrida = 0;
  private tempoDoArremesso = -1;
  /** o relógio das passadas: a cadência muda com a corrida, e a fase não pode pular */
  private passada = 0;
  private readonly balancoDasPernas = [0, 0];
  /**
   * A MÃO QUE SEGURA A BOLA: o meio das duas patas, no referencial do corpo,
   * refeito a cada quadro pela pose. A cena prende a bola aqui (`attach`) e
   * solta no alto do pulo.
   */
  readonly maoDaBola = new THREE.Object3D();
  /**
   * A CORRIDA MATINAL (a estrada, `eventos/bebitoMobile/corridaDoFlynn.ts`):
   * quem leva o corpo pela calçada é a cena, e isto diz a pose. `corrida` é a
   * velocidade em "corridas" (1 = 7 m/s, a do Bebito; ele passa de 2), e a
   * passada acelera junto; `trote` é a corrida NO LUGAR, conversando sem
   * esfriar; `tocaAqui` (0 a 1) ergue a pata do lado `+X` (o do Bebito) aberta,
   * e `estica` (0 a 1) a leva até a mão da janela, no tapa. Nulo fora da
   * estrada: nada abaixo muda o Flynn do ginásio nem o do refeitório.
   */
  naEstrada: { corrida: number; trote: boolean; tocaAqui: number; estica: number } | null = null;
  private readonly pata = new THREE.Vector3();
  private readonly outraPata = new THREE.Vector3();
  /**
   * O UM CONTRA UM (o Rocco no ginásio, `scenes/escolaUmContraUm.ts`): `driblando` baixa a pata direita na frente e
   * a faz empurrar a bola no ritmo do quique (`faseDoDrible`: a bola na mão em 0, π, 2π…; no chão em π/2, 3π/2…), e
   * `marcando` (0 a 1, a cena mistura) é a defesa — o tronco um tico mais dobrado e os dois braços abertos e altos,
   * fechando o caminho. Desligados (o padrão), nada abaixo muda o Flynn de sempre.
   */
  driblando = false;
  marcando = 0;
  /**
   * O CURLING (o Rocco no rio congelado, `eventos/natal/jogoDeCurling.ts`), por cima de tudo: `lanca` (0 a 1) é o
   * DESLIZE da largada — o abre-pernas baixo, a da esquerda na frente e a da direita esticada atrás, o tronco
   * debruçado, a pata direita na frente, rente ao gelo (na pedra), e a esquerda aberta de lado para o equilíbrio;
   * `varre` (0 a 1) é a VARRIDA — debruçado, as duas patas no cabo da vassoura (a vassoura é da cena: `maoDaBola` é
   * onde ela encosta), os braços indo e vindo e as pernas arrastando no ritmo; `forca` (0 a 1) é a pressa dela.
   * Nulo (o padrão), nada muda o atleta de sempre.
   */
  noCurling: { lanca: number; varre: number; forca: number } | null = null;
  private faseDaVarrida = 0;
  /** a fase do quique (rad): a bola na mão a cada meia volta, e no chão no meio */
  faseDoDrible = 0;
  private misturaDrible = 0;
  /** chamado a cada quique da bola no chão (a cena toca o som) */
  aoQuicarODrible: (() => void) | null = null;
  /** o arremesso que só PEGA (para no peito e acaba): a bola vai para o drible */
  private soAtePeito = false;
  /** a ficha: quem ele é (o Flynn, ou o Rocco que herda dele) */
  protected readonly ficha: FichaDeAtleta;

  constructor(area: AreaDoBicho, ficha: FichaDeAtleta = FICHA_DO_FLYNN) {
    super(area, {
      // elétrico, mas educado: anda bem, e para pouco em cada canto
      velocidade: 0.85,
      descansoMin: 0.8,
      descansoMax: 2.4,
      chanceDeSentar: 0,
      // o barulho dele é o apito — quem toca é a cena, na conversa
      somCadaMin: 1e6,
      somCadaMax: 1e6,
      duracaoDoCarinho: 2,
      semente: ficha.semente,
    });
    this.ficha = ficha;
    this.montar();
    this.prontoParaAparecer(ficha.peca);
    /*
     * MENOS DESENHO, MESMA IMAGEM: o atleta são ~150 pedaços (cada listra, cada botão, cada gomo), e o um contra um
     * pôs dois deles no ginásio. A `fundir` junta por material o que se mexe junto — e o que se mexe são os grupos
     * abaixo, que ganham NOME para virar fronteira (sem nome, ela os trataria como fixos e os juntaria ao corpo).
     */
    this.nomearOQueSeMexe();
    fundir(this.group);
  }

  /** os pivôs da pose (sem nome, a `fundir` juntaria os pedaços deles ao corpo, e eles parariam de mexer) */
  private nomearOQueSeMexe(): void {
    const p = this.ficha.peca;
    const nomear = (o: THREE.Object3D, nome: string): void => {
      if (!o.name) o.name = nome;
    };
    nomear(this.corpo, `${p}-corpo`);
    this.pernas.forEach((o, i) => nomear(o, `${p}-perna-${i}`));
    this.bracos.forEach((o, i) => nomear(o, `${p}-braco-${i}`));
    this.gomosDoRabo.forEach((o, i) => nomear(o, `${p}-rabo-${i}`));
    this.orelhas.forEach((o, i) => nomear(o, `${p}-orelha-${i}`));
    this.olhos.forEach((o, i) => nomear(o, `${p}-olho-${i}`));
    this.pontasDaBandana.forEach((o, i) => nomear(o, `${p}-ponta-da-faixa-${i}`));
  }

  // ---------------------------------------------------------------- gestos

  /** a pata direita no alto, abanando: o "oi!" dele */
  acenar(segundos = 1.8): void {
    this.acenando = Math.max(this.acenando, segundos);
  }

  /** os dois punhos para cima e pulinhos: o "vão, Gatitos!" */
  comemorar(segundos = 1.8): void {
    this.comemorando = Math.max(this.comemorando, segundos);
  }

  /** a passada de corrida (o treino no ginásio), no lugar da caminhada */
  correr(sim: boolean): void {
    this.correndo = sim;
  }

  /** pega a bola do chão à frente dele e arremessa (o relógio em `tempoNoArremesso`) */
  arremessar(): void {
    this.tempoDoArremesso = 0;
  }

  /** abaixa e pega a bola do chão à frente, até o peito — e o gesto acaba ali (para driblar, e não arremessar) */
  pegarDoChao(): void {
    this.tempoDoArremesso = 0;
    this.soAtePeito = true;
  }

  /**
   * ARREMESSA COM A BOLA JÁ NA MÃO (vindo do drible): o gesto começa no meio da pegada, agachado com a bola subindo
   * para o peito — o "junta e sobe" do arremesso de quem vinha driblando.
   */
  arremessarDaMao(desde: number = ARREMESSO.PEGA + 0.12): void {
    this.tempoDoArremesso = desde;
    this.soAtePeito = false;
  }

  /**
   * Onde a bola do drible está agora, no mundo: embaixo da pata direita, descendo até o chão e voltando no ritmo do
   * quique (`raio` é o da bola). Só faz sentido com `driblando`.
   */
  bolaDoDrible(raio: number, alvo = new THREE.Vector3()): THREE.Vector3 {
    const braco = this.bracos[1];
    braco.updateWorldMatrix(true, false);
    braco.localToWorld(alvo.set(0, -0.205, 0.02));
    const topo = alvo.y - raio * 0.9;
    alvo.y = raio + Math.max(0, topo - raio) * Math.abs(Math.cos(this.faseDoDrible));
    return alvo;
  }

  get estaArremessando(): boolean {
    return this.tempoDoArremesso >= 0;
  }
  /** quanto do arremesso já passou (s); -1 sem arremesso */
  get tempoNoArremesso(): number {
    return this.tempoDoArremesso;
  }
  /** o quanto o tronco está dobrado agora (rad): o teste mede a pegada */
  get dobraDaCintura(): number {
    return this.corpo.rotation.x;
  }

  /** o teste pergunta isto */
  get estaAcenando(): boolean {
    return this.acenando > 0;
  }
  get estaComemorando(): boolean {
    return this.comemorando > 0;
  }
  get alturaDoPulo(): number {
    return this.puloAgora;
  }
  /** o quanto a pata direita subiu (rad): 0 com o braço baixo, perto de 3 no alto */
  get bracoDireitoNoAlto(): number {
    return Math.abs(this.bracos[1]?.rotation.z ?? 0);
  }

  /** a ponta da pata do lado `+X` (a do toca aqui), no mundo: o teste mede o encontro das mãos */
  pataDoToca(alvo: THREE.Vector3): THREE.Vector3 {
    const braco = this.bracos[1];
    braco.updateWorldMatrix(true, false);
    return braco.localToWorld(alvo.set(0, -0.205, 0));
  }

  // ------------------------------------------------------------------ corpo

  private montar(): void {
    const F = this.ficha;
    const { principal: AZUL, escuro: MARINHO, detalhe: AMARELO, branco: BRANCO } = F.time;
    const pelo = toon(F.pelo);
    const claro = toon(F.peloClaro);
    const escuro = toon(F.peloEscuro);
    const azul = toon(AZUL);
    const marinho = toon(MARINHO);
    const amarelo = toon(AMARELO);
    const branco = toon(BRANCO);

    // ------------------------------------------------------------ as pernas
    /**
     * Pivô no QUADRIL (`y = 0,29`). De cima para baixo: a coxa de pelo, a
     * perna do short por cima dela, o meião branco do joelho ao tornozelo e o
     * tênis. A sola do tênis termina em `-0,29`: encosta no chão.
     *
     * PERNA DE ATLETA (pedido do Renan: "mais magro, com uma aparência mais
     * atlética"): comprida e fina — a primeira versão tinha a perna curta e
     * gordinha das coelhinhas, e ele lia como mascote, não como capitão.
     */
    for (const lado of [-1, 1] as const) {
      const perna = new THREE.Group();
      perna.position.set(lado * 0.054, 0.29, 0);
      const coxa = new THREE.Mesh(new THREE.CapsuleGeometry(0.037, 0.13, 4, 10), pelo);
      coxa.position.y = -0.1;
      perna.add(coxa);
      // a perna do short, solta na coxa, com a listra amarela do lado de fora
      const doShort = new THREE.Mesh(new THREE.CapsuleGeometry(0.047, 0.04, 4, 12), marinho);
      doShort.position.y = -0.035;
      perna.add(doShort);
      const listra = new THREE.Mesh(new THREE.BoxGeometry(0.005, 0.08, 0.02), amarelo);
      listra.position.set(lado * 0.047, -0.035, 0);
      perna.add(listra);
      // o meião: o tubo branco, a dobra de cima e as duas listras (azul e amarela)
      const meiao = new THREE.Mesh(new THREE.CylinderGeometry(0.039, 0.035, 0.1, 14), branco);
      meiao.position.y = -0.19;
      perna.add(meiao);
      const dobra = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.041, 0.016, 14), branco);
      dobra.position.y = -0.145;
      perna.add(dobra);
      for (const [y, alto, mat] of [[-0.161, 0.008, azul], [-0.173, 0.006, amarelo]] as const) {
        const faixa = new THREE.Mesh(new THREE.CylinderGeometry(0.0395, 0.0392, alto, 14), mat);
        faixa.position.y = y;
        perna.add(faixa);
      }
      perna.add(this.fazerTenis(lado));
      this.corpo.add(perna);
      this.pernas.push(perna);
    }

    // -------------------------------------------------------------- o short
    // cintura fina: o short é mais estreito que o peito (o V do atleta)
    const short = new THREE.Mesh(new THREE.CylinderGeometry(0.094, 0.108, 0.11, 20), marinho);
    short.position.y = 0.305;
    this.corpo.add(short);
    const cos = new THREE.Mesh(new THREE.CylinderGeometry(0.097, 0.098, 0.02, 20, 1, true), toon(BRANCO, { doubleSide: true }));
    cos.position.y = 0.352;
    this.corpo.add(cos);
    // o cordão do cós, as duas pontinhas caindo na frente
    for (const lado of [-1, 1] as const) {
      const cordao = new THREE.Mesh(new THREE.CapsuleGeometry(0.004, 0.026, 3, 6), amarelo);
      cordao.position.set(lado * 0.011, 0.33, 0.098);
      cordao.rotation.z = lado * 0.15;
      this.corpo.add(cordao);
      const listra = new THREE.Mesh(new THREE.BoxGeometry(0.006, 0.1, 0.024), amarelo);
      listra.position.set(lado * 0.102, 0.302, 0);
      listra.rotation.z = -lado * 0.1;
      this.corpo.add(listra);
    }

    // ------------------------------------------------------ o tronco e a regata
    // o tronco de pelo fica INTEIRO dentro da regata: maior que ela, ele furava
    // o tecido em bicos (o serrilhado de duas esferas se cortando); quem
    // aparece em cima é o pescoço
    const tronco = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), pelo);
    tronco.scale.set(0.11, 0.128, 0.086);
    tronco.position.y = REGATA.y - 0.002;
    this.corpo.add(tronco);
    const regata = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 14), azul);
    regata.scale.set(REGATA.rx, REGATA.ry, REGATA.rz);
    regata.position.y = REGATA.y;
    this.corpo.add(regata);
    // o peito branco de raposa aparecendo na gola, e o pescoço
    const pescoco = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.054, 0.09, 14), pelo);
    pescoco.position.y = 0.6;
    this.corpo.add(pescoco);
    const peito = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), claro);
    peito.scale.set(0.048, 0.04, 0.03);
    peito.position.set(0, 0.578, 0.034);
    this.corpo.add(peito);
    if (F.juba) this.corpo.add(this.fazerJuba());
    // a gola e as cavas amarelas
    const gola = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.008, 6, 24), amarelo);
    gola.rotation.x = Math.PI / 2;
    gola.scale.set(1, 0.85, 1);
    gola.position.y = 0.575;
    this.corpo.add(gola);
    // a cava abraça a raiz do braço: estreita e comprida, rente a ele (um aro
    // largo e redondo virava uma argola solta do lado do ombro)
    for (const lado of [-1, 1] as const) {
      const cava = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.006, 6, 18), amarelo);
      cava.rotation.y = Math.PI / 2;
      cava.scale.set(1, 1.3, 0.85);
      cava.position.set(lado * 0.113, 0.522, 0);
      this.corpo.add(cava);
    }
    // o NÚMERO 1 no peito: branco com a borda amarela (a letra de time)
    // um tico abaixo do meio do peito: mais alto, o apito tapava o número
    const N = F.time.numero;
    const n1 = naRegata(0, REGATA.y - 0.04);
    colar(letra(N, 0.088, AMARELO, true), this.corpo, n1.x, n1.y, n1.z, 0, 0, 1);
    const n1b = naRegata(0, REGATA.y - 0.04, 0.006);
    colar(letra(N, 0.077, BRANCO), this.corpo, n1b.x, n1b.y, n1b.z, 0, 0, 1);
    // "GATITOS" em arco no alto do peito, e "FLYNN" e o 1 nas costas
    const raioEm = (y: number): number => REGATA.rx * Math.sqrt(1 - ((y - REGATA.y) / REGATA.ry) ** 2);
    const yPeito = REGATA.y + 0.05;
    textoEmArco(this.corpo, F.time.nome, {
      raio: raioEm(yPeito) * 1.02, achata: REGATA.rz / REGATA.rx, y: yPeito,
      passo: F.time.passoDoNome, curva: 0.0006, inclina: 0.05, alto: 0.02, cor: F.time.corDoNome ?? AMARELO,
    });
    const yNome = REGATA.y + 0.052;
    textoEmArco(this.corpo, F.time.costas, {
      raio: raioEm(yNome) * 1.02, achata: REGATA.rz / REGATA.rx, y: yNome, costas: true,
      passo: 0.22, curva: 0.0007, inclina: 0.05, alto: 0.027, cor: BRANCO, contorno: AMARELO,
    });
    const c1 = naRegata(0, REGATA.y - 0.025, 0.004, true);
    colar(letra(N, 0.088, AMARELO, true), this.corpo, c1.x, c1.y, c1.z, 0, 0, -1);
    const c1b = naRegata(0, REGATA.y - 0.025, 0.006, true);
    colar(letra(N, 0.077, BRANCO), this.corpo, c1b.x, c1b.y, c1b.z, 0, 0, -1);
    // o PIN no peito esquerdo dele: a estrela dos Gatitos, ou o osso dos Dogões
    const pin = naRegata(-0.066, REGATA.y + 0.02, 0.002);
    const enfeite = F.pin === 'estrela' ? estrela(0.012, AMARELO) : ossinho(0.013, BRANCO);
    colar(enfeite, this.corpo, pin.x, pin.y, pin.z, pin.x / REGATA.rx ** 2, (pin.y - REGATA.y) / REGATA.ry ** 2, pin.z / REGATA.rz ** 2);

    this.corpo.add(this.fazerApito());
    this.corpo.add(this.fazerRabo());

    // ------------------------------------------------------------ os braços
    /**
     * Pivô no OMBRO. De cima para baixo: o braço de pelo laranja (a regata é
     * sem manga), a MEIA marrom do antebraço, a munhequeira e a pata. A
     * braçadeira de capitão vai no braço ESQUERDO (o `x` negativo), com o "C"
     * virado para fora.
     */
    for (const lado of [-1, 1] as const) {
      const braco = new THREE.Group();
      // o ombro um tico mais largo que a cintura: o V do atleta
      braco.position.set(lado * 0.13, 0.55, 0);
      const cima = new THREE.Mesh(new THREE.CapsuleGeometry(0.029, 0.1, 4, 10), pelo);
      cima.position.y = -0.07;
      braco.add(cima);
      const antebraco = new THREE.Mesh(new THREE.CapsuleGeometry(0.027, 0.06, 4, 10), escuro);
      antebraco.position.y = -0.148;
      braco.add(antebraco);
      const pata = new THREE.Mesh(new THREE.SphereGeometry(0.034, 10, 8), escuro);
      pata.position.y = -0.205;
      braco.add(pata);
      const munhequeira = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.032, 14), branco);
      munhequeira.position.y = -0.168;
      braco.add(munhequeira);
      const listra = new THREE.Mesh(new THREE.CylinderGeometry(0.0335, 0.0335, 0.008, 14), azul);
      listra.position.y = -0.168;
      braco.add(listra);
      if (lado < 0) {
        const bracadeira = new THREE.Mesh(new THREE.CylinderGeometry(0.0325, 0.032, 0.034, 14), amarelo);
        bracadeira.name = 'bracadeira-de-capitao';
        bracadeira.position.y = -0.058;
        braco.add(bracadeira);
        for (const y of [-0.0425, -0.0735]) {
          const filete = new THREE.Mesh(new THREE.CylinderGeometry(0.033, 0.033, 0.004, 14), marinho);
          filete.position.y = y;
          braco.add(filete);
        }
        colar(letra('C', 0.024, MARINHO), braco, lado * 0.0335, -0.058, 0, lado, 0, 0);
      }
      braco.rotation.z = lado * 0.14;
      this.corpo.add(braco);
      this.bracos.push(braco);
    }

    this.montarCabeca();
    this.corpo.add(this.cabeca);
    this.corpo.add(this.maoDaBola);

    /**
     * ELE CRESCE NO FIM, como as coelhinhas: montado em números de bicho de
     * chão, a escala 1,35 põe a cabeça na altura do ombro da dupla e a ponta
     * das orelhas na da testa — o mais alto da atlética, e ainda um bicho (com
     * 1,25 e o corpo das coelhinhas ele ficava do tamanho delas, e o capitão
     * sumia no refeitório).
     */
    this.corpo.scale.setScalar(F.escala);
    this.group.add(this.corpo);
  }

  /**
   * O TÊNIS: o corpo branco (um elipsoide comprido no `z`), a sola creme um
   * tico maior por baixo, a faixa coral dos dois lados, o bico, a lingueta e
   * três passadas de cadarço amarelo em cima. No referencial da perna (pivô
   * no quadril): a sola encosta no chão em `y = -0,29`.
   */
  private fazerTenis(lado: -1 | 1): THREE.Group {
    const { principal: AZUL, detalhe: AMARELO, branco: BRANCO, creme, tenisFaixa } = this.ficha.time;
    const g = new THREE.Group();
    const Z = 0.028;
    // `Y` é o centro do corpo do tênis: a sola fica 0,022 abaixo, e o fundo dela no chão
    const Y = -0.252;
    const corpo = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), toon(BRANCO));
    corpo.scale.set(0.048, 0.034, 0.082);
    corpo.position.set(0, Y, Z);
    g.add(corpo);
    const sola = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 8), toon(creme));
    sola.scale.set(0.052, 0.016, 0.087);
    sola.position.set(0, Y - 0.022, Z);
    g.add(sola);
    const faixa = toon(tenisFaixa);
    for (const s of [-1, 1] as const) {
      const risco = new THREE.Mesh(new THREE.BoxGeometry(0.004, 0.011, 0.066), faixa);
      risco.position.set(s * 0.046, Y - 0.002, Z - 0.004);
      risco.rotation.x = 0.25;
      g.add(risco);
    }
    // o bico, um tico mais claro, e a lingueta azul atrás do cadarço
    const bico = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), toon(creme));
    bico.scale.set(0.04, 0.022, 0.028);
    bico.position.set(0, Y - 0.01, Z + 0.062);
    g.add(bico);
    const lingueta = new THREE.Mesh(new THREE.BoxGeometry(0.027, 0.022, 0.012), toon(AZUL));
    lingueta.position.set(0, Y + 0.033, Z - 0.012);
    lingueta.rotation.x = -0.4;
    g.add(lingueta);
    const cadarco = toon(AMARELO);
    for (const [dz, dy] of [[0.0, 0.034], [0.021, 0.031], [0.04, 0.025]] as const) {
      const passada = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.005, 0.006), cadarco);
      passada.position.set(0, Y + dy, Z + dz);
      g.add(passada);
    }
    void lado;
    return g;
  }

  /**
   * O APITO no cordão vermelho: o cordão é um tubo fechado que passa por trás
   * do pescoço e desce pelo peito COLADO na casca da regata (os pontos saem
   * de `naRegata`, senão ele atravessa o tecido ou voa); o apito pendurado
   * no ponto mais baixo, com o bocal virado para o lado.
   */
  private fazerApito(): THREE.Group {
    const g = new THREE.Group();
    const frente = (x: number, y: number): THREE.Vector3 => naRegata(x, y, 0.006);
    const pontos = [
      new THREE.Vector3(0, 0.622, -0.046),
      new THREE.Vector3(-0.052, 0.612, -0.01),
      frente(-0.05, 0.56),
      frente(-0.025, 0.512),
      frente(0, 0.494),
      frente(0.025, 0.512),
      frente(0.05, 0.56),
      new THREE.Vector3(0.052, 0.612, -0.01),
    ];
    const curva = new THREE.CatmullRomCurve3(pontos, true);
    g.add(new THREE.Mesh(new THREE.TubeGeometry(curva, 48, 0.0042, 6, true), toon(this.ficha.time.cordao)));
    const prata = toon(P.flynnApito);
    if (this.ficha.pingente === 'plaquinha') {
      g.add(this.fazerPlaquinha(prata));
      return g;
    }
    const onde = naRegata(0, 0.48, 0.016);
    const apito = new THREE.Group();
    apito.name = 'apito';
    apito.position.copy(onde);
    const camara = new THREE.Mesh(new THREE.SphereGeometry(0.015, 12, 10), prata);
    camara.position.x = 0.008;
    apito.add(camara);
    const corpo = new THREE.Mesh(new THREE.CylinderGeometry(0.0105, 0.0105, 0.032, 12), prata);
    corpo.rotation.z = Math.PI / 2;
    corpo.position.x = -0.008;
    apito.add(corpo);
    const bocal = new THREE.Mesh(new THREE.BoxGeometry(0.016, 0.008, 0.012), prata);
    bocal.position.x = -0.03;
    apito.add(bocal);
    const furinho = new THREE.Mesh(new THREE.BoxGeometry(0.008, 0.004, 0.004), toon(this.ficha.nariz));
    furinho.position.set(0.004, 0.011, 0.006);
    apito.add(furinho);
    const argola = new THREE.Mesh(new THREE.TorusGeometry(0.006, 0.0018, 5, 10), prata);
    argola.position.set(0.006, 0.017, 0);
    apito.add(argola);
    g.add(apito);
    return g;
  }

  /**
   * A PLAQUINHA DE CACHORRO (a "dog tag" do time dos Dogões), no lugar do apito: duas placas de metal de quina
   * redonda, uma na frente da outra e um tico tortas, com o furinho e a argola, penduradas no ponto mais baixo do
   * cordão (o mesmo cordão do apito, colado na regata).
   */
  private fazerPlaquinha(metal: THREE.Material): THREE.Group {
    const g = new THREE.Group();
    g.name = 'plaquinha';
    const forma = new THREE.Shape();
    const L = 0.017, A = 0.026, r = 0.007;
    forma.moveTo(-L + r, -A);
    forma.lineTo(L - r, -A);
    forma.quadraticCurveTo(L, -A, L, -A + r);
    forma.lineTo(L, A - r);
    forma.quadraticCurveTo(L, A, L - r, A);
    forma.lineTo(-L + r, A);
    forma.quadraticCurveTo(-L, A, -L, A - r);
    forma.lineTo(-L, -A + r);
    forma.quadraticCurveTo(-L, -A, -L + r, -A);
    const geo = new THREE.ExtrudeGeometry(forma, { depth: 0.003, bevelEnabled: true, bevelThickness: 0.0012, bevelSize: 0.0012, bevelSegments: 1 });
    const onde = naRegata(0, 0.468, 0.008);
    for (const [dx, dy, giro, dz] of [[0.006, 0.004, 0.18, 0], [-0.004, 0, -0.1, 0.005]] as const) {
      const placa = new THREE.Mesh(geo, metal);
      placa.position.set(onde.x + dx, onde.y + dy, onde.z + dz);
      placa.rotation.z = giro;
      g.add(placa);
      // os riscos gravados (as letrinhas da plaquinha)
      for (let i = 0; i < 3; i++) {
        const risco = new THREE.Mesh(new THREE.BoxGeometry(0.018 - i * 0.003, 0.0022, 0.0012), toon(this.ficha.nariz));
        risco.position.set(0, 0.006 - i * 0.008, 0.0048);
        placa.add(risco);
      }
    }
    const argola = new THREE.Mesh(new THREE.TorusGeometry(0.006, 0.0016, 5, 12), metal);
    argola.position.set(onde.x, onde.y + 0.03, onde.z + 0.002);
    g.add(argola);
    return g;
  }

  /**
   * A JUBA DE LOBO: um colar de tufos de pelo em volta do pescoço, saindo da gola da regata — os claros na frente
   * (o peito do lobo) e os da cor do pelo dos lados e atrás, cada um apontando para fora e para baixo. É ela que
   * engrossa o pescoço e separa a silhueta do lobo da raposa, de longe.
   */
  private fazerJuba(): THREE.Group {
    const g = new THREE.Group();
    g.name = 'juba';
    const claro = toon(this.ficha.peloClaro);
    const pelo = toon(this.ficha.pelo);
    const N = 14;
    for (let i = 0; i < N; i++) {
      const a = (i / N) * Math.PI * 2;
      const frente = Math.cos(a);
      const tufo = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.07, 7), frente > 0.35 ? claro : pelo);
      // a direção para fora (o ângulo em volta do pescoço), tombando para baixo
      const fora = new THREE.Vector3(Math.sin(a), -0.85, Math.cos(a)).normalize();
      tufo.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), fora);
      tufo.position.set(Math.sin(a) * 0.058, 0.608 - (frente > 0 ? 0.004 : 0), Math.cos(a) * 0.05);
      g.add(tufo);
    }
    return g;
  }

  /**
   * O RABO, a marca da raposa: cinco gomos encadeados (cada um filho do
   * anterior), saindo de baixo do short para TRÁS e curvando para CIMA, cada
   * vez mais gordo, e a PONTA BRANCA. O primeiro gomo aponta para trás e um
   * pouco para baixo; os seguintes dobram para cima (`rotation.x` positivo
   * leva o `+Y` local para o `+Z` local, e a cadeia vira um "J" deitado).
   */
  private fazerRabo(): THREE.Group {
    const base = new THREE.Group();
    base.position.set(0, 0.3, -0.09);
    const pelo = toon(this.ficha.pelo);
    const claro = toon(this.ficha.rabo.ponta === 'clara' ? this.ficha.peloClaro : this.ficha.peloEscuro);
    const GOMOS = this.ficha.rabo.gomos;
    let pai: THREE.Object3D = base;
    GOMOS.forEach((s, i) => {
      const gomo = new THREE.Group();
      gomo.rotation.x = s.dobra;
      if (i > 0) gomo.position.y = GOMOS[i - 1].comp;
      const ponta = i === GOMOS.length - 1;
      const bola = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), ponta ? claro : pelo);
      bola.scale.set(s.larg, s.comp * 0.85, s.larg * 0.95);
      bola.position.y = s.comp * 0.5;
      gomo.add(bola);
      if (ponta) {
        // a pontinha final, mais fina, branca
        const bico = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), claro);
        bico.scale.set(s.larg * 0.6, s.comp * 0.55, s.larg * 0.6);
        bico.position.y = s.comp * 1.05;
        gomo.add(bico);
      }
      pai.add(gomo);
      pai = gomo;
      this.gomosDoRabo.push(gomo);
    });
    return base;
  }

  private montarCabeca(): void {
    const F = this.ficha;
    const pelo = toon(F.pelo);
    const claro = toon(F.peloClaro);
    const escuro = toon(F.peloEscuro);
    const preto = toon(F.nariz);
    const { comprido: FC, largo: FL } = F.focinho;

    this.cabeca.name = `cabeca-do-${F.peca}`;
    this.cabeca.position.set(0, 0.73, 0.008);
    const cranio = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), pelo);
    cranio.scale.set(0.155, 0.135, 0.14);
    this.cabeca.add(cranio);

    // ------------------------------------------- o rosto: bochechas e focinho
    /**
     * A MÁSCARA BRANCA da raposa: as duas bochechas creme embaixo dos olhos,
     * cada uma com o TUFO apontando para fora e para baixo (o desenho de
     * raposa de livro infantil), e o focinho comprido entre elas.
     */
    for (const lado of [-1, 1] as const) {
      const bochecha = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), claro);
      bochecha.scale.set(0.075, 0.058, 0.062);
      bochecha.position.set(lado * 0.075, -0.05, 0.07);
      this.cabeca.add(bochecha);
      const tufo = new THREE.Mesh(new THREE.ConeGeometry(0.03, 0.075, 8), claro);
      tufo.position.set(lado * 0.148, -0.06, 0.03);
      tufo.rotation.z = -lado * (Math.PI / 2 + 0.45);
      this.cabeca.add(tufo);
      const rosado = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), toon(F.bochecha));
      rosado.scale.set(0.026, 0.017, 0.012);
      rosado.position.set(lado * 0.098, -0.03, 0.112);
      this.cabeca.add(rosado);
    }
    // (o focinho cresce para a frente a partir da raiz, e o nariz e a boca andam junto com a ponta)
    const avanca = (z: number): number => 0.07 + (z - 0.07) * FC;
    const focinho = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), claro);
    focinho.scale.set(0.058 * FL, 0.045 * FL, 0.078 * FC);
    focinho.position.set(0, -0.05, avanca(0.108));
    this.cabeca.add(focinho);
    // a ponte do focinho, da cor do pelo, descendo da testa até o nariz
    const ponte = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), pelo);
    ponte.scale.set(0.034 * FL, 0.03 * FL, 0.07 * FC);
    ponte.position.set(0, -0.02, avanca(0.115));
    this.cabeca.add(ponte);
    const nariz = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), preto);
    nariz.scale.set(0.022 * FL, 0.017 * FL, 0.017);
    nariz.position.set(0, -0.034, avanca(0.184));
    this.cabeca.add(nariz);
    const brilhoDoNariz = new THREE.Mesh(new THREE.SphereGeometry(0.005, 6, 6), claro);
    brilhoDoNariz.position.set(-0.007, -0.027, avanca(0.199));
    this.cabeca.add(brilhoDoNariz);
    if (F.boca === 'sorriso') {
      // o SORRISÃO de boca aberta (ele está sempre feliz de ver alguém) e a língua
      const boca = new THREE.Mesh(
        new THREE.SphereGeometry(0.026, 12, 8, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), preto,
      );
      boca.scale.set(1.25, 1, 0.5);
      boca.position.set(0, -0.07, avanca(0.158));
      this.cabeca.add(boca);
      const lingua = new THREE.Mesh(new THREE.SphereGeometry(0.012, 8, 6), toon(F.lingua));
      lingua.scale.set(1.4, 0.7, 0.6);
      lingua.position.set(0, -0.087, avanca(0.163));
      this.cabeca.add(lingua);
    } else {
      /*
       * O MEIO SORRISO de quem se acha: a boca fechada, um risco na frente de baixo do focinho que sobe só de um lado
       * (o canto do lado `+X` dele), e o caninho aparecendo ali. Num focinho comprido a boca vai NA SUPERFÍCIE dele:
       * na altura do focinho ela entrava para dentro e sumia — o ponto sai do elipsoide do focinho.
       */
      const naBoca = (x: number, y: number, fora = 0.002): THREE.Vector3 => {
        const r = { x: 0.058 * FL, y: 0.045 * FL, z: 0.078 * FC }, c = { y: -0.05, z: avanca(0.108) };
        const u = 1 - (x / r.x) ** 2 - ((y - c.y) / r.y) ** 2;
        return new THREE.Vector3(x, y, c.z + r.z * Math.sqrt(Math.max(0, u)) + fora);
      };
      const pontos = [[-0.03, -0.071], [-0.012, -0.075], [0.008, -0.074], [0.026, -0.068], [0.038, -0.058]]
        .map(([x, y]) => naBoca(x, y));
      const risco = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos), 16, 0.0042, 5), preto);
      this.cabeca.add(risco);
      const caninho = new THREE.Mesh(new THREE.ConeGeometry(0.0058, 0.014, 6), toon(P.gatitosBranco));
      caninho.rotation.x = Math.PI;
      caninho.position.copy(naBoca(0.022, -0.076, 0.001));
      this.cabeca.add(caninho);
    }

    // ------------------------------------------------------------- os olhos
    /**
     * OLHOS COLADOS NA CARA, como os do Gatito. A primeira versão empilhava
     * três esferas (o branco, a íris âmbar e a pupila) para a frente do
     * crânio: o olho saltava uns 2 cm para fora da cara, com o branco em volta
     * — de perto, um olhar arregalado, assustador (o Renan viu).
     *
     * Agora cada olho é um grupo POUSADO na superfície do crânio e virado pela
     * normal dela (`lookAt`), e tudo dentro dele é achatado no `z` local: um
     * oval marrom-escuro, a metade de baixo âmbar (o tom da raposa, sem
     * anel nem branco) e dois brilhos. A piscada é o `scale.y` do grupo.
     */
    const CRANIO = { x: 0.155, y: 0.135, z: 0.14 };
    for (const lado of [-1, 1] as const) {
      const x = lado * 0.058;
      const y = 0.006;
      const z = CRANIO.z * Math.sqrt(1 - (x / CRANIO.x) ** 2 - (y / CRANIO.y) ** 2);
      const normal = new THREE.Vector3(x / CRANIO.x ** 2, y / CRANIO.y ** 2, z / CRANIO.z ** 2).normalize();
      const olho = new THREE.Group();
      olho.position.set(x, y, z).addScaledVector(normal, 0.001);
      olho.lookAt(olho.position.clone().add(normal));
      const escuroDoOlho = new THREE.Mesh(new THREE.SphereGeometry(1, 16, 12), toon(F.pupila));
      escuroDoOlho.scale.set(0.023, 0.028, 0.006);
      olho.add(escuroDoOlho);
      const ambar = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), toon(F.olho));
      ambar.scale.set(0.017, 0.013, 0.004);
      ambar.position.set(0, -0.011, 0.0035);
      olho.add(ambar);
      const brilho = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), claro);
      brilho.scale.set(0.0085, 0.0085, 0.003);
      brilho.position.set(lado * 0.007, 0.011, 0.0055);
      olho.add(brilho);
      const brilhinho = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), claro);
      brilhinho.scale.set(0.0042, 0.0042, 0.002);
      brilhinho.position.set(-lado * 0.007, -0.006, 0.0068);
      olho.add(brilhinho);
      this.cabeca.add(olho);
      this.olhos.push(olho);
      const sobrancelha = new THREE.Mesh(new THREE.TorusGeometry(0.018, F.sobrancelha.grossa, 5, 12, Math.PI * 0.6), escuro);
      sobrancelha.rotation.z = F.sobrancelha.giro;
      sobrancelha.position.set(lado * 0.062, 0.034, 0.124);
      this.cabeca.add(sobrancelha);
    }

    // ------------------------------------------------------------ as orelhas
    /**
     * Pivô na BASE, no alto do crânio, inclinadas um tico para fora (o sinal de
     * sempre: a esquerda nasce em `x` negativo, então para fora é
     * `-lado · ângulo`). Cada orelha: o triângulo laranja (um cone achatado), o
     * miolo creme na frente e a PONTA MARROM.
     */
    for (const lado of [-1, 1] as const) {
      const orelha = new THREE.Group();
      const O = F.orelha;
      // (a ficha do Flynn é o desenho de antes: a raposa de orelha alta, 0,062 × 0,16)
      const k = O.alto / 0.16, kr = O.raio / 0.062;
      orelha.position.set(lado * 0.082, 0.1, -0.012);
      orelha.rotation.z = -lado * O.abre;
      const fora = new THREE.Mesh(new THREE.ConeGeometry(O.raio, O.alto, 14), pelo);
      fora.scale.z = 0.5;
      fora.position.y = 0.07 * k;
      orelha.add(fora);
      const dentro = new THREE.Mesh(new THREE.ConeGeometry(0.04 * kr, 0.11 * k, 12), toon(F.orelhaDentro));
      dentro.scale.z = 0.35;
      dentro.position.set(0, 0.055 * k, 0.017);
      orelha.add(dentro);
      const ponta = new THREE.Mesh(new THREE.ConeGeometry(0.031 * kr * O.ponta, 0.058 * k * O.ponta, 12), escuro);
      ponta.scale.z = 0.55;
      ponta.position.y = 0.07 * k + O.alto / 2 - 0.024 * k * O.ponta;
      orelha.add(ponta);
      this.cabeca.add(orelha);
      this.orelhas.push(orelha);
    }

    this.cabeca.add(this.fazerBandana());
  }

  /**
   * A BANDANA DOS GATITOS, amarrada na testa: uma faixa que acompanha o
   * crânio (um tronco de cone aberto, mais estreito em cima — o crânio afina
   * — e 4% por fora dele, senão o pelo atravessa), as duas listras amarelas
   * nas beiradas, o EMBLEMA dos Gatitos na frente (o círculo com o G e as
   * orelhinhas de gato) e o NÓ atrás, com as duas pontas caindo para trás.
   */
  private fazerBandana(): THREE.Group {
    const { principal: AZUL, detalhe: AMARELO, bandana, emblema: fazerEmblema } = this.ficha.time;
    const g = new THREE.Group();
    g.name = bandana;
    const Y = 0.078;
    const ALTO = 0.034;
    const R = { x: 0.155, z: 0.14, y: 0.135 };
    const raioEm = (y: number): number => Math.sqrt(Math.max(0, 1 - (y / R.y) ** 2));
    const cima = raioEm(Y + ALTO / 2);
    const baixo = raioEm(Y - ALTO / 2);
    const faixa = new THREE.Mesh(
      new THREE.CylinderGeometry(cima * 1.05, baixo * 1.05, ALTO, 36, 1, true), toon(AZUL, { doubleSide: true }),
    );
    faixa.scale.set(R.x, 1, R.z);
    faixa.position.y = Y;
    g.add(faixa);
    for (const [y, f] of [[Y + ALTO / 2 - 0.003, cima], [Y - ALTO / 2 + 0.003, baixo]] as const) {
      const listra = new THREE.Mesh(
        new THREE.CylinderGeometry(f * 1.065, f * 1.065, 0.006, 36, 1, true), toon(AMARELO, { doubleSide: true }),
      );
      listra.scale.set(R.x, 1, R.z);
      listra.position.y = y;
      g.add(listra);
    }
    // o emblema na frente da testa
    const emblema = fazerEmblema(0.024);
    emblema.position.set(0, Y - 0.002, R.z * raioEm(Y) * 1.05 - 0.001);
    g.add(emblema);
    // o nó atrás: duas bolotas, e as duas pontas caindo para trás e para fora
    const azul = toon(AZUL, { doubleSide: true });
    const zNo = -R.z * raioEm(Y) * 1.05 - 0.004;
    for (const lado of [-1, 1] as const) {
      const bolota = new THREE.Mesh(new THREE.SphereGeometry(0.015, 10, 8), azul);
      bolota.scale.set(1, 0.85, 0.7);
      bolota.position.set(lado * 0.012, Y, zNo);
      g.add(bolota);
      const pivo = new THREE.Group();
      pivo.position.set(lado * 0.008, Y - 0.006, zNo);
      // `rotation.x` positivo leva o `-Y` (para onde a ponta cai) para o `-Z`: para trás
      pivo.rotation.set(0.55, 0, -lado * 0.35);
      const ponta = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.075, 0.005), azul);
      ponta.position.y = -0.037;
      pivo.add(ponta);
      const bico = new THREE.Mesh(new THREE.BoxGeometry(0.024, 0.008, 0.0055), toon(AMARELO));
      bico.position.y = -0.071;
      pivo.add(bico);
      g.add(pivo);
      this.pontasDaBandana.push(pivo);
    }
    return g;
  }

  // ------------------------------------------------------------------- pose

  protected animar(dt: number, pose: PoseDoBicho): void {
    const { carinho } = pose;
    const estrada = this.naEstrada;
    // na estrada quem anda é a cena: correndo de verdade ou trotando no lugar, as pernas vão
    const andando = estrada ? estrada.corrida > 0.05 || estrada.trote : pose.andando;
    const correndoAgora = estrada ? andando : this.correndo && andando;
    this.relogio += dt;
    const t = this.relogio;
    this.acenando = Math.max(0, this.acenando - dt);
    this.comemorando = Math.max(0, this.comemorando - dt);
    const suave = Math.min(1, dt * 7);
    this.misturaAceno += ((this.acenando > 0 ? 1 : 0) - this.misturaAceno) * suave;
    this.misturaFesta += ((this.comemorando > 0 ? 1 : 0) - this.misturaFesta) * suave;
    this.misturaCorrida += ((correndoAgora ? 1 : 0) - this.misturaCorrida) * suave;
    const aceno = this.misturaAceno;
    const festa = this.misturaFesta;
    const corre = this.misturaCorrida;
    // o drible e a marcação (o um contra um): misturados, para a pose não estalar
    this.misturaDrible += ((this.driblando ? 1 : 0) - this.misturaDrible) * suave;
    const drible = this.misturaDrible;
    if (this.driblando) {
      // um quique a cada ~0,4 s (correndo, um tico mais rápido); o chão é a meia volta ímpar
      const antes = Math.floor(this.faseDoDrible / Math.PI + 0.5);
      this.faseDoDrible += (dt * Math.PI) / (andando ? 0.36 : 0.42);
      if (Math.floor(this.faseDoDrible / Math.PI + 0.5) !== antes) this.aoQuicarODrible?.();
    }
    const marca = Math.max(0, Math.min(1, this.marcando));
    // correndo, a cadência sobe de 10 para 17: num relógio próprio, para a fase não pular
    // (na estrada, a passada ainda acelera com a velocidade: a 2 corridas, uma vez e meia; trotando, um tico mais lenta)
    const ritmo = estrada ? (estrada.corrida > 0.05 ? Math.min(1.8, 0.6 + 0.45 * estrada.corrida) : 0.8) : 1;
    if (andando) this.passada += dt * (10 + corre * 7) * ritmo;

    // ------------------------------------------------------------ o arremesso
    /**
     * A DOBRA é na CINTURA: o tronco inclina para a frente em volta do quadril
     * e as pernas giram o mesmo ângulo ao contrário, ficando em pé. Correndo,
     * ele inclina um tico (0,24); para pegar a bola, dobra fundo (1,15) e os
     * braços descem até o chão. Os ângulos dos braços abaixo são do MUNDO
     * (`… - dobra`), e por isso a pata vai ao chão com o tronco dobrado.
     */
    // (trotando no lugar ele fica mais em pé; na disparada, mais deitado)
    let dobra = corre * (estrada ? (estrada.corrida > 0.05 ? Math.min(0.36, 0.2 + 0.06 * estrada.corrida) : 0.08) : 0.24) + marca * 0.22;
    let pulo = 0;
    /** os pesos dos três jeitos de braço do arremesso: no chão, no peito, no alto */
    let noChao = 0;
    let noPeito = 0;
    let noAlto = 0;
    if (this.tempoDoArremesso >= 0) {
      this.tempoDoArremesso += dt;
      const a = this.tempoDoArremesso;
      const { PEGA, NO_PEITO, SOLTA, FIM } = ARREMESSO;
      const liso = (x: number): number => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
      if (a < PEGA) {
        const k = liso(a / PEGA);
        dobra += (1.15 - dobra) * k;
        noChao = k;
      } else if (a < NO_PEITO) {
        const k = liso((a - PEGA) / (NO_PEITO - PEGA));
        dobra = 1.15 * (1 - k);
        noChao = 1 - k;
        noPeito = k;
      } else if (a < SOLTA) {
        const k = liso((a - NO_PEITO) / (SOLTA - NO_PEITO));
        noPeito = 1 - k;
        noAlto = k;
      } else {
        noAlto = 1 - liso((a - SOLTA) / (FIM - SOLTA));
      }
      // o pulo é simétrico em volta da SOLTA: a bola sai no alto dele
      const meio = SOLTA - NO_PEITO - 0.04;
      if (Math.abs(a - SOLTA) < meio) pulo = Math.cos(((a - SOLTA) / meio) * (Math.PI / 2)) * 0.26;
      if (a >= FIM) this.tempoDoArremesso = -1;
      // (só pegando: acaba com a bola no peito, e quem segue é o drible)
      if (this.soAtePeito && a >= NO_PEITO) {
        this.tempoDoArremesso = -1;
        this.soAtePeito = false;
      }
    }

    // ------------------------------------------------ as pernas e o pulinho
    const passo = andando ? Math.sin(this.passada) : 0;
    const amplitude = estrada && estrada.corrida <= 0.05 ? 0.45 : 0.6 + corre * 0.45;
    for (const [i, perna] of this.pernas.entries()) {
      const lado = i === 0 ? -1 : 1;
      // o balanço guardado à parte: a dobra entra EXATA, senão o pé sai do chão
      const b = this.balancoDasPernas;
      b[i] += (passo * amplitude * lado - b[i]) * Math.min(1, dt * 12);
      perna.rotation.x = b[i] - dobra;
    }
    this.puloAgora = festa * Math.abs(Math.sin(t * 8)) * 0.07 + pulo;
    const respiro = Math.sin(t * 1.8) * 0.006;
    const doPasso = andando ? Math.abs(Math.sin(this.passada)) * (0.018 + corre * 0.03) : 0;
    const h = this.ficha.escala * QUADRIL;
    this.corpo.rotation.x = dobra;
    this.corpo.position.z = -h * Math.sin(dobra);
    this.corpo.position.y = respiro + doPasso + this.puloAgora + h * (1 - Math.cos(dobra));

    // ------------------------------------------------------------ os braços
    /**
     * O balanço da caminhada (oposto às pernas; correndo, bombeando mais e um
     * tico para a frente), os três jeitos do arremesso, o ACENO (a direita bem
     * no alto, abanando) e a COMEMORAÇÃO (os dois punhos para cima, sacudindo).
     * Abrir para fora é `lado · ângulo` em `rotation.z`; segurando a bola, as
     * patas FECHAM um tico (`-lado · 0,1`) e apertam a bola dos lados.
     */
    for (const [i, braco] of this.bracos.entries()) {
      const lado = i === 0 ? -1 : 1;
      let z = lado * 0.16;
      let x = -passo * (0.5 + corre * 0.5) * lado - corre * 0.3;
      for (const [peso, mundo] of [[noChao, -0.25], [noPeito, -1.15]] as const) {
        if (peso <= 0) continue;
        z += (-lado * 0.1 - z) * peso;
        x += (mundo - dobra - x) * peso;
      }
      /*
       * NO ALTO, O ARREMESSO É DE UMA MÃO: o braço do chibi é curto e a cabeça
       * é grande — com os dois braços para cima a pata para na altura da
       * testa, e a bola entraria na cara. Então a direita sobe PELO LADO da
       * cabeça (aberta 2,5 e um tico para a frente: com o braço para cima, é
       * `rotation.x` POSITIVO que leva a pata para a frente) com a bola em cima
       * da pata, e a esquerda vem guiando na frente.
       */
      if (noAlto > 0) {
        const [zAlto, xAlto] = lado > 0 ? [2.5, 0.4] : [-lado * 0.15, -1.7];
        z += (zAlto - z) * noAlto;
        x += (xAlto - dobra - x) * noAlto;
      }
      /*
       * O TOCA AQUI: a pata do lado do Bebito (a `+X`) sobe aberta ao lado da
       * cabeça, um tico para a frente, a palma virada para a janela; e no
       * tapa ela ABRE até a mão de quem vai de carona (a mão da janela fica
       * mais alta que ele: descendo muito, a pata passava por baixo dela).
       */
      const toca = estrada && lado > 0 ? estrada.tocaAqui : 0;
      if (toca > 0) {
        const estica = estrada!.estica;
        z += (2.35 - 0.4 * estica - z) * toca;
        x += (-0.25 - 0.15 * estica - x) * toca;
      }
      /*
       * O DRIBLE: a direita baixa na frente, um tico aberta, e EMPURRA a bola — desce com ela e volta a tempo de
       * recebê-la (a bola é da cena, que a põe embaixo desta pata: `bolaDoDrible`); a esquerda protege, aberta na
       * frente do corpo. A MARCAÇÃO: os dois braços abertos e altos, fechando o caminho.
       */
      if (drible > 0) {
        if (lado > 0) {
          const empurra = 1 - Math.abs(Math.cos(this.faseDoDrible));
          z += (0.34 - z) * drible;
          x += (-0.62 + 0.3 * empurra - dobra - x) * drible;
        } else {
          z += (-0.5 - z) * drible;
          x += (-0.75 - dobra - x) * drible;
        }
      }
      if (marca > 0) {
        z += (lado * 1.2 - z) * marca;
        x += (-0.45 - dobra - x) * marca;
      }
      if (lado > 0 && aceno > 0) {
        const alto = lado * (Math.PI - 0.45) + Math.sin(t * 13) * 0.3;
        z += (alto - z) * aceno;
        x *= 1 - aceno;
      }
      if (festa > 0) {
        const alto = lado * (2.65 + Math.sin(t * 16 + i) * 0.12);
        z += (alto - z) * festa;
        x += (-0.2 - x) * festa;
      }
      braco.rotation.z += (z - braco.rotation.z) * Math.min(1, dt * 12);
      braco.rotation.x += (x - braco.rotation.x) * Math.min(1, dt * 12);
    }
    // a mão da bola: o meio das duas patas, onde elas estão DE FATO neste quadro
    const [esq, dir] = this.bracos;
    esq.updateMatrix();
    dir.updateMatrix();
    this.pata.set(0, -0.205, 0).applyMatrix4(esq.matrix);
    this.outraPata.set(0, -0.205, 0).applyMatrix4(dir.matrix);
    this.maoDaBola.position.addVectors(this.pata, this.outraPata).multiplyScalar(0.5);
    // no alto, a bola vai para cima da pata direita, do lado da cabeça
    if (noAlto > 0) {
      this.outraPata.y += 0.085;
      this.outraPata.z += 0.02;
      this.maoDaBola.position.lerp(this.outraPata, noAlto);
    }

    // -------------------------------------------------------------- a cabeça
    // inclinada de leve, simpática; no aceno, inclina mais para o lado de quem
    // chega; correndo, olha para a frente; arremessando, olha para a cesta
    this.cabeca.rotation.z = Math.sin(t * 1.3) * 0.04 + aceno * 0.12 - festa * 0.05 * Math.sin(t * 8);
    this.cabeca.rotation.x = Math.sin(t * 0.9) * 0.02 - festa * 0.08 - corre * 0.2 - noAlto * 0.3;

    // ---------------------------------------------------------------- o rabo
    // abana sempre (é uma raposa feliz), mais rápido andando, no carinho e na festa
    const animo = Math.min(1, (andando ? 0.5 : 0) + corre + carinho + festa + aceno * 0.6);
    // (o rabo de quem se acha abana menos: a ficha diz quanto)
    const vel = (3.2 + animo * 6) * (0.55 + 0.45 * this.ficha.rabo.abana);
    const amp = (0.14 + animo * 0.2) * this.ficha.rabo.abana;
    for (const [i, gomo] of this.gomosDoRabo.entries()) {
      gomo.rotation.z = Math.sin(t * vel - i * 0.7) * amp * (0.5 + i * 0.25);
    }

    // ------------------------------------------- as pontas da bandana balançam
    for (const [i, ponta] of this.pontasDaBandana.entries()) {
      const lado = i === 0 ? -1 : 1;
      ponta.rotation.x = 0.55 + Math.sin(t * 2.6 + i) * 0.08 + (andando ? Math.abs(Math.sin(this.passada)) * (0.25 + corre * 0.25) : 0) + festa * 0.3;
      ponta.rotation.z = -lado * 0.35 + Math.sin(t * 2.1 + i * 2) * 0.06;
    }

    // ------------------------------------------- as orelhas: uma mexidinha
    this.proximaOrelhada -= dt;
    if (this.proximaOrelhada <= 0) {
      this.orelhada = 0;
      this.proximaOrelhada = 3 + this.sorte() * 5;
    }
    let mexe = 0;
    if (this.orelhada >= 0) {
      this.orelhada += dt;
      mexe = Math.sin(Math.min(1, this.orelhada / 0.35) * Math.PI) * 0.25;
      if (this.orelhada > 0.35) this.orelhada = -1;
    }
    for (const [i, orelha] of this.orelhas.entries()) {
      const lado = i === 0 ? -1 : 1;
      // no carinho e na festa, elas abrem um tico; a mexidinha é só na direita
      orelha.rotation.z = -lado * (this.ficha.orelha.abre + (carinho + festa) * 0.12) - (lado > 0 ? mexe : 0);
    }

    // ------------------------------------------------------------- a piscada
    this.proximaPiscada -= dt;
    let abertura = 1;
    if (this.proximaPiscada < 0.14) abertura = Math.max(0.08, Math.abs(this.proximaPiscada - 0.07) / 0.07);
    if (this.proximaPiscada <= 0) this.proximaPiscada = 2.5 + this.sorte() * 3;
    // contente (carinho, festa), ele sorri de olho apertadinho
    abertura = Math.min(abertura, 1 - (carinho * 0.55 + festa * 0.4));
    for (const olho of this.olhos) olho.scale.y = abertura;

    if (this.noCurling) this.posarNoCurling(dt);
  }

  /** o deslize da largada e a varrida, misturados por cima da pose que já foi escrita (ver `noCurling`) */
  private posarNoCurling(dt: number): void {
    const c = this.noCurling!;
    const lanca = Math.max(0, Math.min(1, c.lanca));
    const varre = Math.max(0, Math.min(1, c.varre)) * (1 - lanca);
    const forca = Math.max(0, Math.min(1, c.forca));
    this.faseDaVarrida += dt * (7 + 9 * forca);
    const f = this.faseDaVarrida;
    // o tronco e o abre-pernas (os ângulos das pernas são do MUNDO: a perna desconta a dobra do tronco)
    const dobra = 0.62 * lanca + 0.5 * varre + this.corpo.rotation.x * (1 - lanca - varre);
    const passo = Math.sin(f * 0.5) * 0.22 * varre;
    const pernas: Array<[number, number]> = [
      // [no deslize, na varrida] — a esquerda (0) na frente, a direita (1) atrás
      [-0.95, -0.28 + passo],
      [1.05, 0.28 - passo],
    ];
    let abre = 0;
    for (const [i, perna] of this.pernas.entries()) {
      const mundo = pernas[i][0] * lanca + pernas[i][1] * varre + (perna.rotation.x + this.corpo.rotation.x) * (1 - lanca - varre);
      perna.rotation.x = mundo - dobra;
      abre = Math.max(abre, Math.abs(mundo));
    }
    const h = this.ficha.escala * QUADRIL;
    this.corpo.rotation.x = dobra;
    this.corpo.position.z = -h * Math.sin(dobra);
    this.corpo.position.y = h * (1 - Math.cos(dobra)) - h * (1 - Math.cos(abre)) + Math.abs(Math.sin(f)) * 0.012 * varre;
    // os braços
    const [esq, dir] = this.bracos;
    const vai = Math.sin(f) * (0.18 + 0.12 * forca);
    const alvoDir = { x: (-1.05 * lanca + (-0.78 + vai) * varre) - dobra * (lanca + varre), z: 0.12 * lanca - 0.22 * varre };
    const alvoEsq = { x: (-0.35 * lanca + (-1.12 + vai) * varre) - dobra * (lanca + varre), z: -1.25 * lanca + 0.22 * varre };
    const peso = lanca + varre;
    for (const [braco, alvo] of [[dir, alvoDir], [esq, alvoEsq]] as const) {
      braco.rotation.x += (alvo.x - braco.rotation.x) * peso;
      braco.rotation.z += (alvo.z - braco.rotation.z) * peso;
    }
    // a mão da vassoura (ou da pedra): refeita com os braços desta pose
    esq.updateMatrix();
    dir.updateMatrix();
    this.pata.set(0, -0.205, 0).applyMatrix4(esq.matrix);
    this.outraPata.set(0, -0.205, 0).applyMatrix4(dir.matrix);
    if (lanca > 0.5) this.maoDaBola.position.copy(this.outraPata);
    else this.maoDaBola.position.addVectors(this.pata, this.outraPata).multiplyScalar(0.5);
    // a cabeça olha para a frente, para a pedra (e não para o gelo debaixo do focinho)
    this.cabeca.rotation.x += (-0.45 * lanca - 0.3 * varre) * 1;
  }
}
