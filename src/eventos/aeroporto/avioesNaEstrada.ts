import * as THREE from 'three';
import { PALETTE as P } from '../../palette';
import { flat, toon } from '../../core/materials';
import { fundir } from '../../world/fundir';
import { haloDeLampada } from '../../world/furniture';
import { por } from '../../world/moveisDaBoutique';
import { AVIAO, aviaoBebito } from '../../world/aeroporto/aviaoBebito';
import { POUSO, RUMO_DO_POUSO, naPistaDePouso } from '../../world/aeroporto/avenidaDoAeroporto';

/**
 * ============================================= OS AVIÕES VISTOS DA ESTRADA
 *
 * O pedido do Renan (2026-12-23): "quando estivermos chegando perto poderemos ver aviões
 * ou aterrissando ou decolando". São dois, os mesmos aviões da WMB Airlines do pátio:
 *
 *  - O POUSO: vem de trás do carro, passa por cima da avenida (a asa e a sombra em cima
 *    dos dois), encosta os pneus com fumacinha, baixa o nariz, freia e sai pelo lado de lá;
 *  - A DECOLAGEM: espera a vez na pista de táxi, alinha, acelera do lado do carro, levanta
 *    o nariz, recolhe o trem e some virando por cima do terminal.
 *
 * CADA VOO É UMA TABELA: a trajetória inteira é calculada uma vez, no começo, e o quadro só
 * lê a posição daquele segundo. Por isso o voo é o mesmo em qualquer celular, a qualquer
 * quantidade de quadros, e o teste pode parar o relógio em qualquer momento.
 *
 * Tudo mora no quadro da avenida (`x` o lado, `z` os metros até o terminal).
 */

const V = THREE.Vector3;
const PASSO = 0.05;
const GRAU = Math.PI / 180;
const suave = (t: number): number => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); };

export interface Pose { x: number; y: number; z: number; giro: number; nariz: number; tomba: number; v: number }

/** a tabela de um voo: sete números a cada `PASSO` segundos, a partir de `t0` */
class Trajeto {
  private readonly dados: number[] = [];
  constructor(readonly t0: number) {}
  por(p: Pose): void { this.dados.push(p.x, p.y, p.z, p.giro, p.nariz, p.tomba, p.v); }
  get fim(): number { return this.t0 + (this.dados.length / 7 - 1) * PASSO; }
  em(t: number, alvo: Pose): Pose {
    const n = this.dados.length / 7, k = Math.max(0, Math.min(n - 1.001, (t - this.t0) / PASSO)), i = Math.floor(k), f = k - i;
    const d = (j: number): number => this.dados[i * 7 + j] + (this.dados[(i + 1) * 7 + j] - this.dados[i * 7 + j]) * f;
    alvo.x = d(0); alvo.y = d(1); alvo.z = d(2); alvo.giro = d(3); alvo.nariz = d(4); alvo.tomba = d(5); alvo.v = d(6);
    return alvo;
  }
}

/** onde o pouso cruza a avenida (o segundo zero dele), em metros até o terminal */
export const CRUZA = 243;
/** os segundos do pouso: quando os pneus encostam, contados de quando ele passa por cima */
/** a velocidade de quem vem pousando, em metros por segundo ao longo da avenida */
const DESCENDO = 20.55;
export const TOCA = (CRUZA - POUSO.toque) / DESCENDO;

/** O POUSO: o zero do relógio é a hora em que ele passa por cima da avenida */
function trajetoDoPouso(): Trajeto {
  const t0 = -9, tr = new Trajeto(t0);
  let z = CRUZA, x = 0, giro = RUMO_DO_POUSO, v = 21, virou = 0;
  for (let i = 0; i <= (56 - t0) / PASSO; i++) {
    const t = t0 + i * PASSO;
    if (t <= TOCA) {
      z = CRUZA - DESCENDO * t;
      const d = z - POUSO.toque, p = naPistaDePouso(z, 0);
      const solto = suave(d / 60);
      tr.por({
        x: p.x, y: 10.5 * Math.pow(Math.max(0, d) / 116, 1.25), z: p.z, giro,
        nariz: (3.4 + 3.4 * (1 - solto)) * GRAU, tomba: Math.sin(t * 1.15) * 1.7 * GRAU * solto, v,
      });
      x = p.x; z = p.z;
      continue;
    }
    // no chão: freia até o passo de táxi, e na saída vira para o lado de lá
    const no = t - TOCA;
    v = Math.max(7, v - 4.3 * PASSO);
    if (z < POUSO.saida + 21 && virou < 82 * GRAU) { const passo = Math.min(0.31 * PASSO, 82 * GRAU - virou); virou += passo; giro += passo; }
    x += Math.sin(giro) * v * PASSO;
    z += Math.cos(giro) * v * PASSO;
    // o pulinho de quem encosta, e o nariz baixando
    const pulo = no < 0.55 ? 0.17 * Math.sin((no / 0.55) * Math.PI) : 0;
    tr.por({ x, y: pulo, z, giro, nariz: 6.8 * GRAU * (1 - suave((no - 0.35) / 1.7)), tomba: 0, v });
  }
  return tr;
}

/** os tempos da decolagem, a partir da hora em que ela é liberada: alinhou, acelera, levanta o nariz */
export const ALINHA = 8.8, ACELERA = 10;

/** A DECOLAGEM: o zero é a hora em que a torre libera (ele sai da espera) */
function trajetoDaDecolagem(): Trajeto {
  const tr = new Trajeto(0);
  // a espera: do lado de lá, com o nariz virado para a pista; a entrada é uma curva macia até o meio dela
  const u0 = POUSO.espera, u1 = POUSO.cabeceira - 6, a = naPistaDePouso(u0, POUSO.recuo), b = naPistaDePouso(u0 - 0.5, 0), c = naPistaDePouso(u1, 0);
  const curva = new THREE.QuadraticBezierCurve3(a, b, c), pt = new V(), tg = new V();
  let x = 0, y = 0, z = 0, giro = 0, v = 0, nariz = 0, tomba = 0, sobe = 0, voou = -1;
  for (let i = 0; i <= 34 / PASSO; i++) {
    const t = i * PASSO;
    if (t < ACELERA) {
      const k = suave(t / ALINHA);
      curva.getPointAt(k, pt); curva.getTangentAt(k, tg);
      const antes = giro;
      giro = Math.atan2(tg.x, tg.z);
      if (i && Math.abs(giro - antes) > 3) giro -= Math.sign(giro - antes) * Math.PI * 2;
      x = pt.x; z = pt.z;
      tr.por({ x, y: 0, z, giro, nariz: 0, tomba: 0, v: t < ALINHA ? 3.6 : 0 });
      v = 0;
      continue;
    }
    v = Math.min(35, v + (v < 27 ? 4.7 : 2.2) * PASSO);
    const quer = v > 24 ? Math.min(10.5, (v - 24) * 3.4) : 0;
    nariz += (quer * GRAU - nariz) * (1 - Math.exp(-PASSO * 2.6));
    if (voou < 0 && v > 27) voou = t;
    if (voou > 0) {
      const no = t - voou;
      sobe += (11 * GRAU - sobe) * (1 - Math.exp(-PASSO * 0.75));
      y += Math.sin(sobe) * v * PASSO * suave(no / 1.2);
      // vira para a direita, por cima do terminal, e endireita
      const curvando = suave((no - 2.4) / 2.2) * (1 - suave((no - 9.5) / 3));
      tomba += (24 * GRAU * curvando - tomba) * (1 - Math.exp(-PASSO * 1.6));
      giro -= curvando * 0.105 * PASSO;
    }
    x += Math.sin(giro) * v * PASSO;
    z += Math.cos(giro) * v * PASSO;
    tr.por({ x, y, z, giro, nariz, tomba, v });
  }
  return tr;
}

/** a silhueta do avião deitada no chão, com o pivô no trem: a sombra pintada (a de verdade só existe perto do jogador) */
export function geoDaSombraDoAviao(): THREE.BufferGeometry {
  const f = new THREE.Shape();
  f.moveTo(0, 0); f.quadraticCurveTo(1.8, 1.6, 1.8, 4.4); f.lineTo(1.8, 9.3); f.lineTo(11.9, 14.6); f.lineTo(11.9, 16.2); f.lineTo(1.8, 14.4); f.lineTo(1.5, 19.5); f.lineTo(4.4, 24.6); f.lineTo(4.4, 25.9); f.lineTo(0, 25.4);
  f.lineTo(-4.4, 25.9); f.lineTo(-4.4, 24.6); f.lineTo(-1.5, 19.5); f.lineTo(-1.8, 14.4); f.lineTo(-11.9, 16.2); f.lineTo(-11.9, 14.6); f.lineTo(-1.8, 9.3); f.lineTo(-1.8, 4.4); f.quadraticCurveTo(-1.8, 1.6, 0, 0);
  return new THREE.ShapeGeometry(f, 4).rotateX(-Math.PI / 2).translate(0, 0, 12.3);
}

/** um avião em cena: o modelo, as pás, o trem, as luzes e a sombra pintada (a de verdade só existe perto do carro) */
export class AviaoNaEstrada {
  readonly group = new THREE.Group();
  readonly pose: Pose = { x: 0, y: 0, z: 0, giro: 0, nariz: 0, tomba: 0, v: 0 };
  readonly sombra: THREE.Mesh;
  /** a força dos motores, de 0 a 1: as pás embalam com ela */
  motor = 0.25;
  /** o trem: 1 para baixo, 0 recolhido */
  trem = 1;
  private gira = 0;
  private tempo = 0;
  private farol = 0;
  private readonly pas: THREE.Object3D[];
  private readonly discos: THREE.Mesh[] = [];
  private readonly pernas: THREE.Object3D[];
  private readonly farois: THREE.Sprite[] = [];
  private readonly piscas: THREE.Sprite[] = [];
  private readonly vermelha: THREE.Sprite;
  private readonly corpo: THREE.Object3D;

  constructor(molde: THREE.Object3D) {
    this.group.name = 'aviao-na-estrada';
    this.group.rotation.order = 'YXZ';
    // o pivô é o trem principal: é nele que o avião encosta e gira o nariz
    this.corpo = molde;
    this.corpo.position.set(0, 0, 12.3);
    this.group.add(this.corpo);
    const acha = (n: string): THREE.Object3D => this.corpo.getObjectByName(n)!;
    this.pas = [acha('pas-1'), acha('pas--1')];
    this.pernas = [acha('trem-1'), acha('trem--1'), acha('trem-0')];
    const luz = (x: number, y: number, z: number, tam: number, cor: number, forca = 0.9): THREE.Sprite => {
      const h = haloDeLampada(tam, cor, forca);
      h.position.set(x, y, z);
      h.userData.semSombra = true;
      this.corpo.add(h);
      return h;
    };
    for (const s of [1, -1]) {
      const d = por(this.corpo, new THREE.CircleGeometry(0.79, 28), toon(P.aeroAco, { opacity: 0.45 }), s * 4.7, AVIAO.eixo - 1.87, -8.98);
      d.userData.semSombra = true;
      this.discos.push(d);
      this.farois.push(luz(s * 2.0, AVIAO.eixo - 1.05, -8.7, 2.6, P.aeroLuzQuente));
      this.piscas.push(luz(s * 11.95, AVIAO.eixo - 0.1, -14.9, 1.5, 0xffffff));
    }
    this.farois.push(luz(0, 1.15, -3.2, 1.9, P.aeroLuzQuente));
    this.vermelha = luz(0, AVIAO.eixo - AVIAO.raio - 0.1, -11, 1.5, P.aeroLuzVermelha);
    // a sombra pintada: a silhueta do avião deitada no chão, para quando ele está longe do carro
    this.sombra = new THREE.Mesh(geoDaSombraDoAviao(), flat(P.sombraDeContato, 0.3, true).clone());
    this.sombra.renderOrder = 6;
    this.sombra.userData.semSombra = true;
    this.sombra.visible = false;
  }

  /** pisca os faróis uma vez, para quem está olhando da luneta (`mirante.ts`) */
  piscarFarol(): void { this.farol = 0.5; }

  /** `perto`: 1 quando a sombra de verdade o alcança (e a pintada some) */
  update(dt: number, perto: number): void {
    const { pose: p, group: g } = this;
    this.tempo += dt;
    g.position.set(p.x, p.y, p.z);
    g.rotation.set(-p.nariz, p.giro, p.tomba);
    this.gira += (this.motor - this.gira) * Math.min(1, dt * 1.4);
    for (const pa of this.pas) pa.rotation.z += dt * this.gira * 34;
    for (const d of this.discos) d.visible = this.gira > 0.4;
    this.pernas.forEach((perna, i) => {
      const u = 1 - this.trem;
      if (i === 2) perna.rotation.x = -u * 1.5; else perna.rotation.z = (i ? 1 : -1) * u * 1.5;
      perna.visible = this.trem > 0.02;
    });
    // o clarão duplo da ponta das asas e o vermelho da barriga
    const c = this.tempo % 1.25, claro = c < 0.07 || (c > 0.17 && c < 0.24);
    for (const s of this.piscas) s.visible = claro;
    // (a piscada do farol: apaga e volta forte)
    this.farol = Math.max(0, this.farol - dt);
    const f = this.farol;
    for (const s of this.farois) { s.visible = f < 0.28 || f > 0.46; if (s.userData.tam === undefined) s.userData.tam = s.scale.x; s.scale.setScalar((s.userData.tam as number) * (f > 0 && f < 0.28 ? 1 + 1.6 * Math.sin((f / 0.28) * Math.PI) : 1)); }
    this.vermelha.visible = (this.tempo % 1.1) < 0.16;
    // a sombra pintada: no chão, para onde o sol a empurra; mais fraca quanto mais alto ele está
    const m = this.sombra.material as THREE.MeshBasicMaterial;
    m.opacity = 0.34 * (1 - perto) * Math.max(0, 1 - p.y / 42);
    this.sombra.visible = g.visible && m.opacity > 0.01;
    this.sombra.position.set(p.x - p.y * this.sol.x, 0.03, p.z - p.y * this.sol.z);
    this.sombra.rotation.y = p.giro;
  }
  /** para onde o sol empurra a sombra, por metro de altura, no quadro da avenida */
  readonly sol = { x: 14 / 20, z: 9 / 20 }; // (o sol de sempre do jogo: o motor não lê o `sunDir` da cena)
}

export type SomDoAviao = 'aviaoPassando' | 'pneuNaPista' | 'aviaoSubindo' | 'turbina';

export class AvioesNaEstrada {
  readonly group = new THREE.Group();
  readonly pouso: AviaoNaEstrada;
  readonly decolagem: AviaoNaEstrada;
  /** os relógios (o teste os lê e os põe): o do pouso, com zero na passagem; o da decolagem, com zero na liberação */
  relogios = { pouso: -99, decolagem: -1 };
  aoSoar: ((som: SomDoAviao) => void) | null = null;
  /** passou por quem está na estrada (o vento nas palmeiras, o carro nas molas) */
  aoPassar: (() => void) | null = null;
  /** quantos segundos faltam para o que pousa passar por quem está na estrada: parado na faixa ele passa no zero do relógio; de frente, na volta, uns 3 s depois */
  falta = 99;
  aoTocar: (() => void) | null = null;
  aoSubir: (() => void) | null = null;
  private readonly tPouso = trajetoDoPouso();
  private readonly tSobe = trajetoDaDecolagem();
  private readonly fumaca: THREE.InstancedMesh;
  private readonly bafo: Array<{ x: number; z: number; t: number; e: number; vx: number; vz: number }> = [];
  private readonly m = new THREE.Matrix4();
  private readonly q = new THREE.Quaternion();
  private readonly e = new V();
  private readonly p = new V();
  private readonly olhar = new V();
  private readonly feitos = new Set<string>();

  constructor(viraOSol: boolean) {
    this.group.name = 'avioes-na-estrada';
    const molde = fundir(aviaoBebito(false, true));
    const outro = molde.clone();
    this.pouso = new AviaoNaEstrada(molde);
    this.decolagem = new AviaoNaEstrada(outro);
    for (const a of [this.pouso, this.decolagem]) {
      if (viraOSol) { a.sol.x *= -1; a.sol.z *= -1; }
      this.group.add(a.group, a.sombra);
    }
    this.pouso.group.visible = false;
    this.fumaca = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 2), toon(0xf4f2ee, { opacity: 0.55, glow: 0.2 }), 28);
    this.fumaca.count = 0;
    this.fumaca.frustumCulled = false;
    this.fumaca.userData.semSombra = true;
    this.fumaca.name = 'fumaca-dos-pneus';
    this.group.add(this.fumaca);
    this.tSobe.em(0, this.decolagem.pose);
  }

  /** o pouso vem vindo: passa por cima da avenida daqui a `em` segundos */
  pousar(em: number): void {
    if (this.relogios.pouso > -90) return;
    this.relogios.pouso = -em;
    this.pouso.group.visible = true;
  }

  /** a torre libera o que está esperando: ele alinha e decola */
  decolar(): void {
    if (this.relogios.decolagem < 0) this.relogios.decolagem = 0;
  }

  /** volta tudo ao começo: o mirante do estacionamento vê um avião atrás do outro */
  rearmar(): void {
    this.relogios.pouso = -99;
    this.relogios.decolagem = -1;
    this.feitos.clear();
    this.bafo.length = 0;
    this.pouso.group.visible = false;
    this.pouso.sombra.visible = false;
    this.decolagem.group.visible = true;
    this.decolagem.trem = 1;
    this.tSobe.em(0, this.decolagem.pose);
  }

  /** para onde o sol da cena empurra as sombras pintadas (o `sunDir` dela) */
  sol(dir: readonly [number, number, number]): void {
    for (const a of [this.pouso, this.decolagem]) { a.sol.x = dir[0] / dir[1]; a.sol.z = dir[2] / dir[1]; }
  }

  get pousando(): boolean { return this.relogios.pouso > -90; }
  get decolando(): boolean { return this.relogios.decolagem >= 0; }

  private umaVez(nome: string, quando: boolean, faz: () => void): void {
    if (!quando || this.feitos.has(nome)) return;
    this.feitos.add(nome);
    faz();
  }

  /** `v` é a velocidade do carro na direção do terminal (sem ela, quem olha está parado longe, no mirante, e vale o relógio) */
  update(dt: number, carro: { x: number; z: number; v?: number }): void {
    const r = this.relogios;
    const dist = (p: Pose): number => Math.hypot(p.x - carro.x, p.z - carro.z);
    const alcance = (p: Pose): number => 1 - suave((dist(p) - 9) / 12);
    // ------------------------------------------------ o pouso
    if (this.pousando) {
      r.pouso += dt;
      const a = this.pouso, t = r.pouso;
      this.tPouso.em(t, a.pose);
      a.motor = t < TOCA ? 0.75 : t < TOCA + 1 ? 0.3 : t < TOCA + 3.6 ? 0.95 : 0.35; // (o reverso)
      // (o som leva 2,7 s para crescer: ele começa antes, para o auge cair na hora em que o avião passa)
      this.falta = carro.v === undefined ? -t : (CRUZA - DESCENDO * t - carro.z) / (DESCENDO - carro.v);
      this.umaVez('passando', this.falta < 2.7, () => this.aoSoar?.('aviaoPassando'));
      this.umaVez('passou', this.falta < 0.35, () => this.aoPassar?.());
      this.umaVez('tocou', t >= TOCA, () => { this.fumegar(); this.aoSoar?.('pneuNaPista'); this.aoTocar?.(); });
      if (t > this.tPouso.fim - 0.2) a.group.visible = false;
      a.update(dt, alcance(a.pose));
    }
    // ------------------------------------------------ a decolagem (antes da liberação ele espera, com os motores em marcha lenta)
    {
      const a = this.decolagem;
      if (this.decolando) r.decolagem += dt;
      const t = Math.max(0, r.decolagem);
      this.tSobe.em(t, a.pose);
      a.motor = t < ALINHA ? 0.35 : t < ACELERA ? 0.6 + 0.4 * suave((t - ALINHA) / (ACELERA - ALINHA)) : 1;
      this.umaVez('alinhou', t > ALINHA - 0.4, () => this.aoSoar?.('turbina'));
      this.umaVez('acelerou', t > ACELERA + 1.2, () => this.aoSoar?.('aviaoSubindo'));
      this.umaVez('subiu', a.pose.y > 1.2, () => this.aoSubir?.());
      a.trem = a.pose.y > 3.5 ? Math.max(0, a.trem - dt / 2.2) : 1;
      if (t > this.tSobe.fim - 0.2) a.group.visible = false;
      a.update(dt, alcance(a.pose));
    }
    this.soltarFumaca(dt);
  }

  /** a fumacinha dos pneus: duas nuvens de cada lado, que crescem e ficam para trás */
  private fumegar(): void {
    const p = this.pouso.pose, c = Math.cos(p.giro), s = Math.sin(p.giro);
    for (const lado of [-1.75, 1.75]) for (let i = 0; i < 12; i++) {
      const k = i / 11;
      this.bafo.push({ x: p.x + c * lado - s * k * 5.2 * -1, z: p.z - s * lado + c * k * 5.2, t: -k * 0.22, e: 0.5 + ((i * 7) % 5) * 0.14, vx: s * 3.4 + c * (((i * 3) % 5) - 2) * 0.3, vz: c * 3.4 - s * (((i * 3) % 5) - 2) * 0.3 });
    }
  }

  private soltarFumaca(dt: number): void {
    let n = 0;
    for (const b of this.bafo) {
      b.t += dt;
      if (b.t < 0 || b.t > 2.1) continue;
      const k = b.t / 2.1, some = 1 - suave((k - 0.45) / 0.55);
      b.x += b.vx * dt * (1 - k); b.z += b.vz * dt * (1 - k);
      const t = b.e * (0.35 + 2.1 * Math.sqrt(k)) * some;
      this.m.compose(this.p.set(b.x, 0.25 + k * 1.5 * b.e, b.z), this.q, this.e.set(t, t * 0.8, t));
      this.fumaca.setMatrixAt(n++, this.m);
    }
    this.fumaca.count = n;
    if (n) this.fumaca.instanceMatrix.needsUpdate = true;
    if (!n && this.bafo.length && this.bafo[0].t > 2.2) this.bafo.length = 0;
  }

  /**
   * Para onde vale a pena olhar agora: o ponto do mundo do avião da vez e o quanto ele chama
   * a atenção (0 a 1). A câmera da viagem só se inclina um pouco para lá.
   */
  atencao(): { ponto: THREE.Vector3; peso: number } {
    const r = this.relogios, t = r.pouso, d = r.decolagem;
    const doPouso = this.pousando ? suave((t + 0.6) / 1.2) * (1 - suave((t - TOCA - 3.2) / 1.6)) : 0;
    const daSubida = d > 0 ? suave((d - ACELERA) / 1.5) * (1 - suave((d - ACELERA - 14) / 3)) : 0;
    const a = doPouso >= daSubida ? this.pouso : this.decolagem;
    this.olhar.set(a.pose.x, a.pose.y + 3, a.pose.z).applyMatrix4(this.group.matrixWorld);
    return { ponto: this.olhar, peso: Math.max(doPouso, daSubida) };
  }
}
