import * as THREE from 'three';
import { toon } from '../../../core/materials';
import type { VozDaFala } from '../../../core/types';
import { PALETTE as P } from '../../../palette';
import { novaTextura } from '../../../world/texturasDeChao';
import type { AreaDoBicho, PoseDoBicho } from '../Bicho';
import { Funcionario, tom } from './Funcionario';

/**
 * A DONA FILÓ, a vaca mineira do Cafezinho da Saudade (a vaca mineira é escolha do Renan,
 * 2026-12-22; o nome e o jeito são proposta minha, aceita por ele). A única do aeroporto sem pressa:
 * coa o café devagar, prosa com todo mundo e chora na despedida dos outros.
 *
 * As manchas são remendos de forma irregular na casca do corpo e da cabeça, o focinho largo e
 * rosado, os chifres curtos, a orelha caída de lado, os cílios compridos e a flor de ipê-amarelo.
 * A blusa de babadinho e o avental xadrez com o bolso do coração; na mão, o bule de ágata azul
 * (com o coador na outra, na hora de coar) e o lencinho, que aparece para chorar.
 */

function xadrez(): THREE.CanvasTexture {
  return novaTextura('aero-xadrez-da-filo', 0.1, (c, s) => { c.fillStyle = '#fff8ee'; c.fillRect(0, 0, s, s); const cor = `#${new THREE.Color(P.filoAvental).getHexString()}`; c.fillStyle = cor; c.globalAlpha = 0.5; c.fillRect(0, 0, s / 2, s); c.fillRect(0, 0, s, s / 2); c.globalAlpha = 0.6; c.fillRect(0, 0, s / 2, s / 2); }, 128);
}

const CORPO: readonly [number, number, number] = [0.33, 0.36, 0.285];
const MEIO = 0.68;

export class Filo extends Funcionario {
  static readonly voz: VozDaFala = { nome: 'Dona Filó', cor: P.falaFilo };
  tarefa: 'esperar' | 'coar' | 'servir' | 'chorar' | 'mandarBeijo' | 'maosNaCintura' | 'acenar' | 'tirarDoForno' = 'esperar';
  private readonly giroDoBule: THREE.Euler;
  private readonly bule = new THREE.Group();
  private readonly coador = new THREE.Group();
  private readonly lenco = new THREE.Group();
  private readonly fio: THREE.Mesh;
  private readonly lagrimas: THREE.Mesh[] = [];
  private readonly orelhas: THREE.Group[] = [];
  private readonly rabo: THREE.Group[] = [];

  constructor(area: AreaDoBicho) {
    super(area, { velocidade: 0.6, descansoMin: 4, descansoMax: 9, semente: 1720 }, {
      quadril: 0.36, perna: 0.145, cranio: [0.235, 0.215, 0.205], cabeca: [0, 1.23, 0.06], ombro: [0.285, 0.87, 0.05], cima: 0.21, baixo: 0.23,
    });
    this.fio = new THREE.Mesh(new THREE.CylinderGeometry(0.0055, 0.0055, 1, 7), toon(P.filoCafe));
    this.giroDoBule = this.montar(); this.fechar('dona-filo');
  }

  private montar(): THREE.Euler {
    const c = this.corpo, h = this.cabeca, pelo = P.filoPelo, man = P.filoMancha;
    const mancha = (f: number, r: number) => (a: number): number => r * (1 + 0.2 * Math.sin(a * 2 + f) + 0.13 * Math.cos(a * 3 + f * 2.1) + 0.05 * Math.sin(a * 5 + f));
    // ---- as pernas e os cascos
    this.pernas.forEach((p, i) => {
      this.capsula(p, pelo, 0.095, 0.16, 0, -0.14, 0); this.malha(p, new THREE.LatheGeometry([[0, 0], [0.108, 0], [0.112, 0.02], [0.1, 0.075], [0, 0.085]].map(([x, y]) => new THREE.Vector2(x, y)), 24), P.filoCasco, 0, -0.36, 0.015); this.malha(p, new THREE.BoxGeometry(0.007, 0.05, 0.03), tom(P.filoCasco, 0.6), 0, -0.335, 0.109);
      this.remendo(i ? 1.2 : -2.0, 0.1, mancha(i * 2, 0.55), man, 0.003, p, [0.096, 0.13, 0.096]).position.y = -0.15;
    });
    // ---- o tronco redondo, com as manchas nas costas e dos lados
    this.esfera(c, pelo, ...CORPO, 0, MEIO, 0, 30);
    for (const [ax, ay, r, f] of [[2.6, 0.15, 0.62, 0.4], [-2.2, -0.35, 0.5, 2.2], [1.5, -0.5, 0.36, 4]] as const) this.remendo(ax, ay, mancha(f, r), man, 0.003, c, CORPO).position.y = MEIO;
    // o rabo: quatro gomos encadeados e o tufo
    let pai: THREE.Object3D = c; for (let i = 0; i < 4; i++) { const g = new THREE.Group(); g.name = `rabo-${i}`; g.position.set(0, i ? -0.12 : 0.64, i ? 0 : -0.265); g.rotation.x = i ? -0.14 : 0.72; pai.add(g); this.capsula(g, pelo, 0.021 - i * 0.002, 0.12, 0, -0.065, 0); if (i === 3) { this.esfera(g, man, 0.046, 0.085, 0.046, 0, -0.17, 0, 14); this.malha(g, new THREE.ConeGeometry(0.036, 0.08, 12), man, 0, -0.25, 0).rotation.x = Math.PI; } this.rabo.push(g); pai = g; }
    // ---- a blusa: a casca de cima do tronco, com a gola de babado
    const peito = new THREE.SphereGeometry(1, 34, 12, 0, Math.PI * 2, 0.36, 1.2); this.malha(c, peito, toon(P.filoBlusa, { doubleSide: true }), 0, MEIO, 0).scale.set(CORPO[0] * 1.045, CORPO[1] * 1.045, CORPO[2] * 1.045);
    const gola: number[] = [], gi: number[] = [], G = 84; for (let j = 0; j < 4; j++) for (let i = 0; i <= G; i++) { const a = i / G * Math.PI * 2, r = 0.13 + j * 0.034, o = Math.sin(a * 13) * 0.011 * j / 3; gola.push(Math.sin(a) * r, 1.045 - j * 0.013 - j * j * 0.0045 + o, 0.02 + Math.cos(a) * r * 0.93); if (j < 3 && i < G) { const q = j * (G + 1) + i, b = q + G + 1; gi.push(q, b, q + 1, q + 1, b, b + 1); } }
    const gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.Float32BufferAttribute(gola, 3)); gg.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(gola.length / 3 * 2), 2)); gg.setIndex(gi); gg.computeVertexNormals(); this.malha(c, gg, toon(0xffffff, { doubleSide: true }));
    // ---- o avental xadrez: o peitilho, a saia na frente, o babado da barra, a faixa e o laço atrás
    const mx = toon(0xffffff, { mapa: xadrez(), doubleSide: true });
    const pano = (a0: number, a1: number, t0: number, t1: number, k: number): void => { const N = 26, M = 12, pos: number[] = [], uv: number[] = [], id: number[] = []; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = a0 + (a1 - a0) * i / N, t = t0 + (t1 - t0) * j / M, s = Math.sin(t); pos.push(Math.sin(a) * s * CORPO[0] * k, MEIO + Math.cos(t) * CORPO[1] * k, Math.cos(a) * s * CORPO[2] * k); uv.push(a * 0.3, t * 0.34); if (i < N && j < M) { const q = j * (N + 1) + i, b = q + N + 1; id.push(q, b, q + 1, q + 1, b, b + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); this.malha(c, g, mx); };
    pano(-0.56, 0.56, 0.78, 1.5, 1.075);
    // a saia cai reta da barriga até o joelho
    { const N = 44, M = 9, pos: number[] = [], uv: number[] = [], id: number[] = []; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = (i / N - 0.5) * 3.3, k = j / M, r = 1.07 + k * 0.07 + Math.cos(a * 11) * 0.02 * k, y = 0.7 - k * 0.4; pos.push(Math.sin(a) * CORPO[0] * r, y, Math.cos(a) * CORPO[2] * r); uv.push(a * 0.32, y); if (i < N && j < M) { const q = j * (N + 1) + i, b = q + N + 1; id.push(q, b, q + 1, q + 1, b, b + 1); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(id); g.computeVertexNormals(); this.malha(c, g, mx);
      this.tubo(c, 0xffffff, Array.from({ length: 67 }, (_, i) => { const a = (i / 66 - 0.5) * 3.3, r = 1.145 + Math.cos(a * 11) * 0.02 + Math.sin(a * 22) * 0.008; return [Math.sin(a) * CORPO[0] * r, 0.298 + Math.cos(a * 22) * 0.006, Math.cos(a) * CORPO[2] * r] as const; }), 0.013, 130, 6); }
    this.malha(c, new THREE.TorusGeometry(1, 0.052, 8, 60).rotateX(Math.PI / 2).scale(CORPO[0] * 1.05, 0.42, CORPO[2] * 1.05), P.filoAvental, 0, 0.705, 0);
    for (const s of [-1, 1]) { const l = this.esfera(c, P.filoAvental, 0.085, 0.05, 0.03, s * 0.08, 0.72, -0.325, 16); l.rotation.z = s * 0.35; const f = this.esfera(c, P.filoAvental, 0.026, 0.11, 0.012, s * 0.045, 0.6, -0.325, 12); f.rotation.z = s * 0.22; this.tubo(c, P.filoAvental, [[s * 0.155, 0.945, 0.238], [s * 0.165, 1.0, 0.16], [s * 0.15, 1.035, 0.05]], 0.013, 10, 6); } this.esfera(c, tom(P.filoAvental, 0.8), 0.028, 0.032, 0.025, 0, 0.715, -0.335, 12);
    // o bolso com o coração
    const co = new THREE.Shape(); co.moveTo(0, -0.034); co.bezierCurveTo(-0.055, 0.004, -0.032, 0.044, 0, 0.02); co.bezierCurveTo(0.032, 0.044, 0.055, 0.004, 0, -0.034); const bo = this.malha(c, new THREE.ExtrudeGeometry(co, { depth: 0.006, bevelEnabled: true, bevelSize: 0.004, bevelThickness: 0.004, bevelSegments: 2 }), P.filoAvental, 0, 0.845, 0.272); bo.rotation.x = -0.4;
    // ---- os braços: a manga bufante e a mão de casco macio
    this.bracos.forEach((b, i) => {
      this.esfera(b, P.filoBlusa, 0.105, 0.105, 0.1, 0, -0.045, 0, 18); this.malha(b, new THREE.TorusGeometry(0.069, 0.012, 7, 22).rotateX(Math.PI / 2), 0xffffff, 0, -0.128, 0); this.capsula(b, pelo, 0.06, 0.16, 0, -0.12, 0);
      const a = this.antebracos[i]; this.capsula(a, pelo, 0.056, 0.17, 0, -0.1, 0); if (!i) this.remendo(-1.2, 0.1, mancha(1, 0.7), man, 0.003, a, [0.057, 0.1, 0.057]).position.y = -0.09;
      const m = this.maos[i]; this.esfera(m, P.filoCasco, 0.056, 0.05, 0.056, 0, -0.008, 0, 14); this.esfera(m, tom(P.filoCasco, 1.25), 0.018, 0.034, 0.02, i ? -0.046 : 0.046, 0.0, 0.02, 10);
    });
    // ---- a cabeça: o crânio, a mancha num olho só, o focinho largo, os chifres e as orelhas
    this.capsula(c, pelo, 0.12, 0.1, 0, 1.04, 0.03);
    this.esfera(h, pelo, ...this.m.cranio, 0, 0, 0, 30);
    this.remendo(0.6, 0.18, mancha(0.6, 0.5), man, 0.003); this.remendo(-2.3, 0.35, mancha(3, 0.55), man, 0.003);
    this.esfera(h, P.filoFocinho, 0.165, 0.105, 0.115, 0, -0.095, 0.135, 26);
    for (const s of [-1, 1]) { const n = this.esfera(h, P.filoFocinhoEscuro, 0.02, 0.026, 0.012, s * 0.062, -0.068, 0.236, 12); n.rotation.set(-0.2, s * 0.32, -s * 0.35); }
    const boca = this.malha(h, new THREE.TorusGeometry(0.052, 0.0062, 6, 22, Math.PI * 0.86), P.filoFocinhoEscuro, 0, -0.112, 0.236); boca.rotation.set(0.3, 0, Math.PI * 1.07);
    for (const s of [-1, 1] as const) {
      this.olho(s, 0.44, 0.17, 0.032, 0.042, { fora: 0.006, cilios: 3, contorno: s > 0 ? pelo : undefined }); this.bochecha(s, 0.86, -0.12, 0.036);
      this.malha(h, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(s * 0.115, 0.16, -0.01), new THREE.Vector3(s * 0.175, 0.215, -0.01), new THREE.Vector3(s * 0.19, 0.285, 0.012)]), 12, 0.027, 10), P.filoChifre); this.esfera(h, tom(P.filoChifre, 0.8), 0.026, 0.028, 0.026, s * 0.19, 0.288, 0.013, 12);
      const o = new THREE.Group(); o.name = `orelha-${s}`; o.position.set(s * 0.2, 0.085, -0.02); o.rotation.set(0, -s * 0.25, -s * 0.25); h.add(o); this.orelhas.push(o);
      this.esfera(o, s > 0 ? pelo : man, 0.115, 0.054, 0.03, s * 0.085, 0, 0, 18); this.esfera(o, P.filoFocinho, 0.08, 0.034, 0.012, s * 0.088, -0.002, 0.022, 14);
    }
    // o topetinho e a flor de ipê
    for (let i = 0; i < 5; i++) { const a = (i - 2) * 0.42, t = this.esfera(h, i % 2 ? tom(pelo, 0.93) : pelo, 0.042, 0.062, 0.036, Math.sin(a) * 0.075, 0.2 - Math.abs(i - 2) * 0.008, 0.095, 12); t.rotation.set(0.7, 0, -a * 0.7); }
    const fl = new THREE.Group(); fl.position.set(-0.165, 0.165, 0.115); fl.rotation.set(-0.35, -0.75, 0.2); h.add(fl); for (let i = 0; i < 5; i++) { const a = i * Math.PI * 2 / 5, p = this.esfera(fl, P.filoFlor, 0.034, 0.045, 0.013, Math.sin(a) * 0.042, Math.cos(a) * 0.042, 0, 12); p.rotation.set(0.3 * Math.cos(a), -0.3 * Math.sin(a), -a); } this.esfera(fl, P.filoFlorMiolo, 0.021, 0.021, 0.017, 0, 0, 0.012, 12);
    // as lágrimas: duas gotas que descem pela bochecha
    for (const s of [-1, 1]) { const l = this.esfera(h, toon(0x9fdcf5, { glow: 0.25 }), 0.013, 0.02, 0.01, s * 0.1, 0, 0.19, 10); l.name = `lagrima-${s}`; l.visible = false; this.lagrimas.push(l); }
    // ---- o bule de ágata azul (mão direita), o coador de pano e o lencinho (mão esquerda)
    const b = this.bule; b.name = 'bule'; b.visible = false; this.maos[0].add(b); const az = P.filoEsmalte, B = new THREE.Group(); B.position.set(0.125, -0.02, 0); b.add(B);
    this.malha(B, new THREE.LatheGeometry([[0, -0.075], [0.075, -0.075], [0.082, -0.06], [0.074, 0.03], [0.05, 0.075], [0.052, 0.082], [0, 0.082]].map(([x, y]) => new THREE.Vector2(x, y)), 28), az); this.malha(B, new THREE.TorusGeometry(0.052, 0.006, 6, 26).rotateX(Math.PI / 2), 0xffffff, 0, 0.081, 0); this.malha(B, new THREE.LatheGeometry([[0.05, 0.082], [0.03, 0.1], [0, 0.105]].map(([x, y]) => new THREE.Vector2(x, y)), 22), az); this.esfera(B, 0x33302e, 0.013, 0.013, 0.013, 0, 0.115, 0, 10);
    for (let i = 0; i < 16; i++) { const a = i * 2.4, y = -0.05 + (i % 6) * 0.017, r = 0.0815 - Math.max(0, y) * 0.35; this.esfera(B, 0xffffff, 0.004, 0.005, 0.004, Math.sin(a) * r, y, Math.cos(a) * r, 6); }
    this.malha(B, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.065, -0.03, 0), new THREE.Vector3(0.115, 0.0, 0), new THREE.Vector3(0.13, 0.06, 0), new THREE.Vector3(0.158, 0.078, 0)]), 16, 0.0135, 9), az); this.malha(B, new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(-0.062, 0.05, 0), new THREE.Vector3(-0.118, 0.05, 0), new THREE.Vector3(-0.128, -0.01, 0), new THREE.Vector3(-0.076, -0.045, 0)]), 16, 0.0105, 8), 0x33302e);
    const k = this.coador; k.name = 'coador'; k.visible = false; this.maos[1].add(k); const K = new THREE.Group(); K.position.set(-0.13, 0.0, 0.0); k.add(K);
    this.malha(K, new THREE.TorusGeometry(0.062, 0.006, 7, 28).rotateX(Math.PI / 2), P.aeroAluminio); this.malha(K, new THREE.LatheGeometry([[0.004, -0.13], [0.022, -0.118], [0.05, -0.05], [0.061, 0]].map(([x, y]) => new THREE.Vector2(x, y)), 24), toon(tom(0xf3e2c4, 0.95), { doubleSide: true })); this.malha(K, new THREE.CylinderGeometry(0.056, 0.052, 0.004, 22), P.filoCafe, 0, -0.012, 0); rolo(K, P.aeroRipado);
    const q = this.lenco; q.name = 'lenco'; q.visible = false; q.position.set(0, -0.02, 0.05); this.maos[1].add(q); const ln = new THREE.PlaneGeometry(0.15, 0.15, 6, 6), lp = ln.attributes.position; for (let i = 0; i < lp.count; i++) lp.setZ(i, Math.sin(lp.getX(i) * 40) * 0.012 + Math.cos(lp.getY(i) * 34) * 0.01); ln.computeVertexNormals(); this.malha(q, ln, toon(0xffffff, { doubleSide: true })); this.malha(q, new THREE.TorusGeometry(0.018, 0.004, 5, 14), P.filoAvental, 0.035, -0.035, 0.012);
    // o fio de café, do bico até o coador
    this.fio.name = 'fio-de-cafe'; this.fio.visible = false; c.add(this.fio);
    this.aprumar(k, 1); this.aprumar(q, 1); return this.aprumar(b, 0);
  }

  protected trabalhar(dt: number, t: number, { andando }: PoseDoBicho): void {
    void dt; const T = this.tarefa, e = Math.sin(t * 1.1);
    this.rabo.forEach((g, i) => { g.rotation.z = Math.sin(t * 1.5 - i * 0.55) * (0.1 + i * 0.07); });
    const flap = Math.max(0, Math.sin(t * 0.83) - 0.93) * 9; this.orelhas.forEach((o, i) => { const s = i ? 1 : -1; o.rotation.z = -s * (0.25 + (T === 'chorar' ? 0.35 : 0) + Math.sin(t * 19) * 0.22 * flap); });
    this.bule.visible = T === 'coar' || T === 'servir'; this.coador.visible = T === 'coar'; this.lenco.visible = T === 'chorar' || T === 'mandarBeijo'; this.giroDoBule.set(0, 0, 0); this.fio.visible = false;
    const chora = T === 'chorar'; this.lagrimas.forEach((l, i) => { l.visible = chora; const k = (t * 0.55 + i * 0.5) % 1, s = i ? 1 : -1, y = 0.0 - k * 0.075; l.position.set(s * (0.112 + k * 0.05), y, 0.2 - k * 0.035); l.scale.set(0.013 * Math.min(1, k * 6), 0.02 * Math.min(1, k * 6), 0.01); });
    this.soltarAsMaos(); if (andando) return;
    switch (T) {
      case 'coar': { // o fio alto e fino, sem pressa nenhuma
        const alto = 1.1 + e * 0.03; this.levarMao(0, [-0.27, alto, 0.33]); this.levarMao(1, [0.125, 0.86, 0.36]); this.giroDoBule.z = -0.62; this.olhar.x = 0.2; this.olhar.y = 0.12;
        // a ponta do bico: 0,125 + 0,158 do punho, girada; o fio cai na boca do coador
        const x = -0.27 + 0.283 * Math.cos(0.62) + 0.058 * Math.sin(0.62), y = alto - 0.02 - 0.283 * Math.sin(0.62) + 0.07 * Math.cos(0.62), y1 = 0.852; const firme = this.bracos[0].rotation.x < -0.6; this.fio.visible = firme && y > y1 + 0.02; this.fio.scale.set(1, Math.max(0.01, y - y1), 1); this.fio.position.set(x, (y + y1) / 2, 0.352); break;
      }
      case 'servir': this.levarMao(0, [-0.16, 0.98, 0.42]); this.giroDoBule.z = -0.5 - Math.sin(t * 2) * 0.05; this.levarMao(1, [0.3, 0.74, 0.12]); this.olhar.x = 0.24; break;
      case 'chorar': this.levarMao(1, [0.13, 1.19 + Math.sin(t * 5) * 0.012, 0.36]); this.levarMao(0, [-0.12, 0.86, 0.33]); this.olhar.x = 0.16; this.olhar.z = 0.1 + Math.sin(t * 6) * 0.015; break;
      case 'mandarBeijo': { const k = (t * 0.6) % 1; this.levarMao(1, k < 0.45 ? [0.05, 1.1, 0.34] : [0.3 + k * 0.1, 1.12, 0.4]); this.olhar.z = -0.08; break; }
      case 'maosNaCintura': this.levarMao(0, [-0.38, 0.7, 0.06]); this.levarMao(1, [0.38, 0.7, 0.06]); this.olhar.z = Math.sin(t * 1.2) * 0.07; break;
      case 'tirarDoForno': this.levarMao(0, [-0.15, 0.86, 0.42]); this.levarMao(1, [0.15, 0.86, 0.42]); this.olhar.x = 0.2; break;
      case 'acenar': this.levarMao(1, [0.42 + Math.sin(t * 7) * 0.07, 1.22, 0.14]); this.olhar.z = -0.1; break;
      default: if (this.conversando) { this.levarMao(1, [0.3, 0.86 + Math.sin(t * 2) * 0.05, 0.3]); this.levarMao(0, [-0.24, 0.72, 0.28]); this.olhar.y = 0; } else { this.levarMao(0, [-0.09, 0.76, 0.34]); this.levarMao(1, [0.09, 0.75, 0.35]); }
    }
  }
}

/** o cabo do coador */
function rolo(pai: THREE.Object3D, cor: number): void { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.009, 0.011, 0.12, 9).rotateZ(Math.PI / 2), toon(cor)); m.position.set(0.118, 0, 0); pai.add(m); }
