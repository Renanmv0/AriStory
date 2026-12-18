import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { Bicho, type AreaDoBicho, type PoseDoBicho } from './Bicho';
import type { VozDaFala } from '../../core/types';
import type { PoseDoNoelNaDanca } from '../../eventos/natal/coreografiaDasCoelhas';

/**
 * O NOEL, o peru que trabalha no bar de sucos do clube. O nome e do Renan.
 *
 * Ele e o terceiro funcionario do clube, depois da Gina da portaria e do Capy
 * da piscina, e e o PRIMEIRO que nao fica parado num posto: o Noel passeia
 * numa faixa curta na frente do quiosque, porque ele nao consegue ficar quieto.
 * A area dele e maior que o passo minimo do cerebro, e e so isso que separa um
 * bicho de posto de um bicho que anda — nenhuma linha de cerebro mudou.
 *
 * O QUE FAZ UM PERU SER LIDO COMO PERU, e sao tres coisas, nesta ordem:
 *
 * 1. O LEQUE DA CAUDA. E a silhueta inteira do bicho. Ele e um arco de penas
 *    abertas EM PE atras do corpo, e nao um rabo deitado — deitado ele some na
 *    camera isometrica, que olha de cima. Cada pena tem a ponta clara, porque e
 *    a BARRA que faz o leque parecer leque em vez de uma mancha marrom.
 * 2. O PESCOCO PELADO E VERMELHO NA CABECA. Peru nao tem penugem no pescoco: e
 *    pele azulada com carúncula (a pelanca sobre o bico) e barbelo (a papada).
 *    Sem esses dois pendurados vermelhos, o bicho vira galinha.
 * 3. O CORPO GORDO E BAIXO, com as pernas curtas e afastadas. Peru e uma bola
 *    com um pescoco fino saindo na frente.
 *
 * A ROUPINHA DE VENDEDOR — avental teal do quiosque, viseira e cracha — e o que
 * o transforma em FUNCIONARIO, e ela foi feita para ser vista DE CIMA: o
 * avental sobe pelo peito ate o papo, e a viseira e larga. Uniforme que so
 * aparece de perfil nao aparece nunca, e foi o erro que a regata do Capy pagou.
 */
/** as poses de cena do Noel (ver `Noel.cena`) */
export type PoseDeCenaDoNoel =
  | 'entalado' | 'voando' | 'tonto' | 'sacudindo' | 'levantando'
  | 'falando' | 'ansioso'
  | 'pose-leque' | 'pose-ombro' | 'pose-pensador' | 'pose-pulo' | 'pose-estrela' | 'pose-capa' | 'pose-galope' | 'pose-duro'
  | 'correndo';

export class Noel extends Bicho {
  override get membroDeEntrega(): THREE.Object3D | null { return this.asas[0] ?? null; }

  /** a voz dele na caixa de fala: o nome e a cor da etiqueta (`vozes.ts`) */
  static readonly voz: VozDaFala = { nome: 'Noel', cor: P.falaNoel };

  /**
   * A POSE DE CENA (a entrada dele na noite dos presentes, `eventos/natal/entradaDoNoel.ts`): `null` é o Noel de
   * sempre; com um nome, a pose daquele momento vai POR CIMA da de sempre, no tempo `t` que a cena dá (o relógio
   * dela, que o teste para). `entalado` (preso nos galhos: as asas batendo, as patas chutando, o pescoço esticado),
   * `voando` (o voo para fora da árvore: asas abertas, patas para trás), `tonto` (sentado no chão, a cabeça rodando),
   * `sacudindo` (a sacudida de passarinho, sentado) e `levantando` (`t` de 0 a 1: do chão para de pé).
   *
   * E as da PROVA NA BOUTIQUE (o flashback do pedido da roupa, `eventos/natal/naBoutique.ts`): `falando` (ele
   * falando a mil — a cabeça batendo, as asas gesticulando, pulinhos), `ansioso` (pulando de um pé para o outro) e
   * as poses da sessão de fotos (`pose-…`).
   */
  cena: { nome: PoseDeCenaDoNoel; t: number } | null = null;

  private readonly corpo = new THREE.Group();
  private readonly pescoco = new THREE.Group();
  private readonly cabeca = new THREE.Group();
  private readonly leque = new THREE.Group();
  private readonly penasDoLeque: THREE.Group[] = [];
  private readonly asas: THREE.Group[] = [];
  private readonly patas: THREE.Group[] = [];
  private readonly olhos: THREE.Mesh[] = [];
  private readonly barbelo = new THREE.Group();

  constructor(area: AreaDoBicho) {
    super(area, {
      /**
       * ELE E ELETRICO: anda depressa, quase nao para e quase nunca senta.
       *
       * O descanso e o numero que mais importa aqui, e ele ja esteve errado.
       * Com 0,7-2,0 s de pausa numa faixa de 2,4, o Noel passava a maior parte
       * do tempo PARADO entre dois passinhos curtos — media 1,0 de caminhada
       * onde o Walter, que so passeia pelo salao, media 4,8. Bicho inquieto que
       * fica parado nao e inquieto.
       */
      velocidade: 0.85,
      descansoMin: 0.2,
      descansoMax: 0.7,
      chanceDeSentar: 0.05,
      // e falante: gluglu a cada 8-16 s, bem mais que os outros bichos
      somCadaMin: 8,
      somCadaMax: 16,
      duracaoDoCarinho: 3.0,
      semente: 20260906,
    });
    this.montar();
    this.prontoParaAparecer('noel');
  }

  // ----------------------------------------------------------------- corpo

  private montar(): void {
    const pena = toon(P.peruPena);
    const penaClara = toon(P.peruPenaClara);
    const barra = toon(P.peruBarra);
    const pele = toon(P.peruCabeca);
    const vermelho = toon(P.peruCarunculo);
    const avental = toon(P.aventalDoNoel);

    /**
     * O CORPO E UMA BOLA, e nao um charuto: peru e largo e curto. O eixo mais
     * comprido e o `z`, mas so um pouco — 0,2 contra 0,17 de largura.
     */
    const tronco = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), pena);
    tronco.scale.set(0.17, 0.165, 0.2);
    tronco.position.y = 0.29;
    this.corpo.add(tronco);
    // o papo claro, na frente e embaixo: e ele que da a barriga do peru
    const papo = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), penaClara);
    papo.scale.set(0.13, 0.115, 0.13);
    papo.position.set(0, 0.245, 0.1);
    this.corpo.add(papo);

    // ------------------------------------------------------------- as patas
    /**
     * PERNA CURTA E AFASTADA, num grupo com pivo no quadril. O dedo do meio
     * aponta para a frente e os dois de fora abrem — pe de passaro sem dedo
     * separado vira palito.
     */
    for (const lado of [-1, 1] as const) {
      const perna = new THREE.Group();
      perna.position.set(lado * 0.075, 0.175, 0.015);
      const canela = new THREE.Mesh(new THREE.CapsuleGeometry(0.022, 0.06, 4, 6), toon(P.peruPata));
      canela.position.y = -0.055;
      perna.add(canela);
      for (const [dx, dz, giro] of [[0, 0.055, 0], [-0.04, 0.03, -0.6], [0.04, 0.03, 0.6]] as const) {
        const dedo = new THREE.Mesh(new THREE.BoxGeometry(0.022, 0.018, 0.075), toon(P.peruPata));
        dedo.position.set(dx, -0.105, dz);
        dedo.rotation.y = giro;
        perna.add(dedo);
      }
      this.corpo.add(perna);
      this.patas.push(perna);
    }

    // -------------------------------------------------------------- as asas
    // Dobradas no corpo, com pivo no ombro: no carinho e no gluglu elas abrem.
    for (const lado of [-1, 1] as const) {
      const asa = new THREE.Group();
      asa.position.set(lado * 0.155, 0.315, 0.01);
      const pluma = new THREE.Mesh(new THREE.SphereGeometry(1, 10, 8), pena);
      pluma.scale.set(0.045, 0.1, 0.155);
      asa.add(pluma);
      const ponta = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.05, 0.09), barra);
      ponta.position.set(0, -0.055, -0.09);
      asa.add(ponta);
      this.corpo.add(asa);
      this.asas.push(asa);
    }

    /**
     * ------------------------------------------------------------- O LEQUE
     *
     * Onze penas num arco de 150°, EM PE atras do corpo. Cada pena e um grupo
     * girado em Z (para abrir o leque) e inclinado em X (para o leque deitar um
     * pouco para tras, como no bicho de verdade).
     *
     * A PONTA CLARA DE CADA PENA E OBRIGATORIA. Sem a barra, as onze penas
     * viram uma mancha marrom unica atras do peru — o leque so existe porque a
     * borda dele e mais clara que o miolo.
     */
    // O LEQUE FICA QUASE EM PE (-0,3, e nao -0,42). Deitado para tras ele
    // encurta na camera de 34°, que ja olha de cima: perde metade da area
    // justo na vista em que o jogo e jogado.
    this.leque.name = 'leque-do-noel';
    this.leque.position.set(0, 0.31, -0.16);
    this.leque.rotation.x = -0.3;
    const PENAS = 11;
    for (let i = 0; i < PENAS; i++) {
      const k = i / (PENAS - 1) - 0.5;          // -0,5 a 0,5
      const gomo = new THREE.Group();
      gomo.rotation.z = k * 2.6;                 // 150° de abertura no total
      const comprimento = 0.4 - Math.abs(k) * 0.09;
      const haste = new THREE.Mesh(
        new THREE.BoxGeometry(0.052, comprimento, 0.022),
        i % 2 === 0 ? pena : penaClara,
      );
      haste.position.y = comprimento / 2;
      gomo.add(haste);
      const pontaClara = new THREE.Mesh(new THREE.BoxGeometry(0.052, 0.07, 0.024), barra);
      pontaClara.position.y = comprimento - 0.02;
      gomo.add(pontaClara);
      this.leque.add(gomo);
      this.penasDoLeque.push(gomo);
    }
    this.corpo.add(this.leque);

    // ------------------------------------------------------- pescoco e cabeca
    /**
     * O PESCOCO E PELADO, e sobe em S: um gomo saindo do peito e a cabeca
     * pousada em cima dele. Pescoco reto vira ganso.
     */
    this.pescoco.name = 'pescoco-do-noel';
    this.pescoco.position.set(0, 0.36, 0.115);
    this.pescoco.rotation.x = -0.28;
    const gogo = new THREE.Mesh(new THREE.CapsuleGeometry(0.037, 0.1, 4, 8), pele);
    gogo.position.y = 0.085;
    this.pescoco.add(gogo);

    this.cabeca.name = 'cabeca-do-noel';
    this.cabeca.position.set(0, 0.165, 0.012);
    this.cabeca.rotation.x = 0.3;
    const cranio = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 10), pele);
    cranio.scale.set(0.052, 0.055, 0.055);
    this.cabeca.add(cranio);

    const bico = new THREE.Mesh(new THREE.ConeGeometry(0.028, 0.075, 8), toon(P.peruBico));
    bico.position.set(0, -0.008, 0.06);
    bico.rotation.x = Math.PI / 2;
    this.cabeca.add(bico);

    /**
     * A CARÚNCULA (a pelanca vermelha que cai sobre o bico) e O BARBELO (a
     * papada) — sao os dois pendurados que fazem o bicho ser peru e nao
     * galinha. O barbelo fica num grupo proprio porque ele BALANCA: e o detalhe
     * que mais mostra que o Noel esta animado.
     */
    const carunculo = new THREE.Mesh(new THREE.CapsuleGeometry(0.014, 0.05, 4, 6), vermelho);
    carunculo.position.set(0, 0.008, 0.062);
    carunculo.rotation.x = 0.35;
    this.cabeca.add(carunculo);

    this.barbelo.position.set(0, -0.03, 0.032);
    const papada = new THREE.Mesh(new THREE.SphereGeometry(1, 8, 6), vermelho);
    papada.scale.set(0.026, 0.045, 0.02);
    papada.position.y = -0.032;
    this.barbelo.add(papada);
    this.cabeca.add(this.barbelo);

    for (const lado of [-1, 1] as const) {
      const olho = new THREE.Mesh(new THREE.SphereGeometry(0.014, 8, 6), toon(0x2b2a33));
      olho.position.set(lado * 0.04, 0.016, 0.036);
      this.cabeca.add(olho);
      this.olhos.push(olho);
    }
    this.pescoco.add(this.cabeca);
    this.corpo.add(this.pescoco);

    // ------------------------------------------------------------- uniforme
    /**
     * O AVENTAL SOBE PELO PEITO, e nao fica so na barriga: a camera olha o
     * bicho de cima, e uniforme na barriga de um passaro nao aparece nunca.
     * Foi o erro que a regata do Capy pagou, e aqui ele ja nasce corrigido.
     */
    const peitilho = new THREE.Mesh(new THREE.SphereGeometry(1, 12, 8), avental);
    peitilho.scale.set(0.135, 0.13, 0.115);
    peitilho.position.set(0, 0.275, 0.13);
    this.corpo.add(peitilho);
    // a alcinha por cima do ombro, que fecha o avental por tras
    for (const lado of [-1, 1] as const) {
      const alca = new THREE.Mesh(new THREE.BoxGeometry(0.028, 0.075, 0.05), avental);
      alca.position.set(lado * 0.075, 0.375, 0.075);
      this.corpo.add(alca);
    }
    // o bolso do avental e o crachá: dois retangulos claros que leem de longe
    const bolso = new THREE.Mesh(new THREE.BoxGeometry(0.085, 0.045, 0.02), toon(P.aventalFaixa));
    bolso.position.set(0, 0.235, 0.235);
    this.corpo.add(bolso);
    const cracha = new THREE.Mesh(new THREE.BoxGeometry(0.055, 0.032, 0.018), toon(P.aventalFaixa));
    cracha.position.set(0.075, 0.325, 0.2);
    this.corpo.add(cracha);

    /**
     * A VISEIRA. Aba larga e BAIXA na testa, nao um bone: o bico do peru avanca
     * muito, e um bone fechado esconderia a cabeca inteira da camera.
     */
    const aro = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.028, 10), avental);
    aro.position.set(0, 0.048, 0.002);
    this.cabeca.add(aro);
    const aba = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.016, 0.075), avental);
    aba.position.set(0, 0.042, 0.055);
    aba.rotation.x = -0.2;
    this.cabeca.add(aba);

    /**
     * O NOEL E GRANDE PARA UM BICHO DESTE JOGO, e e de proposito: peru de
     * verdade bate no joelho de gente. Montado no tamanho do Pelusa ele lia
     * como galinha, e na vista de jogo virava uma bolota marrom ao lado do
     * quiosque — media 0,55 de altura contra 1,75 da dupla.
     *
     * A escala vai no CORPO inteiro, e nao numero por numero: as proporcoes ja
     * estao afinadas entre si, e mexer em cada medida so abriria chance de
     * quebrar uma delas.
     */
    this.corpo.scale.setScalar(1.45);
    this.group.add(this.corpo);
  }

  // ------------------------------------------------------------------ pose

  /**
   * O NOEL E O BICHO MAIS AGITADO DO JOGO, e a pose e que diz isso. Enquanto os
   * outros respiram devagar, ele:
   *
   * - balanca o corpo no ritmo do passo, e continua balancando parado;
   * - abre e fecha o leque sozinho, de tempos em tempos — e o tique dele;
   * - sacode o barbelo, que e a pelanca do queixo, o tempo todo;
   * - e no carinho ele ABRE O LEQUE INTEIRO e bate as asas, que e o que um peru
   *   contente faz de verdade.
   */
  protected animar(dt: number, { andando, sentado, carinho, fase }: PoseDoBicho): void {
    // os eixos que só as poses de cena mexem voltam ao lugar (a pose de sempre não os toca)
    for (const asa of this.asas) asa.rotation.x = 0;
    for (const pata of this.patas) pata.rotation.z = 0;
    this.pescoco.rotation.z = 0;
    this.cabeca.rotation.y = 0;
    this.cabeca.rotation.z = 0;
    this.corpo.rotation.y = 0;
    if (andando) {
      const t = fase * 11;
      // as duas patas alternadas, e o corpo gingando de lado: peru anda
      // rebolando, e e esse gingado que o separa de uma bola deslizando
      this.patas[0].rotation.x = Math.sin(t) * 0.6;
      this.patas[1].rotation.x = -Math.sin(t) * 0.6;
      this.corpo.position.y = Math.abs(Math.sin(t)) * 0.028;
      this.corpo.rotation.z = Math.sin(t) * 0.09;
      this.corpo.rotation.x = 0;
    } else {
      for (const perna of this.patas) {
        perna.rotation.x += (0 - perna.rotation.x) * Math.min(1, dt * 8);
      }
      // parado ele NAO fica quieto: continua com um balancinho curto
      const inquieto = Math.sin(fase * 3.1) * 0.03;
      this.corpo.rotation.z += (inquieto - this.corpo.rotation.z) * Math.min(1, dt * 6);
      const alvoX = sentado ? -0.22 : 0;
      this.corpo.rotation.x += (alvoX - this.corpo.rotation.x) * Math.min(1, dt * 5);
      const respira = Math.sin(fase * 2.4) * 0.01;
      const alvoY = (sentado ? -0.05 : 0) + respira;
      this.corpo.position.y += (alvoY - this.corpo.position.y) * Math.min(1, dt * 5);
    }

    /**
     * O LEQUE ABRE E FECHA. Em repouso ele fica a 55% da abertura; no carinho
     * vai a 100%. O seno lento por cima e o tique dele — peru de leque parado
     * lê como enfeite pregado nas costas.
     */
    const abertura = 0.55 + carinho * 0.45 + Math.sin(fase * 0.8) * 0.12;
    for (let i = 0; i < this.penasDoLeque.length; i++) {
      const k = i / (this.penasDoLeque.length - 1) - 0.5;
      this.penasDoLeque[i].rotation.z = k * 2.6 * abertura;
    }
    this.leque.rotation.x = -0.42 + carinho * 0.16;

    // as asas: coladas no corpo, e batendo quando ele esta contente
    const bate = carinho * Math.sin(fase * 14) * 0.55;
    for (let i = 0; i < this.asas.length; i++) {
      const lado = i === 0 ? -1 : 1;
      this.asas[i].rotation.z = lado * (0.1 + carinho * 0.3 + Math.abs(bate));
    }

    // o pescoco olha em volta parado, e o bico sobe no carinho
    this.pescoco.rotation.y = andando ? 0 : Math.sin(fase * 0.9) * 0.4;
    this.pescoco.rotation.x = -0.28 - carinho * 0.12;
    this.cabeca.rotation.x = 0.3 + Math.sin(fase * 2.2) * 0.05;

    // O BARBELO BALANCA SEMPRE, e mais forte quando ele anda ou esta contente:
    // e o detalhe pequeno que faz o bicho parecer vivo de perto
    const sacode = (andando ? 1 : 0.5) + carinho;
    this.barbelo.rotation.x = Math.sin(fase * 9) * 0.22 * sacode;
    this.barbelo.rotation.z = Math.cos(fase * 7) * 0.14 * sacode;

    // no carinho ele aperta os olhos de contente
    const olhoAberto = 1 - carinho * 0.7;
    for (const olho of this.olhos) olho.scale.y = Math.max(0.2, olhoAberto);
    if (this.danca) this.posarDanca(this.danca);
    else if (this.cena) this.posarCena(this.cena.nome, this.cena.t);
  }

  /**
   * A COREOGRAFIA DE NATAL DAS COELHINHAS (o número dele no fim, `eventos/natal/coreografiaDasCoelhas.ts`): com uma
   * pose aqui, o corpo é ela, escrito direto (a suavidade é da conta). O lugar e o giro são do grupo (a cena escreve).
   */
  danca: PoseDoNoelNaDanca | null = null;

  private posarDanca(p: PoseDoNoelNaDanca): void {
    const k = p.sentar;
    // sentado no chão: a mesma conta da entrada dele na ceia (o traseiro na neve, o peito para cima, as patas à frente)
    this.corpo.position.y = -0.165 * k;
    this.corpo.rotation.set(-0.3 * k + p.frente, 0, p.lado);
    for (let i = 0; i < this.patas.length; i++) {
      this.patas[i].rotation.x = -1.35 * k + p.patas[i];
      this.patas[i].rotation.z = (i === 0 ? -1 : 1) * 0.35 * k;
    }
    for (let i = 0; i < this.asas.length; i++) {
      this.asas[i].rotation.z = (i === 0 ? -1 : 1) * p.asas[i].abre;
      this.asas[i].rotation.x = p.asas[i].frente;
    }
    for (let i = 0; i < this.penasDoLeque.length; i++) {
      const kk = i / (this.penasDoLeque.length - 1) - 0.5;
      this.penasDoLeque[i].rotation.z = kk * 2.6 * p.leque;
    }
    this.leque.rotation.x = p.lequeInclina;
    this.pescoco.rotation.set(p.pescoco.frente, p.pescoco.vira, p.pescoco.lado);
    this.cabeca.rotation.set(p.cabeca.frente, 0, p.cabeca.lado);
    for (const olho of this.olhos) olho.scale.y = p.olhos;
  }

  /** a pose de cena por cima da de sempre (ver `cena`) */
  private posarCena(nome: PoseDeCenaDoNoel, t: number): void {
    const asas = (abre: number, bate: number, vel: number): void => {
      for (let i = 0; i < this.asas.length; i++) {
        const lado = i === 0 ? -1 : 1;
        this.asas[i].rotation.z = lado * (abre + Math.abs(Math.sin(t * vel + i * 0.4)) * bate);
      }
    };
    const leque = (abertura: number): void => {
      for (let i = 0; i < this.penasDoLeque.length; i++) {
        const k = i / (this.penasDoLeque.length - 1) - 0.5;
        this.penasDoLeque[i].rotation.z = k * 2.6 * abertura;
      }
    };
    // SENTADO NO CHÃO: o corpo desce até o traseiro encostar na neve (a bola do tronco vai até 0,18 do chão), o
    // peito sobe e as patas vão para a frente, abertas
    const sentar = (k: number): void => {
      this.corpo.position.y = -0.165 * k;
      this.corpo.rotation.x = -0.3 * k;
      for (let i = 0; i < this.patas.length; i++) {
        this.patas[i].rotation.x = -1.35 * k;
        this.patas[i].rotation.z = (i === 0 ? -1 : 1) * 0.35 * k;
      }
    };
    switch (nome) {
      case 'entalado': {
        // preso pela barriga: o pescoço esticado para a frente, as asas batendo sem parar e as patas chutando o ar
        asas(0.5, 0.95, 17);
        leque(0.25 + Math.abs(Math.sin(t * 9)) * 0.2);
        for (let i = 0; i < this.patas.length; i++) this.patas[i].rotation.x = Math.sin(t * 13 + i * Math.PI) * 0.95;
        this.corpo.rotation.z = Math.sin(t * 21) * 0.07;
        this.pescoco.rotation.set(-0.7 + Math.sin(t * 5.5) * 0.12, Math.sin(t * 3.1) * 0.25, 0);
        this.cabeca.rotation.x = 0.55;
        this.barbelo.rotation.x = Math.sin(t * 19) * 0.5;
        for (const olho of this.olhos) olho.scale.y = 1.25;
        break;
      }
      case 'voando': {
        asas(1.15, 0.25, 22);
        leque(0.85);
        for (const pata of this.patas) pata.rotation.x = 0.9;
        this.pescoco.rotation.set(-0.45, 0, 0);
        this.barbelo.rotation.x = 0.6;
        for (const olho of this.olhos) olho.scale.y = 0.25;
        break;
      }
      case 'tonto': {
        sentar(1);
        asas(0.45, 0, 0);
        leque(0.3);
        // a cabeça roda devagar em círculo, de olho meio fechado
        this.pescoco.rotation.set(-0.3 + Math.cos(t * 3.4) * 0.16, Math.sin(t * 3.4) * 0.38, 0);
        this.cabeca.rotation.set(0.3, 0, Math.sin(t * 3.4 + 1) * 0.3);
        for (const olho of this.olhos) olho.scale.y = 0.45;
        break;
      }
      case 'sacudindo': {
        sentar(1);
        // a sacudida de passarinho: rápida, forte no começo e morrendo
        const forca = Math.exp(-t * 1.6);
        this.corpo.rotation.z = Math.sin(t * 38) * 0.2 * forca;
        asas(0.7, 0.6 * forca, 30);
        leque(0.3 + 0.5 * forca);
        this.pescoco.rotation.set(-0.3, Math.sin(t * 34) * 0.5 * forca, 0);
        this.cabeca.rotation.set(0.3, 0, 0);
        this.barbelo.rotation.z = Math.sin(t * 31) * 0.6 * forca;
        break;
      }
      case 'levantando': {
        const k = 1 - THREE.MathUtils.smoothstep(t, 0, 1);
        sentar(k);
        asas(0.35 + 0.5 * Math.sin(Math.PI * t), 0, 0);
        this.cabeca.rotation.z = 0;
        break;
      }
      // ------------------------------------------------ a prova na boutique
      case 'falando': {
        // FALANDO A MIL: a cabeça bica o ar no ritmo das sílabas, as asas gesticulam alternadas (uma sobe quando
        // a outra desce), o leque treme meio aberto e ele dá pulinhos curtos sem sair do lugar
        const silaba = Math.abs(Math.sin(t * 17));
        this.pescoco.rotation.x = -0.36 + silaba * 0.2;
        this.pescoco.rotation.y = Math.sin(t * 4.3) * 0.32;
        this.cabeca.rotation.x = 0.25 + Math.sin(t * 17) * 0.12;
        this.cabeca.rotation.z = Math.sin(t * 6.1) * 0.12;
        for (let i = 0; i < this.asas.length; i++) {
          const lado = i === 0 ? -1 : 1;
          const gesto = Math.sin(t * 9 + i * Math.PI);
          this.asas[i].rotation.z = lado * (0.35 + Math.max(0, gesto) * 0.75);
          this.asas[i].rotation.x = Math.max(0, gesto) * 0.55;
        }
        leque(0.5 + Math.sin(t * 13) * 0.14);
        this.corpo.position.y = Math.abs(Math.sin(t * 7.5)) * 0.035;
        for (let i = 0; i < this.patas.length; i++) this.patas[i].rotation.x = Math.sin(t * 15 + i * Math.PI) * 0.25;
        this.barbelo.rotation.x = Math.sin(t * 21) * 0.45;
        for (const olho of this.olhos) olho.scale.y = 1.2;
        break;
      }
      case 'correndo': {
        // CORRENDO A MIL (até no lugar, na escada rolante que sobe): as patas num borrão, o corpo quicando, o
        // pescoço esticado para a frente e as asas abertas para trás, batendo como quem quer decolar
        for (let i = 0; i < this.patas.length; i++) this.patas[i].rotation.x = Math.sin(t * 26 + i * Math.PI) * 1.05;
        this.corpo.position.y = Math.abs(Math.sin(t * 26)) * 0.05;
        this.corpo.rotation.x = 0.22;
        for (let i = 0; i < this.asas.length; i++) {
          const lado = i === 0 ? -1 : 1;
          this.asas[i].rotation.z = lado * (0.8 + Math.abs(Math.sin(t * 20 + i)) * 0.5);
          this.asas[i].rotation.x = -0.45;
        }
        leque(0.3);
        this.pescoco.rotation.set(-0.75, 0, 0);
        this.cabeca.rotation.x = 0.5;
        this.barbelo.rotation.x = 0.7 + Math.sin(t * 26) * 0.2;
        for (const olho of this.olhos) olho.scale.y = 1.3;
        break;
      }
      case 'ansioso': {
        // de um pé para o outro, o corpo ginga para o lado do pé que fica no chão
        const lado = Math.sin(t * 8);
        this.patas[0].rotation.x = Math.max(0, lado) * 0.8;
        this.patas[1].rotation.x = Math.max(0, -lado) * 0.8;
        this.corpo.rotation.z = -lado * 0.1;
        this.corpo.position.y = Math.abs(lado) * 0.03;
        asas(0.25, 0.25, 12);
        leque(0.45 + Math.abs(Math.sin(t * 6)) * 0.2);
        this.pescoco.rotation.set(-0.3, Math.sin(t * 2.7) * 0.5, 0);
        for (const olho of this.olhos) olho.scale.y = 1.2;
        break;
      }
      case 'pose-leque': {
        // O LEQUE INTEIRO: o peito estufado para a frente, a cabeça erguida, as asas abertas de lado — o peru se
        // mostrando de verdade
        leque(1.12);
        this.leque.rotation.x = -0.2;
        this.corpo.rotation.x = -0.12;
        asas(0.75, 0, 0);
        this.pescoco.rotation.set(-0.12, 0, 0);
        this.cabeca.rotation.set(0.05, 0, 0);
        this.barbelo.rotation.set(0, 0, 0);
        for (const olho of this.olhos) olho.scale.y = 0.7;
        break;
      }
      case 'pose-ombro': {
        // POR CIMA DO OMBRO: o corpo virado de lado e o pescoço voltando para a câmera, olhar meio fechado
        this.corpo.rotation.y = 0.95;
        this.pescoco.rotation.set(-0.25, -1.05, 0);
        this.cabeca.rotation.set(0.2, 0, 0.18);
        leque(0.8);
        asas(0.12, 0, 0);
        for (const olho of this.olhos) olho.scale.y = 0.45;
        break;
      }
      case 'pose-pensador': {
        // O PENSADOR: a asa da direita sobe até o queixo, a cabeça inclinada, a outra asa no "quadril"
        this.asas[1].rotation.z = 0.25;
        this.asas[1].rotation.x = 1.25;
        this.asas[0].rotation.z = -0.95;
        this.asas[0].rotation.x = -0.2;
        this.pescoco.rotation.set(-0.42, 0.2, 0.2);
        this.cabeca.rotation.set(0.35, 0, 0.3);
        leque(0.6);
        for (const olho of this.olhos) olho.scale.y = 0.6;
        break;
      }
      case 'pose-pulo': {
        // O PULO DE ALEGRIA: lá em cima, as asas para o alto, as patas dobradas para trás (repete em ciclos)
        const k = Math.abs(Math.sin(t * 3.4));
        this.corpo.position.y = k * 0.22;
        for (let i = 0; i < this.asas.length; i++) {
          const lado = i === 0 ? -1 : 1;
          this.asas[i].rotation.z = lado * (0.4 + k * 1.0);
          this.asas[i].rotation.x = k * 0.5;
        }
        for (const pata of this.patas) pata.rotation.x = k * 0.9;
        leque(0.6 + k * 0.45);
        this.pescoco.rotation.set(-0.15 - k * 0.15, 0, 0);
        for (const olho of this.olhos) olho.scale.y = 1.25;
        break;
      }
      case 'pose-estrela': {
        // TCHÃ-RAM: as duas asas para o alto em V, uma pata de lado, o leque aberto e o bico para o céu
        for (let i = 0; i < this.asas.length; i++) {
          const lado = i === 0 ? -1 : 1;
          this.asas[i].rotation.z = lado * 1.35;
          this.asas[i].rotation.x = 0.35;
        }
        this.patas[1].rotation.z = 0.55;
        this.corpo.rotation.z = -0.08;
        leque(1.0);
        this.pescoco.rotation.set(0.1, 0, 0);
        this.cabeca.rotation.set(-0.15, 0, 0);
        for (const olho of this.olhos) olho.scale.y = 1.1;
        break;
      }
      case 'pose-capa': {
        // CAPA DE REVISTA: uma asa na cintura, o quadril de lado, a cabeça inclinada e o olhar de quem sabe
        this.asas[0].rotation.z = -1.0;
        this.asas[0].rotation.x = -0.35;
        this.asas[1].rotation.z = 0.18;
        this.corpo.rotation.z = 0.1;
        this.corpo.rotation.y = -0.35;
        this.pescoco.rotation.set(-0.3, 0.45, -0.12);
        this.cabeca.rotation.set(0.15, 0, -0.32);
        leque(0.92);
        for (const olho of this.olhos) olho.scale.y = 0.4;
        break;
      }
      case 'pose-galope': {
        // DE RENA: galopando no lugar, o pescoço esticado para a frente, as asas batendo como rédeas
        const g = t * 9;
        this.patas[0].rotation.x = Math.sin(g) * 0.75;
        this.patas[1].rotation.x = Math.sin(g + 0.9) * 0.75;
        this.corpo.position.y = Math.abs(Math.sin(g)) * 0.06;
        this.corpo.rotation.x = Math.sin(g) * 0.08;
        this.pescoco.rotation.set(-0.75, 0, 0);
        this.cabeca.rotation.set(0.6, 0, 0);
        asas(0.3, 0.35, 9);
        leque(0.55);
        break;
      }
      case 'pose-duro': {
        // DURO COMO UMA ÁRVORE: não dá para mexer nada — só a cabeça tenta, e os olhos se arregalam
        asas(0.02, 0, 0);
        for (const pata of this.patas) pata.rotation.x = 0;
        this.corpo.rotation.set(0, 0, Math.sin(t * 11) * 0.025);
        this.corpo.position.y = 0;
        this.pescoco.rotation.set(-0.15, Math.sin(t * 2.2) * 0.35, 0);
        leque(0.12);
        for (const olho of this.olhos) olho.scale.y = 1.35;
        break;
      }
    }
  }

  /** a CABEÇA do Noel (o gorro e a câmera de perto da entrada dele) */
  get cabecaDoNoel(): THREE.Object3D { return this.cabeca; }
}
