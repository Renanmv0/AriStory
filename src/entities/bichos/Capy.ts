import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { Bicho, type AreaDoBicho, type PoseDoBicho } from './Bicho';
import type { VozDaFala } from '../../core/types';
import { camisaDoCapy, laranjaComFolha } from '../../world/aeroporto/coisasDoCapy';

/** o que ele veste: o uniforme (no serviço), a camisa de laranjinhas (de férias, `eventos/aeroporto/feriasDoCapy/`) ou nada (na água) */
export type TrajeDoCapy = 'uniforme' | 'ferias' | 'banho';

/** as poses da queda de moto na ceia de Natal */
export type AcrobaciaDoCapy = 'voando' | 'enterrado' | 'sacudindo' | 'tudoBem';

/** caixa de quina redonda (o mesmo `quina` do kit, sem puxar o kit da fachada) */
const quinaRedonda = (l: number, a: number, p: number, r: number): THREE.BufferGeometry =>
  new RoundedBoxGeometry(l, a, p, 1, Math.min(r, l / 2 - 0.001, a / 2 - 0.001, p / 2 - 0.001));
/** junta pedacos de geometria de tipos diferentes (com e sem indice) numa so */
const juntar = (geos: THREE.BufferGeometry[]): THREE.BufferGeometry =>
  mergeGeometries(geos.map((g) => (g.index ? g.toNonIndexed() : g)))!;

/**
 * O CAPY, a capivara salva-vidas da piscina do clube. O nome e do Renan.
 *
 * Ele e o segundo funcionario do clube com POSTO, depois da Gina da portaria, e
 * o mecanismo e o mesmo: a cena passa uma area menor que os 70 cm de distancia
 * minima que o `novoDestino` exige, as doze tentativas falham e ele fica onde
 * esta — respirando, olhando a agua e apitando de vez em quando. Nenhuma linha
 * de cerebro precisou mudar para ele nao sair da cadeira.
 *
 * ELE MORA EM CIMA DA CADEIRA, e isso e a cena quem resolve, nao ele: o `y` do
 * grupo nunca e tocado pelo cerebro (so `x` e `z` mudam), entao a cena levanta
 * ele ate o estrado uma vez e pronto. Foi de graca, e e o mesmo motivo pelo
 * qual a Gina cabe dentro da guarita.
 *
 * CAPIVARA NAO TEM MANCHA NEM RABO, e e isso que a torna dificil: tirando o
 * focinho, ela e um bloco marrom. O que faz o bicho ser lido sao tres coisas,
 * e todas sao proporcao, nao enfeite:
 *
 * 1. o FOCINHO E QUADRADO e avanca reto, sem afinar — focinho pontudo vira
 *    porquinho-da-india, focinho redondo vira urso;
 * 2. os OLHOS E AS ORELHAS FICAM NO ALTO DA CABECA, quase na linha de cima:
 *    e o corpo de bicho que passa o dia com o resto submerso;
 * 3. as PERNAS SAO CURTAS e o corpo quase encosta no chao. Perna longa demais
 *    ja deixou ele com cara de bezerro.
 *
 * O uniforme (a regata, o apito e o oculos) e o que transforma capivara em
 * FUNCIONARIO. Sem ele o Capy seria um bicho que subiu numa cadeira.
 */
export class Capy extends Bicho {
  override get membroDeEntrega(): THREE.Object3D | null { return this.patas[0] ?? null; }

  /** a voz dele na caixa de fala: o nome e a cor da etiqueta (`vozes.ts`) */
  static readonly voz: VozDaFala = { nome: 'Capy', cor: P.falaCapy };

  private readonly corpo = new THREE.Group();
  private readonly cabeca = new THREE.Group();
  private readonly orelhas: THREE.Group[] = [];
  private readonly olhos: THREE.Mesh[] = [];
  private readonly patas: THREE.Group[] = [];
  private readonly oculos = new THREE.Group();
  pilotando = false;
  olharNaMoto = 0;
  /**
   * O JEITO DE PILOTAR NO DRIFT (o prelúdio da chegada na ceia, `eventos/natal/preludioDaChegada.ts`): o corpo
   * inclinado para dentro (`inclina`, somado ao da moto), a cabeça olhando para dentro da curva (`olha`), o pé de
   * trás do lado de dentro esticado para a neve (`pe`: o sinal é o lado, `+X` ou `−X`) e a pata da frente no alto
   * (`aceno`). Tudo zero é a pose de sempre (a estrada e o clube não mexem nisto).
   */
  estiloNaMoto = { inclina: 0, olha: 0, pe: 0, aceno: 0 };
  /** Peso da pose de examinar o laço na borda da piscina. */
  conferindoLaco = 0;
  /** de capacete (a moto): as orelhinhas ficam dentro dele */
  comCapacete = false;
  /**
   * A POSE DIRIGIDA PELA CENA (a chegada de moto na ceia de Natal): o tempo `t`
   * é o da cena, e não o do bicho, para a cena poder parar e pular para qualquer
   * instante (o teste fotografa cada um). Fora dela, `null`.
   */
  acrobacia: { nome: AcrobaciaDoCapy; t: number } | null = null;
  /** onde cada pata nasceu (a pose da moto muda o ombro de lugar) */
  private readonly ombros: THREE.Vector3[] = [];
  /** 0 a 1: de férias na água quente, de olho fechado e óculos na testa */
  relaxando = 0;
  /** a dupla está falando com ele (a conversa de perto do aeroporto) */
  conversando = false;
  private readonly uniforme: THREE.Object3D[] = [];
  private deFerias: { camisa: THREE.Group; mangas: readonly THREE.Group[]; laranja: THREE.Group } | null = null;
  /** a laranja que ele equilibra na cabeça (só de férias; a cena da mala a esconde até ela cair ali) */
  get laranja(): THREE.Group | null { return this.deFerias?.laranja ?? null; }
  /** troca de roupa: as peças das férias só são montadas na primeira vez que alguém as pede (o Capy de sempre não muda) */
  vestir(traje: TrajeDoCapy): void {
    if (traje !== 'uniforme' && !this.deFerias) {
      const { corpo, mangas } = camisaDoCapy(), laranja = laranjaComFolha(); this.corpo.add(corpo); mangas.forEach((m, i) => this.patas[i].add(m)); laranja.name = 'laranja-do-capy'; laranja.position.set(0, 0.166, -0.005); laranja.rotation.y = 0.6; this.cabeca.add(laranja);
      for (const o of [corpo, ...mangas, laranja]) o.traverse((m) => { if (m instanceof THREE.Mesh) { m.castShadow = true; m.receiveShadow = true; } });
      this.deFerias = { camisa: corpo, mangas, laranja };
    }
    for (const o of this.uniforme) o.visible = traje === 'uniforme';
    if (this.deFerias) { this.deFerias.camisa.visible = traje === 'ferias'; for (const m of this.deFerias.mangas) m.visible = traje === 'ferias'; this.deFerias.laranja.visible = traje !== 'uniforme'; }
  }
  get apoioDoCapacete(): THREE.Group { return this.cabeca; }

  constructor(area: AreaDoBicho) {
    super(area, {
      // devagar: e capivara, e ele esta trabalhando sentado
      velocidade: 0.45,
      descansoMin: 2.2,
      descansoMax: 5.0,
      // no posto ele passa o tempo sentado, olhando a agua
      chanceDeSentar: 0.75,
      somCadaMin: 16,
      somCadaMax: 30,
      duracaoDoCarinho: 4.0,
      semente: 20260905,
    });
    this.montar();
    this.prontoParaAparecer('capy');
  }

  // ----------------------------------------------------------------- corpo

  private montar(): void {
    const pelo = toon(P.capivaraPelo);
    const escuro = toon(P.capivaraEscuro);
    const vermelho = toon(P.salvaVidasVermelho);

    /**
     * O tronco e um ELIPSOIDE, e nao uma capsula girada: capsula deitada poe o
     * comprimento no eixo X, e a cabeca mora no Z. Capivara e um barril — mais
     * larga e mais alta, proporcionalmente, que gato ou cachorro.
     */
    const tronco = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), pelo);
    tronco.scale.set(0.17, 0.155, 0.255);
    tronco.position.y = 0.27;
    this.corpo.add(tronco);
    // a garupa alta: capivara sobe da nuca para o traseiro, e e essa linha que
    // separa ela de um porquinho
    const garupa = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), pelo);
    garupa.scale.set(0.155, 0.135, 0.13);
    garupa.position.set(0, 0.31, -0.13);
    this.corpo.add(garupa);

    // ---------------------------------------------------------------- patas
    /**
     * PERNA CURTA, e cada uma num grupo com pivo no ombro: o passo e rotacao em
     * volta do ombro, nao malha deslizando pelo chao.
     */
    for (const [x, z] of [
      [-0.105, 0.145], [0.105, 0.145], [-0.105, -0.155], [0.105, -0.155],
    ] as const) {
      const perna = new THREE.Group();
      perna.position.set(x, 0.185, z);
      const osso = new THREE.Mesh(new THREE.CapsuleGeometry(0.042, 0.075, 4, 6), pelo);
      osso.position.y = -0.075;
      perna.add(osso);
      const pata = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.045, 0.1), escuro);
      pata.position.set(0, -0.16, 0.008);
      perna.add(pata);
      this.corpo.add(perna);
      this.patas.push(perna);
      this.ombros.push(perna.position.clone());
    }

    // --------------------------------------------------------------- cabeca
    // CABECA GRANDE, mesma regua chibi do resto do jogo. Ela nasceu com 0,115
    // de raio contra 0,17 de tronco e o bicho lia como bloco marrom com uma
    // bolinha na frente: no tamanho que ele ocupa na tela, e a cabeca que diz
    // que especie e aquilo.
    // etiqueta: e por ela que o teste acha a cabeca para medir a varredura,
    // em vez de adivinhar qual grupo e qual (a Gina faz igual)
    this.cabeca.name = 'cabeca-do-capy';
    this.cabeca.position.set(0, 0.4, 0.235);
    const cranio = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), pelo);
    cranio.scale.set(0.145, 0.128, 0.15);
    this.cabeca.add(cranio);

    /**
     * O FOCINHO QUADRADO, e ele e a assinatura da capivara: uma caixa que sai
     * reta da cabeca, sem afinar e sem arredondar. Focinho em cone vira
     * roedor pequeno; em esfera, vira urso.
     */
    // as quinas vao arredondadas (pedido do Renan), mas pouco: com raio grande
    // o focinho vira bola e a capivara vira urso. O que le e a caixa reta.
    const focinho = new THREE.Mesh(quinaRedonda(0.125, 0.09, 0.115, 0.018), pelo);
    focinho.position.set(0, -0.032, 0.145);
    this.cabeca.add(focinho);
    // o nariz e um bloco so (o Renan preferiu assim, e nao duas narinas separadas), com as
    // quinas arredondadas bem de leve
    const narina = new THREE.Mesh(quinaRedonda(0.07, 0.028, 0.026, 0.006), toon(P.capivaraFocinho));
    narina.position.set(0, 0.002, 0.2);
    this.cabeca.add(narina);

    /**
     * A BOCA EM "Y" de capivara de desenho (escolha do Renan): um risquinho
     * desce do nariz pela frente do focinho e abre em dois bracinhos curvos
     * (o beico claro saiu: com a boca desenhada, ele lia como placa colada). Tudo traço fino da cor da
     * narina, juntado numa malha so.
     */
    const riscos: THREE.BufferGeometry[] = [];
    const risco = (x0: number, y0: number, x1: number, y1: number, z: number): void => {
      const dx = x1 - x0, dy = y1 - y0;
      const geo = new THREE.BoxGeometry(0.0075, Math.hypot(dx, dy) + 0.0065, 0.004);
      geo.rotateZ(Math.atan2(-dx, dy));
      geo.translate((x0 + x1) / 2, (y0 + y1) / 2, z);
      riscos.push(geo);
    };
    risco(0, -0.013, 0, -0.038, 0.2045);                 // o cabinho, embaixo do nariz
    for (const lado of [-1, 1] as const) {
      risco(0, -0.038, lado * 0.012, -0.049, 0.2045);    // o bracinho desce...
      risco(lado * 0.012, -0.049, lado * 0.025, -0.053, 0.2045); // ...e curva para fora
    }
    const boca = new THREE.Mesh(juntar(riscos), toon(P.capivaraFocinho));
    boca.name = 'boca-do-capy';
    this.cabeca.add(boca);

    for (const lado of [-1, 1] as const) {
      // OLHO NO ALTO: capivara enxerga com o resto do corpo dentro d'agua
      const olho = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), toon(0x2b2a33));
      olho.position.set(lado * 0.072, 0.062, 0.1);
      this.cabeca.add(olho);
      this.olhos.push(olho);

      /**
       * ORELHINHA REDONDA E PEQUENA, tambem no alto. Pegadinha de sinal, a
       * mesma do resto do projeto: a da esquerda nasce em `x` negativo, entao
       * `rotation.z` NEGATIVO nela e que abre para fora — por isso o angulo vai
       * multiplicado por `lado`.
       */
      const orelha = new THREE.Group();
      orelha.position.set(lado * 0.108, 0.1, -0.02);
      orelha.rotation.z = lado * 0.3;
      const concha = new THREE.Mesh(new THREE.SphereGeometry(0.036, 8, 6), escuro);
      concha.scale.set(0.6, 1, 1);
      orelha.add(concha);
      this.cabeca.add(orelha);
      this.orelhas.push(orelha);
    }

    /**
     * O OCULOS ESCURO, num grupo proprio para poder SUMIR no carinho: ele tira
     * o oculos quando alguem chega perto, e e o unico jeito de os olhos dele
     * aparecerem. Bicho de oculos escuro nao consegue fazer cara de contente.
     */
    this.oculos.name = 'oculos-do-capy';
    this.montarOculos();
    this.cabeca.add(this.oculos);
    this.corpo.add(this.cabeca);

    // ------------------------------------------------------------- uniforme
    /**
     * A REGATA TEM QUE APARECER DE CIMA, e a primeira versao nao aparecia.
     *
     * Ela era mais BAIXA que o tronco (0,115 contra 0,155 de meia-altura),
     * entao sobrava so uma tira vermelha nas laterais — e a camera isometrica
     * olha o lombo do bicho, nao o flanco. Da vista de jogo o salva-vidas era
     * uma capivara marrom sem uniforme nenhum, e o uniforme e o que transforma
     * bicho em funcionaria.
     *
     * Agora ela e mais alta e mais larga que o tronco e mais curta no `z`: veste
     * o meio do lombo e deixa a garupa e o pescoco de fora, que e o desenho de
     * uma regata vista de cima.
     */
    const regata = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), vermelho);
    regata.scale.set(0.178, 0.163, 0.155);
    regata.position.set(0, 0.272, 0.025);
    this.corpo.add(regata);

    // A CRUZ BRANCA VAI DEITADA NO LOMBO, e nao em pe nas costas: em pe ela
    // ficava perpendicular a vista e sumia. Deitada, ela e a unica coisa que se
    // le a distancia de jogo.
    const barra = new THREE.Mesh(new THREE.BoxGeometry(0.032, 0.02, 0.13), toon(P.salvaVidasBranco));
    barra.position.set(0, 0.432, 0.02);
    this.corpo.add(barra);
    const traves = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.02, 0.032), toon(P.salvaVidasBranco));
    traves.position.set(0, 0.432, 0.02);
    this.corpo.add(traves);

    // o apito no cordao, no peito
    const cordao = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.009, 6, 14), toon(P.salvaVidasBranco));
    cordao.position.set(0, 0.375, 0.13);
    cordao.rotation.x = 1.35;
    this.corpo.add(cordao);
    const apito = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.034, 0.03), toon(P.churrascoInox));
    apito.position.set(0, 0.318, 0.185);
    this.corpo.add(apito);
    this.uniforme.push(regata, barra, traves, cordao, apito);

    this.group.add(this.corpo);
  }

  /**
   * O OCULOS ESCURO ESPORTIVO (pedido do Renan: "aqueles compridos, que
   * continuam retos"): UMA lente so, que da a volta na cara como uma faixa — um
   * pedaco de cilindro em elipse em volta do cranio, reto em cima e embaixo —
   * e as hastes seguem RETAS dali ate a orelha. Por cima, a armacao branca de
   * salva-vidas (um filete na beira de cima) e um reflexo espelhado azulado
   * na metade de cima da lente, que e o que faz ela ler como lente de sol e
   * nao como faixa preta.
   */
  private montarOculos(): void {
    const Y = 0.066, AX = 0.142, AZ = 0.15, TETA = 1.12, ALTURA = 0.04;
    // a lente: theta 0 do cilindro e a frente (+Z)
    const lente = new THREE.Mesh(
      new THREE.CylinderGeometry(1, 1, ALTURA, 32, 1, true, -TETA, 2 * TETA),
      toon(P.oculosEsportivoLente, { doubleSide: true }),
    );
    lente.scale.set(AX, 1, AZ);
    lente.position.y = Y;
    this.oculos.add(lente);
    // o reflexo espelhado: uma faixa mais estreita, um fio por fora da lente
    const reflexo = new THREE.Mesh(
      new THREE.CylinderGeometry(1, 1, ALTURA * 0.3, 32, 1, true, -TETA * 0.9, 2 * TETA * 0.9),
      toon(P.oculosEsportivoReflexo),
    );
    reflexo.scale.set(AX + 0.0025, 1, AZ + 0.0025);
    reflexo.position.y = Y + ALTURA * 0.27;
    this.oculos.add(reflexo);

    // a armacao: o filete de cima, a ponte no meio e as hastes retas
    const armacao: THREE.BufferGeometry[] = [];
    // dois brilhos riscados na lente da esquerda, deitados na curva dela (do
    // mesmo branco da armacao, entao vao na mesma malha)
    for (const [teta, dy, largura] of [[-0.5, -0.004, 0.026], [-0.36, -0.002, 0.012]] as const) {
      armacao.push(quinaRedonda(largura, 0.006, 0.003, 0.0015).rotateZ(0.55).rotateY(teta)
        .translate((AX + 0.004) * Math.sin(teta), Y + dy, (AZ + 0.004) * Math.cos(teta)));
    }
    const filete = new THREE.CylinderGeometry(1, 1, 0.009, 32, 1, true, -TETA - 0.02, 2 * TETA + 0.04);
    filete.scale(AX + 0.004, 1, AZ + 0.004);
    filete.translate(0, Y + ALTURA / 2, 0);
    armacao.push(filete);
    const ponta = { x: AX * Math.sin(TETA), z: AZ * Math.cos(TETA) };
    for (const lado of [-1, 1] as const) {
      // a dobradica na ponta da lente e a haste seguindo reta para tras
      armacao.push(quinaRedonda(0.014, ALTURA * 0.9, 0.022, 0.005).translate(lado * (ponta.x + 0.002), Y, ponta.z - 0.004));
      const comprimento = 0.11;
      armacao.push(quinaRedonda(0.011, 0.014, comprimento, 0.004)
        .translate(lado * (ponta.x + 0.002), Y + 0.006, ponta.z - 0.012 - comprimento / 2));
    }
    const armado = new THREE.Mesh(juntar(armacao), toon(P.salvaVidasBranco));
    this.oculos.add(armado);
  }

  // ------------------------------------------------------------------ pose

  /**
   * Ele e um bicho de POSTO: passa quase todo o tempo sentado, e o que tem que
   * estar vivo e a VARREDURA — a cabeca indo de um lado ao outro da piscina,
   * devagar. Bicho de guarda parado de cabeca fixa lê como estatua.
   */
  protected animar(dt: number, { andando, sentado, carinho, fase }: PoseDoBicho): void {
    if (this.pilotando) {
      const e = this.estiloNaMoto;
      this.corpo.position.y = Math.sin(fase * 1.5) * .003;
      this.corpo.rotation.set(-.48, e.olha * .22, e.inclina);
      // a cabeça olha para dentro da curva e fica mais de nível que o corpo (o piloto olha o horizonte)
      this.cabeca.rotation.set(0, this.olharNaMoto + e.olha, -e.inclina * .6);
      for (let i = 0; i < 4; i++) {
        const frente = i < 2, lado = i % 2 ? 1 : -1;
        this.patas[i].position.set(lado * (frente ? .13 : .18), frente ? .21 : .185, frente ? .23 : -.155);
        this.patas[i].rotation.set(frente ? -1.65 : -1.1, 0, 0);
      }
      if (e.pe) {
        // o pé de dentro na neve: a perna desce para a frente e abre para fora (lado · a abre: CLAUDE.md)
        const lado = e.pe > 0 ? 1 : -1, a = Math.abs(e.pe);
        this.patas[e.pe > 0 ? 3 : 2].rotation.set(THREE.MathUtils.lerp(-1.1, .25, a), 0, lado * .95 * a);
      }
      if (e.aceno) {
        // a pata da frente da direita (`+X`) no alto, balançando: "tá vendo isso?"
        const a = e.aceno;
        this.patas[1].rotation.set(THREE.MathUtils.lerp(-1.65, -2.95, a) + Math.sin(fase * 9) * .16 * a, 0, .5 * a);
      }
      for (const orelha of this.orelhas) orelha.visible = false;
      return;
    }
    // desceu da moto: os ombros voltam para o lugar, e as orelhas saem de dentro do capacete
    for (let i = 0; i < 4; i++) this.patas[i].position.copy(this.ombros[i]);
    for (const orelha of this.orelhas) orelha.visible = !this.comCapacete;
    this.oculos.rotation.z = 0; this.oculos.position.set(0, 0, 0);
    if (this.acrobacia) {
      this.posarAcrobacia(this.acrobacia.nome, this.acrobacia.t);
      return;
    }
    if (andando) {
      const t = fase * 8;
      const passo = Math.sin(t) * 0.42;
      this.patas[0].rotation.x = passo;
      this.patas[3].rotation.x = passo;
      this.patas[1].rotation.x = -passo;
      this.patas[2].rotation.x = -passo;
      this.corpo.position.y = Math.abs(Math.sin(t)) * 0.016;
      this.corpo.rotation.x = 0;
      this.corpo.rotation.z = Math.sin(t) * 0.028;
    } else {
      for (const perna of this.patas) {
        perna.rotation.x += (0 - perna.rotation.x) * Math.min(1, dt * 8);
      }
      this.corpo.rotation.z *= 1 - Math.min(1, dt * 8);
      /**
       * Sentado, o peito SOBE e o traseiro desce. Rotacao em X positiva leva a
       * frente para BAIXO, entao sentar e angulo NEGATIVO — com o sinal trocado
       * ele faz reverencia em vez de sentar.
       */
      const alvoX = sentado ? -0.26 : 0;
      this.corpo.rotation.x += (alvoX - this.corpo.rotation.x) * Math.min(1, dt * 5);
      for (const i of [2, 3]) {
        const alvo = sentado ? 0.7 : 0;
        this.patas[i].rotation.x += (alvo - this.patas[i].rotation.x) * Math.min(1, dt * 5);
      }
      const respira = Math.sin(fase * 1.5) * 0.008;
      const alvoY = (sentado ? -0.024 : 0) + respira;
      this.corpo.position.y += (alvoY - this.corpo.position.y) * Math.min(1, dt * 5);
    }

    /**
     * A VARREDURA DA PISCINA: a cabeca vai de um lado ao outro num seno LENTO
     * (0,45), com uma parada no meio de cada ponta. Rapido demais vira bicho
     * nervoso; parado, vira estatua. No carinho ele para de varrer e olha para
     * quem chegou.
     */
    const varre = Math.sin(fase * 0.45) * 0.62;
    this.cabeca.rotation.y += (varre * (1 - carinho) - this.cabeca.rotation.y) * Math.min(1, dt * 3);
    this.cabeca.rotation.x = -carinho * 0.2 + Math.sin(fase * 1.7) * 0.02;

    if (this.conferindoLaco > 0) {
      const peso = this.conferindoLaco;
      this.cabeca.rotation.y = THREE.MathUtils.lerp(this.cabeca.rotation.y, -.26, peso);
      this.cabeca.rotation.x = THREE.MathUtils.lerp(this.cabeca.rotation.x, .31, peso);
      this.patas[0].rotation.x = -1.21 * peso;
    }

    // orelhinha girando, e abrindo mais no carinho
    for (let i = 0; i < this.orelhas.length; i++) {
      const lado = i === 0 ? -1 : 1;
      const tique = Math.sin(fase * 2.1 + i * 1.9);
      this.orelhas[i].rotation.z = lado * (0.3 + carinho * 0.16) + tique * 0.06 * lado;
    }

    // NO CARINHO ELE TIRA O OCULOS. É o unico jeito de os olhos aparecerem, e
    // e o que faz o funcionario virar bicho por um instante.
    this.oculos.visible = carinho < 0.25;
    const abertura = 1 - carinho * 0.75;
    for (const olho of this.olhos) olho.scale.y = Math.max(0.15, abertura);

    // DE MOLHO: os óculos na testa, o olho fechado e a cabeça um tico para trás, balançando bem devagar
    if (this.relaxando > 0) {
      const k = this.relaxando;
      this.oculos.visible = true; this.oculos.position.set(0, 0.05 * k, 0);
      for (const olho of this.olhos) olho.scale.y = THREE.MathUtils.lerp(olho.scale.y, 0.13, k);
      this.cabeca.rotation.y = THREE.MathUtils.lerp(this.cabeca.rotation.y, Math.sin(fase * 0.35) * 0.1, k);
      this.cabeca.rotation.x = THREE.MathUtils.lerp(this.cabeca.rotation.x, -0.1 + Math.sin(fase * 0.8) * 0.018, k);
    }
  }

  /**
   * As poses da queda (a chegada de moto na ceia, `eventos/natal/chegadaDoCapy.ts`).
   * A cena gira e leva o grupo inteiro (o voo, a cambalhota, o mergulho de cabeça);
   * aqui é só o corpo de dentro: as pernas, a cabeça e a cara de cada momento.
   * A perna da esquerda nasce em `x` negativo: `rotation.z = lado * a` ABRE para fora.
   */
  private posarAcrobacia(nome: AcrobaciaDoCapy, t: number): void {
    const [fe, fd, te, td] = this.patas;
    for (const p of this.patas) p.rotation.set(0, 0, 0);
    this.corpo.position.set(0, 0, 0);
    this.corpo.rotation.set(0, 0, 0);
    this.cabeca.rotation.set(0, 0, 0);
    let olho = 1;
    if (nome === 'voando') {
      // as quatro patas abertas e remando no ar, a cabeça olhando para todo lado
      const rema = Math.sin(t * 22);
      fe.rotation.set(-1.2 + rema * .5, 0, -.7); fd.rotation.set(-1.2 - rema * .5, 0, .7);
      te.rotation.set(.9 - rema * .45, 0, -.6); td.rotation.set(.9 + rema * .45, 0, .6);
      this.corpo.rotation.x = -.15;
      this.cabeca.rotation.set(-.25 + Math.sin(t * 9) * .12, Math.sin(t * 7) * .35, 0);
      olho = 1.35;
      for (let i = 0; i < 2; i++) this.orelhas[i].rotation.z = (i ? 1 : -1) * (.3 + .5 + Math.sin(t * 30) * .2);
    } else if (nome === 'enterrado') {
      // de cabeça na neve: só as pernas de trás para fora, pedalando, e o traseiro rebolando
      const pedala = Math.sin(t * 13);
      te.rotation.set(.4 + pedala * .9, 0, -.25); td.rotation.set(.4 - pedala * .9, 0, .25);
      fe.rotation.x = -.6; fd.rotation.x = -.6;
      this.corpo.rotation.z = Math.sin(t * 7.5) * .16;
      olho = .15;
    } else if (nome === 'sacudindo') {
      // a sacudida de bicho molhado: o corpo vai e volta, a cabeça mais, as orelhas batendo
      const k = Math.min(1, t / .15) * Math.max(0, Math.min(1, (1.25 - t) / .3));
      const vai = Math.sin(t * 34);
      this.corpo.rotation.z = vai * .3 * k;
      this.cabeca.rotation.z = -vai * .55 * k;
      this.corpo.position.y = Math.abs(vai) * .012 * k;
      for (const p of this.patas) p.rotation.z = -vai * .2 * k;
      for (let i = 0; i < 2; i++) this.orelhas[i].rotation.z = (i ? 1 : -1) * (.3 + vai * .6 * k);
      olho = .15 + (1 - k) * .85;
    } else {
      // tudo bem: sentado de peito estufado, a pata da direita lá no alto, a cabeça de lado
      const sobe = Math.min(1, t / .35), mola = 1 + Math.sin(Math.min(1, t / .5) * Math.PI) * .12;
      this.corpo.rotation.x = -.16 * sobe;
      this.corpo.position.y = -.016 * sobe;
      te.rotation.x = .5 * sobe; td.rotation.x = .5 * sobe;
      fd.rotation.set(-2.3 * sobe * mola + Math.sin(t * 6) * .12 * sobe, 0, .6 * sobe);
      // a cabeça de lado e um tico para baixo: o rosto para quem está olhando, e não para o céu
      this.cabeca.rotation.set(.2 * sobe, .12, .24 * sobe);
      for (let i = 0; i < 2; i++) this.orelhas[i].rotation.z = (i ? 1 : -1) * .38;
      olho = .55;
    }
    for (const o of this.olhos) o.scale.set(Math.max(1, olho), olho, Math.max(1, olho));
    // o oculos sai torto do susto (no voo, sobe na testa: os olhos arregalados aparecem) e volta no "tudo bem"
    const torto = nome === 'tudoBem' ? Math.max(0, 1 - t / .4) : 1;
    this.oculos.rotation.z = .28 * torto;
    // no "tudo bem" ele deixa os óculos na testa (os olhos sorrindo aparecem)
    this.oculos.position.set(0, nome === 'voando' ? .06 : nome === 'tudoBem' ? .045 : .012, 0);
    this.oculos.visible = true;
  }
}
