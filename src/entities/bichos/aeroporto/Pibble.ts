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
 * O ROSTO é o do desenho que o Renan mandou (2026-12-22: "queria que o rosto ficasse mais parecido com esse pibble"): tudo de
 * um castanho-acinzentado só, a testa em cúpula, os olhos pretos MUITO separados com uma nesga de branco do lado de dentro, o
 * narizinho da cor do pelo, as duas bochechas caídas saindo dele, e a boquinha preta em arco, sempre se queixando. As orelhas
 * são abas para os lados, e o pelo vira rosa na barriga em degradê. De gravata, sempre.
 *
 * NO CHÃO ele pede em pé (`'pedir'`: pula no lugar de braço erguido), toma distância e VOA de cambalhota para a banheira
 * (`'voar'`; quem o leva pelo ar é a cena, `eventos/aeroporto/ceo.ts`); quando sai dela, se sacode (`'sacudir'`).
 * Ele despacha DE BARRIGA PARA CIMA (`tarefa = 'banho'`): o corpo inteiro tomba em volta do quadril, as patas da frente dobram
 * no peito e as de trás abrem. Com a barriga sendo lavada (`coceguinha`, 0 a 1), a perninha dispara sozinha.
 */
const TRONCO: readonly [number, number, number] = [0.168, 0.185, 0.15];
const MEIO = 0.285;

export class Pibble extends Funcionario {
  static readonly voz: VozDaFala = { nome: 'Pibble', cor: P.falaPibble };
  tarefa: 'esperar' | 'banho' | 'exigir' | 'carimbar' | 'dormir' | 'pedir' | 'voar' | 'sacudir' = 'esperar';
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
      quadril: 0.12, perna: 0.085, cranio: [0.18, 0.166, 0.158], cabeca: [0, 0.565, 0.03], ombro: [0.135, 0.385, 0.06], cima: 0.085, baixo: 0.09,
    });
    this.group.rotation.order = 'YXZ'; // (a cambalhota gira no eixo dele, já virado)
    this.montar(); this.fechar('pibble');
  }

  private montar(): void {
    const c = this.corpo, h = this.cabeca, pelo = P.pibblePelo, traco = P.pibbleTraco, branco = P.pibblePata, rosa = P.pibbleRosa;
    // ---- as pernas: a coxa gorda, a pata clara e as almofadas (de barriga para cima, são elas que aparecem)
    const pata = (g: THREE.Object3D, y: number, r: number, frente: number): void => {
      this.esfera(g, branco, r * 1.06, r * 0.82, r * 1.3, 0, y, frente, 16); for (const k of [-1, 0, 1]) this.esfera(g, branco, r * 0.38, r * 0.42, r * 0.42, k * r * 0.6, y - r * 0.12, frente + r * 1.06 - Math.abs(k) * r * 0.14, 10);
      this.esfera(g, rosa, r * 0.52, r * 0.16, r * 0.46, 0, y - r * 0.74, frente - r * 0.05, 12); for (const k of [-1, 0, 1]) this.esfera(g, rosa, r * 0.2, r * 0.12, r * 0.22, k * r * 0.5, y - r * 0.62, frente + r * 0.76 - Math.abs(k) * r * 0.16, 8);
    };
    this.pernas.forEach((p) => { this.esfera(p, pelo, 0.066, 0.075, 0.072, 0, -0.012, -0.004, 16); this.capsula(p, pelo, 0.043, 0.04, 0, -0.055, 0); pata(p, -0.088, 0.043, 0.016); });
    this.bracos.forEach((b, i) => { this.esfera(b, pelo, 0.055, 0.06, 0.056, 0, -0.012, 0, 14); this.capsula(b, pelo, 0.04, this.m.cima - 0.02, 0, -this.m.cima / 2, 0); const a = this.antebracos[i]; this.capsula(a, branco, 0.0375, this.m.baixo - 0.03, 0, -this.m.baixo / 2 + 0.008, 0); const m = new THREE.Group(); m.rotation.x = 0.2; this.maos[i].add(m); pata(m, 0.012, 0.041, 0.006); });
    // ---- o tronco: o pelo vira rosa na BARRIGA, em degradê (a cor nos vértices)
    const t = new THREE.Group(); t.position.y = MEIO; c.add(t);
    const manchado = (l: number, a: number, f: number, x: number, y: number, z: number): void => {
      const g = new THREE.SphereGeometry(1, 40, 30).scale(l, a, f).translate(x, y, z), p = g.attributes.position, cor = new Float32Array(p.count * 3), de = new THREE.Color(pelo), para = new THREE.Color(rosa), q = new THREE.Color();
      for (let i = 0; i < p.count; i++) { const k = Math.hypot(p.getX(i) / 0.172, (p.getY(i) + 0.045) / 0.2), frente = THREE.MathUtils.smoothstep(p.getZ(i), -0.03, 0.08); q.copy(de).lerp(para, (1 - THREE.MathUtils.smoothstep(k, 0.5, 1)) * frente); cor.set([q.r, q.g, q.b], i * 3); }
      g.setAttribute('color', new THREE.BufferAttribute(cor, 3)); this.malha(t, g, toon(0xffffff, { corPorVertice: true }), 0, 0, 0);
    };
    manchado(...TRONCO, 0, 0, 0); this.esfera(t, pelo, 0.142, 0.09, 0.118, 0, 0.115, 0.012, 22); manchado(0.128, 0.134, 0.078, 0, -0.045, 0.092); // (a barriga que sobra)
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
    // ---- a cabeça: a testa em cúpula, as bochechas largas e o focinho que é só bochecha caída
    this.esfera(h, pelo, ...this.m.cranio, 0, 0, 0, 34);
    for (const s of [-1, 1]) this.esfera(h, pelo, 0.096, 0.084, 0.09, s * 0.1, -0.068, 0.026, 22);
    this.esfera(h, pelo, 0.05, 0.05, 0.052, 0, -0.04, 0.112, 20); this.esfera(h, pelo, 0.062, 0.036, 0.05, 0, -0.12, 0.106, 18);
    const pala = tom(pelo, 1.04);
    for (const s of [-1, 1]) {
      // a bochecha: um gomo que nasce no nariz e cai para fora, com o risco em volta
      const g = new THREE.Group(); g.position.set(s * 0.065, -0.072, 0.126); g.rotation.set(0, s * 0.2, s * -0.8); h.add(g); const [a, b, f] = [0.074, 0.042, 0.05]; this.esfera(g, pala, a, b, f, 0, 0, 0, 24);
      const risco: Array<readonly [number, number, number]> = []; for (let k = 0; k <= 14; k++) { const q = 2.45 - (k / 14) * 4.9; risco.push([s * Math.cos(q) * a * 0.985, Math.sin(q) * b * 0.985, f * 0.24]); } this.tubo(g, traco, risco, 0.0034, 40, 6);
    }
    // o nariz (o risco por trás e a cor do pelo por cima) e o fio até a boca
    const nariz = (k: number, fundo: number): THREE.BufferGeometry => { const n = new THREE.Shape(); n.moveTo(0, -0.019 * k); n.bezierCurveTo(0.012 * k, -0.017 * k, 0.026 * k, 0.002 * k, 0.024 * k, 0.012 * k); n.bezierCurveTo(0.021 * k, 0.02 * k, -0.021 * k, 0.02 * k, -0.024 * k, 0.012 * k); n.bezierCurveTo(-0.026 * k, 0.002 * k, -0.012 * k, -0.017 * k, 0, -0.019 * k); return new THREE.ExtrudeGeometry(n, { depth: fundo, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.004, bevelSegments: 3, curveSegments: 10 }); };
    this.malha(h, nariz(1.1, 0.02), traco, 0, -0.027, 0.15); this.malha(h, nariz(0.94, 0.02), P.pibblePeloEscuro, 0, -0.027, 0.154); this.esfera(h, tom(P.pibblePeloEscuro, 1.35), 0.009, 0.004, 0.003, -0.006, -0.017, 0.1785, 8); this.capsula(h, traco, 0.003, 0.02, 0, -0.059, 0.167);
    // a boquinha em arco, de queixa: abre (e mostra a língua) quando ele exige
    this.boca.name = 'boca'; this.boca.position.set(0, -0.072, 0.16); h.add(this.boca);
    { const q = new THREE.Shape(); q.moveTo(-0.027, -0.018); q.quadraticCurveTo(-0.018, 0.004, -0.007, 0.004); q.quadraticCurveTo(0, 0.001, 0.007, 0.004); q.quadraticCurveTo(0.018, 0.004, 0.027, -0.018); q.quadraticCurveTo(0.014, -0.022, 0, -0.018); q.quadraticCurveTo(-0.014, -0.022, -0.027, -0.018); this.malha(this.boca, new THREE.ExtrudeGeometry(q, { depth: 0.008, bevelEnabled: true, bevelSize: 0.002, bevelThickness: 0.002, bevelSegments: 2, curveSegments: 8 }), traco, 0, 0, 0); this.esfera(this.boca, 0xd98a90, 0.011, 0.005, 0.004, 0, -0.0155, 0.0095, 12); }
    const ruga = (pts: ReadonlyArray<readonly [number, number]>, r: number): void => { this.tubo(h, tom(pelo, 0.66), pts.map(([ax, ay]) => { const { p, n } = this.naCasca(ax, ay); p.addScaledVector(n, 0.0012); return [p.x, p.y, p.z] as const; }), r, 12, 5); };
    ruga([[-0.13, 0.07], [0, 0.095], [0.13, 0.07]], 0.0028); this.tubo(h, tom(pelo, 0.66), [[-0.026, -0.121, 0.152], [0, -0.13, 0.154], [0.026, -0.121, 0.152]], 0.0026, 10, 5);
    for (const s of [-1, 1] as const) {
      ruga([[s * 0.5, 0.31], [s * 0.62, 0.34], [s * 0.76, 0.31]], 0.0024);
      // o olho: o risco, a nesga de branco do lado de dentro, a bola preta enorme e o brilho
      const o = new THREE.Group(); o.name = `olho-${s}`; const l = 0.043, a = 0.0345, fora = s * l * 0.14, canto = -s * l * 0.3;
      this.esfera(o, traco, l * 0.98, a * 1.1, 0.008, fora, 0, 0, 22); this.esfera(o, traco, l * 0.92, a * 0.72, 0.008, canto, -a * 0.08, 0, 18); this.esfera(o, 0xffffff, l * 0.84, a * 0.62, 0.0105, canto, -a * 0.08, 0, 18);
      this.esfera(o, 0x17151a, l * 0.9, a, 0.013, fora, 0, 0, 22); this.esfera(o, 0xffffff, l * 0.32, a * 0.27, 0.004, fora - l * 0.2, a * 0.44, 0.0108, 12); this.esfera(o, 0xffffff, l * 0.1, a * 0.11, 0.003, fora + l * 0.34, -a * 0.42, 0.0105, 8);
      this.pousar(o, s * 0.69, -0.08, 0.004); o.rotateY(s * -0.2); this.olhos.push(o);
      // a orelha: uma aba para o lado, com a ponta caída
      const e = new THREE.Group(); e.name = `orelha-${s}`; e.position.set(s * 0.138, 0.036, -0.012); e.rotation.y = s * 0.3; e.scale.setScalar(0.92); h.add(e); this.orelhas.push(e);
      const aba = (k: number, fundo: number): THREE.BufferGeometry => { const q = new THREE.Shape(), X = (x: number): number => s * (0.045 + (x - 0.045) * k), Y = (y: number): number => y * k; q.moveTo(X(-0.02), Y(0.045)); q.quadraticCurveTo(X(0.05), Y(0.062), X(0.088), Y(0.042)); q.quadraticCurveTo(X(0.108), Y(0.028), X(0.098), Y(-0.004)); q.quadraticCurveTo(X(0.088), Y(-0.046), X(0.064), Y(-0.056)); q.quadraticCurveTo(X(0.04), Y(-0.06), X(-0.02), Y(-0.03)); q.closePath(); return new THREE.ExtrudeGeometry(q, { depth: fundo, bevelEnabled: true, bevelSize: 0.006, bevelThickness: 0.007, bevelSegments: 3, curveSegments: 8 }); };
      this.malha(e, aba(1, 0.01), pelo, 0, 0, 0); this.malha(e, aba(0.66, 0.004), branco, s * 0.004, 0, 0.0155);
    }
  }

  protected trabalhar(dt: number, t: number, pose: PoseDoBicho): void {
    const banho = (this.tarefa === 'banho' || this.tarefa === 'exigir' || this.tarefa === 'dormir') && !pose.andando, c = this.coceguinha; this.deitado += ((banho ? 1 : 0) - this.deitado) * Math.min(1, dt * 5);
    this.soltarAsMaos(); this.pressaDoOlhar = 4; let boca = 0;
    if (banho) {
      // recostado na louça, o rosto virado para quem chega (o lado direito dele), uma pata na borda e a outra no peito
      this.dobra = -1.2; this.olhar.x = 0.72 + Math.sin(t * 0.9) * 0.03; this.olhar.y = -0.78 + Math.sin(t * 0.5) * 0.1; this.olhar.z = Math.sin(t * 0.7) * 0.06;
      this.solto[0].x = -0.1 + Math.sin(t * 1.3) * 0.04; this.solto[0].z = -1.15; this.solto[0].c = -0.35; this.solto[1].x = -0.8 + Math.sin(t * 1.1) * 0.05; this.solto[1].z = 0.55; this.solto[1].c = -1.6;
      if (this.tarefa === 'exigir') { this.pressaDoCorpo = 16; boca = 0.45 + 0.45 * Math.sin(t * 9); this.solto[0].x = -0.35 + Math.sin(t * 12) * 0.35; this.solto[0].c = -0.5; this.solto[1].x = -0.95 - Math.sin(t * 12) * 0.4; this.solto[1].c = -0.7; this.olhar.x = 0.78; }
      if (this.tarefa === 'dormir') { boca = 0.22 + 0.16 * Math.sin(t * 1.6); this.olhar.y = -0.7; this.olhar.z = -0.22; }
      if (c > 0.05) { boca = 0.75; this.olhar.x = 0.6; this.olhar.z = 0.16 + Math.sin(t * 3) * 0.08; this.solto[1].c = -1.8 + Math.sin(t * 7) * 0.14; }
    } else if (pose.andando) { this.pressaDoCorpo = 14; boca = 0.5; this.dobra = 0.16;
    } else if (this.tarefa === 'pedir') {
      const q = Math.sin(t * 11); this.pressaDoCorpo = 18; boca = 0.5 + 0.4 * Math.sin(t * 9); this.dobra = -0.1; this.olhar.x = -0.22; this.olhar.z = q * 0.07;
      this.solto[0].x = -2.1 + q * 0.35; this.solto[1].x = -2.1 - q * 0.35; this.solto[0].z = -0.35; this.solto[1].z = 0.35; this.solto[0].c = this.solto[1].c = -0.35;
    } else if (this.tarefa === 'voar') { this.pressaDoCorpo = 20; this.pressaDoOlhar = 12; boca = 1; this.dobra = -0.15; this.olhar.x = -0.15; this.solto[0].x = this.solto[1].x = -1.5; this.solto[0].z = -1.35; this.solto[1].z = 1.35; this.solto[0].c = this.solto[1].c = -0.15;
    } else if (this.tarefa === 'sacudir') { this.pressaDoOlhar = 40; this.pressaDoCorpo = 16; this.dobra = 0.3; this.olhar.x = 0.2; this.olhar.z = Math.sin(t * 34) * 0.42; this.solto[0].z = -0.6; this.solto[1].z = 0.6;
    } else if (this.tarefa === 'carimbar') { this.dobra = -0.12; this.olhar.x = 0.3; this.levarMao(0, [-0.05, 0.27 + Math.max(0, Math.sin(t * 5)) * 0.1, 0.24]); }
    this.olhosFechados = this.tarefa === 'dormir' || this.tarefa === 'sacudir' || c > 0.45; this.abre += (boca - this.abre) * Math.min(1, dt * 12);
  }

  protected override animar(dt: number, pose: PoseDoBicho): void {
    super.animar(dt, pose); const t = this.relogio, d = this.deitado, c = this.coceguinha, senta = this.tarefa === 'carimbar' ? 1 - d : 0;
    // em pé: pedindo ele pula no lugar, voando as pernas abrem, e se sacudindo o corpo inteiro torce
    const voa = this.tarefa === 'voar', sacode = this.tarefa === 'sacudir'; if (this.tarefa === 'pedir' && !pose.andando) this.corpo.position.y += Math.abs(Math.sin(t * 5.5)) * 0.055; this.corpo.rotation.y = sacode ? Math.sin(t * 34 + 0.9) * 0.4 : 0;
    this.pernas.forEach((p, i) => { const s = i ? 1 : -1, bate = i ? Math.sin(t * 27) * 0.42 * c : Math.sin(t * 2.2) * 0.05; if (d > 0.01 || senta) p.rotation.x = p.rotation.x * (1 - Math.max(d, senta)) + d * (-1.12 + bate - (i ? 0.25 * c : 0)) - senta * 1.4; p.rotation.z = s * (0.62 * d + 0.25 * senta + (voa ? 0.75 : 0)); if (voa) p.rotation.x = Math.sin(t * 16 + i * 3.1) * 0.35; });
    this.boca.scale.set(1 + this.abre * 0.12, 0.8 + this.abre * 0.75, 1); this.rabo.rotation.z = Math.sin(t * (9 + c * 9)) * (this.tarefa === 'dormir' ? 0.05 : 0.45);
    this.orelhas.forEach((o, i) => { const s = i ? 1 : -1; o.rotation.z = -s * 0.12 * d + Math.sin(t * 1.7 + i * 2) * 0.03 - s * Math.sin(t * 20) * 0.08 * c + (voa ? s * 0.5 : 0) + (sacode ? Math.sin(t * 34 + i * 2) * 0.45 : 0); });
    this.gravata.position.set(0.012 * d, 0.418 - 0.052 * d, 0.146 + 0.017 * d); this.gravata.rotation.set(-0.27 + 0.13 * d, 0, (0.5 + Math.sin(t * 20) * 0.05 * c) * d + Math.sin(t * 1.4) * 0.03);
  }
}
