import * as THREE from 'three';
import { toon } from '../../../core/materials';
import type { VozDaFala } from '../../../core/types';
import { PALETTE as P } from '../../../palette';
import type { AreaDoBicho, PoseDoBicho } from '../Bicho';
import { Funcionario, tom } from './Funcionario';

/**
 * O PIBBLE, o filhote que é CEO da WMB Airlines (pedido do Renan, 2026-12-22: "nós gostamos muito do cachorrinho pibble, o
 * filhote, que virou meme… seria legal se o CEO do aeroporto fosse um pibble"). O meme é o do banho na barriga ("Wash my
 * belly"), dito com voz de bebê — e é a frase que manda na empresa.
 *
 * O que faz ler filhote de pibble: a cabeça grande e larga com o risco branco até o focinho curto, a orelha que dobra na
 * ponta, o olhão molhado com a sobrancelha de dó, a pele sobrando na testa, a barriga rosa e redonda maior que ele, e as
 * patas brancas de almofada rosa. De gravata, sempre.
 *
 * Ele despacha DE BARRIGA PARA CIMA (`tarefa = 'banho'`): o corpo inteiro tomba em volta do quadril, as patas da frente dobram
 * no peito e as de trás abrem. Com a barriga sendo lavada (`coceguinha`, 0 a 1), a perninha dispara sozinha.
 */
const TRONCO: readonly [number, number, number] = [0.168, 0.185, 0.15];
const MEIO = 0.285;

export class Pibble extends Funcionario {
  static readonly voz: VozDaFala = { nome: 'Pibble', cor: P.falaPibble };
  tarefa: 'esperar' | 'banho' | 'exigir' | 'carimbar' | 'dormir' = 'esperar';
  /** a barriga sendo lavada (0 a 1): a perninha bate e o olho fecha */
  coceguinha = 0;
  private readonly orelhas: THREE.Group[] = [];
  private readonly rabo = new THREE.Group();
  private readonly boca = new THREE.Group();
  private readonly gravata = new THREE.Group();
  private abre = 0;
  private deitado = 0;

  constructor(area: AreaDoBicho) {
    super(area, { velocidade: 0.7, descansoMin: 2, descansoMax: 5, semente: 2025 }, {
      quadril: 0.12, perna: 0.085, cranio: [0.178, 0.152, 0.158], cabeca: [0, 0.565, 0.03], ombro: [0.135, 0.385, 0.06], cima: 0.085, baixo: 0.09,
    });
    this.montar(); this.fechar('pibble');
  }

  private montar(): void {
    const c = this.corpo, h = this.cabeca, pelo = P.pibblePelo, esc = P.pibblePeloEscuro, branco = P.pibbleBranco, rosa = P.pibbleRosa;
    // ---- as pernas: a coxa gorda, a meia branca e as almofadas (de barriga para cima, são elas que aparecem)
    const pata = (g: THREE.Object3D, y: number, r: number, frente: number): void => {
      this.esfera(g, branco, r * 1.06, r * 0.82, r * 1.3, 0, y, frente, 16); for (const k of [-1, 0, 1]) this.esfera(g, branco, r * 0.38, r * 0.42, r * 0.42, k * r * 0.6, y - r * 0.12, frente + r * 1.06 - Math.abs(k) * r * 0.14, 10);
      this.esfera(g, rosa, r * 0.52, r * 0.16, r * 0.46, 0, y - r * 0.74, frente - r * 0.05, 12); for (const k of [-1, 0, 1]) this.esfera(g, rosa, r * 0.2, r * 0.12, r * 0.22, k * r * 0.5, y - r * 0.62, frente + r * 0.76 - Math.abs(k) * r * 0.16, 8);
    };
    this.pernas.forEach((p) => { this.esfera(p, pelo, 0.066, 0.075, 0.072, 0, -0.012, -0.004, 16); this.capsula(p, pelo, 0.043, 0.04, 0, -0.055, 0); pata(p, -0.088, 0.043, 0.016); });
    this.bracos.forEach((b, i) => { this.esfera(b, pelo, 0.055, 0.06, 0.056, 0, -0.012, 0, 14); this.capsula(b, pelo, 0.04, this.m.cima - 0.02, 0, -this.m.cima / 2, 0); const a = this.antebracos[i]; this.capsula(a, branco, 0.0375, this.m.baixo - 0.03, 0, -this.m.baixo / 2 + 0.008, 0); const m = new THREE.Group(); m.rotation.x = 0.2; this.maos[i].add(m); pata(m, 0.012, 0.041, 0.006); });
    // ---- o tronco: o peito branco e a BARRIGA
    const t = new THREE.Group(); t.position.y = MEIO; c.add(t);
    this.esfera(t, pelo, ...TRONCO, 0, 0, 0, 30);
    this.esfera(t, pelo, 0.142, 0.09, 0.118, 0, 0.115, 0.012, 22);
    this.remendo(0, 0.62, (a) => 0.42 + 0.1 * Math.sin(a), toon(branco), 0.011, t, TRONCO);
    this.remendo(0, -0.22, (a) => 0.86 + 0.07 * Math.sin(a * 2 + 0.5) + 0.05 * Math.sin(a), toon(rosa), 0.008, t, TRONCO, 48);
    this.esfera(t, rosa, 0.122, 0.13, 0.078, 0, -0.045, 0.092, 26); // (a barriga que sobra)
    const um = this.malha(t, new THREE.TorusGeometry(0.0085, 0.0032, 6, 14), tom(rosa, 0.84), 0, -0.05, 0.1705); void um;
    for (const [x, y] of [[-0.055, 0.03], [0.055, 0.03], [-0.062, -0.075], [0.062, -0.075]] as const) this.esfera(t, tom(rosa, 0.88), 0.0062, 0.0062, 0.003, x, y, 0.092 + 0.078 * Math.sqrt(Math.max(0, 1 - (x / 0.122) ** 2 - ((y + 0.045) / 0.13) ** 2)) + 0.0004, 8);
    // ---- o rabinho grosso, que não para
    this.rabo.name = 'rabo'; this.rabo.position.set(0, 0.2, -0.135); this.rabo.rotation.x = -2.3; c.add(this.rabo); for (let i = 0; i < 4; i++) this.esfera(this.rabo, i > 2 ? branco : pelo, 0.028 - i * 0.004, 0.032, 0.028 - i * 0.004, 0, 0.018 + i * 0.03, i * i * 0.003, 12);
    // ---- a gravata: a gola, o nó e a tira que cai para o lado em cima da barriga
    this.malha(c, new THREE.TorusGeometry(0.098, 0.015, 10, 34).rotateX(Math.PI / 2 - 0.22), P.ceoOuro, 0, 0.432, 0.022);
    this.gravata.name = 'gravata'; this.gravata.position.set(0, 0.418, 0.146); c.add(this.gravata);
    const tira = (l0: number, l1: number, a: number, y: number): THREE.BufferGeometry => { const s = new THREE.Shape(); s.moveTo(-l0, 0); s.lineTo(l0, 0); s.lineTo(l1, -a * 0.8); s.lineTo(0, -a); s.lineTo(-l1, -a * 0.8); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2 }).translate(0, y, 0); };
    this.malha(this.gravata, tira(0.021, 0.014, 0.036, 0.012), tom(P.aeroCoral, 0.86), 0, 0, 0.006); this.malha(this.gravata, tira(0.013, 0.031, 0.15, 0), P.aeroCoral, 0, -0.016, 0.003);
    for (const k of [0.055, 0.09]) { const r = this.malha(this.gravata, new THREE.BoxGeometry(0.026 + k * 0.26, 0.009, 0.004), P.ceoOuro, 0, -0.016 - k, 0.0115); r.rotation.z = 0.35; }
    // ---- a cabeça larga, com o risco branco e a pele sobrando
    this.esfera(h, pelo, ...this.m.cranio, 0, 0, 0, 30);
    for (const s of [-1, 1]) this.esfera(h, pelo, 0.078, 0.078, 0.078, s * 0.105, -0.055, 0.048, 18);
    this.remendo(0, 0.24, (a) => { const q = Math.abs(Math.sin(a)); return 0.13 + 0.46 * q ** 3; }, toon(branco), 0.004);
    this.esfera(h, branco, 0.092, 0.066, 0.078, 0, -0.058, 0.122, 24); for (const s of [-1, 1]) this.esfera(h, branco, 0.052, 0.05, 0.056, s * 0.04, -0.075, 0.142, 18);
    this.esfera(h, P.pibbleNariz, 0.036, 0.026, 0.024, 0, -0.022, 0.196, 16); this.esfera(h, 0xffffff, 0.011, 0.006, 0.004, -0.01, -0.009, 0.216, 8); this.capsula(h, P.pibbleNariz, 0.0035, 0.018, 0, -0.056, 0.198);
    for (const s of [-1, 1]) { this.tubo(h, P.pibbleNariz, [[0, -0.07, 0.199], [s * 0.022, -0.085, 0.197], [s * 0.05, -0.078, 0.183], [s * 0.066, -0.062, 0.165]], 0.0036, 14, 5); for (let k = 0; k < 3; k++) this.esfera(h, tom(P.pibbleNariz, 1.4), 0.003, 0.003, 0.002, s * (0.045 + (k % 2) * 0.014), -0.05 - k * 0.011, 0.191 - (k % 2) * 0.008, 6); }
    // a boca que abre: o "ahh" e a língua
    this.boca.name = 'boca'; this.boca.position.set(0, -0.088, 0.176); h.add(this.boca); this.esfera(this.boca, 0x7c3b46, 0.03, 0.026, 0.016, 0, -0.008, 0.004, 14); this.esfera(this.boca, 0xf58a97, 0.02, 0.024, 0.012, 0, -0.018, 0.013, 12); this.boca.scale.set(1, 0.05, 1);
    for (const y of [0.42, 0.62]) for (const s of [-1, 1]) { const q = [0.05, 0.16, 0.3].map((ax, k) => { const { p, n } = this.naCasca(s * ax, y + (k === 1 ? 0.05 : 0) + k * 0.02); return p.addScaledVector(n, 0.0035); }); this.tubo(h, tom(pelo, 0.84), q.map((p) => [p.x, p.y, p.z] as const), 0.0048, 10, 5); }
    for (const s of [-1, 1] as const) {
      this.olho(s, 0.47, 0.07, 0.037, 0.042, { fora: 0.004, cor: 0x2b2f3d, contorno: esc }); this.bochecha(s, 0.76, -0.3, 0.03, 0.02);
      const sob = this.esfera(h, tom(pelo, 1.35), 0.021, 0.0105, 0.005, 0, 0, 0, 12); this.pousar(sob, s * 0.36, 0.44, 0.004); sob.rotateZ(s * -0.55); // (a sobrancelha de dó: sobe no meio)
      // a orelha: sobe para o lado e a ponta dobra para a frente
      const o = new THREE.Group(); o.name = `orelha-${s}`; o.position.set(s * 0.138, 0.088, -0.018); o.rotation.set(0, s * 0.25, -s * 0.72); h.add(o); this.orelhas.push(o);
      this.esfera(o, pelo, 0.05, 0.062, 0.022, 0, 0.03, 0, 16); const pt = new THREE.Group(); pt.position.set(0, 0.075, 0.006); pt.rotation.x = 2.05; o.add(pt); this.esfera(pt, tom(pelo, 0.93), 0.046, 0.062, 0.016, 0, 0.045, 0, 16); this.esfera(o, rosa, 0.03, 0.036, 0.008, 0, 0.026, 0.0185, 12);
    }
  }

  protected trabalhar(dt: number, t: number, pose: PoseDoBicho): void {
    const banho = this.tarefa !== 'esperar' && this.tarefa !== 'carimbar' && !pose.andando, c = this.coceguinha; this.deitado += ((banho ? 1 : 0) - this.deitado) * Math.min(1, dt * 5);
    this.soltarAsMaos(); this.pressaDoOlhar = 4; let boca = 0;
    if (banho) {
      this.dobra = -1.5; this.olhar.x = 0.62 + Math.sin(t * 0.9) * 0.03; this.olhar.y = -0.38 + Math.sin(t * 0.5) * 0.16; this.olhar.z = Math.sin(t * 0.7) * 0.08;
      for (const [i, s] of [[0, -1], [1, 1]] as const) { this.solto[i].x = -0.75 + Math.sin(t * 1.3 + i) * 0.05; this.solto[i].z = s * 0.5; this.solto[i].c = -1.75; }
      if (this.tarefa === 'exigir') { this.pressaDoCorpo = 16; boca = 0.45 + 0.45 * Math.sin(t * 9); this.solto[0].x = -0.95 + Math.sin(t * 12) * 0.4; this.solto[1].x = -0.95 - Math.sin(t * 12) * 0.4; this.solto[0].c = this.solto[1].c = -0.7; this.olhar.x = 0.72; }
      if (this.tarefa === 'dormir') { boca = 0.22 + 0.16 * Math.sin(t * 1.6); this.olhar.y = -0.55; this.olhar.z = -0.22; }
      if (c > 0.05) { boca = 0.75; this.olhar.x = 0.42; this.olhar.z = 0.2 + Math.sin(t * 3) * 0.08; this.solto[0].c = this.solto[1].c = -1.95 + Math.sin(t * 7) * 0.14; }
    } else if (this.tarefa === 'carimbar') { this.dobra = -0.12; this.olhar.x = 0.3; this.levarMao(0, [-0.05, 0.27 + Math.max(0, Math.sin(t * 5)) * 0.1, 0.24]); }
    this.olhosFechados = this.tarefa === 'dormir' || c > 0.45; this.abre += (boca - this.abre) * Math.min(1, dt * 12);
  }

  protected override animar(dt: number, pose: PoseDoBicho): void {
    super.animar(dt, pose); const t = this.relogio, d = this.deitado, c = this.coceguinha, senta = this.tarefa === 'carimbar' ? 1 - d : 0;
    this.pernas.forEach((p, i) => { const s = i ? 1 : -1, bate = i ? Math.sin(t * 27) * 0.42 * c : Math.sin(t * 2.2) * 0.05; if (d > 0.01 || senta) p.rotation.x = p.rotation.x * (1 - Math.max(d, senta)) + d * (-1.12 + bate - (i ? 0.25 * c : 0)) - senta * 1.4; p.rotation.z = s * (0.62 * d + 0.25 * senta); });
    this.boca.scale.y = 0.05 + this.abre; this.rabo.rotation.z = Math.sin(t * (9 + c * 9)) * (this.tarefa === 'dormir' ? 0.05 : 0.45);
    this.orelhas.forEach((o, i) => { const s = i ? 1 : -1; o.rotation.z = -s * (0.72 + 0.5 * d) + Math.sin(t * 1.7 + i * 2) * 0.03 - s * Math.sin(t * 20) * 0.08 * c; });
    this.gravata.rotation.set(-0.27, 0, (0.42 + Math.sin(t * 20) * 0.05 * c) * d + Math.sin(t * 1.4) * 0.03);
  }
}
