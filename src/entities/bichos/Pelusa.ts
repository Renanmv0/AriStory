import * as THREE from 'three';
import { toon } from '../../core/materials';
import { PALETTE as P } from '../../palette';
import { Bicho, type AreaDoBicho, type PoseDoBicho } from './Bicho';
import type { VozDaFala } from '../../core/types';

/**
 * O Pelusa, o gato do Ari.
 *
 * O cerebro (passear, contornar movel, parar, sentar, miar, receber carinho)
 * e todo do `Bicho`. Aqui mora so o que e DELE: o corpo e a pose.
 *
 * Da foto: branco creme no peito, nas patas e no focinho, com mascara, dorso e
 * cauda em cinza-taupe, e a cauda listrada.
 */
export class Pelusa extends Bicho {
  /** a voz dele na caixa de fala: o nome e a cor da etiqueta (`vozes.ts`) */
  static readonly voz: VozDaFala = { nome: 'Pelusa', cor: P.falaPelusa };

  private alcanceDoFloco: number | null = null;

  /** A ponta da pata que encontra o brinquedo na janela. */
  pontaDaPata(alvo: THREE.Vector3): THREE.Vector3 {
    return this.patas[0].localToWorld(alvo.set(0, -.066, 0));
  }

  estenderPata(alcance: number | null): void {
    this.alcanceDoFloco = alcance;
    if (alcance === null) {
      this.patas[0].position.set(-.062, .072, .092);
      this.patas[0].rotation.x = 0;
    }
  }

  private toqueNoVidro = 0;
  tocarNoVidro(): void { this.toqueNoVidro = 1; }

  private readonly corpo = new THREE.Group();
  private readonly cabeca = new THREE.Group();
  private readonly rabo = new THREE.Group();
  private readonly patas: THREE.Mesh[] = [];
  private readonly orelhas: THREE.Group[] = [];
  private readonly olhos: THREE.Mesh[] = [];
  private readonly gomosDoRabo: THREE.Group[] = [];
  /** deitado em "pãozinho" (a mesa suja do turno 6): 0 a 1, entra e sai sem estalo */
  private deitado = 0;
  private querDeitar = false;

  constructor(area: AreaDoBicho) {
    super(area, {
      velocidade: 0.62,
      // gato descansa muito: e o que faz ele nao parecer um robo circulando
      descansoMin: 1.4,
      descansoMax: 4.4,
      chanceDeSentar: 0.35,
      somCadaMin: 9,
      somCadaMax: 20,
    });
    this.montar();
    this.prontoParaAparecer('pelusa');
  }

  // ----------------------------------------------------------------- corpo

  private montar(): void {
    const branco = toon(P.pelusaBranco);
    const cinza = toon(P.pelusaCinza);
    const escuro = toon(P.pelusaCinzaEscuro);

    // O tronco e um ELIPSOIDE, e nao uma capsula girada.
    //
    // A primeira versao usava capsula com `rotation.z = PI/2`, o que poe o
    // comprimento no eixo X — mas a cabeca e o rabo moram no eixo Z, entao o
    // corpo saia atravessado em relacao a propria cabeca, e de perto o gato
    // parecia amassado de lado. Esfera com escala nao tem eixo escondido: o
    // numero que estica o comprimento e o Z, que e para onde ele olha.
    const tronco = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), branco);
    tronco.scale.set(0.105, 0.098, 0.165);
    tronco.position.y = 0.175;
    this.corpo.add(tronco);

    // A sela cinza do lombo: baixa e estreita, so a FAIXA das costas. Um
    // segundo corpo inteiro por cima lia como cobertor mal posto.
    const sela = new THREE.Mesh(new THREE.SphereGeometry(1, 14, 10), cinza);
    sela.scale.set(0.098, 0.072, 0.142);
    sela.position.set(0, 0.203, -0.012);
    this.corpo.add(sela);

    // ------------------------------------------------------------- cabeca
    // Cabeca grande de proposito: e a mesma regra chibi do resto do jogo, e a
    // esta escala na tela e ela que faz o bicho ser lido como gato.
    const cranio = new THREE.Mesh(new THREE.SphereGeometry(0.105, 14, 10), branco);
    cranio.scale.set(1, 0.94, 0.9);
    this.cabeca.add(cranio);

    // a mascara: uma calota cinza no alto, aberta para baixo, como na foto
    const mascara = new THREE.Mesh(
      new THREE.SphereGeometry(0.107, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.54),
      cinza,
    );
    mascara.scale.set(1, 0.94, 0.9);
    mascara.position.y = 0.004;
    this.cabeca.add(mascara);

    const focinho = new THREE.Mesh(new THREE.SphereGeometry(0.058, 10, 8), branco);
    focinho.scale.set(1.05, 0.78, 0.85);
    focinho.position.set(0, -0.032, 0.072);
    this.cabeca.add(focinho);

    const nariz = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), toon(P.pelusaFocinho));
    nariz.scale.set(1.2, 0.85, 0.8);
    nariz.position.set(0, -0.024, 0.122);
    this.cabeca.add(nariz);

    for (const lado of [-1, 1]) {
      // orelha: cone com um cone rosa menor por dentro
      const orelha = new THREE.Group();
      const fora = new THREE.Mesh(new THREE.ConeGeometry(0.042, 0.085, 6), cinza);
      orelha.add(fora);
      const dentro = new THREE.Mesh(new THREE.ConeGeometry(0.026, 0.058, 6), toon(P.pelusaOrelha));
      dentro.position.z = 0.016;
      orelha.add(dentro);
      orelha.position.set(lado * 0.062, 0.092, -0.006);
      // as duas tombam para FORA. Mesma pegadinha de sinal do resto do projeto:
      // a da esquerda nasce em -X, entao `rotation.z` NEGATIVO nela e que abre.
      orelha.rotation.z = lado * 0.17;
      this.orelhas.push(orelha);
      this.cabeca.add(orelha);

      const olho = new THREE.Mesh(new THREE.SphereGeometry(0.016, 8, 6), toon(0x2b2721));
      olho.position.set(lado * 0.044, 0.01, 0.09);
      this.olhos.push(olho);
      this.cabeca.add(olho);
    }

    this.cabeca.position.set(0, 0.288, 0.152);
    this.corpo.add(this.cabeca);

    // -------------------------------------------------------------- patas
    // a capsula tem altura total `comprimento + 2 × raio` (0,141): com o centro
    // em 0,072 a pata encosta no chao em vez de flutuar
    for (const [lado, frente] of [[-1, 1], [1, 1], [-1, -1], [1, -1]] as const) {
      const pata = new THREE.Mesh(new THREE.CapsuleGeometry(0.028, 0.085, 3, 6), branco);
      pata.position.set(lado * 0.062, 0.072, frente * 0.092);
      this.patas.push(pata);
      this.corpo.add(pata);
    }

    // --------------------------------------------------------------- rabo
    // Um rabo de tres gomos, cada um filho do anterior: girando so o primeiro,
    // a curva inteira acompanha. Rabo de peca unica nao chicoteia — e o
    // chicotear e metade do que faz ele parecer vivo.
    let pai: THREE.Object3D = this.rabo;
    for (let i = 0; i < 3; i++) {
      const gomo = new THREE.Group();
      const malha = new THREE.Mesh(
        new THREE.CapsuleGeometry(0.022 - i * 0.004, 0.075, 3, 6),
        i % 2 === 0 ? cinza : escuro,
      );
      malha.position.y = 0.048;
      gomo.add(malha);
      gomo.position.y = i === 0 ? 0 : 0.094;
      // curva em S: o primeiro gomo tomba para tras e os de cima voltam para a
      // frente. Todos no mesmo angulo dariam uma antena reta.
      gomo.rotation.x = i === 0 ? -0.75 : 0.34;
      pai.add(gomo);
      pai = gomo;
      this.gomosDoRabo.push(gomo);
    }
    this.rabo.position.set(0, 0.19, -0.168);
    this.corpo.add(this.rabo);

    this.group.add(this.corpo);
  }

  /**
   * DEITA EM PÃOZINHO — o Pelusa em cima da mesa suja, no turno do Mania: a
   * barriga encosta no tampo, as patas somem embaixo dele, a cabeça baixa e
   * os olhos meio fechados. Quem decide onde é a cena (`sentarEm` no tampo).
   */
  deitar(sim: boolean): void {
    this.querDeitar = sim;
  }

  get estaDeitado(): boolean {
    return this.deitado > 0.5;
  }

  // ------------------------------------------------------------------ pose

  /*
   * A POSE É UMA MISTURA DE QUATRO, e nunca um estalo de uma para outra: de pé (com a marcha por cima), SENTADO,
   * deitado em pãozinho e a pata esticada (o vidro, o floco). Cada uma tem o seu peso, que anda devagar para o alvo
   * (`aproximar`), e o quadro é a soma.
   *
   * O SENTAR de antes girava o corpo para o lado errado: `rotation.x` positivo baixa a FRENTE, e o gato sentava com a
   * cabeça para baixo e o traseiro empinado, as patas de trás no ar e as da frente dentro do chão (o Renan reparou:
   * "ele dá uma empinada"). Gato sentado de verdade é o contrário: o traseiro no chão, o peito para cima, as patas
   * da frente retas como duas colunas e as de trás dobradas para a frente do lado da coxa, com o rabo enrolado no
   * chão em volta. A pose sentada é escrita no MUNDO (onde cada pata fica, de que jeito) e convertida para dentro do
   * corpo uma vez só, no construtor (`montarSentado`), girando o corpo em volta do QUADRIL.
   */
  private sent = 0;
  private marcha = 0;
  private passada = 0;
  private alcance = 0;
  private relogio = 0;
  /** o olhar de parado: para onde ele vira a cabeça, sorteado de tempos em tempos */
  private olharAlvo = { y: 0, x: 0 };
  private olhar = { y: 0, x: 0 };
  private proximoOlhar = 1.5;
  private piscarEm = 2.2;
  private piscando = -1;
  private orelhaEm = 3.5;
  private orelhaTique = -1;
  private orelhaDaVez = 0;
  /** sorteio só da pose (o do cérebro fica intacto: mexer nele mudaria o passeio) */
  private sementeDaPose = 7151;
  private sentado!: {
    corpo: { y: number; z: number; x: number };
    patas: Array<{ pos: THREE.Vector3; rot: number }>;
    /** de onde a pata parte para esticar, e onde ela chega, no mundo do bicho */
    pataAlta: THREE.Vector3;
  };

  private sortear(): number {
    let x = this.sementeDaPose;
    x ^= x << 13; x ^= x >>> 17; x ^= x << 5;
    this.sementeDaPose = x >>> 0;
    return (this.sementeDaPose % 100000) / 100000;
  }

  /** a pose sentada, do mundo do bicho para dentro do corpo (chamada uma vez, depois de montar) */
  private montarSentado(): void {
    const giro = -0.5;
    // o quadril: o corpo gira em volta dele, e depois desce até a coxa encostar no chão
    const quadril = new THREE.Vector3(0, 0.1, -0.1);
    const R = new THREE.Matrix4().makeRotationX(giro);
    const pos = quadril.clone().sub(quadril.clone().applyMatrix4(R));
    pos.y -= 0.08;
    const M = new THREE.Matrix4().makeTranslation(pos.x, pos.y, pos.z).multiply(R);
    const inversa = M.clone().invert();
    const dentro = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z).applyMatrix4(inversa);
    this.sentado = {
      corpo: { x: giro, y: pos.y, z: pos.z },
      patas: [
        // as da frente: retas, em pé, um tico abertas e à frente do peito
        { pos: dentro(-0.05, 0.0705, 0.072), rot: -giro },
        { pos: dentro(0.05, 0.0705, 0.072), rot: -giro },
        // as de trás: dobradas, deitadas para a frente do lado da coxa
        { pos: dentro(-0.078, 0.03, -0.035), rot: -1.42 - giro },
        { pos: dentro(0.078, 0.03, -0.035), rot: -1.42 - giro },
      ],
      pataAlta: new THREE.Vector3(),
    };
  }

  /**
   * Tudo por seno e por peso, como o resto do jogo.
   *
   * O rabo tem TRES velocidades diferentes por gomo (`fase * k` com `k`
   * crescendo): e a defasagem que faz a ponta chegar depois da base e a curva
   * parecer um chicote, em vez de uma barra rigida balancando.
   */
  protected animar(dt: number, { andando, sentado, carinho, fase }: PoseDoBicho): void {
    if (!this.sentado) this.montarSentado();
    const aproximar = (de: number, para: number, k: number) => de + (para - de) * (1 - Math.exp(-dt * k));
    const suave = (t: number) => t * t * (3 - 2 * t);
    this.relogio += dt;

    // ------------------------------------------------------------- os pesos
    this.marcha = aproximar(this.marcha, andando ? 1 : 0, 7);
    this.sent = aproximar(this.sent, sentado && !andando ? 1 : 0, 4.2);
    this.deitado = aproximar(this.deitado, this.querDeitar ? 1 : 0, 5);
    const s = suave(Math.min(1, this.sent));
    const m = this.marcha;
    // a pata esticada: o floco (a cena diz quanto) ou o toque no vidro (o bicho conta o tempo)
    let alvoDaPata = this.alcanceDoFloco ?? 0;
    if (this.toqueNoVidro > 0) {
      this.toqueNoVidro = Math.max(0, this.toqueNoVidro - dt / 1.12);
      const t = 1 - this.toqueNoVidro;
      // sobe, encosta duas vezes no vidro (tap-tap) e desce
      alvoDaPata = Math.max(alvoDaPata, Math.sin(Math.PI * t) ** 1.5 * (0.88 + 0.12 * Math.cos(t * Math.PI * 6)));
    }
    this.alcance = this.alcanceDoFloco !== null ? alvoDaPata : aproximar(this.alcance, alvoDaPata, 14);
    const a = this.alcance;

    // a marcha: um relógio próprio, só anda quando ele anda (a passada não pula ao mudar de ritmo)
    if (andando) this.passada += dt * 9.5;
    const phi = this.passada;

    // ------------------------------------------------------------- o corpo
    const respira = Math.sin(fase * 1.7) * 0.005;
    const balanco = (0.5 - 0.5 * Math.cos(phi * 2)) * 0.009 * m;
    const sc = this.sentado.corpo;
    let cy = THREE.MathUtils.lerp(respira + balanco, sc.y + respira * 0.6, s);
    let cz = sc.z * s;
    let cx = sc.x * s;
    // esticando a pata sentado, o peito vai um tico para a frente junto
    cx += 0.1 * a * s;
    let cr = Math.sin(phi) * 0.028 * m;
    // o ronronar: um tremidinho miúdo, só no carinho
    cy += Math.sin(this.relogio * 55) * 0.0008 * carinho;
    // o pãozinho por cima de tudo: a barriga no tampo, as patas somem embaixo
    const d = this.deitado;
    cy = THREE.MathUtils.lerp(cy, -0.072, d);
    cz *= 1 - d;
    cx *= 1 - d;
    cr *= 1 - d;
    this.corpo.position.set(0, cy, cz);
    this.corpo.rotation.set(cx, 0, cr);

    // ------------------------------------------------------------- as patas
    for (let i = 0; i < 4; i++) {
      const lado = i % 2 === 0 ? -1 : 1;
      const frente = i < 2 ? 1 : -1;
      // em pé, e a passada em DIAGONAL (dianteira esquerda com traseira direita): a pata vai e volta, e só levanta
      // do chão na ida — na volta ela empurra o corpo, encostada
      const ph = phi + (i === 0 || i === 3 ? 0 : Math.PI);
      const vai = Math.cos(ph);
      const px = lado * 0.062;
      const pz = frente * 0.092 + Math.sin(ph) * 0.03 * m;
      const py = 0.072 + Math.max(0, vai) * 0.022 * m;
      const pr = -Math.sin(ph) * 0.2 * m;
      const sp = this.sentado.patas[i];
      const pata = this.patas[i];
      const k = s * (1 - d);
      pata.position.set(
        THREE.MathUtils.lerp(px, sp.pos.x, k),
        THREE.MathUtils.lerp(py, sp.pos.y, k),
        THREE.MathUtils.lerp(pz, sp.pos.z, k),
      );
      pata.rotation.set(THREE.MathUtils.lerp(pr, sp.rot, k), 0, 0);
      // no pãozinho as patas DOBRAM para dentro da barriga: o corpo desce 7 cm e, sem isso, elas atravessavam o
      // tampo da mesa (ou o banquinho) por baixo
      if (d > 0.001) {
        pata.position.y = THREE.MathUtils.lerp(pata.position.y, 0.146, d);
        pata.position.z = THREE.MathUtils.lerp(pata.position.z, frente * 0.075, d);
      }
    }
    // a pata esticada (a da frente esquerda): sobe para a frente e para cima, a ponta virada para o alvo
    if (a > 0.0005) {
      const base = this.patas[0];
      const alta = this.sentado.pataAlta;
      // o ponto alto, no quadro do corpo de agora: em pé e sentado ele fica no mesmo lugar do mundo
      alta.set(-0.07, 0.205, 0.2);
      this.corpo.updateMatrix();
      alta.applyMatrix4(this.corpo.matrix.clone().invert());
      const k = suave(Math.min(1, a));
      base.position.lerp(alta, k);
      base.rotation.x = THREE.MathUtils.lerp(base.rotation.x, -1.15 - cx, k);
    }

    // ------------------------------------------------------------- o rabo
    // em pé parado: o S de sempre; andando: em pé com a ponta em gancho (o "?" de gato contente);
    // sentado: deitado no chão, enrolado de lado em volta das patas; deitado: junto do corpo
    const forte = 0.45 + 0.55 * m;
    for (let i = 0; i < this.gomosDoRabo.length; i++) {
      const g = this.gomosDoRabo[i];
      const ondaZ = Math.sin(fase * (2.1 + i * 0.9) - i * 0.6) * ((0.1 + i * 0.075) * forte + carinho * 0.1);
      const ondaX = i === 0 ? Math.sin(fase * 1.3) * 0.1 * forte : Math.sin(fase * 1.9 - i) * 0.05 * forte;
      const dePe = i === 0 ? -0.75 : 0.34;
      const andandoX = i === 0 ? -0.32 : i === 1 ? 0.12 : 0.55;
      // sentado: a base aponta para trás rente ao chão, e os de cima dobram de lado
      const sentadoX = i === 0 ? -1.95 - sc.x : i === 1 ? 0.12 : 0.04;
      const sentadoZ = i === 0 ? 0 : i === 1 ? 0.95 : 1.1;
      let rx = THREE.MathUtils.lerp(dePe, andandoX, m) + ondaX;
      let rz = ondaZ;
      rx = THREE.MathUtils.lerp(rx, sentadoX + ondaX * 0.3, s);
      // sentado só a PONTA bate, devagar (o gato quieto mexe o fim do rabo)
      rz = THREE.MathUtils.lerp(rz, sentadoZ + (i === 2 ? Math.sin(fase * 1.6) * 0.35 : ondaZ * 0.15), s);
      if (d > 0.001) {
        rx = THREE.MathUtils.lerp(rx, i === 0 ? -1.45 : 0.12, d);
        rz *= 1 - d * (i < 2 ? 0.8 : 0.3);
      }
      g.rotation.x = rx;
      g.rotation.z = rz;
    }

    // ------------------------------------------------------------- a cabeça
    // parado ele olha em volta de verdade: escolhe um lado, vira com calma, fica, e escolhe outro
    this.proximoOlhar -= dt;
    if (this.proximoOlhar <= 0) {
      this.proximoOlhar = 2.2 + this.sortear() * 3.4;
      this.olharAlvo.y = (this.sortear() - 0.5) * 0.9;
      this.olharAlvo.x = (this.sortear() - 0.55) * 0.3;
    }
    const livre = (1 - m) * (1 - a) * (1 - carinho);
    this.olhar.y = aproximar(this.olhar.y, this.olharAlvo.y * livre, 3);
    this.olhar.x = aproximar(this.olhar.x, this.olharAlvo.x * livre, 3);
    // a cabeça fica na horizontal sentado (o corpo deitou para trás; ela não)
    let hx = -cx * 0.88 + this.olhar.x;
    // andando, o aceno leve da passada
    hx += Math.sin(phi * 2 + 0.6) * 0.035 * m;
    // carinho: o queixo sobe para a mão e a cabeça esfrega de lado
    hx -= carinho * 0.24;
    const esfrega = Math.sin(this.relogio * 2.4) * 0.2 * carinho;
    // a pata no vidro / no floco: os olhos vão junto (para cima e para a frente)
    hx -= 0.2 * a;
    let hy = this.olhar.y - 0.2 * a * (this.alcanceDoFloco !== null ? 1 : 0);
    // o pãozinho: a cabeça baixa e quieta
    hx = THREE.MathUtils.lerp(hx, 0.22, d);
    hy *= 1 - d * 0.6;
    this.cabeca.rotation.set(hx, hy, esfrega * (1 - d));

    // ------------------------------------------------------------- orelhas
    this.orelhaEm -= dt;
    if (this.orelhaEm <= 0) {
      this.orelhaEm = 2.8 + this.sortear() * 4.5;
      this.orelhaTique = 0;
      this.orelhaDaVez = this.sortear() < 0.5 ? 0 : 1;
    }
    let tique = 0;
    if (this.orelhaTique >= 0) {
      this.orelhaTique += dt;
      const t = this.orelhaTique / 0.32;
      if (t >= 1) this.orelhaTique = -1;
      else tique = Math.sin(Math.PI * t) * (1 + 0.4 * Math.sin(Math.PI * 3 * t));
    }
    for (let i = 0; i < this.orelhas.length; i++) {
      const lado = i === 0 ? -1 : 1;
      const mexe = i === this.orelhaDaVez ? tique : 0;
      // contente (carinho), as orelhas relaxam um tico para trás e para fora
      this.orelhas[i].rotation.z = lado * (0.17 + carinho * 0.12 + mexe * 0.32) + Math.sin(fase * 2.3 + i * 1.7) * 0.03 * lado;
      this.orelhas[i].rotation.x = -carinho * 0.22 - mexe * 0.25 + d * 0.1;
    }

    // ------------------------------------------------------------- os olhos
    this.piscarEm -= dt;
    if (this.piscarEm <= 0) {
      this.piscarEm = 2.4 + this.sortear() * 4;
      this.piscando = 0;
    }
    let pisca = 0;
    if (this.piscando >= 0) {
      this.piscando += dt;
      const t = this.piscando / 0.16;
      if (t >= 1) this.piscando = -1;
      else pisca = Math.sin(Math.PI * t);
    }
    // no carinho ele fecha os olhos de contente (e deitado, de preguiça)
    const abertura = Math.min(1 - carinho * 0.85, 1 - this.deitado * 0.6, 1 - pisca * 0.9);
    for (const olho of this.olhos) olho.scale.y = Math.max(0.1, abertura);
  }
}
