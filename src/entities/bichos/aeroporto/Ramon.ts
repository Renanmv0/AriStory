import * as THREE from 'three';
import { toon } from '../../../core/materials';
import type { VozDaFala } from '../../../core/types';
import { PALETTE as P } from '../../../palette';
import { texturaDePlaca } from '../../../world/moveisDaBoutique';
import { tuboAfinado } from '../../../world/fantasiasDaCaca';
import type { AreaDoBicho, PoseDoBicho } from '../Bicho';
import { Funcionario, tom, type Casca } from './Funcionario';

/**
 * O RAMÓN, o papagaio do alto-falante (o papagaio é escolha do Renan, 2026-12-22; o nome, o México e o jeito são
 * proposta minha, aceita por ele). Narra os voos como capítulo de novela e não segura fofoca.
 *
 * É o papagaio mexicano de cabeça amarela: verde, a cabeça toda dourada, o ombro vermelho, a ponta da asa azul e o
 * bico de gancho cor de osso. O figurino é de galã das nove: o topete com brilhantina, o bigodinho, o paletó de
 * veludo vinho com lapela de cetim, a camisa aberta com a correntinha e a rosa; e o fone antigo de locutor.
 */
const CORPO: readonly [number, number, number] = [0.165, 0.22, 0.15];
const MEIO = 0.35;

export class Ramon extends Funcionario {
  static readonly voz: VozDaFala = { nome: 'Ramón', cor: P.falaRamon };
  tarefa: 'esperar' | 'narrar' | 'desmaiar' | 'tocar' | 'apontar' | 'cochichar' | 'galantear' | 'acenar' = 'esperar';
  private readonly baqueta = new THREE.Group();
  private readonly roteiro = new THREE.Group();
  private readonly bico = new THREE.Group();
  private readonly topete = new THREE.Group();
  private readonly giroDaBaqueta: THREE.Euler;

  constructor(area: AreaDoBicho) {
    super(area, { velocidade: 0.6, descansoMin: 3, descansoMax: 6, semente: 1958 }, {
      quadril: 0.15, perna: 0.07, cranio: [0.195, 0.18, 0.175], cabeca: [0, 0.72, 0.03], ombro: [0.15, 0.48, 0.0], cima: 0.135, baixo: 0.15,
    });
    this.giroDaBaqueta = this.montar(); this.fechar('ramon');
  }

  private montar(): THREE.Euler {
    const c = this.corpo, h = this.cabeca, pena = P.ramonPena, esc = P.ramonPenaEscura, am = P.ramonAmarelo;
    // ---- as patas de poleiro: dois dedos para a frente e dois para trás
    this.pernas.forEach((p) => { this.esfera(p, pena, 0.056, 0.066, 0.056, 0, -0.03, 0, 14); this.capsula(p, P.ramonPata, 0.019, 0.04, 0, -0.1, 0); for (const [a, l] of [[-0.35, 0.06], [0.35, 0.06], [2.75, 0.04], [-2.75, 0.04]] as const) { const d = this.capsula(p, P.ramonPata, 0.0165, l, Math.sin(a) * 0.036, -0.1335, 0.005 + Math.cos(a) * 0.036); d.rotation.set(Math.PI / 2, 0, -a); this.esfera(p, tom(P.ramonPata, 0.5), 0.008, 0.009, 0.014, Math.sin(a) * (0.055 + l * 0.35), -0.137, 0.005 + Math.cos(a) * (0.055 + l * 0.35), 8); } });
    // ---- o corpo, a barriga mais clara e o rabo comprido (verde, vermelho e azul)
    this.esfera(c, pena, ...CORPO, 0, MEIO, 0, 26); this.remendo(0, -0.45, (a) => 0.62 + 0.08 * Math.cos(2 * a), tom(pena, 1.22), 0.003, c, CORPO).position.y = MEIO;
    [[0, 0.17, esc], [-1, 0.155, P.ramonVermelho], [1, 0.155, P.ramonVermelho], [-2, 0.13, P.ramonAzul], [2, 0.13, P.ramonAzul]].forEach(([k, l, cor], i) => { const r = this.esfera(c, cor, 0.03, l, 0.012, k * 0.03, 0.19 + Math.abs(k) * 0.008, -0.2 + Math.abs(k) * 0.01 - (i ? 0.004 : 0), 12); r.rotation.set(0.62, 0, -k * 0.09); });
    // ---- a camisa aberta, a correntinha e o paletó de veludo com a lapela de cetim
    const camisa: Casca = { de: 0.3, ate: 1.75, folga: 1.03, abre: (k) => Math.max(0.0, 0.34 * (1 - k * 1.7)) }; this.casca(c, CORPO, MEIO, camisa, 0xfff6ea, 40, 12);
    const ab = (k: number): number => 0.16 + 0.5 * Math.pow(Math.max(0, 1 - k / 0.7), 1.3), pal: Casca = { de: 0.36, ate: 2.02, folga: (k) => 1.075 + Math.max(0, k - 0.72) * 0.42, abre: ab }; this.casca(c, CORPO, MEIO, pal, P.ramonVeludo, 54, 18);
    for (const s of [-1, 1]) {
      const N = 14, pos: number[] = [], uv: number[] = [], id: number[] = []; for (let i = 0; i <= N; i++) { const k = i / N * 0.66, l = Math.sin(Math.min(1, i / N * 1.35) * Math.PI * 0.5) * (i / N > 0.74 ? 1 - (i / N - 0.74) / 0.26 : 1) * 0.3 + 0.03; for (const q of [0, 1]) { const p = this.naRoupa(CORPO, MEIO, { ...pal, folga: 1.1 }, k, s * (ab(k) + q * l)); pos.push(p.x, p.y, p.z); uv.push(q, k); } if (i < N) { const q = i * 2; id.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); this.malha(c, g, toon(P.ramonCetim, { doubleSide: true }));
      this.malha(c, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 20 }, (_, i) => this.naRoupa(CORPO, MEIO, pal, i / 19, s * ab(i / 19)))), 36, 0.005, 6), P.ramonCetim);
    }
    this.malha(c, new THREE.TubeGeometry(new THREE.CatmullRomCurve3(Array.from({ length: 13 }, (_, i) => { const u = i / 12 * 2 - 1, p = this.naRoupa(CORPO, MEIO, { ...pal, folga: 1.05 }, 0.0 + (1 - u * u) * 0.3, u * 0.7); p.z += 0.004; return p; })), 30, 0.0042, 6), P.boutiqueOuro); this.esfera(c, P.boutiqueOuro, 0.012, 0.014, 0.006, 0, 0.482, 0.127, 10);
    // a rosa na lapela
    const ro = new THREE.Group(); ro.position.copy(this.naRoupa(CORPO, MEIO, pal, 0.3, 0.62)); ro.position.z += 0.014; ro.rotation.set(-0.35, 0.5, 0); c.add(ro); this.esfera(ro, P.ramonRosa, 0.02, 0.02, 0.018, 0, 0, 0.006, 12); for (let i = 0; i < 5; i++) { const a = i * 1.257, f = this.esfera(ro, i % 2 ? P.ramonRosa : tom(P.ramonRosa, 0.85), 0.018, 0.02, 0.008, Math.cos(a) * 0.019, Math.sin(a) * 0.019, 0, 10); f.rotation.set(-Math.sin(a) * 0.5, Math.cos(a) * 0.5, 0); } const fo = this.esfera(ro, esc, 0.01, 0.026, 0.005, 0.026, -0.026, -0.004, 10); fo.rotation.z = 0.8;
    // ---- as asas: a manga de veludo, o ombro vermelho aparecendo na emenda, a ponta azul
    this.bracos.forEach((b, i) => {
      const s = i ? 1 : -1, a = this.antebracos[i], m = this.maos[i];
      this.esfera(b, P.ramonVeludo, 0.053, 0.1, 0.066, 0, -0.055, 0, 16); this.esfera(a, P.ramonVeludo, 0.04, 0.075, 0.052, 0, -0.03, 0, 14); this.malha(a, new THREE.TorusGeometry(0.036, 0.008, 7, 20).rotateX(Math.PI / 2).scale(1, 1, 1.25), 0xfff6ea, 0, -0.082, 0);
      this.esfera(a, P.ramonVermelho, 0.032, 0.04, 0.045, 0, -0.1, 0, 12); for (let k = 0; k < 3; k++) { const f = this.esfera(a, k ? P.ramonAzul : pena, 0.013, 0.062, 0.026, s * 0.01, -0.1 - k * 0.022, -0.034, 10); f.rotation.x = 0.4; }
      for (const k of [-1, 0, 1]) { const f = this.esfera(m, k ? P.ramonAzul : tom(P.ramonAzul, 1.2), 0.0175, 0.05, 0.023, 0, -0.012, 0.006 + k * 0.026, 10); f.rotation.x = -k * 0.3; }
    });
    // ---- a cabeça amarela, com a nuca verde, o anel claro do olho e o bico de gancho
    this.esfera(h, am, ...this.m.cranio, 0, 0, 0, 30); this.remendo(Math.PI, -0.25, (a) => 1.05 + 0.1 * Math.cos(3 * a), pena, 0.004); this.capsula(c, pena, 0.1, 0.04, 0, 0.56, 0.0);
    for (const s of [-1, 1] as const) { const an = new THREE.Group(); this.esfera(an, 0xfffaf0, 0.062, 0.066, 0.012, 0, 0, 0, 20); this.pousar(an, s * 0.6, 0.1, 0.001); this.olho(s, 0.6, 0.1, 0.037, 0.046, { fora: 0.012, cor: 0x2a1c12 }); this.bochecha(s, 0.98, -0.24, 0.032, 0.004); const so = this.tubo(h, P.ramonBigode, [[-0.05, 0, 0], [0.0, 0.016, 0.006], [0.05, -0.002, 0]], 0.0085, 10, 6); this.pousar(so, s * 0.55, 0.62, 0.006); so.rotateZ(-s * 0.24); }
    const B = this.bico; B.name = 'bico'; B.position.set(0, -0.03, 0.12); h.add(B); const vv = (l: ReadonlyArray<readonly [number, number, number]>): THREE.CatmullRomCurve3 => new THREE.CatmullRomCurve3(l.map((p) => new THREE.Vector3(...p)));
    this.malha(B, tuboAfinado(vv([[0, 0.012, 0.0], [0, 0.012, 0.07], [0, -0.025, 0.115], [0, -0.085, 0.112], [0, -0.108, 0.098]]), 20, 0.066, 0.009, 16), P.ramonBico); this.esfera(B, P.ramonBico, 0.066, 0.066, 0.05, 0, 0.012, 0.01, 16); this.esfera(B, tom(P.ramonBico, 1.3), 0.05, 0.026, 0.03, 0, 0.055, 0.03, 14); for (const s of [-1, 1]) this.esfera(B, tom(P.ramonBico, 0.6), 0.006, 0.006, 0.004, s * 0.02, 0.063, 0.056, 8);
    const qx = new THREE.Group(); qx.name = 'queixo'; B.add(qx); this.esfera(qx, tom(P.ramonBico, 0.78), 0.042, 0.032, 0.045, 0, -0.066, 0.045, 14);
    // o bigodinho de galã, por cima do bico
    for (const s of [-1, 1]) this.malha(B, tuboAfinado(vv([[s * 0.012, -0.008, 0.139], [s * 0.056, -0.018, 0.112], [s * 0.098, -0.006, 0.07], [s * 0.122, 0.022, 0.04]]), 14, 0.0135, 0.003, 8), P.ramonBigode);
    // o topete com brilhantina
    const tp = this.topete; tp.name = 'topete'; tp.position.set(0, 0.135, 0.06); h.add(tp); for (const [x, l, g, k] of [[0, 0.13, 0, 1.12], [-0.045, 0.115, 0.3, 1], [0.045, 0.115, -0.3, 1], [-0.085, 0.09, 0.6, 0.93], [0.085, 0.09, -0.6, 0.93]] as const) { const f = this.malha(tp, tuboAfinado(vv([[x * 0.7, -0.01, 0.02], [x, l * 0.55, 0.052], [x * 1.1, l * 0.95, 0.01], [x * 1.2, l * 0.86, -0.05]]), 14, 0.036, 0.01, 10), k > 1 ? tom(am, 1.14) : tom(am, k)); f.rotation.z = g * 0.35; }
    this.esfera(tp, 0xfffdf0, 0.008, 0.026, 0.006, 0.012, 0.076, 0.078, 8).rotation.x = -0.35;
    // ---- o fone antigo de locutor: o arco, as conchas de couro e o microfoninho
    this.malha(h, new THREE.TorusGeometry(0.2, 0.012, 8, 40, Math.PI), P.aeroGrafite, 0, 0.01, -0.03); for (const s of [-1, 1]) { this.malha(h, new THREE.CylinderGeometry(0.058, 0.062, 0.03, 24).rotateZ(Math.PI / 2), P.aeroCoral, s * 0.2, 0.0, -0.03); this.malha(h, new THREE.TorusGeometry(0.045, 0.017, 8, 24).rotateY(Math.PI / 2), P.aeroPreto, s * 0.187, 0.0, -0.03); this.esfera(h, P.boutiqueOuro, 0.008, 0.022, 0.022, s * 0.216, 0.0, -0.03, 12); }
    // ---- a baqueta do xilofone (a direita) e o roteiro da novela (a esquerda)
    const q = this.baqueta; q.name = 'baqueta'; q.visible = false; this.maos[0].add(q); this.malha(q, new THREE.CylinderGeometry(0.006, 0.007, 0.21, 8).rotateX(Math.PI / 2), P.aeroRipado, 0, -0.01, 0.1); this.esfera(q, P.aeroCoral, 0.021, 0.021, 0.021, 0, -0.01, 0.21, 14);
    const r = this.roteiro; r.name = 'roteiro'; this.maos[1].add(r); const fl = new THREE.Group(); fl.position.set(-0.03, 0.05, 0.03); r.add(fl); for (let i = 0; i < 3; i++) { const f = this.malha(fl, new THREE.BoxGeometry(0.13, 0.175, 0.003), i === 2 ? 0xfffdf4 : tom(0xfffdf4, 0.93), i * 0.003, 0, i * 0.004); f.rotation.z = (i - 1) * 0.04; } for (let i = 0; i < 6; i++) this.malha(fl, new THREE.BoxGeometry(0.09 - (i % 3) * 0.018, 0.006, 0.002), i ? 0x9a9184 : P.ramonRosa, -0.004 - (i % 3) * 0.009, 0.062 - i * 0.021, 0.0115);
    const capa = this.malha(fl, new THREE.PlaneGeometry(0.13, 0.175).rotateY(Math.PI), toon(0xffffff, { mapa: texturaDePlaca('aero-roteiro-do-ramon', 192, 256, (x, w, y) => { x.fillStyle = '#fffdf4'; x.fillRect(0, 0, w, y); x.fillStyle = '#7d2240'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.font = '900 30px Nunito, sans-serif'; x.fillText('VOO 67', w / 2, 62); x.font = 'italic 800 23px Nunito, sans-serif'; x.fillText('capítulo final?', w / 2, 100); x.fillStyle = '#e8364f'; x.font = '60px serif'; x.fillText('♥', w / 2, 178); }) }), 0, 0, -0.0035); capa.rotation.z = -0.04;
    this.aprumar(r, 1, new THREE.Euler(-0.5, Math.PI + 0.3, 0)); return this.aprumar(q, 0);
  }

  protected trabalhar(dt: number, t: number, { andando }: PoseDoBicho): void {
    void dt; const T = this.tarefa, q = this.bico.getObjectByName('queixo'); this.soltarAsMaos();
    this.baqueta.visible = T === 'tocar'; this.roteiro.visible = T === 'narrar' || (T === 'esperar' && !this.conversando); this.giroDaBaqueta.set(0, 0, 0);
    const fala = T === 'narrar' || this.conversando; if (q) q.position.y = fala ? -0.012 - Math.abs(Math.sin(t * 9)) * 0.014 : 0; this.topete.rotation.x = Math.sin(t * 2.3) * 0.03 + (T === 'galantear' ? -0.12 : 0);
    if (andando) return;
    switch (T) {
      case 'narrar': { const k = Math.sin(t * 1.3); this.levarMao(1, [0.15, 0.5, 0.22]); this.levarMao(0, [-0.3 - k * 0.05, 0.62 + k * 0.1, 0.16]); this.olhar.y = -0.2 + k * 0.22; this.olhar.x = -0.1; this.olhar.z = k * 0.1; break; }
      case 'desmaiar': this.dobra = -0.24; this.levarMao(0, [-0.09, 0.83, 0.2]); this.levarMao(1, [0.33, 0.44, 0.06]); this.olhar.x = -0.3; this.olhar.z = -0.2; break;
      case 'tocar': { const k = Math.abs(Math.sin(t * 5.2)); this.levarMao(0, [-0.12 + Math.sin(t * 2.6) * 0.1, 0.36 + k * 0.08, 0.22]); this.giroDaBaqueta.x = 0.45 - k * 0.5; this.levarMao(1, [0.26, 0.4, 0.1]); this.olhar.x = 0.22; break; }
      case 'apontar': this.levarMao(0, [-0.06, 0.52, 0.3]); this.levarMao(1, [0.28, 0.42, 0.08]); this.olhar.x = 0.05; break;
      case 'cochichar': this.dobra = 0.15; this.levarMao(0, [-0.13, 0.64, 0.26]); this.levarMao(1, [0.22, 0.38, 0.14]); this.olhar.y = 0.18; break;
      case 'galantear': this.levarMao(0, [-0.05, 0.86, 0.19]); this.levarMao(1, [0.21, 0.32, 0.02]); this.olhar.y = 0.32; this.olhar.z = 0.1; break;
      case 'acenar': this.levarMao(0, [-0.3 + Math.sin(t * 8) * 0.05, 0.72, 0.14]); this.levarMao(1, [0.22, 0.38, 0.12]); break;
      default: if (this.conversando) { this.levarMao(0, [-0.24, 0.5 + Math.sin(t * 2.2) * 0.06, 0.2]); this.levarMao(1, [0.21, 0.32, 0.02]); this.olhar.y = 0; } else { this.levarMao(1, [0.12, 0.46, 0.22]); this.levarMao(0, [-0.15, 0.4, 0.17]); this.olhar.x = 0.2; this.olhar.y = 0.12; }
    }
  }
}
