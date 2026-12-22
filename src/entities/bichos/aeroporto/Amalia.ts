import * as THREE from 'three';
import { toon } from '../../../core/materials';
import type { VozDaFala } from '../../../core/types';
import { PALETTE as P } from '../../../palette';
import { novaTextura } from '../../../world/texturasDeChao';
import type { AreaDoBicho, PoseDoBicho } from '../Bicho';
import { Funcionario, tom, type Casca } from './Funcionario';

/**
 * A AMÁLIA, a cegonha comissária (a cegonha é escolha do Renan, 2026-12-22; o nome, Portugal e o jeito são
 * proposta minha, aceita por ele). Passou a vida entregando bebês: para ela, todo passageiro é um. Embrulha
 * em mantinha, dá rebuçado, confere se arrotou.
 *
 * O que faz ler cegonha: as pernas compridas e vermelhas com o joelho, o bicão reto, o corpo branco e a ponta
 * preta das asas. O resto é a companhia: o tailleur petróleo com vivo coral, o lenço de bolinha no pescoço e o
 * chapeuzinho de comissária caído de lado.
 */
const CORPO: readonly [number, number, number] = [0.18, 0.235, 0.19];
const MEIO = 0.7;

function bolinhas(): THREE.CanvasTexture {
  return novaTextura('aero-lenco-da-amalia', 0.09, (c, s) => { c.fillStyle = '#ffffff'; c.fillRect(0, 0, s, s); c.fillStyle = `#${new THREE.Color(P.amaliaLenco).getHexString()}`; c.fillRect(0, 0, s, s); c.fillStyle = '#fff6ee'; for (const [x, y] of [[0.25, 0.25], [0.75, 0.75]]) { c.beginPath(); c.arc(x * s, y * s, s * 0.13, 0, 7); c.fill(); } }, 64);
}

export class Amalia extends Funcionario {
  static readonly voz: VozDaFala = { nome: 'Amália', cor: P.falaAmalia };
  tarefa: 'esperar' | 'acenar' | 'saidas' | 'cinto' | 'manta' | 'bandeja' | 'emocionada' | 'apontar' | 'cochichar' = 'esperar';
  private readonly manta = new THREE.Group();
  private readonly bandeja = new THREE.Group();
  private readonly cinto = new THREE.Group();
  private readonly lagrimas: THREE.Mesh[] = [];

  constructor(area: AreaDoBicho) {
    super(area, { velocidade: 0.95, descansoMin: 3, descansoMax: 6, semente: 1143 }, {
      quadril: 0.5, perna: 0.07, cranio: [0.17, 0.155, 0.165], cabeca: [0, 1.27, 0.1], ombro: [0.165, 0.81, 0.015], cima: 0.17, baixo: 0.18,
    });
    this.montar(); this.fechar('amalia');
  }

  private montar(): void {
    const c = this.corpo, h = this.cabeca, pena = P.amaliaPena, uni = P.amaliaUniforme, esc = P.amaliaUniformeEscuro, coral = P.amaliaLenco;
    // ---- as pernas: a coxinha de pena, a canela vermelha com o joelho e os três dedos
    this.pernas.forEach((p) => {
      this.esfera(p, pena, 0.052, 0.075, 0.052, 0, -0.03, 0, 14);
      this.tubo(p, P.amaliaPerna, [[0, -0.06, 0], [0, -0.17, -0.006], [0, -0.245, -0.022], [0, -0.32, -0.012], [0, -0.475, 0]], 0.0165, 18, 9); this.esfera(p, tom(P.amaliaPerna, 0.85), 0.026, 0.03, 0.026, 0, -0.245, -0.02, 12);
      for (const a of [-0.55, 0, 0.55]) { const d = this.capsula(p, P.amaliaPerna, 0.0145, 0.075, Math.sin(a) * 0.045, -0.4855, 0.012 + Math.cos(a) * 0.048); d.rotation.set(Math.PI / 2, 0, -a); } const tras = this.capsula(p, P.amaliaPerna, 0.013, 0.03, 0, -0.487, -0.03); tras.rotation.x = Math.PI / 2;
    });
    // ---- o corpo e o rabo de três penas, com a ponta preta
    this.esfera(c, pena, ...CORPO, 0, MEIO, 0, 28);
    for (const k of [-1, 0, 1]) { const r = this.esfera(c, k ? pena : tom(pena, 0.94), 0.045, 0.12, 0.017, k * 0.045, 0.6, -0.205 + Math.abs(k) * 0.008, 12); r.rotation.set(0.95, 0, k * 0.24); const q = this.esfera(c, P.amaliaPonta, 0.034, 0.05, 0.016, k * 0.066, 0.542, -0.285 + Math.abs(k) * 0.006, 12); q.rotation.set(0.95, 0, k * 0.24); }
    // ---- o tailleur: o casaquinho com decote em V, a saia tulipa, o vivo coral e os botões dourados
    const camisa: Casca = { de: 0.22, ate: 1.5, folga: 1.035, painel: [-0.75, 0.75] }; this.casca(c, CORPO, MEIO, camisa, 0xffffff, 20, 10);
    const V = (k: number): number => Math.max(0.012, 0.62 * Math.pow(Math.max(0, 1 - k / 0.62), 1.15)), casaco: Casca = { de: 0.3, ate: 1.86, folga: (k) => 1.075 + Math.max(0, k - 0.78) * 0.34, abre: V }; this.casca(c, CORPO, MEIO, casaco, uni, 54, 18);
    const beira = (s: number, d: number): THREE.Vector3[] => Array.from({ length: 23 }, (_, i) => { const k = i / 22; const p = this.naRoupa(CORPO, MEIO, casaco, k, s * V(k)); p.z += d; return p; });
    for (const s of [-1, 1]) this.malha(c, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(beira(s, 0.002)), 40, 0.0052, 6), coral);
    const barra = (cc: Casca, k: number, r: number, cor: number): void => { this.malha(c, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 48 }, (_, i) => this.naRoupa(CORPO, MEIO, cc, k, i / 48 * Math.PI * 2)), true), 96, r, 6, true), cor); };
    barra(casaco, 1, 0.0055, coral);
    const saia: Casca = { de: 1.62, ate: 2.5, folga: (k, a) => 1.06 + k * 0.92 + Math.cos(a * 2) * 0.02 * k }; this.casca(c, CORPO, MEIO, saia, esc, 48, 9); barra(saia, 1, 0.0055, coral);
    for (let i = 0; i < 3; i++) { const b = new THREE.Group(), p = this.naRoupa(CORPO, MEIO, casaco, 0.66 + i * 0.13, 0.12); this.malha(b, new THREE.CylinderGeometry(0.0125, 0.0125, 0.008, 14).rotateX(Math.PI / 2), P.boutiqueOuro); b.position.copy(p); b.rotation.x = (i - 1) * 0.2; b.position.z += 0.004; c.add(b); }
    // as asinhas de ouro da companhia no peito
    const as = new THREE.Group(); as.position.copy(this.naRoupa(CORPO, MEIO, casaco, 0.4, 0.66)); as.rotation.set(-0.2, 0.62, 0); c.add(as); for (const s of [-1, 1]) for (let i = 0; i < 3; i++) { const f = this.esfera(as, P.boutiqueOuro, 0.019 - i * 0.004, 0.0052, 0.004, s * (0.019 + i * 0.001), 0.005 - i * 0.008, 0.005, 10); f.rotation.z = s * (0.2 - i * 0.12); } this.esfera(as, P.aeroCoral, 0.009, 0.009, 0.005, 0, 0, 0.007, 10);
    // ---- o pescoço e o lenço de bolinha com o nó de lado
    this.malha(c, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.84, 0.0), new THREE.Vector3(0, 0.95, 0.035), new THREE.Vector3(0, 1.06, 0.045), new THREE.Vector3(0, 1.17, 0.085)]), 18, 0.062, 16), pena);
    const pano = toon(0xffffff, { mapa: bolinhas(), doubleSide: true }); const l = this.malha(c, new THREE.TorusGeometry(0.073, 0.03, 10, 30).rotateX(Math.PI / 2), pano, 0, 0.955, 0.03); l.rotation.x = 0.24; l.scale.y = 1.15;
    const no = new THREE.Group(); no.position.set(0.062, 0.94, 0.095); no.rotation.set(0, 0.5, 0); c.add(no); this.esfera(no, coral, 0.024, 0.024, 0.02, 0, 0, 0, 12);
    for (const s of [-1, 1]) { const f = new THREE.Shape(); f.moveTo(0, 0); f.quadraticCurveTo(0.05, 0.035, 0.098, 0.032); f.lineTo(0.09, -0.03); f.quadraticCurveTo(0.045, -0.03, 0, 0); const g = new THREE.ExtrudeGeometry(f, { depth: 0.006, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2 }); const m = this.malha(no, g, pano, 0, 0, 0.004); m.rotation.z = s > 0 ? 0.55 : -1.25; }
    // ---- as asas: a manga petróleo até o cotovelo e as penas pretas na ponta
    this.bracos.forEach((b, i) => {
      const s = i ? 1 : -1, a = this.antebracos[i], m = this.maos[i];
      this.esfera(b, uni, 0.056, 0.115, 0.07, 0, -0.07, 0, 18); this.malha(b, new THREE.TorusGeometry(0.041, 0.006, 6, 22).rotateX(Math.PI / 2).scale(1, 1, 1.18), coral, 0, -0.158, 0);
      this.esfera(a, pena, 0.042, 0.125, 0.06, 0, -0.07, 0, 16); for (let k = 0; k < 4; k++) { const f = this.esfera(a, k > 1 ? P.amaliaPonta : pena, 0.015, 0.08, 0.03, s * 0.012, -0.055 - k * 0.032, -0.042 - k * 0.003, 10); f.rotation.x = 0.45; }
      for (const k of [-1, 0, 1]) { const f = this.esfera(m, k ? P.amaliaPonta : tom(P.amaliaPonta, 1.12), 0.018, 0.056, 0.024, 0, -0.018, 0.008 + k * 0.027, 10); f.rotation.x = -k * 0.3; }
    });
    // ---- a cabeça: o bicão reto, os olhos de cílio comprido
    this.esfera(h, pena, ...this.m.cranio, 0, 0, 0, 30);
    const B = new THREE.Group(); B.position.set(0, -0.028, 0.13); B.rotation.x = 0.1; h.add(B);
    this.malha(B, new THREE.ConeGeometry(0.047, 0.29, 18).rotateX(Math.PI / 2).scale(0.86, 0.8, 1), P.amaliaBico, 0, 0.012, 0.135); this.malha(B, new THREE.ConeGeometry(0.04, 0.262, 16).rotateX(Math.PI / 2).scale(0.86, 0.66, 1), tom(P.amaliaBico, 0.84), 0, -0.014, 0.122);
    for (const s of [-1, 1]) { this.tubo(B, tom(P.amaliaBico, 0.62), [[s * 0.038, -0.004, 0.03], [s * 0.025, -0.002, 0.13], [s * 0.004, 0.003, 0.262]], 0.0026, 12, 5); this.esfera(B, tom(P.amaliaBico, 0.62), 0.004, 0.003, 0.011, s * 0.027, 0.026, 0.06, 8); }
    for (const s of [-1, 1] as const) { this.olho(s, 0.62, 0.1, 0.031, 0.041, { fora: 0.004, cilios: 3 }); this.bochecha(s, 0.84, -0.22, 0.03); }
    // o chapeuzinho de comissária, caído para um lado
    const ch = new THREE.Group(); ch.position.set(-0.045, 0.132, -0.012); ch.rotation.set(-0.16, 0, 0.3); h.add(ch);
    this.malha(ch, new THREE.LatheGeometry([[0, 0.072], [0.075, 0.072], [0.088, 0.062], [0.099, 0.0], [0.097, -0.02], [0, -0.02]].map(([x, y]) => new THREE.Vector2(x, y)), 34).scale(1.08, 1, 0.92), toon(uni, { doubleSide: true })); this.malha(ch, new THREE.TorusGeometry(0.0985, 0.0085, 8, 40).rotateX(Math.PI / 2).scale(1.08, 1.4, 0.92), coral, 0, 0.002, 0);
    const co = new THREE.Shape(); co.moveTo(0, -0.02); co.bezierCurveTo(-0.034, 0.004, -0.02, 0.028, 0, 0.013); co.bezierCurveTo(0.02, 0.028, 0.034, 0.004, 0, -0.02); const pin = this.malha(ch, new THREE.ExtrudeGeometry(co, { depth: 0.004, bevelEnabled: true, bevelSize: 0.003, bevelThickness: 0.003, bevelSegments: 2 }), P.boutiqueOuro, 0.022, 0.034, 0.088); pin.rotation.y = 0.2;
    for (const s of [-1, 1]) { const g = this.esfera(h, toon(0x9fdcf5, { glow: 0.25 }), 0.011, 0.018, 0.009, s * 0.1, 0, 0.15, 10); g.name = `lagrima-${s}`; g.visible = false; this.lagrimas.push(g); }
    // ---- a mantinha dobrada (nas duas mãos), a bandeja de rebuçados e o cinto da demonstração
    const mt = this.manta; mt.name = 'manta'; mt.visible = false; c.add(mt); mt.position.set(0, 0.76, 0.33);
    for (let i = 0; i < 3; i++) this.malha(mt, new THREE.CapsuleGeometry(0.02, 0.2, 5, 10).rotateZ(Math.PI / 2).scale(1, 1, 4.1), i % 2 ? tom(P.amaliaManta, 0.93) : P.amaliaManta, 0, i * 0.034, 0); for (let i = -2; i <= 2; i++) this.esfera(mt, coral, 0.011, 0.004, 0.011, i * 0.046, 0.089, (i % 2) * 0.03, 8);
    const bd = this.bandeja; bd.name = 'bandeja'; bd.visible = false; this.maos[1].add(bd); const bb = new THREE.Group(); bb.position.set(-0.02, 0.03, 0.07); bd.add(bb); this.malha(bb, new THREE.LatheGeometry([[0, 0], [0.1, 0], [0.115, 0.016], [0.112, 0.02], [0.098, 0.006], [0, 0.006]].map(([x, y]) => new THREE.Vector2(x, y)), 30), P.inox);
    for (let i = 0; i < 9; i++) { const a = i * 2.4, r = 0.022 * Math.sqrt(i) + 0.008, cor = [P.aeroCoral, P.aeroPlaca, P.aeroMarcaClara, P.ramonPena][i % 4]; const d = new THREE.Group(); d.position.set(Math.cos(a) * r, 0.02, Math.sin(a) * r); d.rotation.y = a; bb.add(d); this.esfera(d, cor, 0.014, 0.012, 0.012, 0, 0, 0, 10); for (const s of [-1, 1]) this.malha(d, new THREE.ConeGeometry(0.0095, 0.015, 8).rotateZ(s * Math.PI / 2), tom(cor, 1.2), s * 0.019, 0, 0); }
    const ci = this.cinto; ci.name = 'cinto'; ci.visible = false; c.add(ci); ci.position.set(0, 0.87, 0.33); for (const s of [-1, 1]) this.malha(ci, new THREE.BoxGeometry(0.13, 0.034, 0.006), P.aeroGrafite, s * 0.1, 0, 0); this.malha(ci, new THREE.BoxGeometry(0.07, 0.05, 0.018), P.inox, 0.012, 0, 0.002); this.malha(ci, new THREE.BoxGeometry(0.03, 0.03, 0.022), P.aeroCoral, 0.018, 0, 0.003);
    this.aprumar(bd, 1);
  }

  protected trabalhar(dt: number, t: number, { andando }: PoseDoBicho): void {
    void dt; const T = this.tarefa; this.soltarAsMaos();
    this.manta.visible = T === 'manta'; this.bandeja.visible = T === 'bandeja'; this.cinto.visible = T === 'cinto'; const chora = T === 'emocionada';
    this.lagrimas.forEach((l, i) => { l.visible = chora; const k = (t * 0.55 + i * 0.5) % 1, s = i ? 1 : -1; l.position.set(s * (0.108 + k * 0.03), 0.0 - k * 0.08, 0.142 - k * 0.03); const e = Math.min(1, k * 6); l.scale.set(0.011 * e, 0.018 * e, 0.009); });
    if (andando) { if (T === 'bandeja') this.levarMao(1, [0.2, 0.86, 0.22]); return; }
    switch (T) {
      case 'acenar': this.levarMao(1, [0.36 + Math.sin(t * 8) * 0.06, 1.18, 0.12]); this.olhar.z = -0.1; this.olhar.x = 0.05; break;
      case 'saidas': { // o gesto de comissária: as duas asas apontam as portas, juntas e retas
        const k = (t % 4.2) / 4.2, abre = k < 0.5 ? 0 : 1; if (abre) { this.levarMao(0, [-0.5, 0.82, 0.06]); this.levarMao(1, [0.5, 0.82, 0.06]); } else { this.levarMao(0, [-0.13, 0.8, 0.34]); this.levarMao(1, [0.13, 0.8, 0.34]); } this.olhar.y = abre ? Math.sin(t * 1.5) * 0.4 : 0; break;
      }
      case 'cinto': { const k = 0.5 + 0.5 * Math.sin(t * 2.2); this.levarMao(0, [-0.17 - k * 0.03, 0.87, 0.31]); this.levarMao(1, [0.17 + k * 0.03, 0.87, 0.31]); this.olhar.x = 0.14; break; }
      case 'manta': this.levarMao(0, [-0.125, 0.75, 0.3]); this.levarMao(1, [0.125, 0.75, 0.3]); this.olhar.x = 0.1; this.olhar.z = 0.1; break;
      case 'bandeja': this.levarMao(1, [0.16, 0.86, 0.29]); this.levarMao(0, [-0.23, 0.68, 0.12]); this.olhar.x = 0.08; break;
      case 'emocionada': this.levarMao(0, [-0.07, 0.86, 0.26]); this.levarMao(1, [0.075, 0.88, 0.26]); this.olhar.z = 0.14; this.olhar.x = 0.08 + Math.sin(t * 5) * 0.012; break;
      case 'apontar': this.levarMao(1, [0.44, 0.9, 0.2]); this.levarMao(0, [-0.2, 0.66, 0.16]); this.olhar.y = 0.35; break;
      case 'cochichar': this.dobra = 0.16; this.levarMao(1, [0.1, 1.17, 0.36]); this.levarMao(0, [-0.2, 0.66, 0.16]); this.olhar.y = -0.12; break;
      default: if (this.conversando) { this.levarMao(1, [0.22, 0.85 + Math.sin(t * 2) * 0.04, 0.24]); this.levarMao(0, [-0.16, 0.7, 0.24]); this.olhar.y = 0; } else { this.levarMao(0, [-0.045, 0.66, 0.27]); this.levarMao(1, [0.045, 0.655, 0.28]); }
    }
  }
}
